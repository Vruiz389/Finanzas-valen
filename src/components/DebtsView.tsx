import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { CreditCard, Plus, X, Landmark, TrendingDown, CheckCircle, Calendar, AlertCircle } from "lucide-react";
import { Debt, AppSettings, ALL_CURRENCIES } from "../types";
import { db } from "../db";
import { formatCurrency, formatNumberWithDots, parseFormattedNumber } from "../utils";

interface DebtsViewProps {
  debts: Debt[];
  settings: AppSettings;
  onSaveDebt: (debt: Debt) => void;
  onPayDebt: (id: string, amount: number, date: string) => void;
  onDeleteDebt: (id: string) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const DebtsView: React.FC<DebtsViewProps> = ({
  debts,
  settings,
  onSaveDebt,
  onPayDebt,
  onDeleteDebt,
  onBack,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Form to create a new debt
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newType, setNewType] = useState<"tarjeta" | "prestamo" | "otro">("tarjeta");
  const [newLimit, setNewLimit] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [newDueDate, setNewDueDate] = useState("");

  // Abono payment state
  const [payingDebtId, setPayingDebtId] = useState<string | null>(null);
  const [payAmount, setPayAmount] = useState("");
  const [payDate, setPayDate] = useState(new Date().toISOString().split("T")[0]);
  const [payTime, setPayTime] = useState(new Date().toTimeString().slice(0, 5));

  // Calculate overall metrics
  const totalLimit = debts.reduce((sum, d) => sum + d.totalAmount, 0);
  const totalBalance = debts.reduce((sum, d) => sum + d.currentBalance, 0);
  const availableCredit = totalLimit - totalBalance;
  const usagePercent = totalLimit > 0 ? (totalBalance / totalLimit) * 100 : 0;

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const handleCreateDebt = (e: React.FormEvent) => {
    e.preventDefault();
    const limitVal = parseFormattedNumber(newLimit);
    const balanceVal = parseFormattedNumber(newBalance) || 0;

    if (!newName.trim() || isNaN(limitVal) || limitVal <= 0 || !newDueDate) {
      showToast ? showToast("Por favor ingresa un nombre, límite y fecha de vencimiento válidos.", "error") : alert("Por favor ingresa un nombre, límite y fecha de vencimiento válidos.");
      return;
    }

    if (balanceVal > limitVal) {
      showToast ? showToast("El saldo actual no puede superar el límite total.", "error") : alert("El saldo actual no puede superar el límite total.");
      return;
    }

    const randomColors = ["#6C4CF1", "#FF9142", "#FF6B6B", "#3FCF8E", "#3EC6E0"];
    const randomColor = randomColors[Math.floor(Math.random() * randomColors.length)];

    const newDebt: Debt = {
      id: `d-${Date.now()}`,
      name: newName.trim(),
      type: newType,
      totalAmount: limitVal,
      currentBalance: balanceVal,
      dueDate: newDueDate,
      color: randomColor,
    };

    onSaveDebt(newDebt);
    setNewName("");
    setNewLimit("");
    setNewBalance("");
    setNewDueDate("");
    setShowCreateForm(false);
  };

  const handlePayDebtSubmit = (debtId: string) => {
    const amountVal = parseFormattedNumber(payAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      showToast ? showToast("Por favor ingresa un monto válido para pagar.", "error") : alert("Por favor ingresa un monto válido para pagar.");
      return;
    }

    onPayDebt(debtId, amountVal, `${payDate}T${payTime}`);
    setPayAmount("");
    setPayDate(new Date().toISOString().split("T")[0]);
    setPayTime(new Date().toTimeString().slice(0, 5));
    setPayingDebtId(null);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="debts-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="debts-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="debts-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus title-underline">Deudas y Tarjetas</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium">Lleva el control de tus saldos pasivos</span>
          </div>
        </div>

        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
            showCreateForm ? "bg-[#FF6B6B] text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"
          }`}
          id="toggle-create-debt-btn"
        >
          {showCreateForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {/* Summary Widget */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-sm space-y-4" id="debts-summary-card">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col space-y-0.5">
            <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Deuda Total Ocupada</span>
            <span className="text-xl font-black text-[#FF6B6B] tabular leading-tight">{formatMoney(totalBalance)}</span>
          </div>
          <div className="flex flex-col space-y-0.5">
            <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Cupo Disponible</span>
            <span className="text-xl font-black text-[#3FCF8E] tabular leading-tight">{formatMoney(availableCredit)}</span>
          </div>
        </div>

        {/* Progress Bar of Credit Usage */}
        <div className="space-y-1">
          <div className="flex justify-between text-[10px] text-slate-400 font-bold">
            <span>Uso de línea de crédito</span>
            <span className="tabular">{usagePercent.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-[#EDE7FC] h-3 rounded-full overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#FF6B6B] to-[#FF9142] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, usagePercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Toggleable form for creating debt */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
            id="create-debt-form"
          >
            <form onSubmit={handleCreateDebt} className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-5 space-y-3 shadow-sm">
              <h3 className="text-xs font-bold text-slate-800 flex items-center space-x-1.5 pb-1 border-b border-slate-50">
                <CreditCard className="w-4 h-4 text-[#6C4CF1]" />
                <span>Agregar nueva obligación financiera</span>
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Nombre u Entidad</label>
                  <input
                    type="text"
                    required
                    placeholder="Visa Bancolombia, etc."
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1]"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Tipo</label>
                  <select
                    value={newType}
                    onChange={(e: any) => setNewType(e.target.value)}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] h-8"
                  >
                    <option value="tarjeta">Tarjeta de Crédito</option>
                    <option value="prestamo">Préstamo / Crédito</option>
                    <option value="otro">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Límite / Cupo Total</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="Ej. 5000000"
                    value={newLimit}
                    onChange={(e) => setNewLimit(formatNumberWithDots(e.target.value.replace(/\D/g, "")))}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold tabular"
                  />
                </div>

                <div className="flex flex-col space-y-1">
                  <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Saldo Ocupado / Deuda</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Ej. 1200000"
                    value={newBalance}
                    onChange={(e) => setNewBalance(formatNumberWithDots(e.target.value.replace(/\D/g, "")))}
                    className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-semibold tabular"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Día de Corte / Vencimiento</label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3 py-2 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] h-8"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#6C4CF1] text-white rounded-xl text-xs font-bold shadow-md hover:bg-opacity-95 transition"
              >
                Crear Obligación
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List of Debts */}
      <div className="space-y-3.5" id="debts-list">
        {debts.length === 0 ? (
          <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center text-xl">
              💳
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">No registras deudas pendientes</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px] mx-auto">
                ¡Felicidades! Mantener tus deudas en cero es excelente para tu salud financiera.
              </p>
            </div>
          </div>
        ) : (
          debts.map((debt) => {
            const isPayingThis = payingDebtId === debt.id;
            const debtUsage = debt.totalAmount > 0 ? (debt.currentBalance / debt.totalAmount) * 100 : 0;

            return (
              <div
                key={debt.id}
                className="glass dark:bg-[#1E182D]/40 rounded-[24px] p-4 flex flex-col space-y-3 shadow-apple border-none transition-all active:scale-98"
              >
                {/* Header of Item */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: debt.color }}
                    >
                      {debt.type === "tarjeta" ? <CreditCard className="w-5 h-5" /> : <Landmark className="w-5 h-5" />}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#1D1533] dark:text-white">{debt.name}</h4>
                      <span className="text-[10px] text-slate-400 capitalize font-medium">{debt.type}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-xs font-extrabold text-[#FF6B6B] tabular block">{formatMoney(debt.currentBalance)}</span>
                    <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] font-semibold block">Límite {formatMoney(debt.totalAmount)}</span>
                  </div>
                </div>

                {/* mini progress line */}
                <div className="w-full bg-slate-50 dark:bg-[#251D38] h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ backgroundColor: debt.color, width: `${Math.min(100, debtUsage)}%` }}
                  />
                </div>

                {/* Info footer */}
                <div className="flex justify-between items-center text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#6C4CF1]" />
                    Vence: {debt.dueDate}
                  </span>

                  <div className="flex items-center space-x-2">
                    {debt.currentBalance > 0 && (
                      <button
                        onClick={() => {
                          setPayingDebtId(isPayingThis ? null : debt.id);
                          setPayAmount("");
                        }}
                        className="px-3 py-1 bg-violet-50 text-[#6C4CF1] rounded-lg hover:bg-violet-100 transition active:scale-95 text-[10px] font-extrabold"
                      >
                        {isPayingThis ? "Cerrar" : "Abonar"}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        if (confirm("¿Estás seguro de eliminar esta obligación de tu historial?")) {
                          onDeleteDebt(debt.id);
                        }
                      }}
                      className="p-1 text-slate-300 hover:text-red-500 transition"
                      title="Eliminar de la app"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Pay Input Form Slide */}
                <AnimatePresence>
                  {isPayingThis && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-50 pt-3 mt-1 flex items-center space-x-2"
                    >
                      <div className="grid grid-cols-2 gap-2 w-full">
                        <input
                          type="text"
                          placeholder="Monto de abono"
                          value={payAmount}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '');
                            if (val === '') setPayAmount('');
                            else setPayAmount(Number(val).toLocaleString());
                          }}
                          className="col-span-2 bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-3 py-1.5 text-xs text-[#1D1533] dark:text-white outline-hidden focus:bg-white dark:bg-[#1E182D] font-semibold"
                          max={debt.currentBalance}
                        />
                        <input
                          type="date"
                          value={payDate}
                          onChange={(e) => setPayDate(e.target.value)}
                          className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-2 py-1.5 text-xs text-[#1D1533] dark:text-white outline-hidden focus:bg-white dark:bg-[#1E182D] font-semibold"
                        />
                        <input
                          type="time"
                          value={payTime}
                          onChange={(e) => setPayTime(e.target.value)}
                          className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg px-2 py-1.5 text-xs text-[#1D1533] dark:text-white outline-hidden focus:bg-white dark:bg-[#1E182D] font-semibold"
                        />
                        <button
                          onClick={() => handlePayDebtSubmit(debt.id)}
                          className="col-span-2 px-4 py-1.5 bg-[#3FCF8E] text-white font-extrabold rounded-lg text-xs transition active:scale-95 flex items-center justify-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Confirmar</span>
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
