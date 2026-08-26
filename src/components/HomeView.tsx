import React from "react";
import { motion } from "motion/react";
import {
  TrendingUp,
  TrendingDown,
  ChevronRight,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  Utensils,
  Car,
  Film,
  ShoppingBag,
  Zap,
  HeartPulse,
  Grid,
  Briefcase,
  Laptop,
  ArrowLeftRight,
  Tag,
  FolderLock,
  Receipt,
  FileBarChart2,
  AlertCircle,
  CreditCard,
  PiggyBank,
  BookOpen,
  Home,
  Bell,
  Eye,
  EyeOff
} from "lucide-react";
import { Movement, AppSettings, CATEGORIES_GASTO, CATEGORIES_INGRESO, ALL_CURRENCIES } from "../types";
import { db } from "../db";
import { formatCurrency } from "../utils";

// Helper to get corresponding category icon dynamically
export function getCategoryIcon(catId: string, type: "gasto" | "ingreso") {
  const iconMap: Record<string, any> = {
    comida: Utensils,
    transporte: Car,
    entretenimiento: Film,
    compras: ShoppingBag,
    servicios: Zap,
    salud: HeartPulse,
    salario: Briefcase,
    freelance: Laptop,
    transferencia: ArrowLeftRight,
    venta: Tag,
    deudas: CreditCard,
    ahorro: PiggyBank,
    inversiones: TrendingUp,
    educacion: BookOpen,
    hogar: Home,
    reembolso: Receipt,
    otros: Grid,
  };
  const IconComponent = iconMap[catId] || Grid;
  return <IconComponent className="w-5 h-5" />;
}

// Helper to get category color
export function getCategoryColor(catId: string, type: "gasto" | "ingreso"): string {
  const customGasto = db.getCustomCategoriesGasto();
  const customIngreso = db.getCustomCategoriesIngreso();

  if (type === "gasto") {
    return CATEGORIES_GASTO[catId]?.color || customGasto[catId]?.color || "#9C8FD9";
  }
  return CATEGORIES_INGRESO[catId]?.color || customIngreso[catId]?.color || "#9C8FD9";
}

// Helper to get category human name
export function getCategoryName(catId: string, type: "gasto" | "ingreso"): string {
  const customGasto = db.getCustomCategoriesGasto();
  const customIngreso = db.getCustomCategoriesIngreso();

  if (type === "gasto") {
    return CATEGORIES_GASTO[catId]?.name || customGasto[catId]?.name || catId;
  }
  return CATEGORIES_INGRESO[catId]?.name || customIngreso[catId]?.name || catId;
}

