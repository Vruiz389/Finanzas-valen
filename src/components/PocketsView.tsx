import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Pocket as PocketIcon, Plus, X, FolderPlus, ArrowUpRight, Check } from "lucide-react";
import { Pocket, AppSettings, ALL_CURRENCIES } from "../types";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "../utils";

interface PocketsViewProps {
  pockets: Pocket[];
  settings: AppSettings;
  onSavePocket: (pocket: Pocket) => void;
  onAddMoney: (id: string, amount: number, date: string) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const PocketsView: React.FC<PocketsViewProps> = ({
  pockets,
  settings,
  onSavePocket,
  onAddMoney,
  onBack,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Form to create a new pocket
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTarget, setNewTarget] = useState("");

  // Input state for adding money to an individual pocket
  // Stores { [pocketId]: inputAmountString }
  const [addingMoneyId, setAddingMoneyId] = useState<string | null>(null);
  const [contributionAmount, setContributionAmount] = useState("");
  const [contributionDate, setContributionDate] = useState(new Date().toISOString().split("T")[0]);
  const [contributionTime, setContributionTime] = useState(new Date().toTimeString().slice(0, 5));

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const handleCreatePocket = (e: React.FormEvent) => {
    e.preventDefault();
    const targetVal = parseFormattedNumber(newTarget);
    if (!newName.trim() || isNaN(targetVal) || targetVal <= 0) {
      showToast ? showToast("Por favor ingresa un nombre y un monto meta válido.", "error") : alert("Por favor ingresa un nombre y un monto meta válido.");
      return;
    }

    const randomColor = ["#6C4CF1", "#FF9142", "#FF6B6B", "#3FCF8E", "#F5B700", "#3EC6E0", "#9C8FD9"][
      Math.floor(Math.random() * 7)
    ];

    const newPocket: Pocket = {
      id: `p-${Date.now()}`,
      name: newName.trim(),
      targetAmount: targetVal,
      savedAmount: 0,
      color: randomColor,
    };

    onSavePocket(newPocket);
    setNewName("");
    setNewTarget("");
    setShowCreateForm(false);
  };

  const handleAddContribution = (pocketId: string) => {
    const contribution = parseFormattedNumber(contributionAmount);
    if (isNaN(contribution) || contribution <= 0) {
      showToast ? showToast("Por favor ingresa un monto de ahorro válido.", "error") : alert("Por favor ingresa un monto de ahorro válido.");
      return;
    }

    onAddMoney(pocketId, contribution, `${contributionDate}T${contributionTime}`);
    setContributionAmount("");
    setContributionDate(new Date().toISOString().split("T")[0]);
    setContributionTime(new Date().toTimeString().slice(0, 5));
    setAddingMoneyId(null);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24" id="pockets-view-container">
      {/* Header with X or back button and title */}
      <div className="flex items-center justify-between" id="pockets-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="pockets-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col font-plus">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus title-underline">Bolsillos de Ahorro</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1">Cumple tus metas paso a paso</span>
          </div>
        </div>

        {/* Top Right add toggle button */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
            showCreateForm ? "bg-[#FF6B6B] text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"
          }`}
          id="toggle-create-pocket-btn"
        >
          {showCreateForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {/* New Pocket Toggleable Form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
            id="create-pocket-form-wrapper"
          >
            <form
              onSubmit={handleCreatePocket}
              className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-5 space-y-4 shadow-sm"
            >
              <h3 className="text-sm font-bold text-[#1D1533] dark:text-white flex items-center space-x-2">
                <FolderPlus className="w-4 h-4 text-[#6C4CF1]" />
                <span>Crear Nuevo Bolsillo</span>
              </h3>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Nombre del Bolsillo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Viaje de fin de año ✈️"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-medium"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Monto Meta ({currency.code})</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="Ej. 10000"
                  value={newTarget}
                  onChange={(e) => setNewTarget(formatNumberWithDots(e.target.value.replace(/\D/g, "")))}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-mono font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 grad-primary text-white rounded-xl text-xs font-bold shadow-md hover:opacity-95 transition"
              >
                Crear Bolsillo
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pockets List */}
      {pockets.length === 0 ? (
        <div
          className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4"
          id="pockets-empty-state"
        >
          <div className="w-16 h-16 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center">
            <PocketIcon className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-[260px]">
            <h4 className="text-sm font-bold text-[#1D1533] dark:text-white title-underline">No tienes bolsillos aún</h4>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              Crea bolsillos de ahorro para separar tu dinero y destinarlo a metas específicas. ¡Comienza haciendo click en el botón "+" arriba!
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col space-y-4 font-plus" id="pockets-list">
          {pockets.map((pocket) => {
            const pct = Math.min(
              100,
              pocket.targetAmount > 0 ? (pocket.savedAmount / pocket.targetAmount) * 100 : 0
            );
            const isCompleted = pct >= 100;
            const isContributing = addingMoneyId === pocket.id;

            return (
              <div
                key={pocket.id}
                className="glass dark:bg-[#1E182D]/40 rounded-[24px] p-5 flex flex-col space-y-4 shadow-apple border-none transition-all active:scale-98"
              >
                {/* Header card info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: `${pocket.color}20`, color: pocket.color }}
                    >
                      <PocketIcon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#1D1533] dark:text-white font-plus">{pocket.name}</span>
                      <span className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5 font-bold font-plus tabular">
                        Meta: {formatMoney(pocket.targetAmount)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span className="text-sm font-black text-[#1D1533] dark:text-white font-plus tabular">
                      {formatMoney(pocket.savedAmount)}
                    </span>
                    <span
                      className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded-full mt-1 font-plus tabular ${
                        isCompleted
                          ? "bg-emerald-50 text-[#3FCF8E]"
                          : "bg-[#EDE7FC] text-[#6C4CF1]"
                      }`}
                    >
                      {pct.toFixed(0)}% completado
                    </span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-1">
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: pocket.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.5 }}
                    />
                  </div>
                </div>

                {/* Contribution controls */}
                <div className="flex flex-col" id={`pcont-${pocket.id}`}>
                  {isContributing ? (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-50 dark:border-[#2D2442] pt-3 mt-2"
                    >
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <div className="relative col-span-2">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-xs">
                            {currency.symbol}
                          </span>
                          <input
                            type="text"
                            placeholder="Monto"
                            autoFocus
                            value={contributionAmount}
                            onChange={(e) => {
                              const val = e.target.value.replace(/\D/g, '');
                              if (val === '') setContributionAmount('');
                              else setContributionAmount(Number(val).toLocaleString());
                            }}
                            className="w-full bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg pl-7 pr-3 py-1.5 text-xs font-semibold text-[#1D1533] dark:text-white focus:outline-hidden font-mono"
                          />
                        </div>
                        <input
                          type="date"
                          value={contributionDate}
                          onChange={(e) => setContributionDate(e.target.value)}
                          className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-2 py-1.5 text-xs font-semibold text-[#1D1533] dark:text-white focus:outline-hidden font-mono"
                        />
                        <input
                          type="time"
                          value={contributionTime}
                          onChange={(e) => setContributionTime(e.target.value)}
                          className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-2 py-1.5 text-xs font-semibold text-[#1D1533] dark:text-white focus:outline-hidden font-mono"
                        />
                        <button
                          onClick={() => handleAddContribution(pocket.id)}
                          className="col-span-2 mt-1 py-2 bg-[#3FCF8E] hover:bg-emerald-400 text-white rounded-xl transition duration-200 active:scale-95 text-xs font-bold flex items-center justify-center space-x-1.5"
                          title="Confirmar"
                        >
                          <Check className="w-4 h-4 stroke-[3px]" />
                          <span>Confirmar Ahorro</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <button
                      onClick={() => setAddingMoneyId(pocket.id)}
                      className="w-full mt-2 py-2.5 border border-[#EDE7FC] dark:border-[#2D2442] hover:border-[#6C4CF1] hover:bg-[#6C4CF1]/5 text-[#6C4CF1] font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition active:scale-99"
                    >
                      <ArrowUpRight className="w-3.5 h-3.5 stroke-[3px]" />
                      <span>Agregar dinero</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
