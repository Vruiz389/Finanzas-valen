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
        <h2 className="text-xl font-black text-[#1D1533] dark:text-white">Retos de Ahorro</h2>
        <button onClick={onBack} className="text-sm font-bold text-[#6C4CF1]">Cerrar</button>
      </div>

      <div className="flex flex-col space-y-3">
        {challenges.map((c) => (
          <div key={c.id} className="bg-white dark:bg-[#1E182D] border border-[#EDE7FC] dark:border-[#2D2442] rounded-3xl p-4 shadow-xs">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#6C4CF1]" />
                <span className="font-bold text-sm text-[#1D1533] dark:text-white">{c.name}</span>
              </div>
              {c.isCompleted && <CheckCircle className="w-5 h-5 text-[#3FCF8E]" />}
            </div>
            
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                <span>Progreso</span>
                <span>{c.currentDays}/{c.targetDays} días</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#251D38] h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-[#6C4CF1] to-[#FF9142] rounded-full"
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
