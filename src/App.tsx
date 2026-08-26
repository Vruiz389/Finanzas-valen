import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  BarChart3,
  Plus,
  User,
  Wifi,
  Battery,
  Signal,
  Sparkles,
  Smartphone,
  Users,
  CreditCard,
  Star,
  Coins,
  TrendingUp,
  Menu,
  X,
  BookOpen,
  PiggyBank,
  PieChart
} from "lucide-react";
import { db } from "./db";
import { Movement, Pocket, Invoice, AppSettings, AppUser, Debt, Investment, SavingsChallenge, AppNotification } from "./types";
import { subscribeToAuthChanges, mapFirebaseUserToAppUser } from "./lib/auth";
import { HomeView } from "./components/HomeView";
import { AddMovementView } from "./components/AddMovementView";
import { StatisticsView } from "./components/StatisticsView";
import { PocketsView } from "./components/PocketsView";
import { InvoicesView } from "./components/InvoicesView";
import { ReportView } from "./components/ReportView";
import { ProfileView } from "./components/ProfileView";
import { AuthView } from "./components/AuthView";
import { DebtsView } from "./components/DebtsView";
import { InvestmentsView } from "./components/InvestmentsView";
import { NotificationsView } from "./components/NotificationsView";
import { ChallengesView } from "./components/ChallengesView";
import { SharedView } from "./components/SharedView";
import { StoryView } from "./components/StoryView";
import { SavingsView } from "./components/SavingsView";
import { DistributionView } from "./components/DistributionView";
import { TutorialModal } from "./components/TutorialModal";

