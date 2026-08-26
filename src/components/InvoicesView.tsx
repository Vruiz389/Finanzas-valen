import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Receipt, Plus, X, Calendar, CheckCircle2, AlertCircle, Clock, FilePlus2 } from "lucide-react";
import { Invoice, AppSettings, ALL_CURRENCIES } from "../types";
import { formatCurrency } from "../utils";

interface InvoicesViewProps {
  invoices: Invoice[];
  settings: AppSettings;
  onSaveInvoice: (invoice: Invoice) => void;
  onPayInvoice: (id: string) => void;
  onBack?: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const InvoicesView: React.FC<InvoicesViewProps> = ({
  invoices,
  settings,
  onSaveInvoice,
  onPayInvoice,
  onBack,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // State to show/hide the addition form
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newAmount, setNewAmount] = useState("");
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().split("T")[0]);

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const amountVal = parseFloat(newAmount);
    if (!newName.trim() || isNaN(amountVal) || amountVal <= 0 || !newDueDate) {
      showToast ? showToast("Por favor ingresa un nombre, monto y fecha de vencimiento válidos.", "error") : alert("Por favor ingresa un nombre, monto y fecha de vencimiento válidos.");
      return;
    }

    const newInv: Invoice = {
      id: `i-${Date.now()}`,
      name: newName.trim(),
      amount: amountVal,
      dueDate: newDueDate,
      status: "pendiente", // Will calculate as pending or overdue in db automatically
    };

    onSaveInvoice(newInv);
    setNewName("");
    setNewAmount("");
    setNewDueDate(new Date().toISOString().split("T")[0]);
    setShowCreateForm(false);
  };

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="invoices-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="invoices-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="invoices-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col font-plus">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Control de Facturas</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium">Sigue el rastro de tus recibos recurrentes</span>
          </div>
        </div>

        {/* Top Add toggle */}
        <button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className={`w-10 h-10 rounded-full flex items-center justify-center transition shadow-sm ${
            showCreateForm ? "bg-[#FF6B6B] text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"
          }`}
          id="toggle-create-invoice-btn"
        >
          {showCreateForm ? <X className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
        </button>
      </div>

      {/* Creation form */}
      <AnimatePresence>
        {showCreateForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
            id="create-invoice-form-wrapper"
          >
            <form
              onSubmit={handleCreateInvoice}
              className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-5 space-y-4 shadow-app"
            >
              <h3 className="text-sm font-bold text-[#1D1533] dark:text-white flex items-center space-x-2">
                <FilePlus2 className="w-4 h-4 text-[#FF9142]" />
                <span className="font-plus">Agregar Nueva Factura</span>
              </h3>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Nombre del servicio / recibo</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Plan Telefónico Celular, Electricidad"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-medium"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Monto ({currency.code})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.1"
                  placeholder="Ej. 450"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-mono font-semibold"
                />
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF]">Fecha límite de pago (Vencimiento)</label>
                <input
                  type="date"
                  required
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl px-3.5 py-2.5 text-xs text-[#1D1533] dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] font-mono font-semibold"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 grad-primary text-white rounded-xl text-xs font-bold shadow-md hover:opacity-95 transition"
              >
                Agregar Factura
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invoices List */}
      {invoices.length === 0 ? (
        <div
          className="bg-white dark:bg-[#1E182D] border border-dashed border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4"
          id="invoices-empty-state"
        >
          <div className="w-16 h-16 rounded-full bg-[#EDE7FC] text-[#FF9142] flex items-center justify-center">
            <Receipt className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-[260px]">
            <h4 className="text-sm font-bold text-[#1D1533] dark:text-white">No hay facturas registradas</h4>
            <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
              Lleva el control de tus suscripciones y servicios. Registra cuándo vencen para evitar recargos o suspensiones de servicios.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col space-y-3 font-plus" id="invoices-list">
          {invoices.map((inv) => {
            const isPaid = inv.status === "pagada";
            const isOverdue = inv.status === "vencida";

            return (
              <div
                key={inv.id}
                className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app flex flex-col space-y-3.5 hover:border-[#EDE7FC] dark:border-[#2D2442]/70 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isPaid
                          ? "bg-emerald-50 text-[#3FCF8E]"
                          : isOverdue
                          ? "bg-red-50 text-[#FF6B6B]"
                          : "bg-amber-50 text-[#FF9142]"
                      }`}
                    >
                      <Receipt className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#1D1533] dark:text-white font-plus">{inv.name}</span>
                      <div className="flex items-center space-x-1.5 mt-0.5 font-plus">
                        <Calendar className="w-3.5 h-3.5 text-[#7A7191] dark:text-[#A89FBF]" />
                        <span className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] font-bold font-plus tabular">
                          Vence: {inv.dueDate}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="text-sm font-black text-[#1D1533] dark:text-white font-plus tabular">
                      {formatMoney(inv.amount)}
                    </span>

                    {/* Badge */}
                    <span
                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full mt-1.5 font-plus tabular ${
                        isPaid
                          ? "bg-emerald-50 text-[#3FCF8E]"
                          : isOverdue
                          ? "bg-red-50 text-[#FF6B6B]"
                          : "bg-amber-50 text-[#FF9142]"
                      }`}
                    >
                      {isPaid ? "Pagada" : isOverdue ? "Vencida" : "Pendiente"}
                    </span>
                  </div>
                </div>

                {/* Mark as paid button */}
                {!isPaid && (
                  <button
                    onClick={() => onPayInvoice(inv.id)}
                    className="w-full py-2.5 bg-slate-50 dark:bg-[#251D38] hover:bg-[#3FCF8E]/5 border border-[#EDE7FC] dark:border-[#2D2442] hover:border-[#3FCF8E] text-[#7A7191] dark:text-[#A89FBF] hover:text-[#3FCF8E] font-bold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition active:scale-99"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 stroke-[2px]" />
                    <span>Marcar como pagada</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
