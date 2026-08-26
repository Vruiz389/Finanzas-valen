import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Users, Plus, X, ArrowUpRight, ArrowDownLeft, CheckCircle2, DollarSign, Handshake, Calendar } from "lucide-react";
import { Movement, AppSettings, ALL_CURRENCIES } from "../types";
import { db } from "../db";
import { formatCurrency } from "../utils";

interface SharedViewProps {
  movements: Movement[];
  settings: AppSettings;
  onNavigateTo?: (tab: string) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const SharedView: React.FC<SharedViewProps> = ({
  movements,
  settings,
  onNavigateTo,
  onBack,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;
  const [settlingPerson, setSettlingPerson] = useState<string | null>(null);
  const [settleAmount, setSettleAmount] = useState("");

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  // 1. Calculate balances per person
  // positive means they owe the user (Te deben)
  // negative means the user owes them (Debes)
  const balances: Record<string, number> = {};

  // Filter movements that have split details
  const sharedMovements = movements.filter((m) => m.splitWith && m.splitWith.length > 0);

  sharedMovements.forEach((m) => {
    const splits = m.splitWith || [];
    const type = m.splitType || "me_deben"; // Default "me_deben" means others owe user

    splits.forEach((s) => {
      const name = s.personName.trim();
      if (!name) return;

      if (type === "me_deben") {
        // They owe the user (positive for user)
        balances[name] = (balances[name] || 0) + s.amount;
      } else {
        // User owes them (negative for user)
        balances[name] = (balances[name] || 0) - s.amount;
      }
    });
  });

  // Calculate totals
  let totalTeDeben = 0;
  let totalDebes = 0;

  Object.entries(balances).forEach(([name, bal]) => {
    if (bal > 0) {
      totalTeDeben += bal;
    } else if (bal < 0) {
      totalDebes += Math.abs(bal);
    }
  });

  const netBalance = totalTeDeben - totalDebes;

  // Handle settling a balance with someone
  const handleSettleSubmit = (personName: string) => {
    const amountVal = parseFloat(settleAmount);
    if (isNaN(amountVal) || amountVal <= 0) {
      showToast ? showToast("Por favor ingresa un monto válido para liquidar.", "error") : alert("Por favor ingresa un monto válido para liquidar.");
      return;
    }

    const currentBal = balances[personName] || 0;
    const isTeDeben = currentBal > 0;

    // To settle, we log a counter movement (an income or expense) that has a split with this person
    const todayStr = new Date().toISOString().split("T")[0];
    const newMovement: Movement = {
      id: `m-settle-${Date.now()}`,
      type: isTeDeben ? "ingreso" : "gasto",
      merchant: `Liquidación: ${personName}`,
      amount: amountVal,
      category: isTeDeben ? "otros" : "deudas",
      date: todayStr,
      splitWith: [{ personName, amount: amountVal }],
      splitType: isTeDeben ? "debo" : "me_deben", // Reverse type to offset balance
    };

    db.saveMovement(newMovement);
    
    // Auto add notification of success
    db.addNotification({
      title: "🤝 Balance Liquidado",
      message: `Se registró un pago de $${amountVal.toLocaleString("es-MX")} con ${personName}. El balance ha sido actualizado.`,
      type: "success",
    });

    setSettleAmount("");
    setSettlingPerson(null);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="shared-view-container">
      {/* Header */}
      <div className="flex items-center justify-between animate-fade-in" id="shared-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="shared-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Gastos Compartidos</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium">Divide cuentas y gestiona deudas grupales</span>
          </div>
        </div>
        <div className="w-10 h-10 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center shadow-xs">
          <Users className="w-5 h-5" />
        </div>
      </div>

      {/* Aggregate Balance Cards */}
      <div className="grid grid-cols-2 gap-4 animate-scale-up" id="shared-summary-widgets">
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-4.5 shadow-sm flex flex-col space-y-1">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider flex items-center gap-1">
            <ArrowDownLeft className="w-3.5 h-3.5 text-[#3FCF8E]" />
            Te Deben
          </span>
          <span className="text-lg font-black text-[#3FCF8E] tabular leading-tight">{formatMoney(totalTeDeben)}</span>
        </div>

        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-4.5 shadow-sm flex flex-col space-y-1">
          <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FF6B6B]" />
            Debes
          </span>
          <span className="text-lg font-black text-[#FF6B6B] tabular leading-tight">{formatMoney(totalDebes)}</span>
        </div>
      </div>

      {/* Net Balance Status Banner */}
      <div className={`p-4 rounded-2xl flex items-center space-x-3 border ${
        netBalance > 0
          ? "bg-emerald-50/50 border-emerald-100 text-emerald-800"
          : netBalance < 0
          ? "bg-red-50/50 border-red-100 text-red-800"
          : "bg-slate-50 dark:bg-[#251D38] border-slate-100 text-slate-600"
      }`} id="shared-net-banner">
        <Handshake className="w-5 h-5 shrink-0" />
        <p className="text-xs font-semibold leading-relaxed">
          {netBalance > 0 ? (
            <>Tienes un saldo neto a favor de <strong className="font-extrabold">{formatMoney(netBalance)}</strong>.</>
          ) : netBalance < 0 ? (
            <>Debes un saldo neto de <strong className="font-extrabold">{formatMoney(Math.abs(netBalance))}</strong> en total.</>
          ) : (
            <>Estás completamente al día con tus amigos. ¡Excelente!</>
          )}
        </p>
      </div>

      {/* Balances list per person */}
      <div className="flex flex-col space-y-3" id="shared-balances-list">
        <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white">Saldos por Persona</h3>
        
        {Object.keys(balances).length === 0 ? (
          <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-8 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center text-lg">
              👥
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">No hay gastos compartidos</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px] mx-auto">
                Al agregar un gasto, marca la opción "Dividir con alguien" para llevar el control aquí.
              </p>
            </div>
          </div>
        ) : (
          Object.entries(balances).map(([name, bal]) => {
            if (Math.abs(bal) < 0.01) return null; // Avoid showing settled 0.00 balances
            
            const isPayingThis = settlingPerson === name;
            const owesUser = bal > 0;
            const absoluteBal = Math.abs(bal);

            return (
              <div
                key={name}
                className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-3 shadow-xs hover:border-[#EDE7FC] dark:border-[#2D2442]/70 transition"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 rounded-full bg-indigo-50 text-[#6C4CF1] font-bold flex items-center justify-center text-sm">
                      {name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-[#1D1533] dark:text-white">{name}</h4>
                      <span className={`text-[10px] font-bold ${owesUser ? "text-[#3FCF8E]" : "text-[#FF6B6B]"}`}>
                        {owesUser ? "Te debe" : "Le debes"}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex items-center space-x-3">
                    <span className={`text-xs font-black tabular ${owesUser ? "text-[#3FCF8E]" : "text-[#FF6B6B]"}`}>
                      {formatMoney(absoluteBal)}
                    </span>
                    <button
                      onClick={() => {
                        setSettlingPerson(isPayingThis ? null : name);
                        setSettleAmount(String(absoluteBal));
                      }}
                      className="px-3 py-1 bg-violet-50 text-[#6C4CF1] rounded-lg hover:bg-violet-100 transition active:scale-95 text-[10px] font-extrabold"
                    >
                      {isPayingThis ? "Cerrar" : "Liquidar"}
                    </button>
                  </div>
                </div>

                {/* Settle Form slider */}
                <AnimatePresence>
                  {isPayingThis && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-slate-50 pt-3 mt-1 flex items-center space-x-2"
                    >
                      <div className="relative flex-1">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-[10px] font-bold">
                          {currency.symbol}
                        </span>
                        <input
                          type="number"
                          placeholder="Monto pagado"
                          value={settleAmount}
                          onChange={(e) => setSettleAmount(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-lg pl-6 pr-3 py-1.5 text-xs text-[#1D1533] dark:text-white outline-hidden focus:bg-white dark:bg-[#1E182D] font-semibold"
                          max={absoluteBal}
                        />
                      </div>
                      <button
                        onClick={() => handleSettleSubmit(name)}
                        className="px-4 py-1.5 bg-[#3FCF8E] text-white font-extrabold rounded-lg text-xs transition active:scale-95 flex items-center space-x-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Saldar</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })
        )}
      </div>

      {/* History of shared movements */}
      <div className="flex flex-col space-y-3" id="shared-history-section">
        <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white">Historial Compartido</h3>
        <div className="space-y-3" id="shared-movements-list">
          {sharedMovements.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4 bg-slate-50 dark:bg-[#251D38] rounded-2xl border border-dashed border-slate-100">
              No hay transacciones divididas registradas aún.
            </p>
          ) : (
            sharedMovements.map((m) => {
              const isOwed = m.splitType === "me_deben";
              return (
                <div
                  key={m.id}
                  className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-4 flex flex-col space-y-2 shadow-xs"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-50/50 text-[#6C4CF1] flex items-center justify-center text-xs">
                        🤝
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-[#1D1533] dark:text-white">{m.merchant}</h4>
                        <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                          <Calendar className="w-3 h-3 text-[#6C4CF1]" />
                          {m.date}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-extrabold text-[#1D1533] dark:text-white block">
                        {formatMoney(m.amount)}
                      </span>
                      <span className={`text-[9px] font-bold ${isOwed ? "text-emerald-500" : "text-red-500"}`}>
                        {isOwed ? "Pagué yo (me deben)" : "Pagó otro (debo)"}
                      </span>
                    </div>
                  </div>

                  {/* Divided Breakdown list inside card */}
                  <div className="bg-slate-50 dark:bg-[#251D38]/50 p-2.5 rounded-xl border border-slate-100/50 mt-1.5">
                    <span className="text-[9px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider block mb-1">Distribución del Gasto:</span>
                    <div className="space-y-1">
                      {m.splitWith?.map((s, index) => (
                        <div key={index} className="flex justify-between items-center text-[10px] text-[#7A7191] dark:text-[#A89FBF] font-medium">
                          <span>{s.personName}</span>
                          <span className="tabular font-semibold">{formatMoney(s.amount)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
