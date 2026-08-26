export type MovementType = "gasto" | "ingreso";

export interface Movement {
  id: string;
  type: MovementType;
  merchant: string;
  amount: number;
  category: string;
  date: string;
  photoUri?: string; // Base64 or local image representation
  splitWith?: { personName: string; amount: number }[];
  splitType?: "me_deben" | "debo";
}

export interface Pocket {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  color: string;
}

export interface Invoice {
  id: string;
  name: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: "pendiente" | "pagada" | "vencida";
}

export interface Currency {
  code: string;
  symbol: string;
  name: string;
}

export interface AppSettings {
  currencyCode: string;
  monthlyGoal: number;
  userName: string;
  categoryBudgets?: Record<string, number>;
  roundUpActive?: boolean;
  roundUpPocketId?: string;
  points?: number;
  bonusStreakDays?: number;
  theme?: "light" | "dark" | "system";
  isDiscreetMode?: boolean;
  textSize?: "normal" | "large";
  biometricLock?: boolean;
  isPremium?: boolean; // New property
  hasCompletedTutorial?: boolean;
  isNewUser?: boolean;
  notificationsEnabled?: {
    unusualSpending: boolean;
    billReminders: boolean;
    streak: boolean;
  };
  avatarType?: "initials" | "emoji" | "image";
  avatarValue?: string;
  avatarColor?: string;
}

export interface AppUser {
  email: string;
  name: string;
  avatarUrl?: string;
  provider: "google" | "local" | "apple";
}

export interface CategoryInfo {
  id: string;
  name: string;
  icon: string; // Lucide icon name string
  color: string; // Hex color code
}

export interface Debt {
  id: string;
  name: string;
  type: "tarjeta" | "prestamo" | "otro";
  totalAmount: number;     // e.g. Limit
  currentBalance: number;  // e.g. Owed amount
  dueDate: string;         // YYYY-MM-DD
  color: string;
  cutOffDate?: string;     // Fecha de corte (YYYY-MM-DD)
  minimumPayment?: number; // Pago mínimo
}

export interface Investment {
  id: string;
  name: string;
  type: "acciones" | "cripto" | "plazo_fijo" | "otro";
  initialAmount: number;
  currentAmount: number;
  yieldPercentage: number;
  date: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: "info" | "alert" | "success" | "tip";
}

export interface AppReview {
  id: string;
  userName: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
  avatarUrl?: string;
}

export interface SavingsChallenge {
  id: string;
  name: string;
  targetDays: number;
  currentDays: number;
  startDate: string;
  isCompleted: boolean;
}

export const CATEGORIES_GASTO: Record<string, CategoryInfo> = {
  comida: { id: "comida", name: "Comida", icon: "Utensils", color: "#FF9142" },
  transporte: { id: "transporte", name: "Transporte", icon: "Car", color: "#6C4CF1" },
  entretenimiento: { id: "entretenimiento", name: "Entretenimiento", icon: "Film", color: "#FF6B6B" },
  compras: { id: "compras", name: "Compras", icon: "ShoppingBag", color: "#3FCF8E" },
  servicios: { id: "servicios", name: "Servicios", icon: "Zap", color: "#F5B700" },
  salud: { id: "salud", name: "Salud", icon: "HeartPulse", color: "#3EC6E0" },
  deudas: { id: "deudas", name: "Deudas", icon: "CreditCard", color: "#EF4444" },
  ahorro: { id: "ahorro", name: "Ahorro", icon: "PiggyBank", color: "#EC4899" },
  inversiones: { id: "inversiones", name: "Inversiones", icon: "TrendingUp", color: "#10B981" },
  educacion: { id: "educacion", name: "Educación", icon: "BookOpen", color: "#8B5CF6" },
  hogar: { id: "hogar", name: "Hogar", icon: "Home", color: "#3B82F6" },
  otros: { id: "otros", name: "Otros", icon: "Grid", color: "#9C8FD9" },
};

export const CATEGORIES_INGRESO: Record<string, CategoryInfo> = {
  salario: { id: "salario", name: "Salario", icon: "Briefcase", color: "#3FCF8E" },
  freelance: { id: "freelance", name: "Freelance", icon: "Laptop", color: "#3EC6E0" },
  transferencia: { id: "transferencia", name: "Transferencia", icon: "ArrowLeftRight", color: "#6C4CF1" },
  venta: { id: "venta", name: "Venta", icon: "Tag", color: "#FF9142" },
  inversiones: { id: "inversiones", name: "Inversiones", icon: "TrendingUp", color: "#10B981" },
  reembolso: { id: "reembolso", name: "Reembolso", icon: "Receipt", color: "#F59E0B" },
  otros: { id: "otros", name: "Otros", icon: "Grid", color: "#9C8FD9" },
};

export const ALL_CURRENCIES: Record<string, Currency> = {
  MXN: { code: "MXN", symbol: "$", name: "Peso Mexicano" },
  USD: { code: "USD", symbol: "US$", name: "Dólar Estadounidense" },
  EUR: { code: "EUR", symbol: "€", name: "Euro" },
  COP: { code: "COP", symbol: "$", name: "Peso Colombiano" },
  ARS: { code: "ARS", symbol: "$", name: "Peso Argentino" },
  CLP: { code: "CLP", symbol: "$", name: "Peso Chileno" },
  PEN: { code: "PEN", symbol: "S/", name: "Sol Peruano" },
  BRL: { code: "BRL", symbol: "R$", name: "Real Brasileño" },
  GBP: { code: "GBP", symbol: "£", name: "Libra Esterlina" },
  JPY: { code: "JPY", symbol: "¥", name: "Yen Japonés" },
  CAD: { code: "CAD", symbol: "C$", name: "Dólar Canadiense" },
  AUD: { code: "AUD", symbol: "A$", name: "Dólar Australiano" },
  CHF: { code: "CHF", symbol: "Fr.", name: "Franco Suizo" },
  CNY: { code: "CNY", symbol: "¥", name: "Yuan Chino" },
  INR: { code: "INR", symbol: "₹", name: "Rupia India" },
  KRW: { code: "KRW", symbol: "₩", name: "Won Surcoreano" },
  TRY: { code: "TRY", symbol: "₺", name: "Lira Turca" },
  RUB: { code: "RUB", symbol: "₽", name: "Rublo Ruso" },
  ZAR: { code: "ZAR", symbol: "R", name: "Rand Sudafricano" },
};