interface HomeViewProps {
  movements: Movement[];
  settings: AppSettings;
  onNavigateTo: (screen: string) => void;
  onOpenQuickAccess: (screen: string) => void;
  onUpdateSettings?: (settings: AppSettings) => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  movements,
  settings,
  onNavigateTo,
  onOpenQuickAccess,
  onUpdateSettings,
  showToast,
}) => {
  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Get current month and year
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed

  // 1. STREAK calculation
  const streakDays = db.getStreakDays();

  // Filter movements for the current month
  const currentMonthMovements = movements.filter((m) => {
    const mDate = new Date(m.date + "T12:00:00"); // Avoid timezone shifting
    return mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonth;
  });

  // Calculate stats
  const totalIncome = currentMonthMovements
    .filter((m) => m.type === "ingreso")
    .reduce((sum, m) => sum + m.amount, 0);

  const totalExpense = currentMonthMovements
    .filter((m) => m.type === "gasto")
    .reduce((sum, m) => sum + m.amount, 0);

  const balance = totalIncome - totalExpense;

  // Percentage of budget used
  const goalUsedPercent = Math.min(
    100,
    settings.monthlyGoal > 0 ? (totalExpense / settings.monthlyGoal) * 100 : 0
  );

  // Group expenses by category for horizontal category slider
  const expensesByCategory: Record<string, number> = {};
  currentMonthMovements
    .filter((m) => m.type === "gasto")
    .forEach((m) => {
      expensesByCategory[m.category] = (expensesByCategory[m.category] || 0) + m.amount;
    });

  const categorySliderData = Object.entries(expensesByCategory).map(([catId, amount]) => ({
    id: catId,
    name: getCategoryName(catId, "gasto"),
    amount,
    color: getCategoryColor(catId, "gasto"),
  })).sort((a, b) => b.amount - a.amount);

  // Formatter for money values
  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const toggleDiscreetMode = () => {
    const newSettings = { ...settings, isDiscreetMode: !settings.isDiscreetMode };
    if (onUpdateSettings) {
      onUpdateSettings(newSettings);
    } else {
      db.saveSettings(newSettings);
      window.dispatchEvent(new Event("storage_db_update"));
    }
  };

  // Get user initials for avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (name[0] || "F").toUpperCase();
  };

  // --- FEATURE 5: FINANCIAL HEALTH (SALUD FINANCIERA) ---
  const budgetRatio = settings.monthlyGoal > 0 ? totalExpense / settings.monthlyGoal : 0;
  let financialHealthStatus: "green" | "yellow" | "red" = "green";
  let financialHealthTitle = "Vas bien este mes";
  let financialHealthMessage = `¡Excelente control! Has consumido solo el ${Math.round(budgetRatio * 100)}% de tu límite mensual.`;

  if (budgetRatio > 1.0) {
    financialHealthStatus = "red";
    financialHealthTitle = "Te pasaste del presupuesto";
    financialHealthMessage = `Has gastado ${formatMoney(totalExpense)}, superando tu límite de ${formatMoney(settings.monthlyGoal)} por ${formatMoney(totalExpense - settings.monthlyGoal)}.`;
  } else if (budgetRatio >= 0.8) {
    financialHealthStatus = "yellow";
    financialHealthTitle = "Cuidado, cerca de tu límite";
    financialHealthMessage = `Llevas gastado el ${Math.round(budgetRatio * 100)}% de tu meta mensual. Recomendamos posponer consumos no indispensables.`;
  }

  // --- FEATURE 1: ALERTAS DE GASTO INUSUAL ---
  // Compare current month's category spending with the past 3 months' average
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
  // --- FEATURE 3: GASTOS HORMIGA (MICRO-SPENDING) ---
  // Identify small, frequent expenses in the last 7 days
  const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  const microThreshold = Math.max(150, Math.round(settings.monthlyGoal * 0.015)); // Scaled micro-spend threshold

  const weeklyExpenses = movements.filter((m) => {
    const mDate = new Date(m.date + "T12:00:00");
    return mDate >= sevenDaysAgo && m.type === "gasto" && m.amount <= microThreshold;
  });

  // Group by merchant name or category
  const microGroups: Record<string, Movement[]> = {};
  weeklyExpenses.forEach((m) => {
    const key = (m.merchant || getCategoryName(m.category, "gasto")).toLowerCase().trim();
    if (!microGroups[key]) microGroups[key] = [];
    microGroups[key].push(m);
  });

  // Keep groups with 2 or more small transactions in the last week
  const detectedAnts = Object.entries(microGroups)
    .filter(([_, list]) => list.length >= 2)
    .map(([key, list]) => {
      const weeklySum = list.reduce((s, m) => s + m.amount, 0);
      
      // Calculate accumulated month sum for this same merchant
      const monthlyAccumSum = movements
        .filter((m) => {
          const mDate = new Date(m.date + "T12:00:00");
          const isSameMerchant = (m.merchant || getCategoryName(m.category, "gasto")).toLowerCase().trim() === key;
          return mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonth && m.type === "gasto" && isSameMerchant;
        })
        .reduce((s, m) => s + m.amount, 0);

      const name = list[0].merchant || getCategoryName(list[0].category, "gasto");

      return {
        key,
        name,
        count: list.length,
        weeklySum,
        monthlyAccumSum,
      };
    });

  // --- FEATURE 9: STREAK MOTIVATIONAL MESSAGE & MINI-GOALS ---
  const streakMilestones = [
    { days: 3, label: "Principiante", icon: "🌱" },
    { days: 7, label: "Ahorrador Constante", icon: "🚀" },
    { days: 15, label: "Maestro del Presupuesto", icon: "🏆" },
    { days: 30, label: "Leyenda Financiera", icon: "💎" },
  ];

  const nextMilestone = streakMilestones.find(m => streakDays < m.days) || streakMilestones[streakMilestones.length - 1];
  const currentMilestone = [...streakMilestones].reverse().find(m => streakDays >= m.days);
  const milestoneProgress = currentMilestone 
    ? (streakDays / nextMilestone.days) * 100 
    : (streakDays / streakMilestones[0].days) * 100;

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="home-view-container">
      {/* 1. Header with Mascot, custom greeting, streak, notifications icon & initials avatar */}
      <div className="flex items-center justify-between animate-fade-in relative pt-4" id="home-header">
        {/* Clean Integrated Mascot and Welcome Greeting */}
        <button
          type="button"
          onClick={() => onNavigateTo("profile")}
          className="flex items-center space-x-3 text-left group cursor-pointer focus:outline-hidden"
          title="Ver mi perfil"
          aria-label="Ver mi perfil"
        >
          <motion.div 
            className="relative"
            animate={{ 
              y: [0, -3, 0],
              rotate: [0, 1.5, -1.5, 0]
            }}
            transition={{ 
              duration: 4, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
          >
            <div className="relative group-hover:scale-105 transition-transform">
              <div className="w-11 h-11 bg-gradient-to-br from-violet-400 to-indigo-500 rounded-xl shadow-md flex items-center justify-center text-2xl">
                🤖
              </div>
              <motion.div 
                className="absolute -right-1.5 -top-1.5 bg-white dark:bg-[#1E182D] rounded-full p-0.5 shadow-sm border border-indigo-50 text-[8px]"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                👋
              </motion.div>
            </div>
          </motion.div>

          <div className="flex flex-col">
            <span className="text-[9px] font-black text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider leading-none">¡Hola de nuevo!</span>
            <h2 className="text-xl font-black tracking-tight text-[#1D1533] dark:text-white font-plus mt-1 leading-none title-underline group-hover:text-[#6C4CF1] transition-colors">
              {settings.userName}
            </h2>
          </div>
        </button>

        <div className="flex items-center space-x-2">
          {/* Discreet mode toggle */}
          <button
            onClick={toggleDiscreetMode}
            className="w-10 h-10 bg-white dark:bg-[#1E182D] hover:bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-full flex items-center justify-center relative shadow-sm transition active:scale-95 text-slate-500 hover:text-slate-700"
            title={settings.isDiscreetMode ? "Mostrar montos" : "Ocultar montos"}
          >
            {settings.isDiscreetMode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>

          {/* Streak Counter chip */}
          {streakDays > 0 && (
            <div
              className="flex items-center space-x-1 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-150 rounded-full px-3 py-1.5 text-orange-600 shadow-xs animate-pulse"
              id="streak-chip"
              title="Días seguidos registrando movimientos"
            >
              <span className="text-xs">🔥</span>
              <span className="text-xs font-black tabular">{streakDays} d</span>
            </div>
          )}


          
          <button
            onClick={() => onOpenQuickAccess("notifications")}
            className="w-10 h-10 bg-white dark:bg-[#1E182D] hover:bg-slate-50 dark:bg-[#251D38] border border-[#EDE7FC] dark:border-[#2D2442] rounded-full flex items-center justify-center relative shadow-sm transition active:scale-95"
            id="notifications-bell-btn"
          >
            <Bell className="w-5 h-5 text-[#6C4CF1]" />
            {db.getNotifications().filter(n => !n.isRead).length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF6B6B] text-white text-[9px] font-black w-5.5 h-5.5 rounded-full flex items-center justify-center border-2 border-white shadow-xs animate-bounce">
                {db.getNotifications().filter(n => !n.isRead).length}
              </span>
            )}
          </button>

          {/* User initials avatar button */}
          <button
            type="button"
            onClick={() => onNavigateTo("profile")}
            className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm border-2 border-white shadow-sm overflow-hidden shrink-0 cursor-pointer transition-transform hover:scale-105 active:scale-95 ring-2 ring-transparent hover:ring-[#6C4CF1]/30 ${settings.avatarType !== "image" ? (settings.avatarColor || "bg-gradient-to-br from-violet-400 to-indigo-500") : "bg-white"}`}
            id="user-avatar"
            title="Ir a mi Perfil"
            aria-label="Ir a mi Perfil"
          >
            {settings.avatarType === "image" && settings.avatarValue ? (
              <img src={settings.avatarValue} className="w-full h-full object-cover" alt="Avatar" />
            ) : settings.avatarType === "emoji" && settings.avatarValue ? (
              <span className="text-xl">{settings.avatarValue}</span>
            ) : (
              (settings.avatarType === "initials" && settings.avatarValue?.trim()) || getInitials(settings.userName)
            )}
          </button>
        </div>
      </div>

      {/* FEATURE 9: STREAK MOTIVATIONAL MESSAGE & PROGRESS TOWARDS SAVINGS MILESTONES */}
      {streakDays > 0 && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-3xl p-4 shadow-apple flex flex-col space-y-3"
          id="streak-mini-goals-card"
        >
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 flex items-center justify-center text-lg">
                {currentMilestone?.icon || "🥚"}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-slate-400 dark:text-[#9B96B0] uppercase tracking-widest">Racha Actual</span>
                <span className="text-xs font-black text-slate-900 dark:text-white">
                  {currentMilestone ? `Nivel: ${currentMilestone.label}` : "Iniciando hábito"}
                </span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs font-black text-amber-500">{streakDays} días</span>
            </div>
          </div>

          {/* Progress Bar to Next Milestone */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 dark:text-[#9B96B0] uppercase">
              <span>Progreso a {nextMilestone.label}</span>
              <span>{Math.min(100, Math.round(milestoneProgress))}%</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-2 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, milestoneProgress)}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
            <p className="text-[10px] text-slate-400 dark:text-[#7A7490] italic">
              {streakDays >= nextMilestone.days 
                ? "¡Milestone alcanzado! Mantén la racha para el siguiente."
                : `Faltan ${nextMilestone.days - streakDays} días para tu próxima meta de racha.`}
            </p>
          </div>
        </motion.div>
      )}

      {/* STORY CTA FOR STREAK */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-tr from-[#6B4EF9] to-[#4ECB71] rounded-3xl p-4 text-white shadow-lg shadow-indigo-500/15 cursor-pointer hover:scale-[1.01] transition active:scale-98"
        onClick={() => onNavigateTo("story")}
        id="story-cta-card"
      >
        <div className="flex justify-between items-center mb-2">
          <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded-lg">Punto Extra</span>
          <span className="text-xl">📚</span>
        </div>
        <h4 className="text-sm font-black mb-1">¿Quieres algo adicional para tu racha?</h4>
        <p className="text-xs font-medium text-white/90">
          Lee esta historia, ¿cómo se empezó a crear esta app? ¡Gana un punto al terminar!
        </p>
      </motion.div>

      {/* FEATURE 5: FINANCIAL HEALTH WIDGET (SALUD FINANCIERA) */}
      <div className={`p-3 rounded-2xl border animate-fade-in flex flex-col space-y-0.5 ${
        financialHealthStatus === "green"
          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-900 dark:text-emerald-300"
          : financialHealthStatus === "yellow"
          ? "bg-amber-500/10 border-amber-500/20 text-amber-900 dark:text-amber-300"
          : "bg-rose-500/10 border-rose-500/20 text-rose-900 dark:text-rose-300"
      }`} id="financial-health-card">
        <div className="flex items-center space-x-1.5">
          <span className="text-xs">
            {financialHealthStatus === "green" ? "🟢" : financialHealthStatus === "yellow" ? "🟡" : "🔴"}
          </span>
          <span className="text-[11px] font-black uppercase tracking-wider">{financialHealthTitle}</span>
        </div>
        <p className="text-[11px] font-medium leading-tight opacity-90">
          {financialHealthMessage}
        </p>
      </div>

      {/* 2. Main Premium Card with purple gradient (Compact & Mobile-Optimized) */}
      <div
        className="relative bg-gradient-to-br from-[#6B4EF9] via-[#5C3CE6] to-[#4828D2] dark:from-[#7252FA]/90 dark:via-[#5939E8]/90 dark:to-[#4020C8]/90 rounded-2xl p-4 sm:p-5 text-white overflow-hidden shadow-xl shadow-indigo-950/15 border border-white/20 dark:border-white/15 backdrop-blur-xl"
        id="balance-card"
      >
        {/* Background ambient circle decoration */}
        <div className="absolute -left-6 -bottom-6 w-28 h-28 rounded-full bg-white/10 blur-lg pointer-events-none" />

        <div className="flex flex-col space-y-0.5">
          <span className="text-white/70 text-[9px] uppercase tracking-widest font-black">
            Balance del mes
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight tabular select-all">
            {formatMoney(balance)}
          </h1>
          <div className="w-14 h-0.5 bg-white/25 rounded-full mt-1" />
        </div>

        {/* 2x small sub-indicators (Ingreso / Gasto) */}
        <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/15" id="balance-sub-indicators">
          <div className="flex flex-col">
            <div className="flex items-center gap-1 text-[10px] text-emerald-300 font-extrabold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>INGRESO</span>
            </div>
            <span className="text-sm sm:text-base font-black text-white tabular">{formatMoney(totalIncome)}</span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1 text-[10px] text-orange-300 font-extrabold">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
              <span>GASTO</span>
            </div>
            <span className="text-sm sm:text-base font-black text-white tabular">{formatMoney(totalExpense)}</span>
          </div>
        </div>

        {/* Compact progress bar for monthly spending limit */}
        <div className="mt-3 pt-2.5 border-t border-white/10 space-y-1.5" id="monthly-limit-progress-container">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] text-white/70 font-black uppercase tracking-wider">Control de Gasto</span>
              <span className="text-[9px] text-white/90 bg-white/15 px-1.5 py-0.5 rounded font-bold">
                Gastado: {formatMoney(totalExpense)}
              </span>
            </div>
            <span className="text-xs sm:text-sm font-black text-white tabular">{goalUsedPercent.toFixed(0)}%</span>
          </div>
          
          <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden relative">
            <motion.div
              className="bg-amber-400 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${goalUsedPercent}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
        </div>

      </div>

      {/* 3. Six Bento-Style Quick Access cards */}
      <div className="flex flex-col space-y-3" id="quick-access-section">
        <h3 className="font-plus font-extrabold text-[10px] text-slate-800 dark:text-white uppercase tracking-[0.2em] title-underline">Panel de Control</h3>
        <div className="grid grid-cols-3 gap-3" id="quick-access-grid">
          {/* Bolsillos */}
          <button
            onClick={() => onOpenQuickAccess("pockets")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-pockets"
          >
            <div className="w-10 h-10 bg-violet-500/10 dark:bg-violet-500/15 text-[#6B4EF9] dark:text-[#8C6FF7] rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              💰
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Bolsillos</span>
          </button>

          {/* Facturas */}
          <button
            onClick={() => onOpenQuickAccess("invoices")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-invoices"
          >
            <div className="w-10 h-10 bg-amber-500/10 dark:bg-amber-500/15 text-amber-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              📄
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Facturas</span>
          </button>

          {/* Informe */}
          <button
            onClick={() => onOpenQuickAccess("report")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-report"
          >
            <div className="w-10 h-10 bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              📊
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Informe</span>
          </button>

          {/* Deudas */}
          <button
            onClick={() => onOpenQuickAccess("debts")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-debts"
          >
            <div className="w-10 h-10 bg-rose-500/10 dark:bg-rose-500/15 text-rose-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              💳
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Deudas</span>
          </button>

          {/* Inversiones */}
          <button
            onClick={() => onOpenQuickAccess("investments")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-investments"
          >
            <div className="w-10 h-10 bg-cyan-500/10 dark:bg-cyan-500/15 text-cyan-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              📈
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Inversión</span>
          </button>

          {/* Ahorros */}
          <button
            onClick={() => onNavigateTo("savings")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-savings"
          >
            <div className="w-10 h-10 bg-purple-500/10 dark:bg-purple-500/15 text-purple-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              ✨
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Ahorros</span>
          </button>

          {/* Gastos compartidos */}
          <button
            onClick={() => onOpenQuickAccess("shared")}
            className="flex flex-col items-center justify-center py-5 px-1 bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl transition hover:scale-[1.03] group active:scale-[0.97] shadow-apple"
            id="quick-access-shared"
          >
            <div className="w-10 h-10 bg-pink-500/10 dark:bg-pink-500/15 text-pink-500 rounded-2xl flex items-center justify-center mb-2 text-xl font-black">
              🤝
            </div>
            <span className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tighter">Compartido</span>
          </button>
        </div>
      </div>

      {/* FEATURE 3: GASTOS HORMIGA WIDGET */}
      {detectedAnts.length > 0 && (
        <div className="flex flex-col space-y-3 animate-fade-in" id="micro-spending-section">
          <h3 className="font-plus font-bold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 title-underline">
            <span>🐜</span> Gastos Hormiga Detectados
          </h3>
          <div className="bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-3xl p-5 space-y-3.5 shadow-apple">
            <p className="text-[11px] text-slate-500 dark:text-[#9B96B0] font-medium leading-relaxed">
              Hemos identificado pequeños gastos recurrentes de bajo monto que podrían estar afectando tu capacidad de ahorro silenciosamente:
            </p>
            <div className="space-y-3">
              {detectedAnts.map((ant, index) => (
                <div key={index} className="flex flex-col space-y-1 bg-amber-500/10 dark:bg-amber-500/10 border border-amber-500/20 p-3.5 rounded-2xl">
                  <div className="flex justify-between items-center text-xs font-bold text-slate-900 dark:text-white">
                    <span className="capitalize">{ant.name}</span>
                    <span className="tabular text-amber-600 dark:text-amber-400 font-extrabold">{formatMoney(ant.weeklySum)} esta sem.</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 dark:text-[#9B96B0] font-semibold mt-1">
                    <span>Frecuencia: {ant.count} veces por semana</span>
                    <span>Acumulado mes: <strong className="font-extrabold text-slate-900 dark:text-white">{formatMoney(ant.monthlyAccumSum)}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Horizontal category expense slider */}
      {categorySliderData.length > 0 && (
        <div className="flex flex-col space-y-3" id="categories-slider-section">
          <div className="flex justify-between items-center">
            <h3 className="font-plus font-bold text-sm text-slate-900 dark:text-white title-underline">Gastos por Categoría</h3>
            <span className="text-xs font-bold text-[#6B4EF9] dark:text-[#8C6FF7] cursor-pointer" onClick={() => onNavigateTo("statistics")}>
              Ver todo
            </span>
          </div>

          <div className="flex space-x-3 overflow-x-auto pb-4 scrollbar-none snap-x" id="categories-slider">
            {categorySliderData.map((cat) => {
              const totalExpenses = categorySliderData.reduce((acc, curr) => acc + curr.amount, 0);
              const percentage = totalExpenses > 0 ? (cat.amount / totalExpenses) * 100 : 0;
              
              return (
                <div
                  key={cat.id}
                  className="flex-shrink-0 snap-start bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-[24px] p-4 w-34 flex flex-col items-start justify-between space-y-4 shadow-apple transition-transform active:scale-95 cursor-pointer"
                >
                  <div className="flex justify-between items-start w-full">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md"
                      style={{ 
                        background: `linear-gradient(135deg, ${cat.color} 0%, ${cat.color}CC 100%)`,
                        boxShadow: `0 6px 14px -3px ${cat.color}40`
                      }}
                    >
                      {getCategoryIcon(cat.id, "gasto")}
                    </div>
                    <div className="text-[10px] font-black text-slate-400 dark:text-slate-400 tabular">
                      {percentage.toFixed(0)}%
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-0.5">
                    <span className="text-[9px] text-slate-400 dark:text-[#9B96B0] font-bold uppercase tracking-widest">{cat.name}</span>
                    <span className="text-sm font-black text-slate-900 dark:text-white tabular tracking-tight">
                      {formatMoney(cat.amount)}
                    </span>
                  </div>

                  {/* Minimalist progress bar */}
                  <div className="w-full h-1 bg-slate-100 dark:bg-white/[0.08] rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${percentage}%`,
                        backgroundColor: cat.color
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. Recent Movements List */}
      <div className="flex flex-col space-y-3" id="recent-movements-section">
        <div className="flex justify-between items-center">
          <h4 className="font-plus font-bold text-sm text-slate-900 dark:text-white title-underline">Movimientos Recientes</h4>
          <span className="text-[#6B4EF9] dark:text-[#8C6FF7] text-[10px] font-bold cursor-pointer" onClick={() => onNavigateTo("statistics")}>
            Ver todos
          </span>
        </div>

        {movements.length === 0 ? (
          <div
            className="bg-white dark:bg-[#1C172C] border border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3"
            id="empty-movements-state"
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-white/10 text-[#6B4EF9] dark:text-[#8C6FF7] flex items-center justify-center">
              <Plus className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white title-underline">No hay movimientos registrados</h4>
              <p className="text-xs text-slate-400 dark:text-[#9B96B0] mt-1 max-w-[240px] mx-auto font-medium">
                Tu historial está vacío. Presiona el botón flotante "+" abajo para añadir tu primer ingreso o gasto.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col space-y-2.5" id="movements-list">
            {movements.slice(0, 5).map((m) => {
              const isIncome = m.type === "ingreso";
              const catColor = getCategoryColor(m.category, m.type);
              const catName = getCategoryName(m.category, m.type);

              return (
                <div
                  key={m.id}
                  className="bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-2xl p-3 flex items-center justify-between shadow-apple transition-all active:scale-98"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                      style={{ backgroundColor: `${catColor}20`, color: catColor }}
                    >
                      {getCategoryIcon(m.category, m.type)}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {m.merchant || "Sin descripción"}
                      </span>
                      <div className="flex items-center space-x-1.5 mt-0.5">
                        <span className="text-[10px] font-medium text-slate-500 dark:text-[#9B96B0]">
                          {catName}
                        </span>
                        <span className="text-[10px] text-slate-300 dark:text-slate-600">•</span>
                        <span className="text-[10px] text-slate-500 dark:text-[#9B96B0]">
                          {m.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span
                    className={`font-plus font-bold text-xs tabular shrink-0 ${
                      isIncome ? "text-emerald-500 dark:text-emerald-400" : "text-slate-900 dark:text-white"
                    }`}
                  >
                    {isIncome ? "+" : "-"} {formatMoney(m.amount)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
