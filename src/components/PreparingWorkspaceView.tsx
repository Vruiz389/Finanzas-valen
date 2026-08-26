import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Sparkles, CheckCircle2, ShieldCheck, PieChart, Wallet } from "lucide-react";

interface PreparingWorkspaceViewProps {
  userName: string;
  onComplete: () => void;
}

export const PreparingWorkspaceView: React.FC<PreparingWorkspaceViewProps> = ({
  userName,
  onComplete,
}) => {
  const [progress, setProgress] = useState(15);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    { title: "Creando tu bóveda privada y segura", icon: ShieldCheck },
    { title: "Configurando panel de control y categorías", icon: PieChart },
    { title: `Personalizando espacio para ${userName}`, icon: Wallet },
    { title: "¡Todo listo para empezar!", icon: CheckCircle2 },
  ];

  useEffect(() => {
    // Step 1: 0ms -> 30%
    const t1 = setTimeout(() => {
      setProgress(40);
      setCurrentStep(1);
    }, 700);

    // Step 2: 1500ms -> 75%
    const t2 = setTimeout(() => {
      setProgress(80);
      setCurrentStep(2);
    }, 1500);

    // Step 3: 2300ms -> 100%
    const t3 = setTimeout(() => {
      setProgress(100);
      setCurrentStep(3);
    }, 2300);

    // Complete transition
    const t4 = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F8F7FC] dark:bg-[#120D1D] flex flex-col items-center justify-center p-6 text-center font-plus select-none animate-fade-in"
      id="preparing-workspace-screen"
    >
      {/* Background ambient lighting */}
      <div className="absolute top-1/4 -left-12 w-64 h-64 rounded-full bg-[#6C4CF1]/15 blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-12 w-64 h-64 rounded-full bg-[#FF9142]/15 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-sm w-full flex flex-col items-center">
        {/* Animated Brand Icon */}
        <motion.div
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="w-20 h-20 rounded-3xl grad-primary flex items-center justify-center text-white shadow-xl shadow-indigo-500/25 mb-6"
          id="preparing-icon-badge"
        >
          <Sparkles className="w-10 h-10 animate-pulse text-white" />
        </motion.div>

        {/* Title */}
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight mb-1">
          Cargando todo para ti...
        </h2>
        <p className="text-xs text-slate-500 dark:text-[#9B96B0] font-medium max-w-[260px] leading-relaxed mb-8">
          Estamos preparando tu nuevo espacio financiero limpio e inteligente.
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 dark:bg-white/10 h-3 rounded-full overflow-hidden p-0.5 mb-8 shadow-inner" id="preparing-progress-bar">
          <motion.div
            className="h-full rounded-full bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] shadow-md shadow-indigo-500/30"
            initial={{ width: "10%" }}
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeInOut", duration: 0.5 }}
          />
        </div>

        {/* Checklist Steps */}
        <div className="w-full space-y-3 bg-white dark:bg-[#1C172C] p-4 rounded-2xl border border-slate-200/70 dark:border-white/[0.07] shadow-apple text-left" id="preparing-steps-list">
          {steps.map((step, idx) => {
            const isFinished = currentStep > idx || progress === 100;
            const isCurrent = currentStep === idx && progress < 100;
            const Icon = step.icon;

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0.4, x: -5 }}
                animate={{
                  opacity: isFinished || isCurrent ? 1 : 0.4,
                  x: 0,
                }}
                className={`flex items-center space-x-3 text-xs transition-colors ${
                  isFinished
                    ? "text-slate-900 dark:text-white font-bold"
                    : isCurrent
                    ? "text-[#6B4EF9] dark:text-[#8C6FF7] font-extrabold"
                    : "text-slate-400"
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isFinished
                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : isCurrent
                      ? "bg-indigo-500/10 text-[#6B4EF9] dark:text-[#8C6FF7] animate-pulse"
                      : "bg-slate-100 dark:bg-white/[0.05] text-slate-400"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="flex-1 line-clamp-1">{step.title}</span>
                {isFinished && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
