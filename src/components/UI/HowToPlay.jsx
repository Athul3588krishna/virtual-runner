import React from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Magnet,
  Shield,
  Sparkles,
  Zap,
  ChevronsUp,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

const MOVES = [
  { icon: ArrowLeft, title: 'Move Hand Left', desc: 'Move your hand into the Left (L) camera zone to switch to the left track.', color: 'text-pink-300 bg-pink-500/15 border-pink-400/30' },
  { icon: ArrowRight, title: 'Move Hand Right', desc: 'Move your hand into the Right (R) camera zone to switch to the right track.', color: 'text-pink-300 bg-pink-500/15 border-pink-400/30' },
  { icon: ArrowUp, title: 'Open Palm (4–5 Fingers)', desc: 'Show an open palm to jump over low barriers.', color: 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30' },
  { icon: ArrowDown, title: 'Closed Fist (0 Fingers)', desc: 'Close your hand into a fist to slide under overhead beams.', color: 'text-amber-300 bg-amber-500/15 border-amber-400/30' },
];

const POWERUPS = [
  { icon: Magnet, name: 'Magnet', desc: 'Attracts coins across all three tracks.', color: 'text-pink-400' },
  { icon: Shield, name: 'Shield', desc: 'Absorbs one collision with a train or barrier.', color: 'text-cyan-400' },
  { icon: Sparkles, name: '2x Score', desc: 'Doubles distance and coin score temporarily.', color: 'text-amber-400' },
  { icon: ChevronsUp, name: 'Super Jump', desc: 'Boosts jump height significantly.', color: 'text-purple-400' },
  { icon: Zap, name: 'Speed Boost', desc: 'Turbo surge that smashes through obstacles.', color: 'text-emerald-400' },
];

export function HowToPlay() {
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070b1a]/80 p-4 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-3xl rounded-3xl glass-panel border border-cyan-400/30 p-6 shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            How to <span className="text-cyan-300">Play</span>
          </h2>
          <button
            onClick={() => setScreen('menu')}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-white/15"
          >
            Back
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-300">
          VisionRunner 3D uses <strong className="text-cyan-300">real-time hand-signal tracking</strong>.
          Keyboard and mouse gameplay controls are disabled — just sit back and control the game with one hand!
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {MOVES.map((m) => {
            const Icon = m.icon;
            return (
              <div key={m.title} className={`flex items-start gap-3 rounded-2xl border p-3.5 ${m.color}`}>
                <div className="rounded-xl bg-slate-950/50 p-2">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-white">{m.title}</h3>
                  <p className="text-xs text-slate-200/85 mt-0.5">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <h3 className="mt-6 font-display text-sm font-bold uppercase tracking-wider text-amber-300">
          Power-Ups
        </h3>
        <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {POWERUPS.map((p) => {
            const Icon = p.icon;
            return (
              <div key={p.name} className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-950/45 px-3 py-2.5">
                <Icon className={`h-4 w-4 shrink-0 ${p.color}`} />
                <div className="text-xs">
                  <span className="font-bold text-white">{p.name}: </span>
                  <span className="text-slate-300">{p.desc}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setScreen('camera-setup')}
            className="rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-slate-950 transition hover:scale-[1.02]"
          >
            Test Camera
          </button>
        </div>
      </div>
    </div>
  );
}
