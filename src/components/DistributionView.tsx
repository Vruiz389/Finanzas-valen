import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Calculator, AlertTriangle } from "lucide-react";
import { db } from "../db";
import { ALL_CURRENCIES } from "../types";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "../utils";

interface DistributionViewProps {
  onBack: () => void;
  showToast: (message: string, type?: "success" | "error") => void;
}

const DISTRIBUTIONS = [
  { id: "50-30-20", label: "50/30/20", name: "Ideal / Estándar", desc: "Recomendado para finanzas estables y costo de vida moderado.", tag: "IDEAL 🌟", needs: 50, wants: 30, savings: 20 },
  { id: "60-30-10", label: "60/30/10", name: "Flexibilidad Moderada", desc: "Excelente si las necesidades presionan un poco tu presupuesto.", tag: "BALANCE 🌿", needs: 60, wants: 30, savings: 10 },
  { id: "70-20-10", label: "70/20/10", name: "Salario Mínimo o Costo Alto", desc: "Diseñado para rentas altas o cuando se gana un salario básico (ej. $2.000.000 COP).", tag: "RECOMENDADO 👍", needs: 70, wants: 20, savings: 10 },
  { id: "80-15-5", label: "80/15/5", name: "Supervivencia Estrecha", desc: "Para momentos de alta inflación o ingresos sumamente ajustados.", tag: "RESISTENCIA 🚨", needs: 80, wants: 15, savings: 5 },
];

