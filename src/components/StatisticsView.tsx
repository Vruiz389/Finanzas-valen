import React, { useState } from "react";
import { motion } from "motion/react";
import { PieChart, List, Sparkles, TrendingDown, ArrowDownRight } from "lucide-react";
import { Movement, CATEGORIES_GASTO, ALL_CURRENCIES, AppSettings } from "../types";
import { getCategoryColor, getCategoryIcon, getCategoryName } from "./HomeView";
import { formatCurrency } from "../utils";

interface StatisticsViewProps {
  movements: Movement[];
  settings: AppSettings;
}

export const StatisticsView: React.FC<StatisticsViewProps> = ({ movements, settings }) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;
  const [activeTab, setActiveTab] = useState<"mes" | "todo">("mes");

  // Get current date context
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Filter movements
  const expenses = movements.filter((m) => {
    if (m.type !== "gasto") return false;
    if (activeTab === "mes") {
      const mDate = new Date(m.date + "T12:00:00");
      return mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonth;
    }
    return true;
  });

  const totalExpense = expenses.reduce((sum, m) => sum + m.amount, 0);

  // --- FEATURE 7: MONTH-OVER-MONTH CALCULATIONS ---
  const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const prevYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  const prevMonthExpenses = movements.filter((m) => {
    const mDate = new Date(m.date + "T12:00:00");
    return mDate.getFullYear() === prevYear && mDate.getMonth() === prevMonth && m.type === "gasto";
  });

  const prevMonthTotal = prevMonthExpenses.reduce((sum, m) => sum + m.amount, 0);
  const diffAmount = totalExpense - prevMonthTotal;
  const percentageDiff = prevMonthTotal > 0 ? (diffAmount / prevMonthTotal) * 100 : 0;

  // Max value for scaling comparative bars (minimum 1000 to avoid division by zero)
  const maxComparisonVal = Math.max(1000, totalExpense, prevMonthTotal);
  const currentBarWidth = (totalExpense / maxComparisonVal) * 100;
  const prevBarWidth = (prevMonthTotal / maxComparisonVal) * 100;

  // Group by category
  const categoryTotals: Record<string, number> = {};
  expenses.forEach((m) => {
    categoryTotals[m.category] = (categoryTotals[m.category] || 0) + m.amount;
  });

  // Convert to array and sort high to low
  const sortedStats = Object.entries(categoryTotals)
    .map(([catId, amount]) => {
      const pct = totalExpense > 0 ? (amount / totalExpense) * 100 : 0;
      return {
        id: catId,
        name: getCategoryName(catId, "gasto"),
        amount,
        percentage: pct,
        color: getCategoryColor(catId, "gasto"),
      };
    })
    .sort((a, b) => b.amount - a.amount);

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  // SVG Donut Calculations
  const radius = 50;
  const strokeWidth = 14;
  const circumference = 2 * Math.PI * radius; // ~314.16

  let accumulatedPercent = 0;

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="statistics-view-container">
      {/* Header */}
      <div className="flex flex-col">
        <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus title-underline">Estadísticas de Gastos</h2>
        <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1">Análisis visual de tus egresos</span>
      </div>

      {/* Period Selector (Segmented control) */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-2xl p-1 flex shadow-app" id="stats-period-selector">
        <button
          onClick={() => setActiveTab("mes")}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "mes" ? "bg-[#EDE7FC] text-[#6C4CF1]" : "text-[#7A7191] dark:text-[#A89FBF] hover:text-[#1D1533] dark:text-white"
          }`}
          id="stats-tab-mes"
        >
          Este Mes
        </button>
        <button
          onClick={() => setActiveTab("todo")}
          className={`flex-1 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === "todo" ? "bg-[#EDE7FC] text-[#6C4CF1]" : "text-[#7A7191] dark:text-[#A89FBF] hover:text-[#1D1533] dark:text-white"
          }`}
          id="stats-tab-todo"
        >
          Histórico Total
        </button>
      </div>

      {expenses.length === 0 ? (
        <div
          className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-12 text-center flex flex-col items-center justify-center space-y-4"
          id="stats-empty-state"
        >
          <div className="w-16 h-16 rounded-full bg-[#EDE7FC] text-[#6C4CF1] flex items-center justify-center">
            <PieChart className="w-8 h-8" />
          </div>
          <div className="space-y-1.5 max-w-[260px]">
            <h4 className="text-sm font-bold text-[#1D1533] dark:text-white">Sin datos suficientes</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              No tienes ningún gasto registrado en este período para generar estadísticas. ¡Agrega tus consumos para analizarlos!
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Donut Chart visualizer */}
          <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 flex flex-col items-center justify-center shadow-app relative" id="donut-chart-card">
            {/* SVG Canvas */}
            <div className="relative w-48 h-48 flex items-center justify-center" id="donut-svg-wrapper">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                {/* Empty base circle */}
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="transparent"
                  stroke="#EDE9FC"
                  strokeWidth={strokeWidth}
                />

                {/* Slices circle overlay */}
                {sortedStats.map((item) => {
                  const strokeDasharray = `${circumference}`;
                  // Offset from top starting point
                  const strokeDashoffset = circumference - (item.percentage / 100) * circumference;
                  const currentRotationOffset = (accumulatedPercent / 100) * circumference;
                  accumulatedPercent += item.percentage;

                  return (
                    <circle
                      key={item.id}
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke={item.color}
                      strokeWidth={strokeWidth}
                      strokeDasharray={strokeDasharray}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap={item.percentage > 4 ? "round" : "butt"} // Avoid rounding overlaps if extremely tiny slice
                      style={{
                        transformOrigin: "60px 60px",
                        transform: `rotate(${(currentRotationOffset / circumference) * 360}deg)`,
                        transition: "stroke-dashoffset 0.5s ease-in-out",
                      }}
                    />
                  );
                })}
              </svg>

              {/* Inner Circle stats label */}
              <div className="absolute flex flex-col items-center text-center">
                <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Total</span>
                <span className="text-lg font-extrabold text-[#1D1533] dark:text-white font-plus tabular mt-0.5 select-all">
                  {formatMoney(totalExpense)}
                </span>
                <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">
                  {expenses.length} {expenses.length === 1 ? "gasto" : "gastos"}
                </span>
              </div>
            </div>

            {/* Micro Category Legend dots */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-6 w-full border-t border-[#EDE7FC] dark:border-[#2D2442] pt-5" id="stats-legend">
              {sortedStats.map((item) => (
                <div key={item.id} className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="text-xs font-bold text-[#7A7191] dark:text-[#A89FBF] truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* FEATURE 7: MO-OVER-MO CHART */}
          <div className="glass shadow-apple rounded-3xl p-5 flex flex-col space-y-4 animate-fade-in border-none" id="mom-comparison-card">
            <div className="flex flex-col">
              <h3 className="text-xs font-black text-[#1D1533] dark:text-white uppercase tracking-wider title-underline">Comparativa Mes a Mes</h3>
              <span className="text-[10px] text-slate-400 font-semibold">Gasto total actual vs mes anterior</span>
            </div>

            <div className="space-y-3.5">
              {/* Previous Month Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs text-slate-500 font-bold">
                  <span className="capitalize">Mes Anterior ({new Date(prevYear, prevMonth).toLocaleString("es-ES", { month: "short" })})</span>
                  <span className="tabular">{formatMoney(prevMonthTotal)}</span>
                </div>
                <div className="w-full bg-[#F4F1FB] dark:bg-[#15101E] h-3.5 rounded-full overflow-hidden">
                  <motion.div
                    className="bg-[#A490F3] h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${prevBarWidth}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>

              {/* Current Month Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs text-[#1D1533] dark:text-white font-black">
                  <span className="capitalize">Mes Actual ({new Date().toLocaleString("es-ES", { month: "short" })})</span>
                  <span className="tabular">{formatMoney(totalExpense)}</span>
                </div>
                <div className="w-full bg-[#F4F1FB] dark:bg-[#15101E] h-3.5 rounded-full overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${diffAmount > 0 ? "bg-amber-500" : "bg-[#6C4CF1]"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${currentBarWidth}%` }}
                    transition={{ duration: 0.8 }}
                  />
                </div>
              </div>
            </div>

            {/* Explanatory feedback text badge */}
            <div className={`p-3 rounded-2xl text-xs font-semibold flex items-start gap-2 ${
              diffAmount > 0
                ? "bg-red-50 text-red-900 border border-red-150"
                : diffAmount < 0
                ? "bg-[#3FCF8E]/10 text-emerald-900 border border-[#3FCF8E]/20"
                : "bg-slate-50 dark:bg-[#251D38] text-slate-700 border border-slate-100"
            }`}>
              <span className="text-sm shrink-0 mt-0.5">{diffAmount > 0 ? "📈" : diffAmount < 0 ? "🎉" : "⚖️"}</span>
              <p className="leading-relaxed">
                {diffAmount > 0 ? (
                  <>Has gastado un <strong className="font-extrabold">{percentageDiff.toFixed(0)}% más</strong> ({formatMoney(diffAmount)}) que el mes anterior.</>
                ) : diffAmount < 0 ? (
                  <>¡Excelente! Has gastado un <strong className="font-extrabold">{Math.abs(percentageDiff).toFixed(0)}% menos</strong> ({formatMoney(Math.abs(diffAmount))}) que el mes anterior.</>
                ) : (
                  <>Has mantenido exactamente el mismo nivel de gasto que el mes anterior.</>
                )}
              </p>
            </div>
          </div>

          {/* Detailed Breakdown List ordered highest-to-lowest */}
          <div className="flex flex-col space-y-3" id="stats-breakdown-section">
            <h3 className="font-plus font-bold text-sm text-[#1D1533] dark:text-white title-underline">Desglose de Gastos</h3>
            <div className="flex flex-col space-y-3" id="stats-breakdown-list">
              {sortedStats.map((item) => (
                <div
                  key={item.id}
                  className="glass dark:bg-[#1E182D]/40 rounded-[22px] p-4 flex flex-col space-y-3 shadow-apple border-none transition-all hover:scale-[1.01] active:scale-95"
                >
                  <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center shadow-xs shrink-0"
                        style={{ backgroundColor: `${item.color}15`, color: item.color }}
                      >
                        {getCategoryIcon(item.id, "gasto")}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-[#1D1533] dark:text-white tracking-tight">{item.name}</span>
                        <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">Categoría</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end">
                      <span className="text-sm font-black text-[#1D1533] dark:text-white font-plus tabular tracking-tight">{formatMoney(item.amount)}</span>
                      <span className="text-[10px] text-[#6C4CF1] font-black font-plus tabular mt-0.5 px-1.5 py-0.5 rounded-full bg-[#6C4CF1]/5">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  {/* Horizontal progress visualization bar */}
                  <div className="w-full bg-slate-100 dark:bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-1000"
                      style={{
                        backgroundColor: item.color,
                        width: `${item.percentage}%`,
                        boxShadow: `0 0 8px ${item.color}40`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
