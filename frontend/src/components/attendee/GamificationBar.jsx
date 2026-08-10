import React from 'react';
import { Award, Trophy, Gift, Compass } from 'lucide-react';

export default function GamificationBar() {
  return (
    <div className="glass-card rounded-2xl p-4 border border-white/10">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
            <Trophy className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold text-white">820</span>
              <span className="text-xs font-semibold text-purple-400">Points</span>
            </div>
            <span className="text-[10px] text-slate-400">Level 3 Explorer</span>
          </div>
        </div>

        <div className="px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold flex items-center gap-1">
          <Award className="w-3.5 h-3.5" /> Explorer Badge
        </div>
      </div>

      {/* Progress to next reward */}
      <div className="mb-2">
        <div className="flex justify-between text-[11px] mb-1">
          <span className="text-slate-400">Next Reward: Free Drink Coupon</span>
          <span className="text-purple-300 font-semibold">820 / 1000 pts</span>
        </div>
        <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full w-[82%]" />
        </div>
      </div>

      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
        <span className="flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-indigo-400" /> Safe routing earns +50 pts
        </span>
        <span className="text-indigo-400 font-semibold hover:underline cursor-pointer">
          View Rewards &rarr;
        </span>
      </div>
    </div>
  );
}
