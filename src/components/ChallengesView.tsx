import React from "react";
import { motion } from "motion/react";
import { SavingsChallenge } from "../types";
import { Trophy, CheckCircle, Target } from "lucide-react";

interface ChallengesViewProps {
  challenges: SavingsChallenge[];
  onSaveChallenge: (challenge: SavingsChallenge) => void;
  onBack: () => void;
}

export const ChallengesView: React.FC<ChallengesViewProps> = ({ challenges, onSaveChallenge, onBack }) => {
  return (
    <div className="flex flex-col space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-slate-900 dark:text-white">Retos de Ahorro</h2>
        <button onClick={onBack} className="text-xs font-bold text-[#6B4EF9] dark:text-[#8C6FF7] hover:underline">Cerrar</button>
      </div>

      <div className="flex flex-col space-y-3">
        {challenges.map((c) => (
          <div key={c.id} className="bg-white dark:bg-[#1C172C] border border-slate-200/70 dark:border-white/[0.07] rounded-3xl p-4 shadow-apple">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#6B4EF9] dark:text-[#8C6FF7]" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">{c.name}</span>
              </div>
              {c.isCompleted && <CheckCircle className="w-5 h-5 text-[#4ECB71]" />}
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-500 dark:text-[#9B96B0] uppercase tracking-widest">
                <span>Progreso</span>
                <span>{c.currentDays}/{c.targetDays} días</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-white/[0.06] h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-[#6B4EF9] to-[#8C6FF7] rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${(c.currentDays / c.targetDays) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
