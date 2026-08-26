import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Mail,
  Lock,
  User,
  ArrowRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Apple,
  Globe
} from "lucide-react";
import { AppUser, ALL_CURRENCIES } from "../types";
import { db } from "../db";
import { loginWithGoogle, loginWithApple, mapFirebaseUserToAppUser } from "../lib/auth";
import { PreparingWorkspaceView } from "./PreparingWorkspaceView";
import { LegalModal, LegalDocType } from "./LegalModal";

interface AuthViewProps {
  onAuthSuccess: (user: AppUser) => void;
  userEmailFromMetadata?: string;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onAuthSuccess,
}) => {
  const [tab, setTab] = useState<"register" | "login">("register");

  // Legal Modal State
  const [legalModalOpen, setLegalModalOpen] = useState(false);
  const [legalModalDoc, setLegalModalDoc] = useState<LegalDocType>("terms");

  const handleOpenLegal = (doc: LegalDocType) => {
    setLegalModalDoc(doc);
    setLegalModalOpen(true);
  };

  // Local Form State
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedCurrency, setSelectedCurrency] = useState("COP");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Preparing Workspace State ("Cargando todo para ti")
  const [isPreparing, setIsPreparing] = useState(false);
  const [pendingUser, setPendingUser] = useState<AppUser | null>(null);

  // Firebase Auth State
  const [isFirebaseLoading, setIsFirebaseLoading] = useState(false);

  const clearForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleTabChange = (targetTab: "register" | "login") => {
    setTab(targetTab);
    clearForm();
  };

  const handleFirebaseLogin = async (provider: 'google' | 'apple') => {
    setIsFirebaseLoading(true);
    setErrorMsg(null);
    try {
      const user = provider === 'google' ? await loginWithGoogle() : await loginWithApple();
      const appUser = mapFirebaseUserToAppUser(user);
      
      const existingUsers = db.getRegisteredUsers();
      const isAlreadyRegistered = existingUsers.some(u => u.email.toLowerCase() === appUser.email.toLowerCase());

      if (!isAlreadyRegistered) {
        // Brand new social user -> initialize fresh empty account and show preparing screen
        db.initializeNewUser(appUser, undefined, selectedCurrency);
        setPendingUser(appUser);
        setIsPreparing(true);
      } else {
        // Existing user -> regular login
        db.setCurrentUser(appUser);
        onAuthSuccess(appUser);
      }
    } catch (err: any) {
      setErrorMsg(`Error al iniciar sesión con ${provider === 'google' ? 'Google' : 'Apple'}.`);
    } finally {
      setIsFirebaseLoading(false);
    }
  };

  const handleLocalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (tab === "register") {
      if (!name.trim()) {
        setErrorMsg("El nombre es obligatorio");
        return;
      }
      if (!email.trim() || !email.includes("@")) {
        setErrorMsg("Ingresa un correo electrónico válido");
        return;
      }
      if (password.length < 6) {
        setErrorMsg("La contraseña debe tener al menos 6 caracteres");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        const newUser: AppUser = {
          email: email.trim().toLowerCase(),
          name: name.trim(),
          provider: "local",
        };

        const success = db.initializeNewUser(newUser, password, selectedCurrency);
        setIsLoading(false);

        if (success) {
          setPendingUser(newUser);
          setIsPreparing(true);
        } else {
          setErrorMsg("El correo ya se encuentra registrado.");
        }
      }, 600);

    } else {
      if (!email.trim()) {
        setErrorMsg("Ingresa tu correo electrónico");
        return;
      }
      if (!password) {
        setErrorMsg("Ingresa tu contraseña");
        return;
      }

      setIsLoading(true);
      setTimeout(() => {
        const validatedUser = db.validateUser(email.trim(), password);
        setIsLoading(false);

        if (validatedUser) {
          setSuccessMsg("¡Bienvenido de vuelta!");
          setTimeout(() => {
            db.setCurrentUser(validatedUser);
            onAuthSuccess(validatedUser);
          }, 800);
        } else {
          setErrorMsg("Correo o contraseña incorrectos.");
        }
      }, 800);
    }
  };

  // If new user registered, show "Cargando todo para ti..."
  if (isPreparing && pendingUser) {
    return (
      <PreparingWorkspaceView
        userName={pendingUser.name}
        onComplete={() => {
          onAuthSuccess(pendingUser);
        }}
      />
    );
  }

  return (
    <div className="flex flex-col space-y-6 pb-12 font-plus w-full max-w-sm mx-auto" id="auth-view-container">
      {/* Brand Logo & Presentation */}
      <div className="flex flex-col items-center text-center mt-6 space-y-3" id="auth-logo-header">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] flex items-center justify-center text-white shadow-lg shadow-indigo-500/20" id="auth-icon-badge">
          <Sparkles className="w-7 h-7" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">Finanzas+</h1>
          <p className="text-xs text-slate-500 dark:text-[#9B96B0] font-medium max-w-[240px] leading-relaxed">
            Organiza tus gastos, planifica tus ahorros y escanea tickets con Inteligencia Artificial.
          </p>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-3xl p-6 shadow-apple relative overflow-hidden" id="auth-card">
        {/* Segmented Controller (Tabs) */}
        <div className="bg-slate-100 dark:bg-white/[0.06] p-1 rounded-2xl flex mb-6" id="auth-tabs">
          <button
            type="button"
            onClick={() => handleTabChange("register")}
            className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition ${
              tab === "register"
                ? "bg-white dark:bg-[#251F38] text-[#6B4EF9] dark:text-white shadow-xs"
                : "text-slate-500 dark:text-[#9B96B0] hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            Crear Cuenta
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("login")}
            className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition ${
              tab === "login"
                ? "bg-white dark:bg-[#251F38] text-[#6B4EF9] dark:text-white shadow-xs"
                : "text-slate-500 dark:text-[#9B96B0] hover:text-slate-800 dark:hover:text-white"
            }`}
          >
            Iniciar Sesión
          </button>
        </div>

        {/* Error/Success Notifications */}
        <AnimatePresence mode="wait">
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start space-x-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-700 dark:text-rose-300 text-xs mb-4 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start space-x-2 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 text-xs mb-4 font-semibold"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
              <span>{successMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Local Credentials Form */}
        <form onSubmit={handleLocalSubmit} className="space-y-4" id="auth-form">
          {tab === "register" && (
            <>
              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">Nombre completo</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Ej. Victor Ruiz"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-slate-50 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 focus:bg-white dark:focus:bg-[#251F38] focus:border-[#6B4EF9] focus:ring-1 focus:ring-[#6B4EF9] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-hidden transition"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">Moneda principal</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-slate-50 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 focus:bg-white dark:focus:bg-[#251F38] focus:border-[#6B4EF9] focus:ring-1 focus:ring-[#6B4EF9] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-hidden transition appearance-none cursor-pointer"
                  >
                    <option value="COP">COP - Peso Colombiano ($)</option>
                    <option value="MXN">MXN - Peso Mexicano ($)</option>
                    <option value="USD">USD - Dólar Estadounidense (US$)</option>
                    <option value="EUR">EUR - Euro (€)</option>
                    <option value="ARS">ARS - Peso Argentino ($)</option>
                    <option value="CLP">CLP - Peso Chileno ($)</option>
                    <option value="PEN">PEN - Sol Peruano (S/)</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">Correo electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full bg-slate-50 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 focus:bg-white dark:focus:bg-[#251F38] focus:border-[#6B4EF9] focus:ring-1 focus:ring-[#6B4EF9] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-hidden transition"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-wider">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full bg-slate-50 dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 focus:bg-white dark:focus:bg-[#251F38] focus:border-[#6B4EF9] focus:ring-1 focus:ring-[#6B4EF9] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-slate-900 dark:text-white outline-hidden transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 mt-2 bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] text-white rounded-xl text-xs font-extrabold shadow-lg shadow-indigo-500/25 hover:opacity-95 transition flex items-center justify-center space-x-2 active:scale-98"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <>
                <span>{tab === "register" ? "Crear Mi Perfil" : "Iniciar Sesión"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-4 items-center" id="auth-divider">
          <div className="flex-grow border-t border-slate-200/70 dark:border-white/10"></div>
          <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-bold uppercase">o</span>
          <div className="flex-grow border-t border-slate-200/70 dark:border-white/10"></div>
        </div>

        {/* Social Authentication */}
        <div className="flex flex-col space-y-3" id="social-auth-buttons">
          <button
            type="button"
            disabled={isFirebaseLoading}
            onClick={() => handleFirebaseLogin('google')}
            className="w-full py-3 flex items-center justify-center space-x-3 bg-white dark:bg-white/[0.05] border border-slate-200/70 dark:border-white/10 rounded-xl text-xs font-bold text-slate-800 dark:text-white shadow-xs hover:bg-slate-50 dark:hover:bg-white/[0.08] transition active:scale-98 disabled:opacity-50"
          >
            {isFirebaseLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4 text-rose-500" />}
            <span>Continuar con Google</span>
          </button>

          <button
            type="button"
            disabled={isFirebaseLoading}
            onClick={() => handleFirebaseLogin('apple')}
            className="w-full py-3 flex items-center justify-center space-x-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold shadow-md hover:opacity-90 transition active:scale-98 disabled:opacity-50"
          >
            {isFirebaseLoading ? <Loader2 className="w-4 h-4 animate-spin text-white dark:text-slate-900" /> : <Apple className="w-4 h-4" />}
            <span>Continuar con Apple</span>
          </button>
        </div>

        {/* Legal Disclaimer / Terms & Privacy Notice */}
        <div className="mt-5 pt-3 border-t border-slate-100 dark:border-white/5 text-center">
          <p className="text-[10px] text-slate-400 dark:text-[#9B96B0] leading-relaxed">
            Al registrarte o continuar, aceptas los{" "}
            <button
              type="button"
              onClick={() => handleOpenLegal("terms")}
              className="font-bold text-[#6B4EF9] dark:text-[#A78BFA] hover:underline"
              id="auth-terms-link"
            >
              Términos y Condiciones
            </button>{" "}
            y la{" "}
            <button
              type="button"
              onClick={() => handleOpenLegal("privacy")}
              className="font-bold text-[#6B4EF9] dark:text-[#A78BFA] hover:underline"
              id="auth-privacy-link"
            >
              Política de Privacidad (Ley 1581)
            </button>.
          </p>
        </div>
      </div>

      {/* Legal Modal */}
      <LegalModal
        isOpen={legalModalOpen}
        onClose={() => setLegalModalOpen(false)}
        initialDoc={legalModalDoc}
      />
    </div>
  );
};
