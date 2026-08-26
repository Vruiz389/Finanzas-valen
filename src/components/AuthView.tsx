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

interface AuthViewProps {
  onAuthSuccess: (user: AppUser) => void;
  userEmailFromMetadata?: string;
}

export const AuthView: React.FC<AuthViewProps> = ({
  onAuthSuccess,
}) => {
  const [tab, setTab] = useState<"register" | "login">("register");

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
        <div className="w-14 h-14 rounded-2xl grad-primary flex items-center justify-center text-white shadow-lg shadow-indigo-200" id="auth-icon-badge">
          <Sparkles className="w-8 h-8 animate-pulse" />
        </div>
        <div className="flex flex-col">
          <h1 className="text-2xl font-black tracking-tight text-[#1D1533] dark:text-white">Finanzas+</h1>
          <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-medium max-w-[240px] leading-relaxed">
            Organiza tus gastos, planifica tus ahorros y escanea tickets con Inteligencia Artificial.
          </p>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-6 shadow-app relative overflow-hidden" id="auth-card">
        {/* Segmented Controller (Tabs) */}
        <div className="bg-slate-50 dark:bg-[#251D38] border border-slate-100 rounded-2xl p-1 flex mb-6" id="auth-tabs">
          <button
            type="button"
            onClick={() => handleTabChange("register")}
            className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition ${
              tab === "register"
                ? "bg-white dark:bg-[#1E182D] text-[#6C4CF1] shadow-xs"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Crear Cuenta
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("login")}
            className={`flex-1 py-2 text-center rounded-xl font-bold text-xs transition ${
              tab === "login"
                ? "bg-white dark:bg-[#1E182D] text-[#6C4CF1] shadow-xs"
                : "text-slate-400 hover:text-slate-600"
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
              className="flex items-start space-x-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-700 text-xs mb-4 font-semibold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 text-red-500 mt-0.5" />
              <span>{errorMsg}</span>
            </motion.div>
          )}

          {successMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-start space-x-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs mb-4 font-semibold"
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
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Nombre completo</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Ej. Victor Ruiz"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-slate-50 dark:bg-[#251D38] border border-slate-100 focus:bg-white dark:bg-[#1E182D] focus:border-[#6C4CF1] focus:ring-1 focus:ring-[#6C4CF1] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white outline-hidden transition"
                  />
                </div>
              </div>

              <div className="flex flex-col space-y-1">
                <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Moneda principal</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <select
                    value={selectedCurrency}
                    onChange={(e) => setSelectedCurrency(e.target.value)}
                    disabled={isLoading}
                    className="w-full bg-slate-50 dark:bg-[#251D38] border border-slate-100 focus:bg-white dark:bg-[#1E182D] focus:border-[#6C4CF1] focus:ring-1 focus:ring-[#6C4CF1] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white outline-hidden transition appearance-none cursor-pointer"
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
            <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Correo electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                placeholder="ejemplo@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full bg-slate-50 dark:bg-[#251D38] border border-slate-100 focus:bg-white dark:bg-[#1E182D] focus:border-[#6C4CF1] focus:ring-1 focus:ring-[#6C4CF1] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white outline-hidden transition"
              />
            </div>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-[10px] font-bold text-[#7A7191] dark:text-[#A89FBF] uppercase tracking-wider">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                placeholder="••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full bg-slate-50 dark:bg-[#251D38] border border-slate-100 focus:bg-white dark:bg-[#1E182D] focus:border-[#6C4CF1] focus:ring-1 focus:ring-[#6C4CF1] rounded-xl pl-10 pr-4 py-2.5 text-xs font-semibold text-[#1D1533] dark:text-white outline-hidden transition"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 mt-2 grad-primary text-white rounded-xl text-xs font-extrabold shadow-md hover:opacity-95 transition flex items-center justify-center space-x-2 active:scale-99"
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
          <div className="flex-grow border-t border-slate-100"></div>
          <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-bold uppercase">o</span>
          <div className="flex-grow border-t border-slate-100"></div>
        </div>

        {/* Social Authentication */}
        <div className="flex flex-col space-y-3" id="social-auth-buttons">
          <button
            type="button"
            disabled={isFirebaseLoading}
            onClick={() => handleFirebaseLogin('google')}
            className="w-full py-3 flex items-center justify-center space-x-3 bg-white dark:bg-[#1E182D] border border-slate-100 dark:border-[#2D2442] rounded-xl text-xs font-bold text-[#1D1533] dark:text-white shadow-xs hover:bg-slate-50 transition active:scale-99 disabled:opacity-50"
          >
            {isFirebaseLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4 text-red-500" />}
            <span>Continuar con Google</span>
          </button>

          <button
            type="button"
            disabled={isFirebaseLoading}
            onClick={() => handleFirebaseLogin('apple')}
            className="w-full py-3 flex items-center justify-center space-x-3 bg-[#1D1533] dark:bg-white dark:text-[#1D1533] text-white rounded-xl text-xs font-bold shadow-md hover:opacity-90 transition active:scale-99 disabled:opacity-50"
          >
            {isFirebaseLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Apple className="w-4 h-4" />}
            <span>Continuar con Apple</span>
          </button>
        </div>
      </div>
    </div>
  );
};
