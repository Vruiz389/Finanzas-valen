import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, BookOpen, Star, ArrowRight, Heart } from "lucide-react";
import { AppSettings } from "../types";
import { db } from "../db";

interface StoryViewProps {
  onBack?: () => void;
  showToast: (message: string, type?: "success" | "error") => void;
  settings: AppSettings;
}

const CHAPTERS = [
  {
    title: "¡Holiiiii! 👋",
    emoji: "✨",
    content: "¡Holiiiii bonito o bonita, cómo vas? Bueno, aquí les va un story time... No empiecen como los estados que los van saltando o algo así, ¡léanlo completo! 😂",
    highlight: "✨ Un story time cortito y con mucho amor de parte de Valentina."
  },
  {
    title: "La Necesidad",
    emoji: "🤔",
    content: "Esta app fue creada por Valentina, quien vio la necesidad de varias personas, en las cuales primero que todo no tenían la organización en sus finanzas.",
    highlight: "Todo empezó con una simple observación de los problemas diarios."
  },
  {
    title: "El Famoso Excel",
    emoji: "📊",
    content: "Segundo, si querían iniciar lo hacían en un excel y buenooo, ¿la constancia hace al maestro? Bueno así no era, pero pues lastimosamente no lo seguían.",
    highlight: "El problema no era la falta de ganas, sino la herramienta incorrecta."
  },
  {
    title: "Las Apps de Pago",
    emoji: "💸",
    content: "Tercero, habían apps, pero tenían que pagar un montón por x o y cosa, imagínate esas tres objeciones (lo aprendí en mi trabajo).",
    highlight: "La organización financiera debería ser accesible para todos."
  },
  {
    title: "El Verdadero Propósito",
    emoji: "🎯",
    content: "Y al final, no solo necesitaban saber y meter números, sino cómo estaba su nivel financiero, y motivarlos por cada vez que ingresaban sus finanzas y así.",
    highlight: "Más allá de los números: entender y motivar."
  },
  {
    title: "Para Ti",
    emoji: "💖",
    content: "Finanzas+ es el resultado de juntar todo esto en un solo lugar. Una herramienta hecha a medida para ti, para que nunca dejes tu racha.",
    highlight: "Reclama tu punto de racha a continuación y sigue creciendo."
  }
];