export default function App() {
  // Sync state with local database simulation (Room / DataStore)
  const [movements, setMovements] = useState<Movement[]>([]);
  const [pockets, setPockets] = useState<Pocket[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [investments, setInvestments] = useState<Investment[]>([]);
  const [challenges, setChallenges] = useState<SavingsChallenge[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const [settings, setSettings] = useState<AppSettings>({
    currencyCode: "MXN",
    monthlyGoal: 8000,
    userName: "Sofía Ruiz",
  });
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);

  const handleCloseTutorial = () => {
    setShowTutorial(false);
    const updated = { ...settings, hasCompletedTutorial: true, isNewUser: false };
    setSettings(updated);
    db.saveSettings(updated);
  };

  // Current navigation screen: "inicio" | "estadisticas" | "perfil"
  const [activeTab, setActiveTab] = useState<string>("inicio");

  // Secondary sub-screen modal view (for Add Movement or Quick Access)
  // "none" | "agregar" | "pockets" | "invoices" | "report" | "debts" | "investments" | "notifications"
  const [activeModal, setActiveModal] = useState<string>("none");

  // Clock state for Android top status bar
  const [timeStr, setTimeStr] = useState("09:41");

  const [isLocked, setIsLocked] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    window.clearTimeout((showToast as any)._t);
    (showToast as any)._t = window.setTimeout(() => setToast(null), 2200);
  };

  // Fetch initial data & register reactive listener for any db writes
  useEffect(() => {
    const loadAllData = () => {
      const newSettings = db.getSettings();
      setMovements(db.getMovements());
      setPockets(db.getPockets());
      setInvoices(db.getInvoices());
      setDebts(db.getDebts());
      setInvestments(db.getInvestments());
      setChallenges(db.getChallenges());
      setNotifications(db.getNotifications());
      setSettings(newSettings);
      setCurrentUser(db.getCurrentUser());
      
      // Initial lock check
      if (newSettings.biometricLock && !isLocked && !sessionStorage.getItem('unlocked')) {
        setIsLocked(true);
      }
    };

    db.checkInvoiceAndDebtReminders();
    loadAllData();

    // Listen to database updates across views
    window.addEventListener("storage_db_update", loadAllData);

    // Update status bar clock
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const str = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`;
      setTimeStr(str);
    };

    // Firebase Auth Listener
    const unsubscribeAuth = subscribeToAuthChanges((fbUser) => {
      if (fbUser) {
        const appUser = mapFirebaseUserToAppUser(fbUser);
        db.setCurrentUser(appUser);
        setCurrentUser(appUser);
      }
    });

    updateTime();
    const interval = setInterval(updateTime, 10000);

    return () => {
      window.removeEventListener("storage_db_update", loadAllData);
      clearInterval(interval);
      unsubscribeAuth();
    };
  }, []);

  // Apply Preferences (Dark Mode & Text Size)
  useEffect(() => {
    const root = document.documentElement;
    // Theme
    if (settings.theme === "dark" || (settings.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    // Text Size
    if (settings.textSize === "large") {
      root.style.fontSize = "110%";
    } else {
      root.style.fontSize = "100%";
    }
  }, [settings.theme, settings.textSize]);

  const handleUnlock = () => {
    // In a real app we'd call navigator.credentials or Face ID API here
    setIsLocked(false);
    sessionStorage.setItem('unlocked', 'true');
  };

  const handleNavigate = (tab: string) => {
    let normalized = tab.toLowerCase();
    if (normalized === "perfil") normalized = "profile";
    if (normalized === "estadisticas" || normalized === "stats") normalized = "statistics";
    if (normalized === "deudas") normalized = "debts";
    if (normalized === "ahorros") normalized = "savings";
    if (normalized === "historia") normalized = "story";
    if (normalized === "presupuesto" || normalized === "distribucion") normalized = "distribution";
    setActiveTab(normalized);
    setActiveModal("none");
    setIsNavOpen(false);
  };

  // --- ACTIONS ---
  const handleSaveMovement = (m: Movement) => {
    db.saveMovement(m);
    setActiveModal("none");
    setActiveTab("inicio");
    showToast(m.type === "ingreso" ? "Ingreso guardado ✓" : "Gasto guardado ✓");
  };

  const handleSavePocket = (p: Pocket) => {
    db.savePocket(p);
    showToast("Bolsillo guardado ✓");
  };

  const handleAddPocketMoney = (id: string, amount: number, date: string) => {
    db.addPocketMoney(id, amount, date);
    showToast("Dinero agregado al bolsillo ✓");
  };

  const handleSaveInvoice = (i: Invoice) => {
    db.saveInvoice(i);
    showToast("Factura guardada ✓");
  };

  const handlePayInvoice = (id: string) => {
    db.payInvoice(id);
    showToast("Factura marcada como pagada ✓");
  };

  const handleUpdateSettings = (s: AppSettings) => {
    db.saveSettings(s);
    setSettings(s);
  };

  // --- NEW DEBT ACTIONS ---
  const handleSaveDebt = (d: Debt) => {
    db.saveDebt(d);
    showToast("Deuda guardada ✓");
  };

  const handlePayDebt = (id: string, amount: number, date: string) => {
    db.payDebt(id, amount, date);
    showToast("Abono registrado ✓");
  };

  const handleDeleteDebt = (id: string) => {
    db.deleteDebt(id);
    showToast("Deuda eliminada");
  };

  // --- NEW INVESTMENT ACTIONS ---
  const handleSaveInvestment = (i: Investment) => {
    db.saveInvestment(i);
  };

  const handleSaveChallenge = (c: SavingsChallenge) => {
    db.saveChallenge(c);
  };

  const handleDeleteInvestment = (id: string) => {
    db.deleteInvestment(id);
  };

  // --- NEW NOTIFICATION ACTIONS ---
  const handleMarkAsRead = (id: string) => {
    db.markNotificationAsRead(id);
  };

  const handleDeleteNotification = (id: string) => {
    db.deleteNotification(id);
  };

  const handleMarkAllAsRead = () => {
    db.markAllNotificationsAsRead();
  };

  const handleSignOut = () => {
    db.setCurrentUser(null);
    setCurrentUser(null);
    setActiveTab("inicio");
    setActiveModal("none");
    setShowSplash(true);
  };

  return (
    <div
      className="min-h-screen bg-[#E8EBF2] dark:bg-[#090710] flex flex-col items-center justify-center p-0 sm:p-4 select-none font-plus text-slate-900 dark:text-white"
      style={{ fontFamily: "'Poppins', sans-serif" }}
      id="app-root-wrapper"
    >
      {/* Dynamic Ambient Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-200/30 dark:from-purple-950/25 via-transparent to-transparent pointer-events-none" />

      {/* Main smartphone body emulator / canvas container */}
      <div
        className="w-full max-w-md bg-[#F8F9FC] dark:bg-[#13111C] sm:rounded-[40px] sm:shadow-2xl sm:shadow-slate-950/20 sm:border-[7px] sm:border-slate-800 dark:sm:border-[#231F33] flex flex-col relative overflow-hidden h-screen sm:h-[840px]"
        id="phone-frame"
      >
        {/* Toast confirmations for save/update actions across the app */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -14, x: "-50%" }}
              animate={{ opacity: 1, y: 0, x: "-50%" }}
              exit={{ opacity: 0, y: -14, x: "-50%" }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className={`absolute top-4 left-1/2 z-[60] px-4 py-2.5 rounded-2xl shadow-lg flex items-center gap-2 text-white text-xs font-semibold ${
                toast.type === "error" ? "bg-[#FF6B6B]" : "bg-[#1D1533]"
              }`}
              id="app-toast"
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
        {/* App Content */}

        <AnimatePresence>
          {showSplash && (
            <motion.div
              key="splash-screen"
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 z-50 bg-[#15101E] flex flex-col justify-between p-8 overflow-hidden select-none"
            >
              {/* Background abstract glowing blobs */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  x: [0, 15, 0],
                  y: [0, -20, 0]
                }}
                transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-20 -right-20 w-64 h-64 bg-violet-600/20 rounded-full blur-3xl"
              />
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  x: [0, -20, 0],
                  y: [0, 15, 0]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-600/25 rounded-full blur-3xl"
              />

              {/* Decorative coins falling/floating */}
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(6)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ 
                      x: Math.random() * 320, 
                      y: -50, 
                      rotate: Math.random() * 360, 
                      opacity: 0,
                      scale: 0.5 + Math.random() * 0.5 
                    }}
                    animate={{
                      y: [0, 840],
                      rotate: [0, Math.random() * 720],
                      opacity: [0, 0.4, 0.4, 0]
                    }}
                    transition={{
                      duration: 4 + Math.random() * 4,
                      repeat: Infinity,
                      delay: Math.random() * 3,
                      ease: "linear"
                    }}
                    className="absolute text-violet-400 text-lg"
                  >
                    🪙
                  </motion.div>
                ))}
              </div>

              {/* Top empty bar for spacing */}
              <div />

              {/* Center Content: Animated Logo & Title */}
              <div className="flex flex-col items-center justify-center text-center space-y-6">
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 100, damping: 15, delay: 0.2 }}
                  className="relative"
                >
                  {/* Glowing background ring */}
                  <div className="absolute inset-0 bg-[#6C4CF1] opacity-30 rounded-full blur-xl scale-125 animate-pulse" />
                  
                  {/* Outer spinning ring */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    className="absolute -inset-2.5 rounded-full border-2 border-dashed border-violet-400/30"
                  />

                  {/* Main Logo Sphere */}
                  <div className="relative w-24 h-24 bg-gradient-to-tr from-violet-600 via-[#6C4CF1] to-indigo-400 rounded-3xl flex items-center justify-center shadow-2xl shadow-indigo-500/30">
                    <motion.div
                      animate={{
                        scale: [1, 1.1, 1],
                        rotate: [0, 10, -10, 0]
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <Coins className="w-12 h-12 text-white" />
                    </motion.div>
                  </div>
                </motion.div>

                {/* Staggered text reveal */}
                <div className="space-y-2">
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                  >
                    <span className="text-[10px] font-black tracking-[0.2em] text-[#3FCF8E] uppercase block mb-1">
                      FINANZAS PERSONALES INTELIGENTES
                    </span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    className="text-4xl font-black tracking-tight text-white font-plus"
                  >
                    Valen <span className="bg-gradient-to-r from-violet-400 to-[#3FCF8E] bg-clip-text text-transparent">Finanzas</span>
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.6 }}
                    transition={{ delay: 0.9, duration: 0.4 }}
                    className="text-xs text-slate-300 font-medium max-w-xs mx-auto px-4"
                  >
                    Tu racha, tus bolsillos y tu control financiero en un solo lugar.
                  </motion.p>
                </div>
              </div>

              {/* Bottom section: Loading bar & skip action */}
              <div className="flex flex-col items-center space-y-6">
                {/* Visual Animated Line Loader */}
                <div className="w-48 bg-white/10 h-1.5 rounded-full overflow-hidden p-0.5">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 2.8, ease: "easeInOut" }}
                    className="h-full bg-gradient-to-r from-violet-500 to-[#3FCF8E] rounded-full"
                    onAnimationComplete={() => {
                      // Automatically dismiss splash when animation completes
                      setShowSplash(false);
                    }}
                  />
                </div>

                {/* Action button to skip or enter instantly */}
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.2 }}
                  onClick={() => setShowSplash(false)}
                  className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 text-slate-300 hover:text-white rounded-2xl text-[10px] font-black tracking-wider uppercase transition active:scale-95 flex items-center gap-1.5"
                >
                  <span>Ingresar ya</span>
                  <TrendingUp className="w-3.5 h-3.5 text-[#3FCF8E]" />
                </motion.button>

                <p className="text-[8px] text-slate-500 font-bold uppercase tracking-widest">
                  Powered by Gemini AI • v2.1.0
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isLocked ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#EDE9FC] dark:bg-[#15101E] z-50 animate-fade-in relative">
            <div className="w-24 h-24 bg-indigo-100 dark:bg-indigo-900/50 text-[#6C4CF1] rounded-full flex items-center justify-center mb-8 shadow-xl shadow-indigo-200/50">
              <Sparkles className="w-12 h-12" />
            </div>
            <h2 className="text-2xl font-black text-[#1D1533] dark:text-white mb-2">Finanzas+</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-12">Desbloquea para ver tus cuentas</p>
            
            <button
              onClick={handleUnlock}
              className="w-full py-4 bg-[#6C4CF1] text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-200 dark:shadow-indigo-900 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" /> Desbloquear
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-none relative" id="app-viewport">
              <AnimatePresence mode="wait">
                {!currentUser ? (
              <motion.div
                key="auth"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25 }}
              >
                <AuthView onAuthSuccess={setCurrentUser} />
              </motion.div>
            ) : (
              <>
                {activeTab === "inicio" && (
                  <motion.div
                    key="inicio"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    <HomeView
                      movements={movements}
                      settings={settings}
                      onNavigateTo={handleNavigate}
                      onOpenQuickAccess={setActiveModal}
                      onUpdateSettings={handleUpdateSettings}
                      showToast={showToast}
                    />
                  </motion.div>
                )}

                {(activeTab === "statistics" || activeTab === "estadisticas") && (
                  <motion.div
                    key="statistics"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    <StatisticsView movements={movements} settings={settings} />
                  </motion.div>
                )}

                {(activeTab === "profile" || activeTab === "perfil") && (
                  <motion.div
                    key="profile"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ProfileView
                      settings={settings}
                      movements={movements}
                      onUpdateSettings={handleUpdateSettings}
                      onSignOut={handleSignOut}
                      showToast={showToast}
                      onOpenTutorial={() => setShowTutorial(true)}
                      onBack={() => handleNavigate("inicio")}
                    />
                  </motion.div>
                )}

                {(activeTab === "debts" || activeTab === "deudas") && (
                  <motion.div
                    key="debts"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                  >
                    <DebtsView
                      debts={debts}
                      settings={settings}
                      onSaveDebt={handleSaveDebt}
                      onPayDebt={handlePayDebt}
                      onDeleteDebt={handleDeleteDebt}
                    />
                  </motion.div>
                )}



                {(activeTab === "story" || activeTab === "historia") && (
                  <motion.div
                    key="story"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                    className="h-full"
                  >
                    <StoryView
                      settings={settings}
                      showToast={showToast}
                      onBack={() => handleNavigate("inicio")}
                    />
                  </motion.div>
                )}
                {(activeTab === "savings" || activeTab === "ahorros") && (
                  <motion.div
                    key="savings"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                    className="h-full"
                  >
                    <SavingsView onBack={() => handleNavigate("inicio")} />
                  </motion.div>
                )}
                {(activeTab === "distribution" || activeTab === "presupuesto" || activeTab === "distribucion") && (
                  <motion.div
                    key="distribution"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.25 }}
                    className="h-full"
                  >
                    <DistributionView onBack={() => handleNavigate("inicio")} showToast={showToast} />
                  </motion.div>
                )}
              </>
            )}
          </AnimatePresence>
        </div>
        
        {/* OVERLAYS AND MODAL VIEWS (Sliding from bottom) */}
        <AnimatePresence>
          {activeModal !== "none" && (
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="absolute inset-x-0 bottom-0 top-[38px] bg-[#F8F9FC] dark:bg-[#13111C] z-50 px-5 sm:px-6 py-5 overflow-y-auto rounded-t-[32px] sm:rounded-t-[36px] shadow-2xl shadow-slate-900/20 dark:shadow-black/80 border-t border-slate-200/70 dark:border-white/10 text-slate-900 dark:text-white"
              id="subview-modal-overlay"
            >
              {/* Dynamic Sub-View Render */}
              {activeModal === "agregar" && (
                <AddMovementView
                  settings={settings}
                  onSave={handleSaveMovement}
                  onBack={() => setActiveModal("none")}
                />
              )}

              {activeModal === "pockets" && (
                <PocketsView
                  pockets={pockets}
                  settings={settings}
                  onSavePocket={handleSavePocket}
                  onAddMoney={handleAddPocketMoney}
                  onBack={() => setActiveModal("none")}
                  showToast={showToast}
                />
              )}

              {activeModal === "invoices" && (
                <InvoicesView
                  invoices={invoices}
                  settings={settings}
                  onSaveInvoice={handleSaveInvoice}
                  onPayInvoice={handlePayInvoice}
                  onBack={() => setActiveModal("none")}
                  showToast={showToast}
                />
              )}

              {activeModal === "report" && (
                <ReportView
                  movements={movements}
                  pockets={pockets}
                  invoices={invoices}
                  settings={settings}
                  onBack={() => setActiveModal("none")}
                />
              )}

              {activeModal === "debts" && (
                <DebtsView
                  debts={debts}
                  settings={settings}
                  onSaveDebt={handleSaveDebt}
                  onPayDebt={handlePayDebt}
                  onDeleteDebt={handleDeleteDebt}
                  onBack={() => setActiveModal("none")}
                  showToast={showToast}
                />
              )}

              {activeModal === "investments" && (
                <InvestmentsView
                  investments={investments}
                  settings={settings}
                  onSaveInvestment={handleSaveInvestment}
                  onDeleteInvestment={handleDeleteInvestment}
                  onBack={() => setActiveModal("none")}
                  showToast={showToast}
                />
              )}

              {activeModal === "challenges" && (
                <ChallengesView
                  challenges={challenges}
                  onSaveChallenge={handleSaveChallenge}
                  onBack={() => setActiveModal("none")}
                />
              )}

              {activeModal === "notifications" && (
                <NotificationsView
                  notifications={notifications}
                  movements={movements}
                  settings={settings}
                  onMarkAsRead={handleMarkAsRead}
                  onDeleteNotification={handleDeleteNotification}
                  onMarkAllAsRead={handleMarkAllAsRead}
                  onBack={() => setActiveModal("none")}
                />
              )}



              {activeModal === "shared" && (
                <SharedView
                  movements={movements}
                  settings={settings}
                  onBack={() => setActiveModal("none")}
                  showToast={showToast}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* VERTICAL FLOATING NAVIGATION */}
        {currentUser && (
          <div className="absolute right-5 bottom-8 z-50 flex flex-col items-end pointer-events-none">
            <AnimatePresence>
              {isNavOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20, scale: 0.9, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: 20, scale: 0.9, filter: "blur(10px)" }}
                  transition={{ duration: 0.4, type: "spring", bounce: 0.4 }}
                  className="bg-white/95 dark:bg-[#1A1629]/95 backdrop-blur-2xl border border-slate-200/70 dark:border-white/10 p-2 rounded-[2rem] flex flex-col gap-2 mb-4 shadow-2xl shadow-slate-900/10 dark:shadow-black/60 pointer-events-auto"
                >
                  {[
                    { id: "inicio", icon: Home, label: "Inicio" },
                    { id: "statistics", icon: BarChart3, label: "Stats" },
                    { id: "debts", icon: CreditCard, label: "Deudas" },
                    { id: "savings", icon: PiggyBank, label: "Ahorros" },
                    { id: "distribution", icon: PieChart, label: "Presupuesto" },
                    { id: "story", icon: BookOpen, label: "Historia" },
                    { id: "profile", icon: User, label: "Perfil" },
                  ].map((item, i) => (
                    <motion.button
                      key={item.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: (4 - i) * 0.05 }}
                      onClick={() => {
                        setActiveTab(item.id);
                        setActiveModal("none");
                        setIsNavOpen(false);
                      }}
                      className={`w-14 h-14 rounded-full flex items-center justify-center relative group transition-colors ${
                        activeTab === item.id && activeModal === "none"
                          ? "bg-[#6B4EF9]/10 text-[#6B4EF9] dark:bg-[#6B4EF9]/25 dark:text-[#8C6FF7]"
                          : "text-slate-500 dark:text-[#9B96B0] hover:bg-slate-100 dark:hover:bg-white/[0.06]"
                      }`}
                    >
                      <item.icon className={`w-6 h-6 ${activeTab === item.id ? "stroke-[2.5]" : "stroke-[2]"}`} />
                      
                      {/* Floating Label (Visible on hover or if active) */}
                      <div className="absolute right-full mr-3 pointer-events-none opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity">
                        <motion.div 
                          className="bg-white dark:bg-[#1A1629] border border-slate-200/70 dark:border-white/10 px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap"
                        >
                          <span className="text-xs font-black text-slate-800 dark:text-white font-plus tracking-tight">{item.label}</span>
                        </motion.div>
                      </div>

                      {activeTab === item.id && activeModal === "none" && (
                        <motion.div
                          layoutId="navVerticalDot"
                          className="w-1.5 h-1.5 rounded-full bg-[#6B4EF9] absolute right-1.5 top-1/2 -translate-y-1/2"
                        />
                      )}
                    </motion.button>
                  ))}

                  <div className="w-10 h-px bg-slate-200/70 dark:bg-white/10 mx-auto my-1" />

                  <motion.button
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ delay: 0 }}
                    onClick={() => {
                      setActiveModal("agregar");
                      setIsNavOpen(false);
                    }}
                    className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 active:scale-95 transition"
                    title="Agregar Movimiento"
                  >
                    <Plus className="w-7 h-7 stroke-[2.5]" />
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsNavOpen(!isNavOpen)}
              className="w-16 h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.18)] dark:shadow-[0_8px_30px_rgba(0,0,0,0.5)] pointer-events-auto"
            >
              <motion.div
                animate={{ rotate: isNavOpen ? 90 : 0 }}
                transition={{ duration: 0.3, type: "spring" }}
              >
                {isNavOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </motion.div>
            </motion.button>
          </div>
        )}

        {/* Interactive Onboarding Tutorial Modal */}
        {currentUser && (
          <TutorialModal
            isOpen={showTutorial || (!settings.hasCompletedTutorial && !showSplash)}
            onClose={handleCloseTutorial}
            userName={settings.userName || currentUser.name}
          />
        )}
        </>
        )}
      </div>
    </div>
  );
}