export function DistributionView({ onBack, showToast }: DistributionViewProps) {
  const settings = db.getSettings();
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES["MXN"];

  // Determine an initial simulated income (use current month's income or monthlyGoal)
  const movements = db.getMovements();
  const currentMonthIncome = movements
    .filter(m => m.type === "ingreso" && new Date(m.date).getMonth() === new Date().getMonth())
    .reduce((sum, m) => sum + m.amount, 0);
  
  const initialIncome = currentMonthIncome > 0 ? currentMonthIncome : (settings.monthlyGoal || 5000000);
  
  const [simulatedIncome, setSimulatedIncome] = useState<number>(initialIncome);
  const [selectedDist, setSelectedDist] = useState<string>("50-30-20");

  const activeDist = DISTRIBUTIONS.find(d => d.id === selectedDist) || DISTRIBUTIONS[0];

  const formatLocalCurrency = (val: number) => {
    return formatCurrency(val, currency.symbol);
  };

  const handleApply = () => {
    // Needs (50%): Comida, Transporte, Servicios, Salud, Hogar, Educacion
    // Wants (30%): Entretenimiento, Compras, Otros
    // Savings (20%): Deudas (pago agresivo o mínimo), Ahorro, Inversiones -> actually Deudas can be needs, but let's map them simply
    
    const needsCategories = ["comida", "transporte", "servicios", "salud", "hogar", "educacion", "deudas"];
    const wantsCategories = ["entretenimiento", "compras", "otros"];
    const savingsCategories = ["ahorro", "inversiones"];

    const needsTotal = (simulatedIncome * activeDist.needs) / 100;
    const wantsTotal = (simulatedIncome * activeDist.wants) / 100;
    const savingsTotal = (simulatedIncome * activeDist.savings) / 100;

    const newBudgets: Record<string, number> = {};
    
    // Distribute equally among existing categories
    const needsShare = needsTotal / needsCategories.length;
    needsCategories.forEach(cat => newBudgets[cat] = needsShare);

    const wantsShare = wantsTotal / wantsCategories.length;
    wantsCategories.forEach(cat => newBudgets[cat] = wantsShare);

    const savingsShare = savingsTotal / savingsCategories.length;
    savingsCategories.forEach(cat => newBudgets[cat] = savingsShare);

    // Save
    const newSettings = { ...settings, categoryBudgets: newBudgets };
    db.saveSettings(newSettings);
    window.dispatchEvent(new Event('storage_db_update'));
    
    showToast(`Presupuesto ${activeDist.label} aplicado a tus categorías.`, "success");
    onBack();
  };

  return (
    <div className="flex flex-col h-full bg-[#F8F7FF] dark:bg-[#0F0A1E] relative overflow-y-auto scrollbar-none pb-24 font-sans">
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-6 relative z-10 pt-4 px-6">
        <button
          onClick={onBack}
          className="w-10 h-10 shrink-0 rounded-full glass shadow-apple flex items-center justify-center text-[#7A7191] dark:text-[#A89FBF] hover:scale-105 transition active:scale-95 border-none"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 flex flex-col items-center mr-10">
          <span className="text-[9px] font-black tracking-[0.2em] text-[#6C4CF1] uppercase">Herramientas</span>
          <h2 className="text-xl font-black text-[#1D1533] dark:text-white title-underline">Distribución de Ingresos</h2>
        </div>
      </div>

      <div className="px-5 space-y-6">
        <p className="text-[11px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium px-1">
          Adaptar tu presupuesto a tu realidad es la clave del éxito. Aquí te ayudamos a proyectar tus ingresos según diferentes estrategias de salud financiera.
        </p>

        {/* SIMULATOR */}
        <div className="glass shadow-apple rounded-[32px] p-6 relative overflow-hidden border-none">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7A7191] dark:text-slate-500">Simular Ingresos Mensuales</h3>

            {currentMonthIncome > 0 && (
              <span className="bg-[#6C4CF1]/10 text-[#6C4CF1] px-2 py-1 rounded-md text-[9px] font-bold uppercase">Ingreso de la app</span>
            )}
          </div>
          
            <div className="bg-[#EDE9FC] dark:bg-[#251D38] rounded-xl p-4 flex items-center mb-6">
            <span className="text-lg font-black text-[#6C4CF1] mr-2">{currency.symbol}</span>
            <input 
              type="text"
              inputMode="numeric"
              value={formatNumberWithDots(simulatedIncome) || ""}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "");
                setSimulatedIncome(parseFormattedNumber(val));
              }}
              className="bg-transparent border-none outline-none text-2xl font-black text-[#1D1533] dark:text-white w-full"
            />
          </div>

          <input 
            type="range" 
            min="500000" 
            max="15000000" 
            step="100000"
            value={simulatedIncome} 
            onChange={(e) => setSimulatedIncome(Number(e.target.value))}
            className="w-full accent-[#6C4CF1] mb-2"
          />
          <div className="flex justify-between text-[10px] font-bold text-slate-400">
            <span>{currency.symbol}500k</span>
            <span>{currency.symbol}7.5M</span>
            <span>{currency.symbol}15M</span>
          </div>
        </div>

        {/* DISTRIBUTION OPTIONS */}
        <div>
          <h3 className="text-[10px] font-black uppercase tracking-widest text-[#7A7191] dark:text-[#A89FBF] mb-3 ml-2">Elige tu Distribución Presupuestaria</h3>
          <div className="grid grid-cols-2 gap-3">
            {DISTRIBUTIONS.map(dist => (
              <button
                key={dist.id}
                onClick={() => setSelectedDist(dist.id)}
                className={`flex flex-col text-left p-4 rounded-3xl border transition ${
                  selectedDist === dist.id 
                    ? "bg-[#6C4CF1]/5 border-[#6C4CF1] ring-1 ring-[#6C4CF1]" 
                    : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442]"
                }`}
              >
                <div className="flex justify-between items-start mb-2 w-full gap-1">
                  <span className="text-sm font-black text-[#1D1533] dark:text-white">{dist.label}</span>
                  <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                    selectedDist === dist.id ? "bg-[#6C4CF1] text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                  }`}>
                    {dist.tag}
                  </span>
                </div>
                <h4 className={`text-xs font-bold mb-1 ${selectedDist === dist.id ? "text-[#6C4CF1]" : "text-[#1D1533] dark:text-white"}`}>
                  {dist.name}
                </h4>
                <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-tight font-medium">
                  {dist.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* BREAKDOWN RESULTS */}
        <div className="glass shadow-apple rounded-[32px] p-6 border-none">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-[9px] font-black uppercase tracking-[0.15em] text-[#7A7191] dark:text-slate-500">Desglose de Montos ({activeDist.label})</h3>
            <span className="text-[9px] font-bold text-[#6C4CF1] bg-[#6C4CF1]/5 px-2 py-0.5 rounded-full uppercase">Proporcional</span>
          </div>

          <div className="space-y-6">
            {/* Needs */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#10B981] shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                  <span className="text-sm font-black text-[#10B981]">Necesidades ({activeDist.needs}%)</span>
                </div>
                <span className="text-sm font-black text-[#1D1533] dark:text-white tabular">{formatLocalCurrency((simulatedIncome * activeDist.needs) / 100)}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full mb-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${activeDist.needs}%` }} 
                  className="h-full bg-[#10B981] rounded-full" 
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                Alquiler, comida, servicios, salud y deudas básicas.
              </p>
            </div>

            {/* Wants */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#FF9142] shadow-[0_0_8px_rgba(255,145,66,0.4)]" />
                  <span className="text-sm font-black text-[#FF9142]">Deseos ({activeDist.wants}%)</span>
                </div>
                <span className="text-sm font-black text-[#1D1533] dark:text-white tabular">{formatLocalCurrency((simulatedIncome * activeDist.wants) / 100)}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full mb-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${activeDist.wants}%` }} 
                  className="h-full bg-[#FF9142] rounded-full" 
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                Entretenimiento, salidas, compras y gustos personales.
              </p>
            </div>

            {/* Savings */}
            <div>
              <div className="flex justify-between items-end mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#6C4CF1] shadow-[0_0_8px_rgba(108,76,241,0.4)]" />
                  <span className="text-sm font-black text-[#6C4CF1]">Ahorros ({activeDist.savings}%)</span>
                </div>
                <span className="text-sm font-black text-[#1D1533] dark:text-white tabular">{formatLocalCurrency((simulatedIncome * activeDist.savings) / 100)}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full mb-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }} 
                  animate={{ width: `${activeDist.savings}%` }} 
                  className="h-full bg-[#6C4CF1] rounded-full" 
                />
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed font-medium">
                Bolsillos, inversiones y fondo de emergencias.
              </p>
            </div>
          </div>
        </div>

        {/* TIPS */}
        <div className="bg-orange-50 dark:bg-orange-950/20 rounded-[32px] p-6 border border-orange-200/50 dark:border-orange-500/10">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            <h3 className="text-[11px] font-black uppercase tracking-wider text-[#1D1533] dark:text-white leading-tight">
              ¿Gastas más de lo proyectado?
            </h3>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-4 leading-relaxed font-medium">

            Si tras ajustar a 70% u 80% tus necesidades siguen consumiendo todo, aquí tienes 3 alternativas reales que te brinda la aplicación para no descuidar tu salud mental y financiera:
          </p>

          <div className="space-y-3">
            <div className="bg-white dark:bg-[#1E182D] rounded-2xl p-4 flex gap-3 shadow-sm">
              <div className="w-6 h-6 shrink-0 rounded-full bg-[#6C4CF1]/10 flex items-center justify-center text-[#6C4CF1] text-[10px] font-black">1</div>
              <div>
                <h4 className="text-xs font-black text-[#1D1533] dark:text-white mb-1">Estrategia de Micro-Ahorro (Retos Bajos)</h4>
                <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">No intentes ahorrar un 20% si eso significa no comer bien. Crea un Bolsillo con una meta pequeña o un Reto de Ahorro diario de $1.000 o $2.000 COP en nuestra sección de retos. El hábito constante de ahorrar, aunque sea poco, reescribe tu relación con el dinero.</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#1E182D] rounded-2xl p-4 flex gap-3 shadow-sm">
              <div className="w-6 h-6 shrink-0 rounded-full bg-[#3FCF8E]/10 flex items-center justify-center text-[#3FCF8E] text-[10px] font-black">2</div>
              <div>
                <h4 className="text-xs font-black text-[#1D1533] dark:text-white mb-1">Enfoque Base en Deudas e Intereses</h4>
                <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">Si gran parte de tus necesidades son deudas, usa nuestro módulo de <strong className="font-bold">Deudas</strong> para registrar los intereses. Abona lo más que puedas a la deuda con la tasa de interés más alta (Método Avalancha) para liberar flujo de caja rápido.</p>
              </div>
            </div>
            <div className="bg-white dark:bg-[#1E182D] rounded-2xl p-4 flex gap-3 shadow-sm">
              <div className="w-6 h-6 shrink-0 rounded-full bg-[#FF9142]/10 flex items-center justify-center text-[#FF9142] text-[10px] font-black">3</div>
              <div>
                <h4 className="text-xs font-black text-[#1D1533] dark:text-white mb-1">Congelar Deseos y Compras Hormiga</h4>
                <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">Usa las alertas de gasto inusual en la App. Si ves que categorías de Deseos como "Compras" o "Entretenimiento" suben, congela temporalmente una suscripción. Esos $15.000 COP de una app que casi no usas sumarán flujo para tus Necesidades.</p>
              </div>
            </div>
          </div>
        </div>

        {/* APPLY BUTTON */}
        <button
          onClick={handleApply}
          className="w-full py-4 bg-[#6C4CF1] hover:bg-[#5A3EE0] text-white rounded-2xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-[#6C4CF1]/20 active:scale-95 transition"
        >
          <Calculator className="w-5 h-5" />
          Aplicar Presupuesto {activeDist.label} en la App
        </button>

      </div>
    </div>
  );
}
