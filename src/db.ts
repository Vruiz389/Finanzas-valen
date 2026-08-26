import { Movement, Pocket, Invoice, AppSettings, ALL_CURRENCIES, AppUser, Debt, Investment, AppNotification, AppReview, CategoryInfo, SavingsChallenge } from "./types";
import { formatNumberWithDots } from "./utils";

const MOVEMENTS_KEY = "finanzas_plus_movements";
const POCKETS_KEY = "finanzas_plus_pockets";
const INVOICES_KEY = "finanzas_plus_invoices";
const SETTINGS_KEY = "finanzas_plus_settings";
const USER_SESSION_KEY = "finanzas_plus_user_session";
const REGISTERED_USERS_KEY = "finanzas_plus_registered_users";

const DEBTS_KEY = "finanzas_plus_debts";
const INVESTMENTS_KEY = "finanzas_plus_investments";
const NOTIFICATIONS_KEY = "finanzas_plus_notifications";
const REVIEWS_KEY = "finanzas_plus_reviews";
const CHALLENGES_KEY = "finanzas_plus_challenges";
const CUSTOM_CATEGORIES_GASTO_KEY = "finanzas_plus_custom_categories_gasto";
const CUSTOM_CATEGORIES_INGRESO_KEY = "finanzas_plus_custom_categories_ingreso";

// Helper to format date relative to today
function getRelativeDateString(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split("T")[0];
}

const SEED_DEBTS: Debt[] = [
  {
    id: "d-1",
    name: "Tarjeta Visa Platinum 💳",
    type: "tarjeta",
    totalAmount: 15000000,
    currentBalance: 4200000,
    dueDate: getRelativeDateString(8),
    color: "#6C4CF1",
  },
  {
    id: "d-2",
    name: "Préstamo Vehículo 🚗",
    type: "prestamo",
    totalAmount: 48000000,
    currentBalance: 21500000,
    dueDate: getRelativeDateString(18),
    color: "#FF9142",
  },
  {
    id: "d-3",
    name: "Crédito Tienda Hogar 🛍️",
    type: "otro",
    totalAmount: 3000000,
    currentBalance: 850000,
    dueDate: getRelativeDateString(-2),
    color: "#EF4444",
  },
];

const SEED_INVESTMENTS: Investment[] = [
  {
    id: "inv-1",
    name: "CDT Plazo Fijo Bancolombia 🏦",
    type: "plazo_fijo",
    initialAmount: 12000000,
    currentAmount: 13440000,
    yieldPercentage: 12,
    date: getRelativeDateString(-120),
  },
  {
    id: "inv-2",
    name: "Cripto Portafolio (BTC/ETH) 🪙",
    type: "cripto",
    initialAmount: 3500000,
    currentAmount: 4130000,
    yieldPercentage: 18,
    date: getRelativeDateString(-45),
  },
  {
    id: "inv-3",
    name: "Acciones S&P 500 ETF 📈",
    type: "acciones",
    initialAmount: 8000000,
    currentAmount: 8560000,
    yieldPercentage: 7,
    date: getRelativeDateString(-60),
  },
];

const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "n-1",
    title: "¡Bienvenido a Finanzas+!",
    message: "Comienza a organizar tu dinero de forma inteligente. Escanea tus comprobantes con nuestra IA o crea presupuestos a tu medida.",
    date: getRelativeDateString(0),
    isRead: false,
    type: "success",
  },
  {
    id: "n-2",
    title: "Plan de Ahorro Recomendado 💡",
    message: "El peso colombiano (COP) o tu moneda local se encuentra estable. Es un excelente momento para diversificar tu ahorro en nuestros Bolsillos Inteligentes.",
    date: getRelativeDateString(-1),
    isRead: false,
    type: "tip",
  },
  {
    id: "n-3",
    title: "Factura Próxima a Vencer ⚠️",
    message: "Tu factura de 'Internet Fibra Óptica' vence en 5 días. Recuerda programar tu pago para evitar cortes del servicio.",
    date: getRelativeDateString(-2),
    isRead: true,
    type: "alert",
  },
];

