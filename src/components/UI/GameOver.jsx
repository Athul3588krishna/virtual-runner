import React from 'react';
import { Coins, Home, RotateCcw, Route, Trophy } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function GameOver() {
  const score = useGameStore((s) => s.score);
  const coins = useGameStore((s) => s.coins);
  const distance = useGameStore((s) => s.distance);
  const highScore = useGameStore((s) => s.highScore);
  const isNewBest = useGameStore((s) => s.isNewBest);
  const startGame = useGameStore((s) => s.startGame);
  const goToMenu = useGameStore((s) => s.goToMenu);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a18]/78 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl glass-panel border border-pink-400/40 p-7 text-center shadow-2xl animate-slide-up">
        {isNewBest && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/60 bg-amber-500/20 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-200">
            <Trophy className="h-3.5 w-3.5" /> New High Score!
          </div>
        )}

        <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-wider text-white neon-text-magenta">
          GAME OVER
        </h2>
        <p className="mt-1 text-xs text-slate-300">Great run! Ready to beat your record?</p>

        {/* Stats Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-cyan-400/30 bg-slate-950/60 p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              Final Score
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-white">
              {score.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-400/30 bg-slate-950/60 p-3.5">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-amber-300">
              <Trophy className="h-3 w-3" /> Best Score
            </div>
            <div className="mt-1 font-display text-2xl font-bold text-amber-200">
              {highScore.toLocaleString()}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Coins className="h-3 w-3 text-amber-400" /> Coins
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-white">{coins}</div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-3">
            <div className="flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              <Route className="h-3 w-3 text-cyan-400" /> Distance
            </div>
            <div className="mt-0.5 font-display text-xl font-bold text-white">{distance}m</div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-col gap-3">
          <button
            onClick={startGame}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 py-3.5 font-display text-lg font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_24px_rgba(0,240,255,0.45)] transition hover:scale-[1.02]"
          >
            <RotateCcw className="h-5 w-5" />
            Play Again
          </button>
          <button
            onClick={goToMenu}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/5 py-3 font-display text-sm font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-white/15"
          >
            <Home className="h-4 w-4" />
            Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}
