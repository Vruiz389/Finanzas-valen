import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock, Sparkles, X } from "lucide-react";

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  showToast?: (message: string, type?: "success" | "error") => void;
}

export const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, showToast }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-white dark:bg-[#1E182D] rounded-3xl p-6 w-full max-w-sm shadow-2xl border border-indigo-100 dark:border-[#2D2442] text-center"
          >
            <div className="w-16 h-16 bg-gradient-to-tr from-[#6C4CF1] to-[#FF9142] rounded-full flex items-center justify-center mx-auto mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-xl font-black text-[#1D1533] dark:text-white mb-2">Contenido Premium</h2>
            <p className="text-sm text-[#7A7191] dark:text-[#A89FBF] mb-6">
              ¿Quieres pagar por esta versión y desbloquear todas las funciones avanzadas, incluyendo el asesor IA y el simulador compuesto?
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => {
                  showToast ? showToast("Gracias por tu interés en Premium ✓ (simulación de pago completada)") : alert("Gracias por tu interés en Premium. (Simulación de pago completada)");
                  onClose();
                }}
                className="w-full py-3 bg-[#6C4CF1] text-white rounded-xl font-black text-sm transition active:scale-95 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> ¡Pagar versión Premium!
              </button>
              <button
                onClick={onClose}
                className="w-full py-3 bg-slate-100 dark:bg-[#251D38] text-slate-500 rounded-xl font-bold text-sm transition active:scale-95"
              >
                Quizás después
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