export function StoryView({ onBack, showToast, settings }: StoryViewProps) {
  const [currentChapter, setCurrentChapter] = useState(0);
  const [hasCompleted, setHasCompleted] = useState(false);

  const handleNext = () => {
    if (currentChapter < CHAPTERS.length - 1) {
      setCurrentChapter(prev => prev + 1);
    } else {
      setHasCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentChapter > 0) {
      setCurrentChapter(prev => prev - 1);
    }
  };

  const claimStreak = () => {
    db.addBonusStreakDays(1);
    showToast("¡Punto de racha reclamado con éxito! 🌟", "success");
    if (onBack) {
      onBack();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] sm:h-[660px] relative">
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-6 relative z-10 pt-2">
        {onBack ? (
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] flex items-center justify-center text-slate-600 dark:text-[#9B96B0] hover:scale-105 transition active:scale-95 shadow-apple"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-10 h-10" />
        )}
        <div className="flex-1 flex flex-col items-center mr-10">
          <span className="text-[10px] font-black tracking-widest text-[#6B4EF9] dark:text-[#8C6FF7] uppercase">El Origen</span>
          <h2 className="text-xl font-black text-slate-900 dark:text-white">Nuestra Historia</h2>
        </div>
      </div>

      {/* STORY CARD */}
      <div className="flex flex-col flex-1 pb-10 space-y-4 overflow-y-auto scrollbar-none">
        <div className="bg-white dark:bg-[#1C172C] rounded-3xl p-6 shadow-apple border border-slate-200/70 dark:border-white/[0.07] flex flex-col relative overflow-hidden shrink-0">
          
          <div className="flex items-center justify-between mb-8">
            <span className="text-[10px] font-bold text-slate-400 dark:text-[#9B96B0] uppercase tracking-widest">
              Capítulo {currentChapter + 1} de {CHAPTERS.length}
            </span>
            {/* Progress Pills */}
            <div className="flex gap-1">
              {CHAPTERS.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentChapter 
                      ? "w-4 bg-[#6B4EF9]" 
                      : i < currentChapter 
                      ? "w-1.5 bg-[#6B4EF9]/30" 
                      : "w-1.5 bg-slate-100 dark:bg-white/[0.06]"
                  }`}
                />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentChapter}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center justify-center text-center space-y-4 mb-8"
            >
              <div className="text-5xl flex items-center justify-center mb-2 animate-bounce">
                {CHAPTERS[currentChapter].emoji}
              </div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2">
                {CHAPTERS[currentChapter].title}
              </h3>
              <p className="text-slate-600 dark:text-[#9B96B0] leading-relaxed text-sm font-medium">
                {CHAPTERS[currentChapter].content}
              </p>
              <div className="bg-slate-50 dark:bg-white/[0.04] p-4 rounded-2xl w-full border border-slate-200/60 dark:border-white/[0.06] mt-2">
                <p className="text-slate-800 dark:text-slate-200 text-xs font-bold leading-relaxed">
                  {CHAPTERS[currentChapter].highlight}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-200/60 dark:border-white/[0.06]">
            <button
              onClick={handlePrev}
              disabled={currentChapter === 0}
              className={`flex items-center gap-2 px-2 py-2 font-black text-sm transition ${
                currentChapter === 0
                  ? "opacity-30 cursor-not-allowed text-slate-400"
                  : "text-slate-500 hover:text-slate-800 dark:text-[#9B96B0] dark:hover:text-white"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Anterior
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-tr from-[#6B4EF9] to-[#8C6FF7] text-white rounded-xl font-black text-sm hover:opacity-95 active:scale-95 transition shadow-lg shadow-indigo-500/20"
            >
              {currentChapter === CHAPTERS.length - 1 ? "Finalizar" : "Siguiente"} {currentChapter !== CHAPTERS.length - 1 && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* BOTTOM MESSAGE CARD */}
        <div className="bg-white dark:bg-[#1C172C] rounded-2xl p-5 border border-slate-200/70 dark:border-white/[0.07] flex items-start gap-3 shadow-apple shrink-0">
          <div className="text-[#6B4EF9] dark:text-[#8C6FF7] mt-0.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-900 dark:text-white mb-1.5">
              Un mensaje para ti
            </h4>
            <p className="text-slate-600 dark:text-[#9B96B0] text-xs leading-relaxed font-medium">
              "La constancia hace al maestro, y cada día que registras tus finanzas estás un paso más cerca de tu libertad. ¡Gracias por estar aquí! Valentina 💖"
            </p>
          </div>
        </div>
      </div>

      {/* Completion Modal/Overlay */}
      <AnimatePresence>
        {hasCompleted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-[#1C172C] p-8 rounded-[32px] text-center max-w-sm w-full shadow-2xl border border-slate-200/70 dark:border-white/10"
            >
              <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="w-10 h-10 text-amber-500 fill-current animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white mb-2">¡Gracias por leer!</h3>
              <p className="text-sm text-slate-600 dark:text-[#9B96B0] mb-8 leading-relaxed">
                Has completado la historia de Finanzas+. Como agradecimiento por tu tiempo, recibe 1 punto extra en tu racha.
              </p>
              <button
                onClick={claimStreak}
                className="w-full py-4 bg-gradient-to-r from-[#6B4EF9] to-[#4ECB71] text-white rounded-2xl font-black text-sm active:scale-95 transition flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/25"
              >
                <Star className="w-5 h-5 fill-current" /> Reclamar Racha
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
