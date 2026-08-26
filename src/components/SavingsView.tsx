import { motion } from "motion/react";
import { ArrowLeft, ShieldCheck, Banknote, PiggyBank, TrendingUp, Sparkles } from "lucide-react";
import { db } from "../db";
import { ALL_CURRENCIES } from "../types";
import { formatCurrency } from "../utils";

interface SavingsViewProps {
  onBack: () => void;
}

export function SavingsView({ onBack }: SavingsViewProps) {
  const settings = db.getSettings();
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES["MXN"];

  // Calculate Sobrante del Mes
  const movements = db.getMovements();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const thisMonthMovements = movements.filter(m => {
    const d = new Date(m.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const income = thisMonthMovements.filter(m => m.type === "ingreso").reduce((sum, m) => sum + m.amount, 0);
  const expense = thisMonthMovements.filter(m => m.type === "gasto").reduce((sum, m) => sum + m.amount, 0);
  const sobrante = Math.max(0, income - expense); // Only positive leftover

  // Calculate Bolsillos
  const pockets = db.getPockets();
  const pocketsTotal = pockets.reduce((sum, p) => sum + p.savedAmount, 0);

  // Calculate Inversiones
  const investments = db.getInvestments();
  const investmentsTotal = investments.reduce((sum, inv) => sum + inv.currentAmount, 0);

  // Total Acumulado
  const totalProtegido = sobrante + pocketsTotal + investmentsTotal;

  const formatLocalCurrency = (val: number) => {
    return formatCurrency(val, currency.symbol);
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
          <span className="text-[9px] font-black tracking-[0.2em] text-[#6C4CF1] uppercase">Patrimonio Neto</span>
          <h2 className="text-xl font-black text-[#1D1533] dark:text-white title-underline">Ahorros Generados</h2>
        </div>
      </div>

      <div className="px-5 space-y-6">
        {/* MAIN CARD - EMERALD THEME */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-gradient-to-br from-[#10B981] to-[#059669] rounded-[32px] p-7 text-white shadow-2xl overflow-hidden border-none"
        >
          {/* Background decoration */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-black/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-white/90 uppercase tracking-[0.15em]">Capital Protegido</span>
                <span className="text-[9px] font-bold text-white/60">EL FRUTO DE TU ESFUERZO</span>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-md text-white px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider">
              Creciendo
            </div>
          </div>

          <div className="relative z-10 mb-8">
            <span className="text-[10px] font-bold text-white/70 uppercase tracking-widest mb-1 block">Total Acumulado</span>
            <div className="text-4xl font-black text-white tracking-tighter tabular">
              {formatLocalCurrency(totalProtegido)}
            </div>
          </div>

          <div className="bg-black/10 backdrop-blur-sm rounded-2xl p-4 relative z-10 border border-white/10">
            <p className="text-[11px] text-white/90 leading-relaxed font-medium">
              <strong className="font-black text-white">Abundancia:</strong> Celebramos el capital real que has decidido proteger. ¡Cada peso acumulado es un paso hacia tu libertad! 🌟
            </p>
          </div>
        </motion.div>

        {/* BREAKDOWN SECTION */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-4"
        >
          <h3 className="text-[10px] font-black text-[#7A7191] dark:text-slate-500 uppercase tracking-[0.2em] ml-2 title-underline">Distribución de Capital</h3>

          {/* Item 1: Sobrante */}
          <div className="glass shadow-apple rounded-[28px] p-5 flex items-start gap-4 border-none transition-all active:scale-98">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-[#E6F8F0] dark:bg-[#11241B] flex items-center justify-center text-[#10B981] shadow-xs">
              <Banknote className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1.5 gap-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-[#1D1533] dark:text-white mt-1">Sobrante del Mes</h4>
                <span className="text-sm font-black text-[#10B981] tabular">{formatCurrency(sobrante, currency.symbol, settings.isDiscreetMode)}</span>
              </div>
              <p className="text-[11px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
                Dinero real de tus ingresos actuales que no se fue en consumos. Es tu <strong className="font-bold text-[#1D1533] dark:text-white">Dinero Libre</strong>.
              </p>
            </div>
          </div>

          {/* Item 2: Bolsillos */}
          <div className="glass shadow-apple rounded-[28px] p-5 flex items-start gap-4 border-none transition-all active:scale-98">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-[#F5F3FF] dark:bg-[#1E182D] flex items-center justify-center text-[#6C4CF1] shadow-xs">
              <PiggyBank className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1.5 gap-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-[#1D1533] dark:text-white mt-1">Bolsillos Blindados</h4>
                <span className="text-sm font-black text-[#6C4CF1] tabular">{formatCurrency(pocketsTotal, currency.symbol, settings.isDiscreetMode)}</span>
              </div>
              <p className="text-[11px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
                Dinero apartado para metas específicas, <strong className="font-bold text-[#1D1533] dark:text-white">protegido</strong> de tentaciones diarias.
              </p>
            </div>
          </div>

          {/* Item 3: Inversiones */}
          <div className="glass shadow-apple rounded-[28px] p-5 flex items-start gap-4 border-none transition-all active:scale-98">
            <div className="w-12 h-12 shrink-0 rounded-2xl bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center text-orange-500 shadow-xs">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start mb-1.5 gap-2">
                <h4 className="text-[11px] font-black uppercase tracking-wider text-[#1D1533] dark:text-white mt-1">Inversiones Activas</h4>
                <span className="text-sm font-black text-orange-600 tabular">{formatCurrency(investmentsTotal, currency.symbol, settings.isDiscreetMode)}</span>
              </div>
              <p className="text-[11px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
                Capital que está <strong className="font-bold text-[#1D1533] dark:text-white">generando rendimientos</strong> y construyendo riqueza.
              </p>
            </div>
          </div>
        </motion.div>

        {/* TIP CARD */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-[#6C4CF1]/5 dark:bg-[#6C4CF1]/10 rounded-[28px] p-5 flex items-start gap-4 relative overflow-hidden"
        >
          <div className="w-8 h-8 shrink-0 flex items-center justify-center text-amber-500 animate-pulse">
            <Sparkles className="w-6 h-6 fill-current" />
          </div>
          <div className="flex-1">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#6C4CF1] mb-1.5">Estrategia</h4>
            <p className="text-[11px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
              Concéntrate en pasar montos pequeños a tus <strong className="text-[#1D1533] dark:text-white">Bolsillos</strong> periódicamente. El hábito vence al monto.
            </p>
          </div>
        </motion.div>
      </div>
    </div>

  );
}
