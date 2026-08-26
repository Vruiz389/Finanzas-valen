import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Bell, Check, X, BellOff, Trash2, ArrowLeft, AlertTriangle } from "lucide-react";
import { AppNotification, Movement, AppSettings, ALL_CURRENCIES } from "../types";
import { getCategoryName } from "./HomeView";
import { formatCurrency } from "../utils";

interface NotificationsViewProps {
  notifications: AppNotification[];
  movements?: Movement[];
  settings?: AppSettings;
  onMarkAsRead: (id: string) => void;
  onDeleteNotification: (id: string) => void;
  onMarkAllAsRead: () => void;
  onBack?: () => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  movements = [],
  settings,
  onMarkAsRead,
  onDeleteNotification,
  onMarkAllAsRead,
  onBack,
}) => {
  const unreadCount = notifications.filter((n) => !n.isRead).length;
  
  // Format money helper
  const currency = settings ? (ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN) : ALL_CURRENCIES.MXN;
  const formatMoney = (amount: number) => {
    return formatCurrency(amount, currency.symbol);
  };

  // Compute unusual spending alerts dynamically
  const unusualAlerts: { categoryId: string; categoryName: string; type: "limit" | "average"; excess: number; percent?: number }[] = [];
  
  if (settings && movements.length > 0) {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();

    const expensesByCategory: Record<string, number> = {};
    movements.forEach((m) => {
      const mDate = new Date(m.date + "T12:00:00");
      if (mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonth && m.type === "gasto") {
        expensesByCategory[m.category] = (expensesByCategory[m.category] || 0) + m.amount;
      }
    });

    const threeMonthsAgoStart = new Date(currentYear, currentMonth - 3, 1);
    const lastMonthEnd = new Date(currentYear, currentMonth, 0, 23, 59, 59);
    const pastMovements = movements.filter((m) => {
      const mDate = new Date(m.date + "T12:00:00");
      return mDate >= threeMonthsAgoStart && mDate <= lastMonthEnd && m.type === "gasto";
    });

    const pastCategoryTotals: Record<string, number> = {};
    pastMovements.forEach((m) => {
      pastCategoryTotals[m.category] = (pastCategoryTotals[m.category] || 0) + m.amount;
    });

    const categoryThreeMonthAverage: Record<string, number> = {};
    Object.entries(pastCategoryTotals).forEach(([cat, sum]) => {
      categoryThreeMonthAverage[cat] = sum / 3;
    });

    const defaultCategoryBudgets: Record<string, number> = {
      comida: 2500,
      transporte: 1200,
      entretenimiento: 1500,
      compras: 2000,
      servicios: 1800,
      salud: 1500,
      deudas: 3000,
      ahorro: 4000,
      otros: 1000,
    };
    const activeCategoryBudgets = settings.categoryBudgets || defaultCategoryBudgets;

    Object.entries(expensesByCategory).forEach(([catId, currentAmount]) => {
      const budgetLimit = activeCategoryBudgets[catId] || defaultCategoryBudgets[catId] || 2000;
      const avgPastAmount = categoryThreeMonthAverage[catId] || 0;

      if (currentAmount > budgetLimit) {
        unusualAlerts.push({
          categoryId: catId,
          categoryName: getCategoryName(catId, "gasto"),
          type: "limit",
          excess: currentAmount - budgetLimit,
        });
      } else if (avgPastAmount > 100 && currentAmount > avgPastAmount * 1.20) {
        const pctIncrease = ((currentAmount - avgPastAmount) / avgPastAmount) * 100;
        unusualAlerts.push({
          categoryId: catId,
          categoryName: getCategoryName(catId, "gasto"),
          type: "average",
          excess: currentAmount - avgPastAmount,
          percent: Math.round(pctIncrease),
        });
      }
    });
  }

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="notifications-view-container">
      {/* Header */}
      <div className="flex items-center justify-between" id="notifications-header">
        <div className="flex items-center space-x-2">
          {onBack && (
            <button
              onClick={onBack}
              className="p-1 text-slate-400 hover:text-slate-600 transition"
              id="notifications-back"
            >
              <X className="w-6 h-6" />
            </button>
          )}
          <div className="flex flex-col">
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Notificaciones</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium font-plus">Mantente al tanto de tus finanzas</span>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllAsRead}
            className="text-[10px] font-extrabold text-[#6C4CF1] bg-[#EDE7FC] px-3 py-1.5 rounded-full hover:bg-violet-100 transition active:scale-95"
            id="mark-all-read-btn"
          >
            Marcar leídas
          </button>
        )}
      </div>

      {/* List */}
      <div className="space-y-3" id="notifications-list">
        
        {/* UNUSUAL SPENDING ALERTS */}
        {unusualAlerts.length > 0 && (
          <div className="flex flex-col space-y-3 mb-4">
            {unusualAlerts.map((alert, index) => (
              <div
                key={`unusual-${index}`}
                className="bg-red-50 dark:bg-red-950/20 border border-red-200/60 dark:border-red-900/30 rounded-2xl p-4 flex items-start space-x-3 text-red-950 dark:text-red-200"
              >
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div className="flex-1 space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider">Gasto Inusual: {alert.categoryName}</h4>
                  <p className="text-xs font-medium leading-relaxed text-red-900 dark:text-red-300">
                    {alert.type === "limit" ? (
                      <>Excediste el presupuesto asignado de esta categoría por <strong className="font-extrabold">{formatMoney(alert.excess)}</strong>.</>
                    ) : (
                      <>Tu gasto aumentó un <strong className="font-extrabold">{alert.percent}%</strong> comparado con el promedio de los últimos 3 meses (exceso de {formatMoney(alert.excess)}).</>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {notifications.length === 0 && unusualAlerts.length === 0 ? (
          <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-10 flex flex-col items-center justify-center text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-[#251D38] text-slate-400 flex items-center justify-center">
              <BellOff className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">Bandeja vacía</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-[240px] mx-auto">
                No tienes ninguna notificación nueva en este momento. ¡Todo al día!
              </p>
            </div>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {notifications.map((n) => {
              const accentColor =
                n.type === "alert"
                  ? "bg-[#FF6B6B]"
                  : n.type === "success"
                  ? "bg-[#3FCF8E]"
                  : n.type === "tip"
                  ? "bg-[#FF9142]"
                  : "bg-[#6C4CF1]";

              return (
                <motion.div
                  key={n.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  className={`border rounded-2xl p-4 flex items-start space-x-3 transition duration-200 cursor-pointer ${
                    n.isRead
                      ? "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] opacity-70"
                      : "bg-[#EDE7FC]/25 border-[#EDE7FC] dark:border-[#2D2442] shadow-xs"
                  }`}
                  onClick={() => !n.isRead && onMarkAsRead(n.id)}
                  id={`notification-card-${n.id}`}
                >
                  {/* Status Indicator Dot */}
                  <div className="relative pt-1 shrink-0">
                    <span className={`w-2.5 h-2.5 rounded-full block ${accentColor}`} />
                    {!n.isRead && (
                      <span className="absolute top-1 left-0 w-2.5 h-2.5 rounded-full bg-indigo-400 animate-ping" />
                    )}
                  </div>

                  {/* Message body */}
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-start">
                      <h4 className={`text-xs font-black ${n.isRead ? "text-slate-700" : "text-[#1D1533] dark:text-white"}`}>
                        {n.title}
                      </h4>
                      <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] font-semibold font-mono whitespace-nowrap pl-2">
                        {n.date}
                      </span>
                    </div>
                    <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-medium leading-relaxed">{n.message}</p>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex flex-col space-y-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => onDeleteNotification(n.id)}
                      className="p-1 text-slate-300 hover:text-[#FF6B6B] transition active:scale-90"
                      title="Eliminar notificación"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};
