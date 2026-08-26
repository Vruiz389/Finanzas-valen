import React, { useState, useRef } from "react";
import { User, Wallet, ShieldCheck, DollarSign, Edit, Check, Settings, Sparkles, LogOut, RefreshCw, BookOpen, Share2, Shield, Gift, Target, Info, Moon, Sun, Lock, Download, Trash2, Smartphone, Fingerprint, Type, ArrowLeft, Mail, Flame, Award, Zap, CheckCircle2, Search, Camera, Upload, Image as ImageIcon, Smile, Palette, X, Scale, FileText, ExternalLink, AlertTriangle, AlertOctagon } from "lucide-react";
import { AppSettings, ALL_CURRENCIES, Movement } from "../types";
import { db } from "../db";
import { logout } from "../lib/auth";
import { formatCurrency } from "../utils";
import { motion, AnimatePresence } from "motion/react";
import { PremiumModal } from "./PremiumModal";
import { LegalModal, LegalDocType } from "./LegalModal";

// Helper to compute initials from username
const getInitials = (name: string) => {
  const parts = (name || "").trim().split(/\s+/);
  if (parts.length >= 2 && parts[0] && parts[1]) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return (name?.[0] || "U").toUpperCase();
};

// Client-side image compressor to ensure lightweight storage
const compressAndCropAvatar = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 280;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        // Center crop square
        const minDim = Math.min(img.width, img.height);
        const startX = (img.width - minDim) / 2;
        const startY = (img.height - minDim) / 2;

        ctx.drawImage(img, startX, startY, minDim, minDim, 0, 0, size, size);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error("No se pudo procesar la imagen"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Error al leer el archivo"));
    reader.readAsDataURL(file);
  });
};

const PRESET_AVATARS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=240&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=240&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=240&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=240&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=240&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=240&auto=format&fit=crop&q=80"
];

const PRESET_EMOJIS = ["🦊", "🚀", "💎", "🌸", "⚡", "🥑", "👑", "🦄", "🐱", "🦁", "🌟", "🍕", "🎯", "💸", "☕", "🔥"];

const COLOR_GRADIENTS = [
  { id: "violet", label: "Violeta Finanzas", class: "bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7]" },
  { id: "ocean", label: "Azul Océano", class: "bg-gradient-to-tr from-[#3B82F6] to-[#60A5FA]" },
  { id: "emerald", label: "Verde Esmeralda", class: "bg-gradient-to-tr from-[#10B981] to-[#34D399]" },
  { id: "amber", label: "Ámbar Dorado", class: "bg-gradient-to-tr from-[#F59E0B] to-[#FBBF24]" },
  { id: "rose", label: "Rosa Neón", class: "bg-gradient-to-tr from-[#EC4899] to-[#F472B6]" },
  { id: "coral", label: "Rojo Coral", class: "bg-gradient-to-tr from-[#EF4444] to-[#F87171]" },
  { id: "cyan", label: "Cian Turquesa", class: "bg-gradient-to-tr from-[#06B6D4] to-[#22D3EE]" },
  { id: "dark", label: "Gris Grafito", class: "bg-gradient-to-tr from-[#1E293B] to-[#475569]" },
];