const SEED_REVIEWS: AppReview[] = [
  {
    id: "rev-1",
    userName: "Carlos Mendoza",
    rating: 5,
    comment: "¡Excelente aplicación! El escáner con IA ahorra muchísimo tiempo y el diseño es sumamente moderno y limpio.",
    date: getRelativeDateString(-3),
    avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Carlos",
  },
  {
    id: "rev-2",
    userName: "Mariana Torres",
    rating: 5,
    comment: "Me encanta el control de metas de ahorro y la facilidad para ver estadísticas mensuales. Súper recomendada.",
    date: getRelativeDateString(-5),
    avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Mariana",
  },
  {
    id: "rev-3",
    userName: "Andrés Restrepo",
    rating: 4,
    comment: "Muy útil para controlar los gastos diarios. Me gustaría poder agregar categorías totalmente personalizadas.",
    date: getRelativeDateString(-8),
    avatarUrl: "https://api.dicebear.com/7.x/adventurer/svg?seed=Andres",
  },
];

const DEFAULT_SETTINGS: AppSettings = {
  currencyCode: "MXN",
  monthlyGoal: 8000,
  userName: "Sofía Ruiz",
  theme: "system",
  isDiscreetMode: false,
  textSize: "normal",
  biometricLock: false,
  notificationsEnabled: {
    unusualSpending: true,
    billReminders: true,
    streak: true,
  }
};

const SEED_MOVEMENTS: Movement[] = [
  {
    id: "m-1",
    type: "ingreso",
    merchant: "Nómina Quincenal",
    amount: 18500,
    category: "salario",
    date: getRelativeDateString(-12),
  },
  {
    id: "m-2",
    type: "gasto",
    merchant: "Walmart Supermercado",
    amount: 1450,
    category: "comida",
    date: getRelativeDateString(-8),
  },
  {
    id: "m-3",
    type: "gasto",
    merchant: "Gasolinera Pemex",
    amount: 600,
    category: "transporte",
    date: getRelativeDateString(-5),
  },
  {
    id: "m-4",
    type: "ingreso",
    merchant: "Proyecto Freelance UI",
    amount: 4200,
    category: "freelance",
    date: getRelativeDateString(-3),
  },
  {
    id: "m-5",
    type: "gasto",
    merchant: "Suscripción Netflix",
    amount: 220,
    category: "entretenimiento",
    date: getRelativeDateString(-2),
  },
  {
    id: "m-6",
    type: "gasto",
    merchant: "Amazon México",
    amount: 1250,
    category: "compras",
    date: getRelativeDateString(-1),
  },
];

const SEED_POCKETS: Pocket[] = [
  {
    id: "p-1",
    name: "Viaje a Cancún 🏝️",
    targetAmount: 18000,
    savedAmount: 9500,
    color: "#6C4CF1",
  },
  {
    id: "p-2",
    name: "Fondo de Emergencia 🛡️",
    targetAmount: 25000,
    savedAmount: 15000,
    color: "#3FCF8E",
  },
  {
    id: "p-3",
    name: "Laptop Nueva 💻",
    targetAmount: 15000,
    savedAmount: 3000,
    color: "#FF9142",
  },
];

const SEED_INVOICES: Invoice[] = [
  {
    id: "i-1",
    name: "Internet Fibra Óptica",
    amount: 549,
    dueDate: getRelativeDateString(5),
    status: "pendiente",
  },
  {
    id: "i-2",
    name: "Plan Telcel Celular",
    amount: 399,
    dueDate: getRelativeDateString(-2), // Overdue! (past date and still pending)
    status: "pendiente",
  },
  {
    id: "i-3",
    name: "Membresía Gimnasio",
    amount: 650,
    dueDate: getRelativeDateString(-5),
    status: "pagada", // Already paid
  },
  {
    id: "i-4",
    name: "Recibo de Luz (CFE)",
    amount: 820,
    dueDate: getRelativeDateString(14),
    status: "pendiente",
  },
];

