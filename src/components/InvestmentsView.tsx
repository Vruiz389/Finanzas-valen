import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TrendingUp, TrendingDown, Plus, X, Landmark, BadgePercent, ChevronRight, Edit3, Trash2 } from "lucide-react";
import { Investment, AppSettings, ALL_CURRENCIES } from "../types";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "../utils";

interface InvestmentsViewProps {
  investments: Investment[];
  settings: AppSettings;
  onSaveInvestment: (investment: Investment) => void;
  onDeleteInvestment: (id: string) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const InvestmentsView: React.FC<InvestmentsViewProps> = ({
  investments,
  settings,
  onSaveInvestment,
  onDeleteInvestment,
  onBack,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Form to create/edit investment
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<"acciones" | "cripto" | "plazo_fijo" | "otro">("acciones");
  const [newInitialAmount, setNewInitialAmount] = useState("");
  const [newCurrentAmount, setNewCurrentAmount] = useState("");

  // Edit value sub-state
  const [editingInvId, setEditingInvId] = useState<string | null>(null);
  const [updatedValue, setUpdatedValue] = useState("");

  // Calculations
  const totalInitial = investments.reduce((sum, i) => sum + i.initialAmount, 0);
  const totalCurrent = investments.reduce((sum, i) => sum + i.currentAmount, 0);
  const totalYieldVal = totalCurrent - totalInitial;
  const overallYieldPercent = totalInitial > 0 ? (totalYieldVal / totalInitial) * 100 : 0;
  const isOverallPositive = totalYieldVal >= 0;

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const handleCreateInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    const initialVal = parseFormattedNumber(newInitialAmount);
    const currentVal = parseFormattedNumber(newCurrentAmount) || initialVal;

    if (!newName.trim() || isNaN(initialVal) || initialVal <= 0) {
      showToast ? showToast("Por favor ingresa un nombre y un monto inicial válido.", "error") : alert("Por favor ingresa un nombre y un monto inicial válido.");
      return;
    }

    const yieldPercentage = ((currentVal - initialVal) / initialVal) * 100;

    const newInv: Investment = {
      id: `i-${Date.now()}`,
      name: newName.trim(),
      type: newType,
      initialAmount: initialVal,
      currentAmount: currentVal,
      yieldPercentage: parseFloat(yieldPercentage.toFixed(2)),
      date: new Date().toISOString().split("T")[0],
    };

    onSaveInvestment(newInv);
    setNewName("");
    setNewInitialAmount("");
    setNewCurrentAmount("");
    setShowCreateForm(false);
  };

  const handleUpdateValueSubmit = (inv: Investment) => {
    const nextCurrent = parseFormattedNumber(updatedValue);
    if (isNaN(nextCurrent) || nextCurrent < 0) {
      showToast ? showToast("Por favor ingresa un valor actual válido.", "error") : alert("Por favor ingresa un valor actual válido.");
      return;
    }

    const nextYield = ((nextCurrent - inv.initialAmount) / inv.initialAmount) * 100;

    const updatedInv: Investment = {
      ...inv,
      currentAmount: nextCurrent,
      yieldPercentage: parseFloat(nextYield.toFixed(2)),
    };

    onSaveInvestment(updatedInv);
    setUpdatedValue("");
    setEditingInvId(null);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="investments-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="investments-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="investments-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus title-underline">Mis Inversiones</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium font-plus">Monitorea y haz crecer tu capital</span>
          </div>
        </div>

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
            showCreateForm ? "bg-[#FF6B6B] text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"
          }`}
          id="toggle-create-investment-btn"
        >
          {showCreateForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {/* Summary Portfolio Card */}
      <div className="bg-gradient-to-tr from-[#6C4CF1] to-[#4B2FD6] rounded-3xl p-6 text-white shadow-app space-y-5" id="portfolio-summary-card">
        <div>
          <span className="text-white/70 text-[10px] uppercase font-bold tracking-wider">Valor total del Portafolio</span>
          <h1 className="text-3xl font-black font-plus mt-1 tracking-tight select-all">{formatMoney(totalCurrent)}</h1>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-3 border-t border-white/10">
          <div>
            <span className="text-white/60 text-[10px] font-bold block">Invertido Inicial</span>
            <span className="text-sm font-extrabold block tabular mt-0.5">{formatMoney(totalInitial)}</span>
          </div>
          <div>
            <span className="text-white/60 text-[10px] font-bold block">Rendimiento Neto</span>
            <span className={`text-sm font-black flex items-center mt-0.5 ${isOverallPositive ? "text-[#3FCF8E]" : "text-[#FF6B6B]"}`}>
              {isOverallPositive ? "↑" : "↓"} {formatMoney(Math.abs(totalYieldVal))} ({overallYieldPercent >= 0 ? "+" : ""}{overallYieldPercent.toFixed(1)}%)
            </span>
          </div>
        </div>
      </div>

      {/* Toggleable Create Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
            id="create-investment-form"
          >
            <form onSubmit={handleCreateInvestment} className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-5 space-y-3.5 shadow-sm">
              <h3 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center space-x-1.5 border-b border-slate-50 pb-2">
                <TrendingUp className="w-4 h-4 text-[#6C4CF1]" />
                <span>Agregar nuevo activo / inversión</span>
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Nombre del Activo</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. S&P 500, CDT, BTC"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Tipo de Activo</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] h-8 font-semibold"
                  >
                    <option value="acciones">Fondo / Acciones</option>
                    <option value="plazo_fijo">Plazo Fijo / CDT</option>
                    <option value="cripto">Criptoactivos</option>
                    <option value="otro">Otros / Alternativos</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Monto Invertido Inicial</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="Monto"
                    value={newInitialAmount}
                    onChange={(e) => setNewInitialAmount(formatNumberWithDots(e.target.value.replace(/\D/g, "")))}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold tabular"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Valor Actual (Opcional)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Mismo que inicial si es nuevo"
                    value={newCurrentAmount}
                    onChange={(e) => setNewCurrentAmount(formatNumberWithDots(e.target.value.replace(/\D/g, "")))}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold tabular"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#3FCF8E] text-white rounded-xl text-xs font-bold shadow-md hover:bg-opacity-95 transition"
              >
                Registrar Inversión
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List of Investments */}
      <div className="space-y-3.5" id="investments-list">
        {investments.length === 0 ? (
          <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center text-xl">
              📈
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">Aún no registras inversiones</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px] mx-auto">
                Registra tus fondos, acciones o depósitos a término para monitorear el crecimiento diario de tu dinero.
              </p>
            </div>
          </div>
        ) : (
          investments.map((inv) => {
            const isPositive = inv.currentAmount >= inv.initialAmount;
            const diffAmount = inv.currentAmount - inv.initialAmount;
            const isEditing = editingInvId === inv.id;

            return (
              <div
                key={inv.id}
                className="glass dark:bg-[#1E182D]/40 rounded-[24px] p-4 flex flex-col space-y-3 shadow-apple border-none transition-all active:scale-98"
              >
                {/* Header info */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-black`}
                      style={{
                        backgroundColor:
                          inv.type === "acciones"
                            ? "#3B82F6"
                            : inv.type === "cripto"
                            ? "#F59E0B"
                            : inv.type === "plazo_fijo"
                            ? "#10B981"
                            : "#8B5CF6",
                      }}
                    >
                      {inv.type === "cripto" ? "₿" : inv.type === "acciones" ? "📈" : "🏦"}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#1D1533] dark:text-white">{inv.name}</h4>
                      <span className="text-[10px] text-slate-400 capitalize font-medium">{inv.type}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-[#1D1533] dark:text-white block tabular">{formatMoney(inv.currentAmount)}</span>
                    <span className={`text-[9px] font-black flex items-center justify-end gap-0.5 ${isPositive ? "text-[#3FCF8E]" : "text-[#FF6B6B]"}`}>
                      {isPositive ? "↑" : "↓"} {inv.yieldPercentage}%
                    </span>
                  </div>
                </div>

                {/* Details Footer row */}
                <div className="flex justify-between items-center text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] border-t border-slate-50 pt-3">
                  <div>
                    <span>Invertido: <span className="text-[#1D1533] dark:text-white font-semibold">{formatMoney(inv.initialAmount)}</span></span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        setEditingInvId(isEditing ? null : inv.id);
                        setUpdatedValue(String(inv.currentAmount));
                      }}
                      className="px-2.5 py-1 bg-[#EDE7FC] text-[#6C4CF1] rounded-lg text-[10px] font-bold flex items-center space-x-1 hover:opacity-95 transition"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>{isEditing ? "Cerrar" : "Actualizar"}</span>
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("¿Estás seguro de eliminar esta inversión?")) {
                          onDeleteInvestment(inv.id);
                        }
                      }}
                      className="text-slate-300 hover:text-[#FF6B6B] p-1 transition"
                      title="Eliminar inversión"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Inline Editing Value Box */}
                <AnimatePresence>
                  {isEditing && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] p-3 rounded-xl space-y-2 mt-1"
                    >
                      <label className="text-[9px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider block">Ingresar nuevo valor actual de mercado</label>
                      <div className="flex items-center space-x-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Valor actual"
                          value={formatNumberWithDots(updatedValue)}
                          onChange={(e) => setUpdatedValue(e.target.value.replace(/\D/g, ""))}
                          className="flex-1 bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#1D1533] dark:text-white"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateValueSubmit(inv)}
                          className="px-3.5 py-1.5 bg-[#6C4CF1] text-white text-xs font-black rounded-lg hover:bg-opacity-95 transition"
                        >
                          Guardar
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