interface ProfileViewProps {
  settings: AppSettings;
  movements: Movement[];
  onUpdateSettings: (settings: AppSettings) => void;
  onSignOut: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
  onOpenTutorial?: () => void;
  onBack?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  settings,
  movements,
  onUpdateSettings,
  onSignOut,
  showToast,
  onOpenTutorial,
  onBack,
}) => {
  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const isPremium = settings.isPremium || false;

  const currency = ALL_CURRENCIES[settings.currencyCode] || ALL_CURRENCIES.MXN;

  // Name editing states
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(settings.userName);

  // Avatar editing states
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditingAvatar, setIsEditingAvatar] = useState(false);
  const [avatarType, setAvatarType] = useState<"initials" | "emoji" | "image">(settings.avatarType || "initials");
  const [avatarValue, setAvatarValue] = useState(settings.avatarValue || "");
  const [avatarColor, setAvatarColor] = useState(settings.avatarColor || "bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7]");

  // Pending currency for conversion selection
  const [pendingCurrencyCode, setPendingCurrencyCode] = useState<string | null>(null);

  // Active Tab state
  const [activeTab, setActiveTab] = useState<"settings" | "tutorial" | "privacy" | "share" | "rewards">("settings");

  // Reward state
  const [showReward, setShowReward] = useState(false);

  // About Screen state
  const [showAboutScreen, setShowAboutScreen] = useState(false);

  // Delete All Data Confirmation Modal state
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [isDeletingData, setIsDeletingData] = useState(false);

  // Legal Modal state
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalDoc, setLegalModalDoc] = useState<LegalDocType>("terms");

  const handleOpenLegal = (doc: LegalDocType) => {
    setLegalModalDoc(doc);
    setLegalModalOpen(true);
  };

  // Gamification states
  const [selectedMilestone, setSelectedMilestone] = useState<number>(1); // Default to milestone index 1 (Ahorrador Constante) or 0 (Principiante)

  const [currencySearch, setCurrencySearch] = useState("");

  // Interactive Tutorial states
  const [activeTutorialTab, setActiveTutorialTab] = useState<"inicio" | "bolsillos" | "deudas" | "inversiones" | "ia">("inicio");
  const [scannerState, setScannerState] = useState<"idle" | "scanning" | "done">("idle");
  const [scannedResult, setScannedResult] = useState<{ category: string; description: string; amount: number } | null>(null);
  const [pocketSimAmount, setPocketSimAmount] = useState<number>(350); // Simulated pocket savings
  const [debtsPaidSim, setDebtsPaidSim] = useState<boolean>(false); // Simulated debt payment state
  const [simMonthlyContribution, setSimMonthlyContribution] = useState<number>(150); // Simulator monthly investment
  const [simYears, setSimYears] = useState<number>(10); // Simulator years
  const [aiDiagnosticQuery, setAiDiagnosticQuery] = useState<string | null>(null); // Current simulated Gemini prompt
  const [aiDiagnosticLoading, setAiDiagnosticLoading] = useState<boolean>(false);
  const [aiDiagnosticResponse, setAiDiagnosticResponse] = useState<string | null>(null);

  // Filter current month expenses to display next to the goal
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonthIndex = today.getMonth();

  const totalExpense = movements
    .filter((m) => {
      if (m.type !== "gasto") return false;
      const mDate = new Date(m.date + "T12:00:00");
      return mDate.getFullYear() === currentYear && mDate.getMonth() === currentMonthIndex;
    })
    .reduce((sum, m) => sum + m.amount, 0);

  const formatMoney = (value: number) => {
    return formatCurrency(value, currency.symbol, settings.isDiscreetMode);
  };

  const handleCurrencyChange = (code: string) => {
    if (code === settings.currencyCode) return;
    setPendingCurrencyCode(code);
  };

  const handleConfirmCurrencyConversion = (shouldConvert: boolean) => {
    if (!pendingCurrencyCode) return;
    if (shouldConvert) {
      db.convertAllDataToNewCurrency(settings.currencyCode, pendingCurrencyCode);
      // We also update setting's currency code
      onUpdateSettings({
        ...settings,
        currencyCode: pendingCurrencyCode,
        monthlyGoal: Math.round(db.getSettings().monthlyGoal) // get the newly scaled goal
      });
    } else {
      onUpdateSettings({
        ...settings,
        currencyCode: pendingCurrencyCode,
      });
    }
    setPendingCurrencyCode(null);
  };

  const handleGoalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSettings({
      ...settings,
      monthlyGoal: parseInt(e.target.value) || 1000,
    });
  };

  const handleSaveName = () => {
    if (!tempName.trim()) return;
    onUpdateSettings({
      ...settings,
      userName: tempName.trim(),
    });
    setIsEditingName(false);
  };

  const handleToggleBiometric = () => {
    onUpdateSettings({
      ...settings,
      biometricLock: !settings.biometricLock,
    });
  };

  const handleThemeChange = (theme: "light" | "dark" | "system") => {
    onUpdateSettings({
      ...settings,
      theme,
    });
  };

  const handleTextSizeChange = (textSize: "normal" | "large") => {
    onUpdateSettings({
      ...settings,
      textSize,
    });
  };

  const handleExportData = () => {
    const csv = db.exportDataCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'finanzas_plus_datos.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDeleteAllData = () => {
    setShowDeleteConfirmModal(true);
  };

  const handleConfirmDeleteAll = async () => {
    setIsDeletingData(true);
    try {
      // 1. Wipe local databases, storage, settings, photos, users, custom categories, pockets, debts, etc.
      db.deleteAllData();
      
      // 2. Clear any active auth sessions
      await logout();

      // 3. Clear all browser session data and caches
      try {
        sessionStorage.clear();
        localStorage.clear();
      } catch (err) {
        console.warn("Storage clear error:", err);
      }

      setShowDeleteConfirmModal(false);
      setIsDeletingData(false);

      if (showToast) {
        showToast("Cuenta, fotos, registros y datos eliminados correctamente", "success");
      }

      // 4. Return immediately to the login / welcome screen
      onSignOut();
    } catch (error) {
      console.error("Error al eliminar todos los datos:", error);
      setIsDeletingData(false);
      setShowDeleteConfirmModal(false);
      db.deleteAllData();
      onSignOut();
    }
  };

  const handleSaveAvatar = () => {
    const finalValue = avatarType === "initials"
      ? (avatarValue.trim().toUpperCase() || getInitials(settings.userName))
      : avatarValue;

    const updatedSettings: AppSettings = {
      ...settings,
      avatarType,
      avatarValue: finalValue,
      avatarColor,
    };
    onUpdateSettings(updatedSettings);
    db.saveSettings(updatedSettings);
    window.dispatchEvent(new Event("storage_db_update"));
    setIsEditingAvatar(false);
    if (showToast) {
      showToast(avatarType === "image" ? "¡Foto de perfil guardada con éxito!" : "¡Avatar actualizado con éxito!", "success");
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressAndCropAvatar(file);
      setAvatarValue(compressed);
      setAvatarType("image");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      if (showToast) {
        showToast("Foto cargada. Presiona 'Guardar Avatar' para aplicar.", "success");
      }
    } catch (err) {
      console.error("Error al procesar avatar:", err);
      if (showToast) {
        showToast("No se pudo procesar la imagen seleccionada", "error");
      }
    }
  };

  const handleShareApp = () => {
    // Simulate sharing
    if (navigator.share) {
      navigator.share({
        title: 'Finanzas+',
        text: '¡Mira esta app para controlar tus gastos y ahorrar con IA!',
        url: window.location.href,
      }).then(() => {
        db.addBonusStreakDays(10);
        db.addPoints(50);
        setShowReward(true);
        setTimeout(() => setShowReward(false), 4000);
      }).catch((err) => {
        // Handle cancellation gracefully
        if (err.name !== 'AbortError') {
          console.error('Error sharing:', err);
        }
      });
    } else {
      // Fallback for desktop/unsupported
      db.addBonusStreakDays(10);
      db.addPoints(50);
      setShowReward(true);
      setTimeout(() => setShowReward(false), 4000);
      showToast ? showToast("¡Gracias por compartir! Te sumamos 10 días de racha y 50 puntos 🎉") : alert("¡Gracias por compartir! (Enlace copiado al portapapeles). Te hemos sumado 10 días a tu racha y 50 puntos.");
      navigator.clipboard.writeText(window.location.href);
    }
  };

  // Dynamic bounds for Goal range input depending on active currency (especially COP support!)
  const isCop = settings.currencyCode === "COP";
  const isMxn = settings.currencyCode === "MXN";
  const sliderMin = isCop ? 100000 : isMxn ? 1000 : 100;
  const sliderMax = isCop ? 60000000 : isMxn ? 150000 : 20000;
  const sliderStep = isCop ? 100000 : isMxn ? 500 : 100;

  if (showAboutScreen) {
    return (
      <motion.div
        key="about-screen"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="flex flex-col space-y-6 pb-24 font-plus text-[#1D1533] dark:text-white"
        id="about-app-screen"
      >
        {/* Header with Back button */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowAboutScreen(false)}
            className="w-10 h-10 bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-full flex items-center justify-center shadow-sm text-[#6C4CF1] active:scale-95 transition"
            id="about-back-btn"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus">Acerca de la app</h2>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-medium">Información y soporte</span>
          </div>
        </div>

        {/* About App Card */}
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app flex flex-col items-center text-center space-y-6">
          {/* App Logo or icon */}
          <div className="w-16 h-16 bg-[#6C4CF1] rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-100 dark:shadow-none">
            <Sparkles className="w-9 h-9" />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-[#1D1533] dark:text-white">Finanzas+</h3>
            <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-bold bg-[#EDE7FC] dark:bg-[#251D38] px-2.5 py-1 rounded-full text-[#6C4CF1]">
              Versión 1.0.0
            </span>
          </div>

          <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] leading-relaxed max-w-xs font-medium">
            Tu compañero inteligente para gestionar gastos, crear bolsillos de ahorro, registrar deudas, invertir y dominar tus finanzas personales de forma sencilla.
          </p>

          <div className="w-full border-t border-slate-100 dark:border-white/5 my-2" />

          {/* Sections */}
          <div className="w-full space-y-4 text-left">
            <div>
              <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase block">Creado por</span>
              <span className="text-sm font-black text-[#1D1533] dark:text-white">Valentina Ruiz</span>
            </div>

            <div>
              <span className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase block">Contacto</span>
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm font-bold text-[#1D1533] dark:text-white font-mono">vruiz389@gmail.com</span>
                <a
                  href="mailto:vruiz389@gmail.com?subject=Consulta%20sobre%20Finanzas%2B"
                  className="px-3 py-1.5 bg-[#6C4CF1] hover:bg-[#5b3ed9] text-white rounded-xl text-[10px] font-black transition active:scale-95 flex items-center gap-1 shadow-sm"
                  id="email-contact-btn"
                >
                  <Mail className="w-3.5 h-3.5" /> Enviar Correo
                </a>
              </div>
            </div>
          </div>

          <div className="w-full border-t border-slate-100 dark:border-white/5 my-2" />

          {/* Legal and Privacy links */}
          <div className="flex flex-wrap justify-center items-center gap-3 text-xs font-extrabold text-[#6C4CF1] dark:text-[#A78BFA]">
            <button
              type="button"
              onClick={() => handleOpenLegal("terms")}
              className="hover:underline flex items-center gap-1 active:scale-95 transition"
              id="about-terms-btn"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>Términos y condiciones</span>
            </button>
            <span className="text-[#EDE7FC] dark:text-white/10">•</span>
            <button
              type="button"
              onClick={() => handleOpenLegal("privacy")}
              className="hover:underline flex items-center gap-1 active:scale-95 transition"
              id="about-privacy-btn"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Aviso de privacidad (Ley 1581)</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-[10px] text-[#7A7191] dark:text-[#A89FBF] font-medium pt-4">
          © 2026 Valentina Ruiz. Todos los derechos reservados.
        </div>

        {/* Legal Modal Component */}
        <LegalModal
          isOpen={legalModalOpen}
          onClose={() => setLegalModalOpen(false)}
          initialDoc={legalModalDoc}
        />
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col space-y-6 pb-24 font-plus" id="profile-view-container">
      {/* Header */}
      <div className="flex items-center space-x-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-full flex items-center justify-center shadow-sm text-[#6C4CF1] active:scale-95 transition shrink-0 cursor-pointer"
            id="profile-header-back-btn"
            title="Volver a Inicio"
            aria-label="Volver a Inicio"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <div className="flex flex-col">
          <h2 className="text-xl font-extrabold text-[#1D1533] dark:text-white font-plus title-underline">Mi Perfil</h2>
          <span className="text-xs text-[#7A7191] dark:text-[#A89FBF] mt-1 font-medium">Gestiona tu identidad y preferencias</span>
        </div>
      </div>

      <PremiumModal isOpen={showPremiumModal} onClose={() => setShowPremiumModal(false)} showToast={showToast} />
      
      {/* Profile Card */}
      <div className="glass shadow-apple rounded-3xl p-6 relative flex flex-col border-none" id="profile-avatar-card">
        {/* Sparkles background accent */}
        <div className="absolute top-5 right-5 text-amber-400 pointer-events-none">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center">
            {/* Avatar Rendering */}
            <div
              className={`w-16 h-16 rounded-full flex items-center justify-center text-white font-black text-2xl shadow-[0_4px_14px_rgba(108,76,241,0.25)] border-2 border-white dark:border-white/20 relative cursor-pointer group shrink-0 overflow-hidden ${settings.avatarType !== "image" ? (settings.avatarColor || "bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7]") : "bg-white"}`}
              onClick={() => {
                setAvatarType(settings.avatarType || "initials");
                setAvatarValue(settings.avatarValue || (settings.avatarType === "initials" ? getInitials(settings.userName) : ""));
                setAvatarColor(settings.avatarColor || "bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7]");
                setIsEditingAvatar(!isEditingAvatar);
              }}
              id="profile-avatar-big"
              title="Toca para cambiar tu foto de perfil o avatar"
            >
              {settings.avatarType === "image" && settings.avatarValue ? (
                <img src={settings.avatarValue} className="w-full h-full rounded-full object-cover" alt="Avatar" />
              ) : settings.avatarType === "emoji" && settings.avatarValue ? (
                <span className="text-3xl">{settings.avatarValue}</span>
              ) : (
                <span className="text-xl font-black tracking-wide text-white">
                  {(settings.avatarType === "initials" && settings.avatarValue?.trim()) || getInitials(settings.userName)}
                </span>
              )}
              
              <div className="absolute inset-0 bg-black/40 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="w-4 h-4 text-white" />
                <span className="text-[8px] font-bold text-white mt-0.5">Editar</span>
              </div>
            </div>

            {/* Name input/label and info */}
            <div className="flex-1 ml-4 flex flex-col text-left justify-center">
              {isEditingName ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={tempName}
                    maxLength={22}
                    onChange={(e) => setTempName(e.target.value)}
                    className="bg-slate-50 dark:bg-white/[0.06] border border-slate-200 dark:border-white/10 text-sm font-extrabold text-slate-900 dark:text-white px-2.5 py-1 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-[#6B4EF9] w-40"
                  />
                  <button
                    onClick={handleSaveName}
                    className="p-1.5 bg-emerald-500 text-white rounded-xl active:scale-95 transition"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3.5px]" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white leading-tight font-plus">{settings.userName}</h3>
                  <button
                    onClick={() => {
                      setTempName(settings.userName);
                      setIsEditingName(true);
                    }}
                    className="p-1 text-slate-400 dark:text-[#9B96B0] hover:text-[#6B4EF9] dark:hover:text-[#8C6FF7] transition-colors"
                    title="Editar nombre"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarType(settings.avatarType || "initials");
                    setAvatarValue(settings.avatarValue || (settings.avatarType === "initials" ? getInitials(settings.userName) : ""));
                    setAvatarColor(settings.avatarColor || "bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7]");
                    setIsEditingAvatar(true);
                  }}
                  className="text-[10px] font-bold text-[#6B4EF9] dark:text-[#8C6FF7] hover:underline flex items-center gap-1"
                >
                  <Camera className="w-3 h-3" />
                  <span>Cambiar foto</span>
                </button>
                <span className="text-[9px] font-semibold text-slate-400 dark:text-[#9B96B0]">
                  • Miembro activo
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Avatar Customization Expanded Accordion */}
        <AnimatePresence>
          {isEditingAvatar && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 rounded-2xl p-4 mt-4 flex flex-col space-y-4 overflow-hidden z-10"
              id="avatar-customizer-panel"
            >
              <div className="flex justify-between items-center text-xs font-black text-slate-900 dark:text-white">
                <div className="flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-[#6B4EF9] dark:text-[#8C6FF7]" />
                  <span>Personalizar Foto & Avatar</span>
                </div>
                <button
                  onClick={() => setIsEditingAvatar(false)}
                  className="w-6 h-6 rounded-full bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-300 dark:hover:bg-white/20 transition text-xs"
                >
                  ✕
                </button>
              </div>

              {/* Live Preview Display */}
              <div className="flex flex-col items-center justify-center py-2 bg-white dark:bg-white/[0.03] rounded-2xl border border-slate-200/60 dark:border-white/[0.06] p-3">
                <span className="text-[10px] font-bold text-slate-400 dark:text-[#9B96B0] uppercase tracking-wider mb-2">
                  Vista Previa en Vivo
                </span>
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center text-white font-black text-3xl shadow-lg border-2 border-white dark:border-white/20 overflow-hidden relative ${avatarType !== "image" ? avatarColor : "bg-white"}`}
                >
                  {avatarType === "image" && avatarValue ? (
                    <img src={avatarValue} className="w-full h-full object-cover" alt="Vista previa avatar" />
                  ) : avatarType === "emoji" && avatarValue ? (
                    <span className="text-4xl">{avatarValue}</span>
                  ) : (
                    <span className="text-2xl font-black text-white tracking-wider">
                      {avatarValue.trim() || getInitials(settings.userName)}
                    </span>
                  )}
                </div>
              </div>

              {/* Mode Selector Tabs */}
              <div className="grid grid-cols-3 gap-1.5 bg-slate-200/60 dark:bg-white/[0.06] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setAvatarType("image");
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${avatarType === "image" ? "bg-white dark:bg-[#1C172C] text-[#6B4EF9] dark:text-[#8C6FF7] shadow-xs" : "text-slate-600 dark:text-[#9B96B0] hover:text-slate-900 dark:hover:text-white"}`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Foto</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarType("initials");
                    if (!avatarValue || avatarType === "image") {
                      setAvatarValue(getInitials(settings.userName));
                    }
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${avatarType === "initials" ? "bg-white dark:bg-[#1C172C] text-[#6B4EF9] dark:text-[#8C6FF7] shadow-xs" : "text-slate-600 dark:text-[#9B96B0] hover:text-slate-900 dark:hover:text-white"}`}
                >
                  <Type className="w-3.5 h-3.5" />
                  <span>Iniciales</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAvatarType("emoji");
                    if (!avatarValue || avatarType === "image" || avatarValue.length > 2) {
                      setAvatarValue("🚀");
                    }
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${avatarType === "emoji" ? "bg-white dark:bg-[#1C172C] text-[#6B4EF9] dark:text-[#8C6FF7] shadow-xs" : "text-slate-600 dark:text-[#9B96B0] hover:text-slate-900 dark:hover:text-white"}`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>Emoji</span>
                </button>
              </div>

              {/* TAB 1: Foto */}
              {avatarType === "image" && (
                <div className="flex flex-col space-y-3">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-3 px-3 rounded-xl border-2 border-dashed border-[#6B4EF9]/40 hover:border-[#6B4EF9] bg-[#6B4EF9]/5 dark:bg-[#6B4EF9]/10 text-[#6B4EF9] dark:text-[#8C6FF7] text-xs font-bold flex items-center justify-center gap-2 transition active:scale-98"
                    >
                      <Upload className="w-4 h-4 shrink-0" />
                      <span>{avatarValue ? "Cambiar foto de galería" : "Subir foto desde tu dispositivo"}</span>
                    </button>

                    {avatarValue && (
                      <button
                        type="button"
                        onClick={() => {
                          setAvatarType("initials");
                          setAvatarValue(getInitials(settings.userName));
                        }}
                        className="py-3 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold transition"
                        title="Quitar foto y usar iniciales"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {/* Preset Avatars */}
                  <div className="flex flex-col space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      O elige un avatar de muestra
                    </span>
                    <div className="grid grid-cols-6 gap-2">
                      {PRESET_AVATARS.map((url, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAvatarValue(url);
                            setAvatarType("image");
                          }}
                          className={`w-11 h-11 rounded-full overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 ${avatarValue === url ? "border-[#6B4EF9] ring-2 ring-[#6B4EF9]/40 scale-105" : "border-slate-200 dark:border-white/10 opacity-80 hover:opacity-100"}`}
                        >
                          <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: Iniciales */}
              {avatarType === "initials" && (
                <div className="flex flex-col space-y-3">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      Escribe tus iniciales
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={avatarValue}
                        placeholder={getInitials(settings.userName)}
                        maxLength={3}
                        onChange={(e) => setAvatarValue(e.target.value.toUpperCase())}
                        className="w-24 bg-white dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-2 text-center text-base font-black text-slate-900 dark:text-white uppercase tracking-widest focus:outline-hidden focus:ring-1 focus:ring-[#6B4EF9]"
                      />
                      <button
                        type="button"
                        onClick={() => setAvatarValue(getInitials(settings.userName))}
                        className="flex-1 py-2 px-3 rounded-xl bg-slate-200/70 dark:bg-white/[0.06] hover:bg-slate-300 dark:hover:bg-white/10 text-[11px] font-bold text-slate-700 dark:text-slate-200 transition text-center"
                      >
                        Iniciales de mi nombre ({getInitials(settings.userName)})
                      </button>
                    </div>
                  </div>

                  {/* Gradient Color Selector */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      Color de fondo
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {COLOR_GRADIENTS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setAvatarColor(c.class)}
                          className={`h-9 rounded-xl ${c.class} flex items-center justify-center shadow-xs transition-transform active:scale-95 ${avatarColor === c.class ? "ring-2 ring-offset-2 ring-slate-800 dark:ring-white scale-105" : "opacity-85 hover:opacity-100"}`}
                          title={c.label}
                        >
                          {avatarColor === c.class && <Check className="w-4 h-4 text-white drop-shadow-sm" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Emoji */}
              {avatarType === "emoji" && (
                <div className="flex flex-col space-y-3">
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      Escribe o pega un emoji
                    </label>
                    <input
                      type="text"
                      placeholder="Ej. 🚀, 🦊, 🌸"
                      value={avatarValue}
                      onChange={(e) => setAvatarValue(e.target.value)}
                      className="w-full bg-white dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10 rounded-xl px-3 py-2 text-center text-2xl focus:outline-hidden focus:ring-1 focus:ring-[#6B4EF9]"
                      maxLength={4}
                    />
                  </div>

                  {/* Preset Emojis */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      Emojis populares
                    </label>
                    <div className="grid grid-cols-8 gap-1.5 bg-white dark:bg-white/[0.03] p-2 rounded-xl border border-slate-200/60 dark:border-white/[0.06]">
                      {PRESET_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => setAvatarValue(emoji)}
                          className={`text-xl p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition active:scale-90 ${avatarValue === emoji ? "bg-[#6B4EF9]/10 ring-1 ring-[#6B4EF9]" : ""}`}
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Gradient Color Selector */}
                  <div className="flex flex-col space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">
                      Color de fondo
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {COLOR_GRADIENTS.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setAvatarColor(c.class)}
                          className={`h-9 rounded-xl ${c.class} flex items-center justify-center shadow-xs transition-transform active:scale-95 ${avatarColor === c.class ? "ring-2 ring-offset-2 ring-slate-800 dark:ring-white scale-105" : "opacity-85 hover:opacity-100"}`}
                          title={c.label}
                        >
                          {avatarColor === c.class && <Check className="w-4 h-4 text-white drop-shadow-sm" />}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditingAvatar(false)}
                  className="flex-1 py-2.5 bg-slate-200/70 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold hover:bg-slate-300 dark:hover:bg-white/10 transition"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveAvatar}
                  className="flex-1 py-2.5 bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] text-white rounded-xl text-xs font-extrabold shadow-md hover:opacity-95 transition flex items-center justify-center gap-1.5"
                  id="save-avatar-btn"
                >
                  <Check className="w-4 h-4" />
                  <span>Guardar Avatar</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Divider */}
        <div className="w-full border-t border-slate-100 dark:border-white/5 my-4" />

        {/* Stats Row */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center text-center">
          <div className="flex flex-col items-center justify-center">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#A89FBF]">Gastado</span>
            <span className="text-lg font-black text-[#FF6B6B] font-plus mt-1 truncate max-w-full tabular">
              {formatMoney(totalExpense)}
            </span>
          </div>

          <div className="w-[1px] h-8 bg-[#EDE7FC] dark:bg-white/5" />

          <div className="flex flex-col items-center justify-center">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#A89FBF]">Límite</span>
            <span className="text-lg font-black text-[#6C4CF1] font-plus mt-1 truncate max-w-full tabular">
              {formatMoney(settings.monthlyGoal)}
            </span>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2" id="profile-tabs">
        {/* TAB: Ajustes */}
        <button
          onClick={() => setActiveTab("settings")}
          className={`h-20 flex flex-col items-center justify-center rounded-2xl border transition duration-200 active:scale-95 text-center px-1 ${
            activeTab === "settings"
              ? "bg-[#6C4CF1] border-[#6C4CF1] text-white shadow-lg shadow-indigo-100 dark:shadow-none"
              : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-[#7A7191] dark:text-[#A89FBF]"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${activeTab === "settings" ? "bg-white/20 text-white" : "bg-[#EDE7FC] text-[#6C4CF1]"}`}>
            <Settings className="w-4 h-4" />
          </div>
          <span className={`text-[8px] font-black leading-tight ${activeTab === "settings" ? "text-white" : "text-[#1D1533] dark:text-white"}`}>Ajustes</span>
        </button>

        {/* TAB: Premios */}
        <button
          onClick={() => setActiveTab("rewards")}
          className={`h-20 flex flex-col items-center justify-center rounded-2xl border transition duration-200 active:scale-95 text-center px-1 ${
            activeTab === "rewards"
              ? "bg-[#6C4CF1] border-[#6C4CF1] text-white shadow-lg shadow-indigo-100 dark:shadow-none"
              : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-[#7A7191] dark:text-[#A89FBF]"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${activeTab === "rewards" ? "bg-white/20 text-white" : "bg-red-50 dark:bg-red-950/20 text-red-500"}`}>
            <Target className="w-4 h-4" />
          </div>
          <span className={`text-[8px] font-black leading-tight ${activeTab === "rewards" ? "text-white" : "text-[#1D1533] dark:text-white"}`}>Premios</span>
        </button>

        {/* TAB: Tutorial */}
        <button
          onClick={() => setActiveTab("tutorial")}
          className={`h-20 flex flex-col items-center justify-center rounded-2xl border transition duration-200 active:scale-95 text-center px-1 ${
            activeTab === "tutorial"
              ? "bg-[#6C4CF1] border-[#6C4CF1] text-white shadow-lg shadow-indigo-100 dark:shadow-none"
              : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-[#7A7191] dark:text-[#A89FBF]"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${activeTab === "tutorial" ? "bg-white/20 text-white" : "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500"}`}>
            <BookOpen className="w-4 h-4" />
          </div>
          <span className={`text-[8px] font-black leading-tight ${activeTab === "tutorial" ? "text-white" : "text-[#1D1533] dark:text-white"}`}>Tutorial</span>
        </button>

        {/* TAB: Seguridad */}
        <button
          onClick={() => setActiveTab("privacy")}
          className={`h-20 flex flex-col items-center justify-center rounded-2xl border transition duration-200 active:scale-95 text-center px-1 ${
            activeTab === "privacy"
              ? "bg-[#6C4CF1] border-[#6C4CF1] text-white shadow-lg shadow-indigo-100 dark:shadow-none"
              : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-[#7A7191] dark:text-[#A89FBF]"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${activeTab === "privacy" ? "bg-white/20 text-white" : "bg-blue-50 dark:bg-blue-950/20 text-blue-500"}`}>
            <Shield className="w-4 h-4" />
          </div>
          <span className={`text-[8px] font-black leading-tight ${activeTab === "privacy" ? "text-white" : "text-[#1D1533] dark:text-white"}`}>Seguridad</span>
        </button>

        {/* TAB: Compartir */}
        <button
          onClick={() => setActiveTab("share")}
          className={`h-20 flex flex-col items-center justify-center rounded-2xl border transition duration-200 active:scale-95 text-center px-1 ${
            activeTab === "share"
              ? "bg-[#6C4CF1] border-[#6C4CF1] text-white shadow-lg shadow-indigo-100 dark:shadow-none"
              : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-[#7A7191] dark:text-[#A89FBF]"
          }`}
        >
          <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-1.5 ${activeTab === "share" ? "bg-white/20 text-white" : "bg-amber-50 dark:bg-amber-950/20 text-amber-500"}`}>
            <Share2 className="w-4 h-4" />
          </div>
          <span className={`text-[8px] font-black leading-tight ${activeTab === "share" ? "text-white" : "text-[#1D1533] dark:text-white"}`}>Compartir</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === "settings" && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-col space-y-6"
          >
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app flex flex-col space-y-3" id="currency-selector-section">
              <label className="text-xs font-black text-[#1D1533] dark:text-white font-plus uppercase tracking-wider title-underline">Selecciona tu Moneda</label>
              <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-normal font-medium">
                El símbolo de la divisa elegida se aplicará a todas las cifras de balances, gastos, ingresos, presupuestos y reportes.
              </p>

              {/* Search Bar for Currency */}
              <div className="relative pt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Buscar moneda (ej. USD, Sol, Peso...)"
                  value={currencySearch}
                  onChange={(e) => setCurrencySearch(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-[#151121] border border-[#EDE7FC] dark:border-[#2D2442] rounded-xl pl-9 pr-4 py-2 text-[10px] font-bold text-[#1D1533] dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:ring-1 focus:ring-[#6C4CF1] transition-all"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1 max-h-[220px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-800" id="currency-grid">
                {Object.entries(ALL_CURRENCIES)
                  .filter(([code, curr]) => 
                    code.toLowerCase().includes(currencySearch.toLowerCase()) || 
                    curr.name.toLowerCase().includes(currencySearch.toLowerCase())
                  )
                  .map(([code, curr]) => {
                  const isSelected = settings.currencyCode === code;
                  return (
                    <button
                      key={code}
                      onClick={() => handleCurrencyChange(code)}
                      className={`py-4 px-2 rounded-2xl border transition-all duration-300 flex flex-col items-center justify-center space-y-1 active:scale-95 ${
                        isSelected
                          ? "bg-[#6C4CF1]/10 border-[#6C4CF1] text-[#6C4CF1] shadow-lg shadow-indigo-100/50 dark:shadow-none scale-105"
                          : "bg-white dark:bg-[#1E182D] border-[#EDE7FC] dark:border-[#2D2442] text-slate-500 hover:text-[#1D1533] dark:text-white"
                      }`}
                    >
                      <span className="text-xl font-black">{curr.symbol}</span>
                      <span className="text-[10px] font-black uppercase tracking-tight opacity-70 tabular">{curr.code}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Control deslizante de meta mensual */}
            <div className="glass shadow-apple rounded-[28px] p-5 flex flex-col space-y-4 border-none" id="budget-slider-section">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <label className="text-xs font-black text-[#1D1533] dark:text-white uppercase tracking-wider title-underline">Meta Mensual</label>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter">Tu límite de gasto</span>
                </div>
                <div className="flex items-center gap-2 bg-[#6C4CF1]/5 px-3 py-1 rounded-xl">
                  <span className="text-sm font-black text-[#6C4CF1] tabular">
                    {formatMoney(settings.monthlyGoal)}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed font-medium">
                Ajusta tu tope mensual deseado. Te alertaremos cuando estés cerca de alcanzar este límite.
              </p>


              <div className="pt-2 flex flex-col space-y-4">
                <div className="relative h-6 flex items-center">
                  <input
                    type="range"
                    min={sliderMin}
                    max={sliderMax}
                    step={sliderStep}
                    value={settings.monthlyGoal}
                    onChange={handleGoalChange}
                    className="w-full h-1.5 bg-slate-100 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-[#6C4CF1]"
                    id="budget-range-slider"
                  />
                </div>
                <div className="flex justify-between text-[10px] text-slate-400 font-black tabular">
                  <span>{formatMoney(sliderMin)}</span>
                  <span>{formatMoney(sliderMax)}</span>
                </div>
              </div>

            </div>

            {/* Preferencias de Visualización */}
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app flex flex-col space-y-4">
              <label className="text-xs font-bold text-[#1D1533] dark:text-white font-plus border-b border-slate-100 pb-2">Apariencia</label>
              
              {/* Tema */}
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white">Modo de color</span>
                </div>
                <div className="flex bg-slate-50 dark:bg-[#251D38] p-1 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442]">
                  <button
                    onClick={() => handleThemeChange("light")}
                    className={`p-1.5 rounded-lg transition-all ${settings.theme === "light" ? "bg-[#6C4CF1] text-white shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"}`}
                  >
                    <Sun className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleThemeChange("system")}
                    className={`p-1.5 rounded-lg transition-all ${settings.theme === "system" || !settings.theme ? "bg-[#6C4CF1] text-white shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"}`}
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleThemeChange("dark")}
                    className={`p-1.5 rounded-lg transition-all ${settings.theme === "dark" ? "bg-[#6C4CF1] text-white shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"}`}
                  >
                    <Moon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Tamaño de texto */}
              <div className="flex justify-between items-center pt-2">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white">Tamaño de texto</span>
                </div>
                <div className="flex bg-slate-50 dark:bg-[#251D38] p-1 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442]">
                  <button
                    onClick={() => handleTextSizeChange("normal")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${(!settings.textSize || settings.textSize === "normal") ? "bg-[#6C4CF1] text-white shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-[#6C4CF1]"}`}
                  >
                    Normal
                  </button>
                  <button
                    onClick={() => handleTextSizeChange("large")}
                    className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all ${settings.textSize === "large" ? "bg-[#6C4CF1] text-white shadow-sm" : "text-slate-400 hover:text-slate-600 dark:hover:text-[#6C4CF1]"}`}
                  >
                    Grande
                  </button>
                </div>
              </div>
            </div>

            {/* Notificaciones */}
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app flex flex-col space-y-4">
              <label className="text-xs font-bold text-[#1D1533] dark:text-white font-plus border-b border-slate-100 pb-2">Notificaciones</label>
              
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white">Gasto inusual</span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">Alertas por montos altos</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ ...settings, notificationsEnabled: { ...settings.notificationsEnabled, unusualSpending: !settings.notificationsEnabled?.unusualSpending } as any })}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.notificationsEnabled?.unusualSpending !== false ? "bg-[#3FCF8E]" : "bg-slate-200"}`}
                >
                  <motion.div animate={{ x: settings.notificationsEnabled?.unusualSpending !== false ? 16 : 0 }} className="w-4 h-4 bg-white dark:bg-[#1E182D] rounded-full shadow-sm" />
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white">Recordatorios de facturas</span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">Avisos de pago próximo</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ ...settings, notificationsEnabled: { ...settings.notificationsEnabled, billReminders: !settings.notificationsEnabled?.billReminders } as any })}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.notificationsEnabled?.billReminders !== false ? "bg-[#3FCF8E]" : "bg-slate-200"}`}
                >
                  <motion.div animate={{ x: settings.notificationsEnabled?.billReminders !== false ? 16 : 0 }} className="w-4 h-4 bg-white dark:bg-[#1E182D] rounded-full shadow-sm" />
                </button>
              </div>

              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white">Rachas y progreso</span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">Motivación y recordatorios de registro</span>
                </div>
                <button
                  onClick={() => onUpdateSettings({ ...settings, notificationsEnabled: { ...settings.notificationsEnabled, streak: !settings.notificationsEnabled?.streak } as any })}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.notificationsEnabled?.streak !== false ? "bg-[#3FCF8E]" : "bg-slate-200"}`}
                >
                  <motion.div animate={{ x: settings.notificationsEnabled?.streak !== false ? 16 : 0 }} className="w-4 h-4 bg-white dark:bg-[#1E182D] rounded-full shadow-sm" />
                </button>
              </div>
            </div>

            {/* Privacidad y Seguridad */}
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app flex flex-col space-y-4">
              <label className="text-xs font-bold text-[#1D1533] dark:text-white font-plus border-b border-slate-100 pb-2">Privacidad y Datos</label>
              
              {/* Bloqueo biométrico */}
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white flex items-center gap-1.5"><Fingerprint className="w-4 h-4 text-[#6C4CF1]"/> Bloqueo de App</span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5">Pedir Face ID / Huella al iniciar</span>
                </div>
                <button
                  onClick={handleToggleBiometric}
                  className={`w-10 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${settings.biometricLock ? "bg-[#3FCF8E]" : "bg-slate-200"}`}
                >
                  <motion.div
                    animate={{ x: settings.biometricLock ? 16 : 0 }}
                    className="w-4 h-4 bg-white dark:bg-[#1E182D] rounded-full shadow-sm"
                  />
                </button>
              </div>

              {/* Términos y Condiciones */}
              <button
                onClick={() => handleOpenLegal("terms")}
                className="w-full flex justify-between items-center pt-2 group"
                id="profile-legal-terms-row"
              >
                <div className="flex flex-col items-start text-left">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white group-hover:text-[#6C4CF1] transition-colors flex items-center gap-1.5">
                    <Scale className="w-3.5 h-3.5 text-[#6C4CF1]" /> Términos y Condiciones de Uso
                  </span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">Marco regulatorio, licencias y naturaleza del servicio</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6C4CF1]" />
              </button>

              {/* Aviso de Privacidad y Habeas Data */}
              <button
                onClick={() => handleOpenLegal("privacy")}
                className="w-full flex justify-between items-center pt-1 group"
                id="profile-legal-privacy-row"
              >
                <div className="flex flex-col items-start text-left">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white group-hover:text-[#6C4CF1] transition-colors flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Política de Privacidad & Habeas Data
                  </span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">Ley 1581 de 2012, derechos y tratamiento de datos</span>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#6C4CF1]" />
              </button>

              {/* Exportar datos */}
              <button
                onClick={handleExportData}
                className="w-full flex justify-between items-center pt-2 group"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold text-[#1D1533] dark:text-white group-hover:text-[#6C4CF1] transition-colors">Exportar mis datos (CSV)</span>
                  <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">Descarga tus movimientos</span>
                </div>
                <Download className="w-4 h-4 text-slate-400 group-hover:text-[#6C4CF1]" />
              </button>

              {/* Borrar datos */}
              <button
                onClick={handleDeleteAllData}
                className="w-full flex justify-between items-center pt-2 group"
              >
                <div className="flex flex-col items-start">
                  <span className="text-xs font-bold text-red-500">Borrar todos mis datos</span>
                  <span className="text-[9px] text-red-400">Acción irreversible</span>
                </div>
                <Trash2 className="w-4 h-4 text-red-400" />
              </button>
            </div>

            {/* App Security Badge */}
            <div className="bg-slate-50 dark:bg-[#251D38] border border-slate-100 rounded-2xl p-4 flex items-center space-x-3 text-left">
              <ShieldCheck className="w-8 h-8 text-[#3FCF8E] shrink-0" />
              <div className="flex flex-col">
                <span className="text-xs font-bold text-[#1D1533] dark:text-white font-plus">Datos Guardados Localmente</span>
                <span className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] mt-0.5 font-medium leading-relaxed">
                  Finanzas+ almacena de forma segura todos tus registros en el almacenamiento encriptado de tu dispositivo. No compartimos tus datos.
                </span>
              </div>
            </div>

            {/* Acerca de la app Row */}
            <button
              onClick={() => setShowAboutScreen(true)}
              className="w-full flex justify-between items-center bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-5 shadow-app group"
              id="profile-about-app-btn"
            >
              <div className="flex flex-col items-start text-left">
                <span className="text-xs font-bold text-[#1D1533] dark:text-white group-hover:text-[#6C4CF1] transition-colors">Acerca de la app</span>
                <span className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">Información de versión, creador y contacto</span>
              </div>
              <Info className="w-4 h-4 text-slate-400 group-hover:text-[#6C4CF1] transition-colors" />
            </button>

            {/* Cerrar Sesión Button */}
            <button
              onClick={onSignOut}
              className="w-full py-3.5 bg-red-50 hover:bg-red-100/60 border border-red-100 rounded-2xl text-red-600 font-bold text-xs transition duration-200 active:scale-95 flex items-center justify-center space-x-2 font-plus shadow-sm"
              id="profile-sign-out-btn"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Cerrar Sesión</span>
            </button>
          </motion.div>
        )}

        {activeTab === "rewards" && (() => {
          const streakDays = db.getStreakDays();
          const pocketsCount = db.getPockets().length;
          const movementsCount = movements.length;

          // Compute realistic, live XP based on actual database stats
          const streakXp = streakDays * 150;
          const movementsXp = movementsCount * 45;
          const pocketsXp = pocketsCount * 125;
          const totalXp = streakXp + movementsXp + pocketsXp + 200;

          // Determine Level details based on total XP
          let level = 1;
          let levelTitle = "Explorador de Finanzas";
          let minXpForLevel = 0;
          let maxXpForLevel = 500;
          let levelIcon = "🌱";
          let levelColor = "from-emerald-400 to-teal-500 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500";

          if (totalXp > 5000) {
            level = 5;
            levelTitle = "Magnate de Diamante";
            minXpForLevel = 5000;
            maxXpForLevel = 10000;
            levelIcon = "💎";
            levelColor = "from-cyan-400 to-blue-500 bg-cyan-50 dark:bg-cyan-950/20 text-cyan-500";
          } else if (totalXp > 3000) {
            level = 4;
            levelTitle = "Estratega de Oro";
            minXpForLevel = 3000;
            maxXpForLevel = 5000;
            levelIcon = "🏆";
            levelColor = "from-amber-400 to-orange-500 bg-amber-50 dark:bg-amber-950/20 text-amber-500";
          } else if (totalXp > 1500) {
            level = 3;
            levelTitle = "Acumulador de Plata";
            minXpForLevel = 1500;
            maxXpForLevel = 3000;
            levelIcon = "🥈";
            levelColor = "from-slate-300 to-slate-500 bg-slate-50 dark:bg-slate-800 text-slate-500";
          } else if (totalXp > 500) {
            level = 2;
            levelTitle = "Guardián de Bronce";
            minXpForLevel = 500;
            maxXpForLevel = 1500;
            levelIcon = "🛡️";
            levelColor = "from-[#6C4CF1] to-violet-500 bg-[#EDE7FC] dark:bg-[#251D38] text-[#6C4CF1]";
          }

          const xpIntoCurrentLevel = totalXp - minXpForLevel;
          const xpNeededForNextLevel = maxXpForLevel - minXpForLevel;
          const levelProgressPercent = Math.min(100, Math.round((xpIntoCurrentLevel / xpNeededForNextLevel) * 100));

          // Quest evaluation
          const todayStr = new Date().toISOString().split('T')[0];
          const hasMovementToday = movements.some(m => m.date === todayStr);
          const hasPocket = pocketsCount > 0;
          const hasBalancedExpenses = totalExpense < settings.monthlyGoal * 0.5;

          const rewardsMilestones = [
            {
              days: 3,
              label: "Principiante",
              icon: "🌱",
              color: "from-teal-400 to-emerald-500",
              badgeColor: "bg-teal-50 dark:bg-teal-950/30 text-teal-600 dark:text-teal-400 border-teal-100 dark:border-teal-900/30",
              perk: "XP Multiplier 1.1x",
              bonus: "50 Puntos de Experiencia extra",
              desc: "¡El comienzo de un gran viaje! Has demostrado el valor de dar el primer paso registrando tus movimientos durante 3 días consecutivos. Estás sembrando la semilla de una vida financiera libre de preocupaciones."
            },
            {
              days: 7,
              label: "Constancia Activa",
              icon: "🚀",
              color: "from-orange-400 to-amber-500",
              badgeColor: "bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 border-orange-100 dark:border-orange-900/30",
              perk: "XP Multiplier 1.25x",
              bonus: "150 Puntos de Experiencia extra",
              desc: "¡Increíble disciplina! Mantener tu registro durante 7 días seguidos automatiza tu mente para reconocer tus hábitos de gasto. Estás en la fase de despegue y tu salud financiera te lo agradecerá."
            },
            {
              days: 15,
              label: "Experto Financiero",
              icon: "🏆",
              color: "from-[#6C4CF1] to-indigo-600",
              badgeColor: "bg-violet-50 dark:bg-violet-950/30 text-[#6C4CF1] dark:text-violet-400 border-violet-100 dark:border-violet-900/30",
              perk: "XP Multiplier 1.5x",
              bonus: "300 Puntos extra + Medalla virtual en Perfil",
              desc: "¡Dominio total! 15 días consecutivos registrando tus finanzas te convierten en un planificador experto. Sabes exactamente a dónde va cada centavo y posees el control absoluto de tu presupuesto mensual."
            },
            {
              days: 30,
              label: "Mito del Ahorro",
              icon: "💎",
              color: "from-cyan-400 to-blue-600",
              badgeColor: "bg-cyan-50 dark:bg-cyan-950/30 text-cyan-600 dark:text-cyan-400 border-cyan-100 dark:border-cyan-900/30",
              perk: "XP Multiplier 2.0x",
              bonus: "1,000 Puntos extra + Racha de Platino permanente",
              desc: "¡Nivel Legendario! Has alcanzado el hábito supremo. 30 días seguidos de constancia demuestran que las finanzas personales son parte de tu ADN. Tu futuro económico está blindado gracias a tu perseverancia implacable."
            }
          ];

          return (
            <motion.div
              key="rewards"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex flex-col space-y-5"
            >
              {/* Card 1: User's Gamified Level & XP */}
              <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app relative overflow-hidden">
                {/* Decorative background glow */}
                <div className="absolute -right-16 -top-16 w-36 h-36 bg-[#6C4CF1] opacity-5 dark:opacity-10 rounded-full blur-2xl pointer-events-none" />

                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-white/5">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm ${levelColor.split(" ").slice(2).join(" ")}`}>
                      {levelIcon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[9px] font-extrabold uppercase tracking-widest text-[#7A7191] dark:text-[#A89FBF]">Rango Financiero</span>
                        <span className="bg-[#6C4CF1]/10 text-[#6C4CF1] text-[8px] font-extrabold px-1.5 py-0.5 rounded-md">NV {level}</span>
                      </div>
                      <h4 className="text-sm font-black text-[#1D1533] dark:text-white mt-0.5 font-plus">{levelTitle}</h4>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Total XP</span>
                    <span className="text-sm font-black text-[#6C4CF1] tabular">{totalXp.toLocaleString()} pts</span>
                  </div>
                </div>

                {/* XP Progress Bar */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold">
                    <span>Siguiente Nivel</span>
                    <span>{xpIntoCurrentLevel} / {xpNeededForNextLevel} XP ({levelProgressPercent}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-[#251D38] h-3 rounded-full overflow-hidden border border-slate-200 dark:border-white/5 p-0.5">
                    <motion.div
                      className={`h-full bg-gradient-to-r ${levelColor.split(" ").slice(0, 2).join(" ")} rounded-full`}
                      initial={{ width: 0 }}
                      animate={{ width: `${levelProgressPercent}%` }}
                      transition={{ duration: 1.2, ease: "easeOut" }}
                    />
                  </div>
                </div>

                {/* Simple level metrics */}
                <div className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-slate-100 dark:border-white/5 text-center">
                  <div className="flex flex-col items-center">
                    <Flame className="w-4 h-4 text-orange-500 mb-1" />
                    <span className="text-[8px] text-slate-400 font-extrabold uppercase">Racha</span>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200 mt-0.5">{streakDays} días</span>
                  </div>
                  <div className="flex flex-col items-center border-x border-slate-100 dark:border-white/5">
                    <CheckCircle2 className="w-4 h-4 text-[#3FCF8E] mb-1" />
                    <span className="text-[8px] text-slate-400 font-extrabold uppercase">Registros</span>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200 mt-0.5">{movementsCount} movs</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <Wallet className="w-4 h-4 text-sky-500 mb-1" />
                    <span className="text-[8px] text-slate-400 font-extrabold uppercase">Bolsillos</span>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200 mt-0.5">{pocketsCount} creados</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Interactive Milestones Showcase */}
              <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app space-y-5">
                <div>
                  <h3 className="text-xs font-black uppercase text-[#1D1533] dark:text-white tracking-widest flex items-center gap-1.5 mb-1">
                    <Award className="w-4 h-4 text-amber-500 animate-bounce" /> Niveles de Constancia
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Selecciona una tarjeta para ver tus beneficios, premios y progreso detallado de forma dinámica.</p>
                </div>

                {/* Horizontal list of Milestone mini-cards */}
                <div className="grid grid-cols-4 gap-2">
                  {rewardsMilestones.map((ms, idx) => {
                    const isSelected = selectedMilestone === idx;
                    const isUnlocked = streakDays >= ms.days;
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedMilestone(idx)}
                        className={`p-2.5 rounded-2xl border transition-all duration-300 flex flex-col items-center text-center relative focus:outline-hidden ${
                          isSelected
                            ? "bg-[#EDE7FC] dark:bg-[#251D38] border-[#6C4CF1] shadow-md scale-105"
                            : "bg-slate-50/50 dark:bg-[#151121] border-slate-100 dark:border-[#2D2442] opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* Lock / Unlock Icon */}
                        <div className="absolute top-1 right-1 text-[8px]">
                          {isUnlocked ? (
                            <span className="text-emerald-500 font-bold">✓</span>
                          ) : (
                            <Lock className="w-2.5 h-2.5 text-slate-400" />
                          )}
                        </div>

                        <span className="text-lg mb-1">{ms.icon}</span>
                        <span className="text-[9px] font-black text-[#1D1533] dark:text-white truncate w-full">{ms.label}</span>
                        <span className="text-[8px] text-slate-400 font-bold mt-0.5">{ms.days}d</span>
                      </button>
                    );
                  })}
                </div>

                {/* Large Dynamic Card with transition */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={selectedMilestone}
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.25 }}
                    className={`rounded-2xl p-5 border flex flex-col space-y-4 ${rewardsMilestones[selectedMilestone].badgeColor}`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-2">
                        <span className="text-2xl">{rewardsMilestones[selectedMilestone].icon}</span>
                        <div>
                          <h4 className="text-xs font-black font-plus">{rewardsMilestones[selectedMilestone].label}</h4>
                          <span className="text-[8px] font-bold uppercase tracking-wide opacity-80">Requisito: {rewardsMilestones[selectedMilestone].days} días seguidos</span>
                        </div>
                      </div>
                      <span className="text-[9px] font-extrabold px-2.5 py-1 rounded-full bg-white dark:bg-black/30 shadow-xs border border-inherit">
                        {streakDays >= rewardsMilestones[selectedMilestone].days ? "✨ Desbloqueado" : `🔒 Faltan ${rewardsMilestones[selectedMilestone].days - streakDays} días`}
                      </span>
                    </div>

                    <p className="text-[10px] leading-relaxed opacity-90 font-medium">
                      {rewardsMilestones[selectedMilestone].desc}
                    </p>

                    {/* Milestone Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-bold">
                        <span>Progreso de Racha</span>
                        <span>{Math.min(rewardsMilestones[selectedMilestone].days, streakDays)} / {rewardsMilestones[selectedMilestone].days} días ({Math.min(100, Math.round((streakDays / rewardsMilestones[selectedMilestone].days) * 100))}%)</span>
                      </div>
                      <div className="w-full bg-white/40 dark:bg-black/20 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-current rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, (streakDays / rewardsMilestones[selectedMilestone].days) * 100)}%` }}
                        />
                      </div>
                    </div>

                    {/* Perks info */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-current/10 text-left">
                      <div>
                        <span className="text-[8px] font-bold uppercase opacity-75 block">Beneficios activos</span>
                        <span className="text-[9px] font-black flex items-center gap-1 mt-0.5">
                          <Zap className="w-3 h-3 text-amber-500 shrink-0" /> {rewardsMilestones[selectedMilestone].perk}
                        </span>
                      </div>
                      <div>
                        <span className="text-[8px] font-bold uppercase opacity-75 block">Premio de Desbloqueo</span>
                        <span className="text-[9px] font-black flex items-center gap-1 mt-0.5">
                          <Gift className="w-3 h-3 text-rose-500 shrink-0" /> {rewardsMilestones[selectedMilestone].bonus}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Card 3: Live Daily Quests ("Misiones Diarias") */}
              <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app space-y-4">
                <div>
                  <h3 className="text-xs font-black uppercase text-[#1D1533] dark:text-white tracking-widest flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-violet-500" /> Misiones Diarias
                  </h3>
                  <p className="text-[10px] text-slate-400 font-medium">Completa estas tareas cotidianas para acelerar tu nivel y asegurar tus recompensas hoy.</p>
                </div>

                <div className="space-y-2.5">
                  {/* Quest 1 */}
                  <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-[#151121] border border-slate-100 dark:border-[#2D2442] rounded-2xl">
                    <div className="flex items-start gap-2.5">
                      <div className={`p-1.5 rounded-lg mt-0.5 ${hasMovementToday ? "bg-emerald-50 text-emerald-500" : "bg-amber-50 text-amber-500"}`}>
                        <Check className={`w-3.5 h-3.5 ${hasMovementToday ? "stroke-[3px]" : "opacity-40"}`} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[#1D1533] dark:text-white">Primer Registro de Hoy</span>
                        <span className="text-[9px] text-slate-400">Registra un gasto o ingreso el día de hoy</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${hasMovementToday ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                      {hasMovementToday ? "+100 XP (Listo)" : "+100 XP"}
                    </span>
                  </div>

                  {/* Quest 2 */}
                  <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-[#151121] border border-slate-100 dark:border-[#2D2442] rounded-2xl">
                    <div className="flex items-start gap-2.5">
                      <div className={`p-1.5 rounded-lg mt-0.5 ${hasPocket ? "bg-emerald-50 text-emerald-500" : "bg-amber-50 text-amber-500"}`}>
                        <Check className={`w-3.5 h-3.5 ${hasPocket ? "stroke-[3px]" : "opacity-40"}`} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[#1D1533] dark:text-white">Planificador de Bolsillos</span>
                        <span className="text-[9px] text-slate-400">Ten al menos 1 bolsillo de ahorro activo</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${hasPocket ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                      {hasPocket ? "+150 XP (Listo)" : "+150 XP"}
                    </span>
                  </div>

                  {/* Quest 3 */}
                  <div className="flex items-center justify-between p-3 bg-slate-50/50 dark:bg-[#151121] border border-slate-100 dark:border-[#2D2442] rounded-2xl">
                    <div className="flex items-start gap-2.5">
                      <div className={`p-1.5 rounded-lg mt-0.5 ${hasBalancedExpenses ? "bg-emerald-50 text-emerald-500" : "bg-amber-50 text-amber-500"}`}>
                        <Check className={`w-3.5 h-3.5 ${hasBalancedExpenses ? "stroke-[3px]" : "opacity-40"}`} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] font-black text-[#1D1533] dark:text-white">Ahorro Responsable</span>
                        <span className="text-[9px] text-slate-400">Gastos mensuales debajo del 50% de la meta</span>
                      </div>
                    </div>
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${hasBalancedExpenses ? "bg-emerald-500/10 text-emerald-600" : "bg-slate-100 dark:bg-white/5 text-slate-400"}`}>
                      {hasBalancedExpenses ? "+200 XP (Listo)" : "+200 XP"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })()}

        {activeTab === "tutorial" && (
          <motion.div
            key="tutorial"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-col space-y-4"
          >
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-3 text-[#6C4CF1]">
                  <BookOpen className="w-6 h-6 animate-pulse" />
                  <div>
                    <h3 className="text-base font-black text-[#1D1533] dark:text-white">Guía Interactiva y Funcionalidades</h3>
                    <p className="text-[10px] text-slate-400 font-medium">Explora todo el ecosistema real disponible en Valen Finanzas</p>
                  </div>
                </div>

                {onOpenTutorial && (
                  <button
                    onClick={onOpenTutorial}
                    className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6C4CF1] to-[#8C6DF8] text-white text-xs font-black shadow-md shadow-indigo-200 dark:shadow-none hover:opacity-95 active:scale-95 transition"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Iniciar Tour Interactivo</span>
                  </button>
                )}
              </div>

              {/* Comprehensive Map of Real App Features */}
              <div className="space-y-4 bg-[#EDE9FC]/45 dark:bg-[#151121]/50 p-4 rounded-2xl border border-violet-100/50 dark:border-white/5">
                <h4 className="text-[10px] font-black text-[#6C4CF1] uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Mapa del Ecosistema Real de la App
                </h4>
                
                <div className="grid grid-cols-1 gap-2.5 text-left">
                  {/* Item 1 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>🏠</span> Pantalla de Inicio (Dashboard Principal)
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Saludo con mascota robótica animada, contador de racha de ahorro activo, control de presupuesto mensual (con avisos inteligentes de consumo), balance total, historial de transacciones, recordatorios de facturas y accesos directos.
                    </p>
                  </div>

                  {/* Item 2 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>🤖</span> Escáner Inteligente & Asesor de Gastos IA
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Usa el <strong>Escáner de Tickets</strong> (botón "+" central) cargando una foto para que Gemini IA autocomplete montos y categorías. También audita tus finanzas usando el <strong>Asesor de Gastos IA</strong> en la pantalla de inicio.
                    </p>
                  </div>

                  {/* Item 3 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>📊</span> Estadísticas y Análisis Visual
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Gráficos interactivos de categorías de gastos e ingresos (diagrama de pastel) y evolución mensual histórica (diagrama de áreas/líneas) para tomar el control absoluto de tus hábitos.
                    </p>
                  </div>

                  {/* Item 4 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>📉</span> Gestor de Deudas y Préstamos
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Registra préstamos que has hecho ("A cobrar") y dinero que te han prestado ("A pagar"). La app calcula tu saldo neto restando las deudas activas para darte cifras reales.
                    </p>
                  </div>

                  {/* Item 5 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>👥</span> Dividir Cuentas (Dividir)
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Pestaña especializada para dividir cuentas o gastos grupales. Añade participantes, define el costo total de la cuenta o propina, y visualiza la porción exacta que debe aportar cada persona.
                    </p>
                  </div>

                  {/* Item 6 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>💼</span> Bolsillos & Facturas (Metas e Invoices)
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Crea alcancías virtuales para apartar fondos (<strong>Bolsillos</strong>) y planifica gastos obligatorios como servicios de streaming, agua o electricidad (<strong>Facturas recurrentes</strong>) con recordatorios.
                    </p>
                  </div>

                  {/* Item 7 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>📈</span> Simulador de Inversiones de Interés Compuesto
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Calcula proyecciones financieras a largo plazo. Ingresa tu capital inicial, aportes mensuales y tasa anual estimada para ver la magia del interés compuesto.
                    </p>
                  </div>

                  {/* Item 8 */}
                  <div className="bg-white dark:bg-[#1E182D] p-3 rounded-xl border border-[#EDE7FC] dark:border-[#2D2442] space-y-1">
                    <span className="text-[10px] font-black text-[#1D1533] dark:text-white flex items-center gap-1">
                      <span>🏆</span> Gamificación, Niveles y Misiones
                    </span>
                    <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                      Gana puntos de experiencia (XP) reales al registrar movimientos, crear bolsillos y mantener una racha constante. Sube de nivel y desbloquea hitos de recompensas financieras.
                    </p>
                  </div>
                </div>
              </div>

              {/* Title separator */}
              <div className="pt-2 border-t border-slate-100 dark:border-white/5">
                <span className="text-[10px] font-black text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider block text-left mb-3">
                  👇 Pruébalas en Vivo (Simuladores de Entrenamiento)
                </span>
              </div>

              {/* Interactive Sub-tabs with icons */}
              <div className="grid grid-cols-5 gap-1 bg-slate-50 dark:bg-[#151121] p-1 rounded-2xl border border-slate-100 dark:border-white/5">
                {[
                  { id: "inicio", label: "Escáner", icon: "🏠" },
                  { id: "bolsillos", label: "Bolsillos", icon: "💼" },
                  { id: "deudas", label: "Deudas", icon: "📉" },
                  { id: "inversiones", label: "Simulador", icon: !isPremium ? "🔒" : "📈" },
                  { id: "ia", label: "Asesor", icon: !isPremium ? "🔒" : "🤖" }
                ].map((tab) => {
                  const isActive = activeTutorialTab === tab.id;
                  const isLocked = !isPremium && (tab.id === "inversiones" || tab.id === "ia");
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        if (isLocked) {
                          setShowPremiumModal(true);
                        } else {
                          setActiveTutorialTab(tab.id as any);
                        }
                      }}
                      className={`py-2 rounded-xl flex flex-col items-center justify-center text-center transition-all ${
                        isActive
                          ? "bg-white dark:bg-[#1E182D] text-[#6C4CF1] shadow-sm font-black border border-slate-100 dark:border-[#2C233D]"
                          : "text-slate-400 dark:text-slate-500 hover:text-slate-600 font-bold"
                      }`}
                    >
                      <span className="text-sm">{tab.icon}</span>
                      <span className="text-[8px] mt-0.5 truncate w-full px-0.5">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic tutorial section rendering */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTutorialTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {activeTutorialTab === "inicio" && (
                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center gap-1.5">
                          <span>🏠</span> Registros y Escaneo con IA de Tickets
                        </h4>
                        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                          Puedes añadir transacciones de manera manual mediante categorías coloridas, o bien usar nuestro escáner inteligente impulsado por <strong className="text-[#6C4CF1]">Gemini AI</strong>. ¡Pruébalo en vivo aquí abajo!
                        </p>
                      </div>

                      {/* Interactive Scanned simulated ticket container */}
                      <div className="bg-slate-50 dark:bg-[#151121] rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-3">
                        <span className="text-[9px] font-extrabold text-[#6C4CF1] uppercase tracking-wider block">Escáner Interactivo en Acción</span>
                        
                        {scannerState === "idle" && (
                          <div className="space-y-2">
                            <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">
                              Imagina que tomas una foto de tu ticket de compra. Dale clic al botón para enviarlo a Gemini:
                            </p>
                            <button
                              onClick={() => {
                                setScannerState("scanning");
                                setTimeout(() => {
                                  setScannerState("done");
                                  setScannedResult({
                                    category: "Alimentos 🍕",
                                    description: "Consumo de Pizza y Refrescos en Restaurante",
                                    amount: 18.90
                                  });
                                }, 1500);
                              }}
                              className="w-full py-3 bg-[#6C4CF1] hover:bg-[#5b3ed9] text-white rounded-xl text-[10px] font-black transition active:scale-95 flex items-center justify-center gap-1.5 shadow-sm"
                            >
                              📸 Escanear Ticket de Prueba con IA
                            </button>
                          </div>
                        )}

                        {scannerState === "scanning" && (
                          <div className="flex flex-col items-center py-4 space-y-2">
                            <RefreshCw className="w-6 h-6 text-[#6C4CF1] animate-spin" />
                            <span className="text-[9px] font-bold text-slate-400 animate-pulse">Gemini está leyendo los montos y categorías...</span>
                          </div>
                        )}

                        {scannerState === "done" && scannedResult && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-[#3FCF8E]/10 border border-[#3FCF8E]/20 rounded-xl p-3.5 space-y-2"
                          >
                            <div className="flex justify-between items-center text-[9px] font-black text-[#3FCF8E]">
                              <span>✓ ¡EXTRACCIÓN EXITOSA!</span>
                              <span className="bg-[#3FCF8E] text-white px-1.5 py-0.5 rounded text-[7px] font-black tracking-wider uppercase">Gemini AI</span>
                            </div>
                            <div className="text-[10px] space-y-1 text-slate-600 dark:text-slate-300">
                              <div><span className="font-bold text-[#1D1533] dark:text-white">Descripción:</span> {scannedResult.description}</div>
                              <div><span className="font-bold text-[#1D1533] dark:text-white">Categoría auto-detectada:</span> {scannedResult.category}</div>
                              <div><span className="font-bold text-[#1D1533] dark:text-white">Monto extraído:</span> <span className="font-mono text-[#3FCF8E] font-extrabold">${scannedResult.amount.toFixed(2)} USD</span></div>
                            </div>
                            <div className="pt-2 border-t border-[#3FCF8E]/20 flex justify-between items-center text-[8px] text-slate-400">
                              <span>Siguiente paso: Se añade a tus gastos</span>
                              <button
                                onClick={() => {
                                  setScannerState("idle");
                                  setScannedResult(null);
                                }}
                                className="font-black text-[#6C4CF1] uppercase hover:underline"
                              >
                                Escanear otro
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTutorialTab === "bolsillos" && (
                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center gap-1.5">
                          <span>💼</span> Bolsillos de Ahorro y Presupuesto
                        </h4>
                        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                          La pestaña de <strong className="text-[#1D1533] dark:text-white">Bolsillos</strong> es tu caja fuerte. Separa dinero de tu saldo disponible para metas específicas y evita gastártelo por error.
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-[#151121] rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-3">
                        <span className="text-[9px] font-extrabold text-[#6C4CF1] uppercase tracking-wider block">Bolsillo Interactivo de Prueba</span>
                        
                        {/* Interactive Pocket Progress Card */}
                        <div className="bg-white dark:bg-[#1E182D] rounded-xl p-4 border border-slate-150 dark:border-[#2D2442] shadow-xs space-y-3">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center space-x-2">
                              <span className="text-xl">✈️</span>
                              <div>
                                <h5 className="text-[11px] font-black text-[#1D1533] dark:text-white">Ahorro para Vacaciones</h5>
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wide">Fondo Especial</span>
                              </div>
                            </div>
                            <span className="text-[11px] font-black text-[#6C4CF1] font-mono">${pocketSimAmount} / $1,000</span>
                          </div>
                          
                          {/* Progress bar */}
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-white/5">
                            <div
                              className="h-full bg-gradient-to-r from-violet-500 to-[#6C4CF1] rounded-full transition-all duration-300"
                              style={{ width: `${Math.min(100, (pocketSimAmount / 1000) * 100)}%` }}
                            />
                          </div>
                          
                          <div className="flex justify-between text-[8px] font-bold text-slate-400">
                            <span>Meta: $1,000</span>
                            <span>{Math.round((pocketSimAmount / 1000) * 100)}% Completado</span>
                          </div>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setPocketSimAmount(prev => Math.min(1000, prev + 150))}
                            disabled={pocketSimAmount >= 1000}
                            className="flex-grow py-2 bg-[#6C4CF1] hover:bg-[#5b3ed9] disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white rounded-xl text-[10px] font-black transition active:scale-95 shadow-xs"
                          >
                            ➕ Simular Depósito de $150
                          </button>
                          <button
                            onClick={() => setPocketSimAmount(100)}
                            className="px-3 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-[10px] font-bold"
                          >
                            Reiniciar
                          </button>
                        </div>

                        {pocketSimAmount >= 1000 && (
                          <motion.p
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-center text-[9px] text-[#3FCF8E] font-black animate-pulse"
                          >
                            🎉 ¡Meta alcanzada! Has aprendido el poder de los Bolsillos.
                          </motion.p>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTutorialTab === "deudas" && (
                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center gap-1.5">
                          <span>📉</span> Control de Deudas y Préstamos
                        </h4>
                        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                          Nunca olvides quién te debe o a quién le debes. Con el gestor de <strong className="text-[#1D1533] dark:text-white">Deudas</strong>, tienes un historial limpio y un cálculo exacto de tu patrimonio neto restando lo pendiente.
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-[#151121] rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-3">
                        <span className="text-[9px] font-extrabold text-rose-500 uppercase tracking-wider block">Liquidador de Deudas de Prueba</span>
                        
                        {/* Debt element simulated */}
                        <div className="bg-white dark:bg-[#1E182D] rounded-xl p-4 border border-slate-150 dark:border-[#2D2442] flex items-center justify-between shadow-xs">
                          <div className="flex items-center space-x-2.5">
                            <div className={`p-2 rounded-xl text-xs font-black ${debtsPaidSim ? "bg-emerald-50 text-emerald-500" : "bg-red-50 text-red-500"}`}>
                              {debtsPaidSim ? "✓" : "⏰"}
                            </div>
                            <div>
                              <h5 className={`text-[10px] font-black ${debtsPaidSim ? "text-slate-400 line-through" : "text-[#1D1533] dark:text-white"}`}>Préstamo de Pedro</h5>
                              <span className="text-[8px] text-slate-400 block font-bold">Por pagar (Tú debes)</span>
                            </div>
                          </div>
                          <div className="text-right flex flex-col items-end">
                            <span className={`text-[11px] font-black font-mono block ${debtsPaidSim ? "text-slate-300 line-through" : "text-rose-500"}`}>
                              $50.00 USD
                            </span>
                            <button
                              onClick={() => setDebtsPaidSim(!debtsPaidSim)}
                              className={`px-2.5 py-1 rounded-lg text-[8px] font-black uppercase mt-1.5 transition ${
                                debtsPaidSim
                                  ? "bg-slate-100 text-slate-500"
                                  : "bg-[#6C4CF1] text-white hover:bg-[#5b3ed9]"
                              }`}
                            >
                              {debtsPaidSim ? "Reabrir Deuda" : "Marcar como pagado"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTutorialTab === "inversiones" && (
                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center gap-1.5">
                          <span>📈</span> Simulador de Interés Compuesto
                        </h4>
                        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                          La herramienta estrella para proyectar tu futuro. El interés compuesto reinvierte tus ganancias para multiplicar tu capital exponencialmente. ¡Haz tus cálculos y proyecciones en vivo!
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-[#151121] rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-4">
                        <span className="text-[9px] font-extrabold text-[#3FCF8E] uppercase tracking-wider block">Calculadora Inteligente de Interés Compuesto</span>
                        
                        <div className="space-y-3 bg-white dark:bg-[#1E182D] rounded-xl p-3.5 border border-slate-150 dark:border-[#2D2442] shadow-xs">
                          {/* Monthly contribution slider */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[9px] font-bold text-[#7A7191] dark:text-[#A89FBF]">
                              <span>Aporte Mensual:</span>
                              <span className="font-black text-[#6C4CF1] font-mono">${simMonthlyContribution} USD / mes</span>
                            </div>
                            <input
                              type="range"
                              min="50"
                              max="1000"
                              step="50"
                              value={simMonthlyContribution}
                              onChange={(e) => setSimMonthlyContribution(Number(e.target.value))}
                              className="w-full accent-[#6C4CF1] h-1 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                            />
                          </div>

                          {/* Years slider */}
                          <div className="space-y-1">
                            <div className="flex justify-between text-[9px] font-bold text-[#7A7191] dark:text-[#A89FBF]">
                              <span>Horizonte de Tiempo:</span>
                              <span className="font-black text-[#6C4CF1]">{simYears} años</span>
                            </div>
                            <input
                              type="range"
                              min="1"
                              max="40"
                              step="1"
                              value={simYears}
                              onChange={(e) => setSimYears(Number(e.target.value))}
                              className="w-full accent-[#6C4CF1] h-1 bg-slate-200 dark:bg-slate-700 rounded-lg cursor-pointer"
                            />
                          </div>

                          {/* Dynamic compound calculation logic */}
                          {(() => {
                            const PMT = simMonthlyContribution;
                            const annualRate = 0.10; // 10% interest rate
                            const r = annualRate / 12;
                            const n = 12 * simYears;
                            
                            const finalBalance = PMT * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
                            const totalInvested = PMT * n;
                            const totalInterests = finalBalance - totalInvested;

                            return (
                              <div className="pt-3 border-t border-slate-100 dark:border-white/5 space-y-2 text-left">
                                <div className="grid grid-cols-2 gap-2 text-center">
                                  <div className="bg-slate-50 dark:bg-black/20 rounded-lg p-1.5 border border-slate-100 dark:border-white/5">
                                    <span className="text-[7px] text-slate-400 font-bold block uppercase">Total Invertido</span>
                                    <span className="text-[9px] font-black text-slate-700 dark:text-slate-300 font-mono">${Math.round(totalInvested).toLocaleString()}</span>
                                  </div>
                                  <div className="bg-[#3FCF8E]/10 rounded-lg p-1.5 border border-[#3FCF8E]/10">
                                    <span className="text-[7px] text-[#3FCF8E] font-bold block uppercase">Interés Generado</span>
                                    <span className="text-[9px] font-black text-[#3FCF8E] font-mono">${Math.round(totalInterests).toLocaleString()}</span>
                                  </div>
                                </div>
                                <div className="text-center bg-[#EDE7FC] dark:bg-[#251D38] rounded-xl p-2 border border-[#EDE7FC] dark:border-none">
                                  <span className="text-[7px] text-[#6C4CF1] font-bold block uppercase">Monto Acumulado Final (10% Tasa)</span>
                                  <span className="text-xs font-black text-[#6C4CF1] font-mono">${Math.round(finalBalance).toLocaleString()} USD</span>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTutorialTab === "ia" && (
                    <div className="space-y-4 text-left">
                      <div className="space-y-1">
                        <h4 className="text-xs font-black text-[#1D1533] dark:text-white flex items-center gap-1.5">
                          <span>🤖</span> Auditoría y Diagnóstico con IA
                        </h4>
                        <p className="text-[10px] text-[#7A7191] dark:text-[#A89FBF] leading-relaxed">
                          ¡Tu coach de finanzas personal 24/7! En la pantalla de inicio puedes tocar el botón de <strong className="text-[#6C4CF1]">Asesor de Gastos IA</strong> para auditar tu salud financiera localmente con Gemini.
                        </p>
                      </div>

                      <div className="bg-slate-50 dark:bg-[#151121] rounded-2xl p-4 border border-slate-100 dark:border-white/5 space-y-3">
                        <span className="text-[9px] font-extrabold text-[#6C4CF1] uppercase tracking-wider block">Asesor Inteligente en Vivo</span>
                        
                        <div className="space-y-2">
                          <p className="text-[9px] text-[#7A7191] dark:text-[#A89FBF]">
                            Elige una consulta de prueba para simular la respuesta del asesor financiero de Gemini:
                          </p>
                          
                          <div className="flex flex-col gap-1.5">
                            <button
                              onClick={() => {
                                setAiDiagnosticQuery("¿Cómo evito los gastos hormiga?");
                                setAiDiagnosticLoading(true);
                                setAiDiagnosticResponse(null);
                                setTimeout(() => {
                                  setAiDiagnosticLoading(false);
                                  setAiDiagnosticResponse("Para vencer los gastos hormiga, te aconsejo: 1. Establece un presupuesto semanal para antojos. 2. Registra cada café o snack en Finanzas+ al instante; al ver el acumulado tu cerebro regulará el deseo de manera visual. 3. Crea un bolsillo para 'gustos' y guarda ahí un monto exacto. ¡El secreto es la disciplina de registro!");
                                }, 1200);
                              }}
                              className="text-left px-3 py-2 bg-white dark:bg-[#1E182D] hover:bg-[#EDE7FC] dark:hover:bg-[#251D38] border border-slate-200 dark:border-[#2D2442] rounded-xl text-[9px] font-extrabold text-[#1D1533] dark:text-white transition"
                            >
                              ☕ ¿Cómo evito los gastos hormiga?
                            </button>
                            
                            <button
                              onClick={() => {
                                setAiDiagnosticQuery("Regla de ahorro 50/30/20");
                                setAiDiagnosticLoading(true);
                                setAiDiagnosticResponse(null);
                                setTimeout(() => {
                                  setAiDiagnosticLoading(false);
                                  setAiDiagnosticResponse("La regla 50/30/20 divide tus ingresos netos en: 50% Necesidades (alquiler, servicios), 30% Deseos (viajes, salidas) y 20% Ahorro/Inversión. Configura en Finanzas+ tu meta mensual para que refleje este 20%, y utiliza Bolsillos para aislar tu porción de ahorro inmediatamente al recibir tus ingresos.");
                                }, 1200);
                              }}
                              className="text-left px-3 py-2 bg-white dark:bg-[#1E182D] hover:bg-[#EDE7FC] dark:hover:bg-[#251D38] border border-slate-200 dark:border-[#2D2442] rounded-xl text-[9px] font-extrabold text-[#1D1533] dark:text-white transition"
                            >
                              💡 ¿Cómo aplico la regla de ahorro 50/30/20?
                            </button>
                          </div>
                        </div>

                        {aiDiagnosticLoading && (
                          <div className="flex items-center justify-center py-3 space-x-2">
                            <RefreshCw className="w-4 h-4 text-[#6C4CF1] animate-spin" />
                            <span className="text-[9px] font-bold text-[#6C4CF1] animate-pulse">Generando diagnóstico inteligente...</span>
                          </div>
                        )}

                        {aiDiagnosticResponse && (
                          <motion.div
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-violet-50 dark:bg-[#251D38]/40 border border-violet-100 dark:border-[#2D2442] rounded-xl p-3 text-left space-y-1.5"
                          >
                            <div className="flex items-center space-x-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#6C4CF1]" />
                              <span className="text-[10px] font-black text-[#6C4CF1]">Asesor Gemini AI:</span>
                            </div>
                            <p className="text-[9px] text-[#1D1533] dark:text-slate-200 leading-relaxed italic">
                              "{aiDiagnosticResponse}"
                            </p>
                          </motion.div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {activeTab === "privacy" && (
          <motion.div
            key="privacy"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-col space-y-4"
          >
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app space-y-6">
              <div className="flex items-center space-x-3 text-emerald-500">
                <Shield className="w-6 h-6" />
                <h3 className="text-base font-black">Protección de Datos</h3>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-start gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-900">Almacenamiento Local</p>
                    <p className="text-[10px] text-emerald-800 leading-relaxed">Tus finanzas son privadas. Los datos se guardan exclusivamente en la memoria de tu dispositivo.</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-[#251D38] border border-slate-100 rounded-2xl flex items-start gap-3">
                  <Shield className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">Sin Seguimiento de Terceros</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">No vendemos ni compartimos tu información con bancos, agencias de publicidad ni intermediarios.</p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 dark:bg-[#251D38] border border-slate-100 rounded-2xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-700">Control Total</p>
                    <p className="text-[10px] text-slate-500 leading-relaxed">Puedes borrar todos tus datos en cualquier momento cerrando sesión y limpiando la caché de la aplicación.</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "share" && (
          <motion.div
            key="share"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="flex flex-col space-y-4"
          >
            <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app space-y-6 text-center">
              <div className="w-16 h-16 rounded-full bg-indigo-50 text-[#6C4CF1] flex items-center justify-center mx-auto mb-2">
                <Gift className="w-8 h-8 animate-bounce" />
              </div>
              
              <div className="space-y-2">
                <h3 className="text-base font-black text-[#1D1533] dark:text-white">¡Comparte y Gana!</h3>
                <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] leading-relaxed px-4">
                  Ayuda a tus amigos a mejorar sus finanzas compartiendo Finanzas+.
                </p>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex flex-col space-y-2">
                <div className="flex items-center justify-center space-x-2 text-amber-700 font-bold text-xs">
                  <Target className="w-4 h-4" />
                  <span>Recompensa Especial</span>
                </div>
                <p className="text-[10px] text-amber-800 font-medium">
                  Por cada vez que compartas, te añadimos <strong className="font-black text-orange-600">+10 Días</strong> a tu racha y <strong className="font-black">50 puntos</strong> extra de experiencia.
                </p>
              </div>

              <button
                onClick={handleShareApp}
                className="w-full py-4 bg-[#6C4CF1] hover:bg-opacity-95 text-white rounded-2xl font-black text-sm shadow-lg shadow-indigo-100 transition active:scale-95 flex items-center justify-center gap-2"
              >
                <Share2 className="w-5 h-5" /> Compartir Aplicación
              </button>

              <div className="pt-2">
                <p className="text-[9px] text-slate-400 font-medium italic">
                  * El sistema detectará el éxito del compartido para asignar los puntos automáticamente.
                </p>
              </div>
            </div>

            {/* Success Reward Toast (In-page) */}
            <AnimatePresence>
              {showReward && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-emerald-500 text-white p-4 rounded-2xl shadow-xl flex items-center space-x-3"
                >
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-[#1E182D]/20 flex items-center justify-center text-xl">🎉</div>
                  <div className="flex flex-col">
                    <span className="text-xs font-black">¡Recompensa Desbloqueada!</span>
                    <span className="text-[10px] font-medium opacity-90">+10 Días de Racha & 50 Puntos</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Beautiful Currency Conversion Confirm Dialog Modal */}
      <AnimatePresence>
        {pendingCurrencyCode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 font-plus"
            id="currency-conv-modal-overlay"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white dark:bg-[#1E182D] rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-slate-100 flex flex-col space-y-4 text-center"
              id="currency-conv-modal"
            >
              <div className="w-12 h-12 rounded-full bg-violet-100 text-[#6C4CF1] flex items-center justify-center mx-auto">
                <RefreshCw className="w-6 h-6 animate-spin-slow" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-base font-black text-slate-800">¿Convertir tus saldos?</h3>
                <p className="text-xs text-slate-500 leading-relaxed px-2">
                  Has seleccionado cambiar de <span className="font-bold text-slate-800">{settings.currencyCode}</span> a <span className="font-bold text-slate-800">{pendingCurrencyCode}</span>.
                </p>
                <p className="text-[11px] text-amber-600 bg-amber-50 rounded-xl p-2.5 mt-2 font-medium leading-normal">
                  💡 ¿Deseas recalcular automáticamente tus ahorros, metas, deudas e inversiones con el tipo de cambio oficial aproximado?
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleConfirmCurrencyConversion(true)}
                  className="py-3 bg-[#6C4CF1] text-white rounded-xl text-xs font-extrabold shadow-md hover:bg-opacity-95 transition"
                  id="btn-confirm-convert"
                >
                  Sí, Convertir todo
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmCurrencyConversion(false)}
                  className="py-3 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-200 transition"
                  id="btn-confirm-symbol-only"
                >
                  Solo cambiar símbolo
                </button>
              </div>

              <button
                type="button"
                onClick={() => setPendingCurrencyCode(null)}
                className="text-[10px] text-slate-400 font-extrabold tracking-wider hover:text-slate-600 uppercase"
                id="btn-cancel-conv"
              >
                Cancelar
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* Delete All Data & Account Confirmation Modal */}
        {showDeleteConfirmModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-plus"
            id="delete-confirm-modal-overlay"
            onClick={(e) => {
              if (e.target === e.currentTarget && !isDeletingData) {
                setShowDeleteConfirmModal(false);
              }
            }}
          >
            <motion.div
              initial={{ scale: 0.92, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.92, y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 25 }}
              className="bg-white dark:bg-[#1E182D] rounded-3xl w-full max-w-sm p-6 shadow-2xl border border-red-200 dark:border-red-900/40 flex flex-col space-y-4 text-center max-h-[90vh] overflow-y-auto"
              id="delete-confirm-modal"
            >
              {/* Pulsing Danger Icon */}
              <div className="relative mx-auto flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 flex items-center justify-center shadow-inner">
                  <AlertTriangle className="w-7 h-7 animate-pulse" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center text-xs font-bold shadow-md">
                  <Trash2 className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-black text-red-600 dark:text-red-400">
                  ¿Estás seguro de eso?
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 font-semibold leading-snug">
                  Recuerda que perderás <span className="text-red-600 dark:text-red-400 font-black underline">absolutamente todo</span>:
                </p>
              </div>

              {/* Breakdown of what will be wiped */}
              <div className="bg-red-50/80 dark:bg-red-950/30 border border-red-100 dark:border-red-900/50 rounded-2xl p-3.5 text-left space-y-2">
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Cuenta y usuarios:</strong> Se cerrará la sesión y se eliminarán los usuarios registrados.</span>
                </div>
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Registros financieros:</strong> Todos tus ingresos, gastos y categorías.</span>
                </div>
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Bolsillos y metas:</strong> Fondos de ahorro y retos acumulados.</span>
                </div>
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Deudas e inversiones:</strong> Préstamos, tarjetas y portafolio.</span>
                </div>
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Fotos y avatares:</strong> Imágenes y fotos de perfil almacenadas.</span>
                </div>
                <div className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-200 font-medium">
                  <span className="text-red-500 font-bold shrink-0">✕</span>
                  <span><strong>Facturas y notificaciones:</strong> Recordatorios y alertas activas.</span>
                </div>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 rounded-xl p-2.5">
                <p className="text-[10px] text-amber-800 dark:text-amber-300 font-bold leading-tight">
                  ⚠️ Esta acción no se puede deshacer. Todos los datos locales y de sesión serán borrados permanentemente.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col space-y-2 pt-1">
                <button
                  type="button"
                  disabled={isDeletingData}
                  onClick={handleConfirmDeleteAll}
                  className="w-full py-3.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 active:scale-95 text-white rounded-2xl text-xs font-black shadow-lg shadow-red-500/25 transition flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
                  id="btn-confirm-delete-all-data"
                >
                  {isDeletingData ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Eliminando todo...</span>
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      <span>Sí, borrar todo definitivamente</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isDeletingData}
                  onClick={() => setShowDeleteConfirmModal(false)}
                  className="w-full py-3 bg-slate-100 dark:bg-[#2A233D] hover:bg-slate-200 dark:hover:bg-[#342C4B] active:scale-95 text-slate-700 dark:text-slate-200 rounded-2xl text-xs font-bold transition cursor-pointer"
                  id="btn-cancel-delete-all-data"
                >
                  Cancelar, conservar mis datos
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Legal Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialDoc={legalModalDoc}
      />
    </div>
  );
};