export const db = {
  // --- AUTH & USER SESSION ---
  getCurrentUser(): AppUser | null {
    const data = localStorage.getItem(USER_SESSION_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  },

  setCurrentUser(user: AppUser | null): void {
    if (user) {
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));
      // Sync user name with settings automatically
      const settings = this.getSettings();
      settings.userName = user.name;
      this.saveSettings(settings);
    } else {
      localStorage.removeItem(USER_SESSION_KEY);
    }
    window.dispatchEvent(new Event("storage_db_update"));
  },

  getRegisteredUsers(): AppUser[] {
    const data = localStorage.getItem(REGISTERED_USERS_KEY);
    if (!data) return [];
    try {
      return JSON.parse(data);
    } catch {
      return [];
    }
  },

  registerUser(user: AppUser, password?: string): boolean {
    const users = this.getRegisteredUsers();
    const exists = users.some((u) => u.email.toLowerCase() === user.email.toLowerCase());
    if (exists) return false;
    
    users.push(user);
    localStorage.setItem(REGISTERED_USERS_KEY, JSON.stringify(users));
    
    if (password) {
      localStorage.setItem(`pwd_${user.email.toLowerCase()}`, password);
    }
    return true;
  },

  initializeNewUser(user: AppUser, password?: string, initialCurrency: string = "COP"): boolean {
    const registered = this.registerUser(user, password);
    if (!registered) return false;

    // Set current user session
    localStorage.setItem(USER_SESSION_KEY, JSON.stringify(user));

    // Clear all collections to provide a brand new, empty workspace for the new user
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(POCKETS_KEY, JSON.stringify([]));
    localStorage.setItem(INVOICES_KEY, JSON.stringify([]));
    localStorage.setItem(DEBTS_KEY, JSON.stringify([]));
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify([]));
    localStorage.setItem(CHALLENGES_KEY, JSON.stringify([]));
    localStorage.removeItem(CUSTOM_CATEGORIES_GASTO_KEY);
    localStorage.removeItem(CUSTOM_CATEGORIES_INGRESO_KEY);

    // Initial welcome notification
    const welcomeNoti: AppNotification = {
      id: `noti-welcome-${Date.now()}`,
      title: `¡Bienvenido a Finanzas+, ${user.name}! 🎉`,
      message: "Tu espacio financiero está listo. Comienza agregando tus primeros ingresos y gastos usando el botón flotante (+).",
      date: new Date().toISOString().split("T")[0],
      isRead: false,
      type: "success",
    };
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify([welcomeNoti]));

    // Clean user settings with tutorial pending
    const newSettings: AppSettings = {
      currencyCode: initialCurrency,
      monthlyGoal: initialCurrency === "COP" ? 5000000 : 8000,
      userName: user.name,
      theme: "system",
      isDiscreetMode: false,
      textSize: "normal",
      biometricLock: false,
      hasCompletedTutorial: false,
      isNewUser: true,
      notificationsEnabled: {
        unusualSpending: true,
        billReminders: true,
        streak: true,
      },
    };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(newSettings));

    window.dispatchEvent(new Event("storage_db_update"));
    return true;
  },

  validateUser(email: string, password?: string): AppUser | null {
    const users = this.getRegisteredUsers();
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;
    
    if (user.provider === "google") {
      return user;
    }
    
    const storedPwd = localStorage.getItem(`pwd_${email.toLowerCase()}`);
    if (storedPwd === password) {
      return user;
    }
    return null;
  },

  // --- SETTINGS ---
  getSettings(): AppSettings {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(DEFAULT_SETTINGS));
      return DEFAULT_SETTINGS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: AppSettings): void {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- MOVEMENTS ---
  getMovements(): Movement[] {
    const data = localStorage.getItem(MOVEMENTS_KEY);
    if (!data) {
      localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(SEED_MOVEMENTS));
      return SEED_MOVEMENTS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return SEED_MOVEMENTS;
    }
  },

  saveMovement(movement: Movement): void {
    const movements = this.getMovements();
    const existingIndex = movements.findIndex((m) => m.id === movement.id);
    const isNewGasto = existingIndex === -1 && movement.type === "gasto";

    if (existingIndex > -1) {
      movements[existingIndex] = movement;
    } else {
      movements.unshift(movement); // New movements at the top
    }
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements));

    // Apply Round Up Savings (Feature 6)
    if (isNewGasto) {
      const settings = this.getSettings();
      if (settings.roundUpActive && settings.roundUpPocketId) {
        const pockets = this.getPockets();
        const pocketIndex = pockets.findIndex((p) => p.id === settings.roundUpPocketId);
        if (pocketIndex > -1) {
          const currencyCode = settings.currencyCode || "MXN";
          let diff = 0;
          if (currencyCode === "COP") {
            const nextMultiple = Math.ceil(movement.amount / 1000) * 1000;
            diff = nextMultiple - movement.amount;
            if (diff === 0) diff = 1000;
          } else if (currencyCode === "MXN" || currencyCode === "ARS") {
            const nextMultiple = Math.ceil(movement.amount / 10) * 10;
            diff = nextMultiple - movement.amount;
            if (diff === 0) diff = 10;
          } else {
            const nextMultiple = Math.ceil(movement.amount);
            diff = nextMultiple - movement.amount;
            if (diff === 0) diff = 1;
          }

          if (diff > 0) {
            // 1. Move difference to pocket
            pockets[pocketIndex].savedAmount += diff;
            localStorage.setItem(POCKETS_KEY, JSON.stringify(pockets));

            // 2. Create corresponding round up saving movement of type "gasto" with category "ahorro"
            const roundUpMovement: Movement = {
              id: `m-roundup-${Date.now()}`,
              type: "gasto",
              merchant: `Ahorro Redondeado (${pockets[pocketIndex].name})`,
              amount: diff,
              category: "ahorro",
              date: movement.date,
            };
            movements.unshift(roundUpMovement);
            localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements));
          }
        }
      }
    }

    window.dispatchEvent(new Event("storage_db_update"));
  },

  deleteMovement(id: string): void {
    const movements = this.getMovements();
    const filtered = movements.filter((m) => m.id !== id);
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- POCKETS ---
  getPockets(): Pocket[] {
    const data = localStorage.getItem(POCKETS_KEY);
    if (!data) {
      localStorage.setItem(POCKETS_KEY, JSON.stringify(SEED_POCKETS));
      return SEED_POCKETS;
    }
    try {
      return JSON.parse(data);
    } catch {
      return SEED_POCKETS;
    }
  },

  savePocket(pocket: Pocket): void {
    const pockets = this.getPockets();
    const existingIndex = pockets.findIndex((p) => p.id === pocket.id);
    if (existingIndex > -1) {
      pockets[existingIndex] = pocket;
    } else {
      pockets.push(pocket);
    }
    localStorage.setItem(POCKETS_KEY, JSON.stringify(pockets));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  addPocketMoney(id: string, amount: number, date: string): void {
    const pockets = this.getPockets();
    const index = pockets.findIndex((p) => p.id === id);
    if (index > -1) {
      pockets[index].savedAmount = Math.max(0, pockets[index].savedAmount + amount);
      this.savePocket(pockets[index]);

      // Log movement of type "gasto" (as saving to a pocket is like spending)
      const newMovement: Movement = {
        id: `m-pocket-${Date.now()}`,
        type: "gasto",
        merchant: `Ahorro en: ${pockets[index].name}`,
        amount: amount,
        category: "ahorro",
        date: date,
      };
      this.saveMovement(newMovement);
    }
  },

  // --- INVOICES ---
  getInvoices(): Invoice[] {
    const data = localStorage.getItem(INVOICES_KEY);
    if (!data) {
      localStorage.setItem(INVOICES_KEY, JSON.stringify(SEED_INVOICES));
      return SEED_INVOICES;
    }
    try {
      const parsed: Invoice[] = JSON.parse(data);
      // Automatically calculate "vencida" status for pending invoices whose due date has passed
      const todayStr = new Date().toISOString().split("T")[0];
      return parsed.map((inv) => {
        if (inv.status === "pendiente" && inv.dueDate < todayStr) {
          return { ...inv, status: "vencida" };
        }
        // If it was vencida, but we changed due date or today changed, revert if needed
        if (inv.status === "vencida" && inv.dueDate >= todayStr) {
          return { ...inv, status: "pendiente" };
        }
        return inv;
      });
    } catch {
      return SEED_INVOICES;
    }
  },

  saveInvoice(invoice: Invoice): void {
    const invoices = this.getInvoices();
    const existingIndex = invoices.findIndex((i) => i.id === invoice.id);
    if (existingIndex > -1) {
      invoices[existingIndex] = invoice;
    } else {
      invoices.push(invoice);
    }
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  payInvoice(id: string): void {
    const invoices = this.getInvoices();
    const index = invoices.findIndex((i) => i.id === id);
    if (index > -1) {
      const invoice = invoices[index];
      invoice.status = "pagada";
      this.saveInvoice(invoice);

      // Create a corresponding expense movement
      const todayStr = new Date().toISOString().split("T")[0];
      const newMovement: Movement = {
        id: `m-inv-${Date.now()}`,
        type: "gasto",
        merchant: `Pago: ${invoice.name}`,
        amount: invoice.amount,
        category: "servicios", // Submitting recurring bills falls under services
        date: todayStr,
      };
      this.saveMovement(newMovement);
    }
  },

  // --- CUSTOM CATEGORIES ---
  getCustomCategoriesGasto(): Record<string, CategoryInfo> {
    const data = localStorage.getItem(CUSTOM_CATEGORIES_GASTO_KEY);
    if (!data) return {};
    try { return JSON.parse(data); } catch { return {}; }
  },

  saveCustomCategoryGasto(cat: CategoryInfo): void {
    const cats = this.getCustomCategoriesGasto();
    cats[cat.id] = cat;
    localStorage.setItem(CUSTOM_CATEGORIES_GASTO_KEY, JSON.stringify(cats));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  getCustomCategoriesIngreso(): Record<string, CategoryInfo> {
    const data = localStorage.getItem(CUSTOM_CATEGORIES_INGRESO_KEY);
    if (!data) return {};
    try { return JSON.parse(data); } catch { return {}; }
  },

  saveCustomCategoryIngreso(cat: CategoryInfo): void {
    const cats = this.getCustomCategoriesIngreso();
    cats[cat.id] = cat;
    localStorage.setItem(CUSTOM_CATEGORIES_INGRESO_KEY, JSON.stringify(cats));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- DEBTS ---
  getDebts(): Debt[] {
    const data = localStorage.getItem(DEBTS_KEY);
    if (!data) {
      localStorage.setItem(DEBTS_KEY, JSON.stringify(SEED_DEBTS));
      return SEED_DEBTS;
    }
    try { return JSON.parse(data); } catch { return SEED_DEBTS; }
  },

  saveDebt(debt: Debt): void {
    const debts = this.getDebts();
    const existingIndex = debts.findIndex((d) => d.id === debt.id);
    if (existingIndex > -1) {
      debts[existingIndex] = debt;
    } else {
      debts.push(debt);
    }
    localStorage.setItem(DEBTS_KEY, JSON.stringify(debts));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  deleteDebt(id: string): void {
    const debts = this.getDebts();
    const filtered = debts.filter((d) => d.id !== id);
    localStorage.setItem(DEBTS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  payDebt(id: string, payAmount: number, date: string): void {
    const debts = this.getDebts();
    const idx = debts.findIndex((d) => d.id === id);
    if (idx > -1) {
      const debt = debts[idx];
      const actualPay = Math.min(debt.currentBalance, payAmount);
      debt.currentBalance = Math.max(0, debt.currentBalance - actualPay);
      this.saveDebt(debt);

      // Log movement of type "gasto"
      const newMovement: Movement = {
        id: `m-debt-${Date.now()}`,
        type: "gasto",
        merchant: `Abono Deuda: ${debt.name}`,
        amount: actualPay,
        category: "deudas",
        date: date,
      };
      this.saveMovement(newMovement);
    }
  },

  // --- INVESTMENTS ---
  getInvestments(): Investment[] {
    const data = localStorage.getItem(INVESTMENTS_KEY);
    if (!data) {
      localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(SEED_INVESTMENTS));
      return SEED_INVESTMENTS;
    }
    try { return JSON.parse(data); } catch { return SEED_INVESTMENTS; }
  },

  saveInvestment(investment: Investment): void {
    const investments = this.getInvestments();
    const existingIndex = investments.findIndex((i) => i.id === investment.id);
    if (existingIndex > -1) {
      investments[existingIndex] = investment;
    } else {
      investments.push(investment);
    }
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(investments));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  deleteInvestment(id: string): void {
    const investments = this.getInvestments();
    const filtered = investments.filter((i) => i.id !== id);
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- NOTIFICATIONS ---
  getNotifications(): AppNotification[] {
    const data = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!data) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(SEED_NOTIFICATIONS));
      return SEED_NOTIFICATIONS;
    }
    try { return JSON.parse(data); } catch { return SEED_NOTIFICATIONS; }
  },

  markNotificationAsRead(id: string): void {
    const notifications = this.getNotifications();
    const index = notifications.findIndex((n) => n.id === id);
    if (index > -1) {
      notifications[index].isRead = true;
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
      window.dispatchEvent(new Event("storage_db_update"));
    }
  },

  markAllNotificationsAsRead(): void {
    const notifications = this.getNotifications();
    notifications.forEach((n) => { n.isRead = true; });
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  deleteNotification(id: string): void {
    const notifications = this.getNotifications();
    const filtered = notifications.filter((n) => n.id !== id);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(filtered));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  addNotification(noti: Omit<AppNotification, "id" | "date" | "isRead">): void {
    const notifications = this.getNotifications();
    const newNoti: AppNotification = {
      ...noti,
      id: `noti-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      isRead: false,
    };
    notifications.unshift(newNoti);
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- REVIEWS ---
  getReviews(): AppReview[] {
    const data = localStorage.getItem(REVIEWS_KEY);
    if (!data) {
      localStorage.setItem(REVIEWS_KEY, JSON.stringify(SEED_REVIEWS));
      return SEED_REVIEWS;
    }
    try { return JSON.parse(data); } catch { return SEED_REVIEWS; }
  },

  addReview(review: Omit<AppReview, "id" | "date">): void {
    const reviews = this.getReviews();
    const newReview: AppReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
    };
    reviews.unshift(newReview);
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- CHALLENGES ---
  getChallenges(): SavingsChallenge[] {
    const data = localStorage.getItem(CHALLENGES_KEY);
    if (!data) return [];
    try { return JSON.parse(data); } catch { return []; }
  },

  saveChallenge(challenge: SavingsChallenge): void {
    const challenges = this.getChallenges();
    const existingIndex = challenges.findIndex((c) => c.id === challenge.id);
    if (existingIndex > -1) {
      challenges[existingIndex] = challenge;
    } else {
      challenges.push(challenge);
    }
    localStorage.setItem(CHALLENGES_KEY, JSON.stringify(challenges));
    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- AUTOMATIC CURRENCY CONVERSION ---
  convertAllDataToNewCurrency(fromCode: string, toCode: string): void {
    const rates: Record<string, number> = {
      USD: 1.0,
      MXN: 17.0,
      EUR: 0.92,
      COP: 4000.0,
      ARS: 900.0
    };

    const fromRate = rates[fromCode] || 1.0;
    const toRate = rates[toCode] || 1.0;
    const multiplier = (1 / fromRate) * toRate;

    // 1. Convert settings monthly goal
    const settings = this.getSettings();
    settings.monthlyGoal = Math.round(settings.monthlyGoal * multiplier);
    this.saveSettings(settings);

    // 2. Convert movements
    const movements = this.getMovements();
    const convertedMovements = movements.map((m) => ({
      ...m,
      amount: parseFloat((m.amount * multiplier).toFixed(2))
    }));
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(convertedMovements));

    // 3. Convert pockets
    const pockets = this.getPockets();
    const convertedPockets = pockets.map((p) => ({
      ...p,
      targetAmount: Math.round(p.targetAmount * multiplier),
      savedAmount: Math.round(p.savedAmount * multiplier)
    }));
    localStorage.setItem(POCKETS_KEY, JSON.stringify(convertedPockets));

    // 4. Convert invoices
    const invoices = this.getInvoices();
    const convertedInvoices = invoices.map((i) => ({
      ...i,
      amount: parseFloat((i.amount * multiplier).toFixed(2))
    }));
    localStorage.setItem(INVOICES_KEY, JSON.stringify(convertedInvoices));

    // 5. Convert debts
    const debts = this.getDebts();
    const convertedDebts = debts.map((d) => ({
      ...d,
      totalAmount: Math.round(d.totalAmount * multiplier),
      currentBalance: Math.round(d.currentBalance * multiplier)
    }));
    localStorage.setItem(DEBTS_KEY, JSON.stringify(convertedDebts));

    // 6. Convert investments
    const investments = this.getInvestments();
    const convertedInvestments = investments.map((i) => ({
      ...i,
      initialAmount: Math.round(i.initialAmount * multiplier),
      currentAmount: Math.round(i.currentAmount * multiplier)
    }));
    localStorage.setItem(INVESTMENTS_KEY, JSON.stringify(convertedInvestments));

    window.dispatchEvent(new Event("storage_db_update"));
  },

  // --- STREAK CALCULATOR ---
  getStreakDays(): number {
    const movements = this.getMovements();
    const settings = this.getSettings();
    if (movements.length === 0) return (settings.bonusStreakDays || 0);
    
    // Extract unique dates of movements
    const dates = Array.from(new Set(movements.map((m) => m.date))).sort();
    if (dates.length === 0) return (settings.bonusStreakDays || 0);

    const todayStr = new Date().toISOString().split("T")[0];
    
    // Get yesterday's date string
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // If there is no movement today AND no movement yesterday, the streak is 0
    if (!dates.includes(todayStr) && !dates.includes(yesterdayStr)) {
      return 0;
    }

    // Start scanning backwards from the most recent date in the streak
    let streak = 0;
    let checkDate = new Date();
    
    // If there's no movement today, but there is one yesterday, start checking from yesterday
    if (!dates.includes(todayStr) && dates.includes(yesterdayStr)) {
      checkDate = yesterday;
    }

    // To prevent infinite loop in case of abnormal dates, limit search to 100 days
    for (let i = 0; i < 100; i++) {
      const checkStr = checkDate.toISOString().split("T")[0];
      if (dates.includes(checkStr)) {
        streak++;
        // Go back 1 day
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak + (settings.bonusStreakDays || 0);
  },

  addPoints(points: number): void {
    const settings = this.getSettings();
    settings.points = (settings.points || 0) + points;
    this.saveSettings(settings);
  },

  addBonusStreakDays(days: number): void {
    const settings = this.getSettings();
    settings.bonusStreakDays = (settings.bonusStreakDays || 0) + days;
    this.saveSettings(settings);
  },

  // --- AUTOMATED REMINDERS CHECK ---
  checkInvoiceAndDebtReminders(): void {
    const invoices = this.getInvoices();
    const debts = this.getDebts();
    const notifications = this.getNotifications();
    const todayStr = new Date().toISOString().split("T")[0];
    const today = new Date(todayStr);

    let changed = false;

    // Check Invoices
    invoices.forEach((inv) => {
      if (inv.status === "pendiente") {
        const dueDate = new Date(inv.dueDate);
        const diffMs = dueDate.getTime() - today.getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 3) {
          const key3Days = `noti-inv-${inv.id}-3days`;
          const exists = notifications.some((n) => n.id === key3Days);
          if (!exists) {
            const newNoti: AppNotification = {
              id: key3Days,
              title: "⏰ Factura Vence en 3 Días",
              message: `Tu factura "${inv.name}" por valor de $${formatNumberWithDots(inv.amount)} vence en 3 días (${inv.dueDate}). ¡Evita recargos!`,
              date: todayStr,
              isRead: false,
              type: "alert",
            };
            notifications.unshift(newNoti);
            changed = true;
          }
        } else if (diffDays === 0) {
          const keyToday = `noti-inv-${inv.id}-today`;
          const exists = notifications.some((n) => n.id === keyToday);
          if (!exists) {
            const newNoti: AppNotification = {
              id: keyToday,
              title: "🚨 Factura Vence HOY",
              message: `Tu factura "${inv.name}" de $${formatNumberWithDots(inv.amount)} vence hoy. Por favor realízalo pronto.`,
              date: todayStr,
              isRead: false,
              type: "alert",
            };
            notifications.unshift(newNoti);
            changed = true;
          }
        }
      }
    });

    // Check Debts
    debts.forEach((debt) => {
      if (debt.currentBalance > 0) {
        const dueDate = new Date(debt.dueDate);
        const diffMs = dueDate.getTime() - today.getTime();
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 3) {
          const key3Days = `noti-debt-${debt.id}-3days`;
          const exists = notifications.some((n) => n.id === key3Days);
          if (!exists) {
            const newNoti: AppNotification = {
              id: key3Days,
              title: "💳 Pago de Tarjeta en 3 Días",
              message: `La fecha límite de pago para "${debt.name}" es en 3 días (${debt.dueDate}). Saldo pendiente: $${formatNumberWithDots(debt.currentBalance)}.`,
              date: todayStr,
              isRead: false,
              type: "alert",
            };
            notifications.unshift(newNoti);
            changed = true;
          }
        } else if (diffDays === 0) {
          const keyToday = `noti-debt-${debt.id}-today`;
          const exists = notifications.some((n) => n.id === keyToday);
          if (!exists) {
            const newNoti: AppNotification = {
              id: keyToday,
              title: "🚨 Fecha Límite de Pago de Tarjeta HOY",
              message: `Hoy vence el plazo de pago para "${debt.name}". Saldo pendiente: $${formatNumberWithDots(debt.currentBalance)}.`,
              date: todayStr,
              isRead: false,
              type: "alert",
            };
            notifications.unshift(newNoti);
            changed = true;
          }
        }
      }
    });

    if (changed) {
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
      window.dispatchEvent(new Event("storage_db_update"));
    }
  },

  // --- DATA MANAGEMENT ---
  deleteAllData(): void {
    localStorage.clear();
    this.seedDatabase(); // Re-seed initial data, or leave empty. If user wants a complete wipe, maybe don't seed? Let's just clear except user.
    // Actually the user wants to delete all data.
    const user = this.getCurrentUser();
    localStorage.clear();
    if (user) this.setCurrentUser(user);
    this.saveSettings(DEFAULT_SETTINGS);
    window.dispatchEvent(new Event("storage_db_update"));
  },

  exportDataCSV(): string {
    const movements = this.getMovements();
    let csv = "ID,Tipo,Comercio,Monto,Categoria,Fecha\n";
    movements.forEach(m => {
      csv += `${m.id},${m.type},"${m.merchant}",${m.amount},${m.category},${m.date}\n`;
    });
    return csv;
  },

  // --- CATEGORY CORRECTION LEARNED DICTIONARY ---
  getMerchantCategoryCorrections(): Record<string, string> {
    const data = localStorage.getItem("finanzas_plus_merchant_corrections");
    if (!data) return {};
    try { return JSON.parse(data); } catch { return {}; }
  },

  saveMerchantCategoryCorrection(merchant: string, categoryId: string): void {
    const corrections = this.getMerchantCategoryCorrections();
    corrections[merchant.toLowerCase().trim()] = categoryId;
    localStorage.setItem("finanzas_plus_merchant_corrections", JSON.stringify(corrections));
  },
};
