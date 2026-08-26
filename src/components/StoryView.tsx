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
            className="w-10 h-10 rounded-full bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] flex items-center justify-center text-[#7A7191] dark:text-[#A89FBF] hover:scale-105 transition active:scale-95 shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-10 h-10" />
        )}
        <div className="flex-1 flex flex-col items-center mr-10">
          <span className="text-[10px] font-black tracking-widest text-[#6C4CF1] uppercase">El Origen</span>
          <h2 className="text-xl font-black text-[#1D1533] dark:text-white">Nuestra Historia</h2>
        </div>
      </div>

      {/* STORY CARD */}
      <div className="flex flex-col flex-1 pb-10 space-y-4 overflow-y-auto scrollbar-none">
        <div className="bg-white dark:bg-[#1E182D] rounded-3xl p-6 shadow-sm border border-[#EDE7FC] dark:border-[#2D2442] flex flex-col relative overflow-hidden shrink-0">
          
          <div className="flex items-center justify-between mb-8">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Capítulo {currentChapter + 1} de {CHAPTERS.length}
            </span>
            {/* Progress Pills */}
            <div className="flex gap-1">
              {CHAPTERS.map((_, i) => (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === currentChapter 
                      ? "w-4 bg-[#6C4CF1]" 
                      : i < currentChapter 
                      ? "w-1.5 bg-[#6C4CF1]/30" 
                      : "w-1.5 bg-slate-100 dark:bg-[#251D38]"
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
              <h3 className="text-xl font-black text-[#1D1533] dark:text-white mb-2">
                {CHAPTERS[currentChapter].title}
              </h3>
              <p className="text-[#7A7191] dark:text-[#A89FBF] leading-relaxed text-sm font-medium">
                {CHAPTERS[currentChapter].content}
              </p>
              <div className="bg-[#EDE9FC] dark:bg-[#251D38] p-4 rounded-2xl w-full border border-[#EDE7FC]/50 dark:border-[#2D2442]/50 mt-2">
                <p className="text-[#1D1533] dark:text-[#E2DDF0] text-xs font-bold leading-relaxed">
                  {CHAPTERS[currentChapter].highlight}
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#EDE7FC]/50 dark:border-[#2D2442]/50">
            <button
              onClick={handlePrev}
              disabled={currentChapter === 0}
              className={`flex items-center gap-2 px-2 py-2 font-black text-sm transition ${
                currentChapter === 0
                  ? "opacity-30 cursor-not-allowed text-slate-400"
                  : "text-[#A89FBF] hover:text-[#7A7191] dark:hover:text-[#E2DDF0]"
              }`}
            >
              <ArrowLeft className="w-4 h-4" /> Anterior
            </button>
            <button
              onClick={handleNext}
              className="flex items-center gap-2 px-6 py-2.5 bg-[#6C4CF1] text-white rounded-xl font-black text-sm hover:bg-[#5A3EE0] active:scale-95 transition shadow-lg shadow-indigo-200 dark:shadow-indigo-900/30"
            >
              {currentChapter === CHAPTERS.length - 1 ? "Finalizar" : "Siguiente"} {currentChapter !== CHAPTERS.length - 1 && <ArrowRight className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* BOTTOM MESSAGE CARD (Only on last chapter or always visible? In image it's below the card) */}
        <div className="bg-[#EDE9FC] dark:bg-[#1E182D] rounded-2xl p-5 border border-[#EDE7FC] dark:border-[#2D2442] flex items-start gap-3 shadow-sm shrink-0">
          <div className="text-[#6C4CF1] mt-0.5">
            <BookOpen className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <h4 className="text-[10px] font-black uppercase tracking-widest text-[#1D1533] dark:text-white mb-1.5">
              Un mensaje para ti
            </h4>
            <p className="text-[#7A7191] dark:text-[#A89FBF] text-xs leading-relaxed font-medium">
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
            className="absolute inset-0 z-50 bg-[#15101E]/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white dark:bg-[#1E182D] p-8 rounded-[32px] text-center max-w-sm w-full shadow-2xl border border-[#EDE7FC] dark:border-[#2D2442]"
            >
              <div className="w-20 h-20 bg-[#6C4CF1]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="w-10 h-10 text-[#FF9142] fill-current animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-[#1D1533] dark:text-white mb-2">¡Gracias por leer!</h3>
              <p className="text-sm text-[#7A7191] dark:text-[#A89FBF] mb-8 leading-relaxed">
                Has completado la historia de Finanzas+. Como agradecimiento por tu tiempo, recibe 1 punto extra en tu racha.
              </p>
              <button
                onClick={claimStreak}
                className="w-full py-4 bg-gradient-to-r from-[#6C4CF1] to-[#3FCF8E] text-white rounded-2xl font-black text-sm active:scale-95 transition flex items-center justify-center gap-2 shadow-xl shadow-indigo-900/20"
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
