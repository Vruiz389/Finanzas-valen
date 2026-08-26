import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  ArrowRight,
  ArrowLeft,
  Check,
  Plus,
  Camera,
  PiggyBank,
  TrendingUp,
  CreditCard,
  X
} from "lucide-react";

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName?: string;
}

export const TutorialModal: React.FC<TutorialModalProps> = ({
  isOpen,
  onClose,
  userName = "Usuario",
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  if (!isOpen) return null;

  const steps = [
    {
      title: "Tu Balance y Presupuesto",
      subtitle: "Control Total de tus Finanzas",
      description: "Visualiza de un vistazo tu saldo del mes, el desglose entre ingresos y gastos, y el progreso de tu límite mensual para evitar sobrecostos.",
      badge: "Paso 1 de 4",
      icon: CreditCard,
      color: "#6C4CF1",
      preview: (
        <div className="bg-gradient-to-br from-[#6C4CF1] to-[#8C6FF7] text-white p-4 rounded-2xl shadow-md w-full space-y-2.5">
          <div className="flex justify-between items-center text-[10px] text-white/70 font-bold uppercase tracking-wider">
            <span>Balance del Mes</span>
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-white text-[9px]">En vivo</span>
          </div>
          <div className="text-2xl font-black tabular">$ 0</div>
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/20 text-[10px]">
            <div className="flex items-center gap-1 text-emerald-300 font-bold">
              <span>↑ Ingresos</span>
            </div>
            <div className="flex items-center gap-1 text-orange-300 font-bold">
              <span>↓ Gastos</span>
            </div>
          </div>
          <div className="space-y-1 pt-1">
            <div className="flex justify-between text-[9px] text-white/80 font-bold">
              <span>Presupuesto</span>
              <span>0% Utilizado</span>
            </div>
            <div className="w-full bg-white/20 h-1.5 rounded-full overflow-hidden">
              <div className="bg-orange-400 h-full w-[25%]" />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Registro Rápido & IA",
      subtitle: "Añade Gastos o Escanea Tickets",
      description: "Toca el botón flotante (+) en la barra inferior para registrar movimientos en segundos, o usa la cámara para escanear facturas con Inteligencia Artificial.",
      badge: "Paso 2 de 4",
      icon: Camera,
      color: "#FF9142",
      preview: (
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] p-4 rounded-2xl shadow-sm w-full space-y-3">
          <div className="flex items-center justify-around py-2">
            <div className="flex flex-col items-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-[#EDE7FC] dark:bg-[#251D38] text-[#6C4CF1] flex items-center justify-center shadow-xs">
                <Plus className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold text-[#1D1533] dark:text-white">Manual</span>
            </div>
            <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="flex flex-col items-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 dark:bg-orange-950/30 text-[#FF9142] flex items-center justify-center shadow-xs">
                <Camera className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold text-[#1D1533] dark:text-white">Escáner IA</span>
            </div>
          </div>
          <div className="bg-slate-50 dark:bg-[#251D38] p-2.5 rounded-xl text-[10px] text-slate-500 dark:text-slate-400 font-medium text-center">
            💡 La IA detecta comercio, monto, fecha y categoría automáticamente.
          </div>
        </div>
      ),
    },
    {
      title: "Bolsillos de Ahorro",
      subtitle: "Alcanza tus Metas Paso a Paso",
      description: "Crea alcancías digitales para viajes, fondos de emergencia o compras especiales. También puedes activar el redondeo de compras automático.",
      badge: "Paso 3 de 4",
      icon: PiggyBank,
      color: "#3FCF8E",
      preview: (
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] p-4 rounded-2xl shadow-sm w-full space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/30 text-emerald-600 flex items-center justify-center font-bold text-sm">
                🏝️
              </div>
              <div className="flex flex-col text-left">
                <span className="text-xs font-bold text-[#1D1533] dark:text-white">Viaje de Vacaciones</span>
                <span className="text-[9px] text-slate-400">Meta: $ 2.000.000</span>
              </div>
            </div>
            <span className="text-xs font-black text-emerald-600">50%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full w-1/2 rounded-full" />
          </div>
        </div>
      ),
    },
    {
      title: "Informes & Deudas",
      subtitle: "Cero Estrés Financiero",
      description: "Visualiza gráficos de distribución, detecta gastos hormiga y mantén bajo control tus tarjetas de crédito con alertas de vencimiento oportunas.",
      badge: "Paso 4 de 4",
      icon: TrendingUp,
      color: "#3EC6E0",
      preview: (
        <div className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] p-4 rounded-2xl shadow-sm w-full space-y-2.5">
          <div className="grid grid-cols-2 gap-2 text-left">
            <div className="bg-slate-50 dark:bg-[#251D38] p-2.5 rounded-xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Gastos Hormiga</span>
              <div className="text-xs font-black text-rose-500 mt-0.5">Control inteligente</div>
            </div>
            <div className="bg-slate-50 dark:bg-[#251D38] p-2.5 rounded-xl">
              <span className="text-[9px] font-bold text-slate-400 uppercase">Tarjetas & Deudas</span>
              <div className="text-xs font-black text-indigo-600 dark:text-indigo-400 mt-0.5">Recordatorios</div>
            </div>
          </div>
          <div className="text-[10px] text-slate-400 text-center font-medium">
            ¡Todo lo que necesitas para tu libertad financiera!
          </div>
        </div>
      ),
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const stepData = steps[currentStep];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 select-none font-plus animate-fade-in"
      id="tutorial-modal-overlay"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white dark:bg-[#181324] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative flex flex-col"
        id="tutorial-modal-card"
      >
        {/* Header with Skip Button */}
        <div className="flex items-center justify-between px-5 pt-5 pb-2">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-extrabold text-[#6C4CF1] bg-[#EDE7FC] dark:bg-[#251D38] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
              {stepData.badge}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition p-1"
            id="tutorial-skip-btn"
          >
            Saltar
          </button>
        </div>

        {/* Content Body with Animated Transitions */}
        <div className="p-5 flex flex-col items-center text-center space-y-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-full flex flex-col items-center space-y-3"
            >
              {/* Visual Preview */}
              <div className="w-full mb-1">
                {stepData.preview}
              </div>

              {/* Text Information */}
              <div className="space-y-1">
                <h3 className="text-base font-black text-[#1D1533] dark:text-white tracking-tight">
                  {stepData.title}
                </h3>
                <p className="text-xs text-[#7A7191] dark:text-[#A89FBF] font-medium leading-relaxed">
                  {stepData.description}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots Indicator */}
          <div className="flex items-center space-x-1.5 pt-2" id="tutorial-step-dots">
            {steps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-2 rounded-full transition-all ${
                  currentStep === idx
                    ? "w-6 bg-[#6C4CF1]"
                    : "w-2 bg-slate-200 dark:bg-slate-700"
                }`}
                aria-label={`Ir al paso ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Action Controls */}
        <div className="p-5 pt-0 flex items-center space-x-3" id="tutorial-action-buttons">
          {currentStep > 0 && (
            <button
              onClick={handlePrev}
              className="p-3 bg-slate-100 dark:bg-[#251D38] text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-200 transition shrink-0"
              id="tutorial-prev-btn"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={handleNext}
            className="flex-1 py-3.5 grad-primary text-white rounded-xl text-xs font-black shadow-md hover:opacity-95 transition flex items-center justify-center space-x-2 active:scale-98"
            id="tutorial-next-btn"
          >
            {currentStep === steps.length - 1 ? (
              <>
                <span>¡Comenzar a usar Finanzas+!</span>
                <Check className="w-4 h-4" />
              </>
            ) : (
              <>
                <span>Siguiente</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </motion.div>
    </div>
  );
};
