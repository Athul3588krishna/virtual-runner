import React from 'react';
import {
  ChevronsUp,
  Coins,
  Magnet,
  Pause,
  Play,
  Shield,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { Webcam } from '../Vision/Webcam';
import { useGameStore } from '../../store/gameStore';
import { GESTURE_LABELS, GESTURES, POWERUP_TYPES } from '../../utils/constants';

const POWERUP_ICONS = {
  magnet: Magnet,
  shield: Shield,
  multiplier: Sparkles,
  superJump: ChevronsUp,
  speedBoost: Zap,
};

export function GameHUD({ attachVideoElement, landmarksRef, gestureRef, onStartCamera }) {
  const screen = useGameStore((s) => s.screen);
  const score = useGameStore((s) => s.score);
  const coins = useGameStore((s) => s.coins);
  const distance = useGameStore((s) => s.distance);
  const speed = useGameStore((s) => s.speed);
  const activePowerUps = useGameStore((s) => s.activePowerUps);
  const currentGesture = useGameStore((s) => s.currentGesture);
  const muted = useGameStore((s) => s.settings.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const pauseGame = useGameStore((s) => s.pauseGame);
  const resumeGame = useGameStore((s) => s.resumeGame);
  const goToMenu = useGameStore((s) => s.goToMenu);
  const startGame = useGameStore((s) => s.startGame);

  const activeKeys = Object.keys(activePowerUps);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Row: Score/Coins/Distance + Pause/Mute */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Score Card */}
          <div className="glass-panel rounded-2xl border border-cyan-400/35 px-4 py-2 min-w-[120px]">
            <div className="text-[10px] font-bold uppercase tracking-widest text-cyan-300">
              Score
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold leading-none text-white">
              {score.toLocaleString()}
            </div>
          </div>

          {/* Coins */}
          <div className="glass-panel rounded-2xl border border-amber-400/35 px-3.5 py-2 flex items-center gap-2">
            <Coins className="h-5 w-5 text-amber-400" />
            <div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                Coins
              </div>
              <div className="font-display text-xl font-bold leading-none text-amber-200">
                {coins}
              </div>
            </div>
          </div>

          {/* Distance & Speed */}
          <div className="glass-panel rounded-2xl border border-white/15 px-3.5 py-2 hidden sm:block">
            <div className="text-[10px] font-bold uppercase tracking-widest text-slate-300">
              Distance
            </div>
            <div className="font-display text-xl font-bold leading-none text-white">
              {distance}m{' '}
              <span className="text-xs font-medium text-cyan-300">· {speed} km/h</span>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={toggleMute}
            className="glass-panel rounded-xl p-2.5 text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
            aria-label="Toggle mute"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
          <button
            onClick={screen === 'paused' ? resumeGame : pauseGame}
            className="glass-panel rounded-xl p-2.5 text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
            aria-label="Pause game"
          >
            {screen === 'paused' ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Bottom Row: Active Power-Ups & Live Webcam Preview */}
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          {/* Active Power-ups bar */}
          {activeKeys.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeKeys.map((key) => {
                const meta = POWERUP_TYPES[key];
                const Icon = POWERUP_ICONS[key] ?? Sparkles;
                const rem = Math.max(0, activePowerUps[key]);
                const pct = meta ? (rem / meta.duration) * 100 : 0;
                return (
                  <div
                    key={key}
                    className="glass-panel rounded-xl border border-white/20 px-3 py-2 min-w-[116px]"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="inline-flex items-center gap-1.5" style={{ color: meta?.color }}>
                        <Icon className="h-3.5 w-3.5" />
                        {meta?.shortLabel}
                      </span>
                      <span className="text-white/90">{rem.toFixed(1)}s</span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className="h-full rounded-full transition-all duration-100"
                        style={{ width: `${pct}%`, backgroundColor: meta?.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtle Gesture Feedback Pill */}
          {currentGesture !== GESTURES.IDLE && (
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/50 bg-cyan-500/20 px-3.5 py-1 font-display text-xs font-bold tracking-widest text-cyan-100 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-cyan-300 animate-ping" />
              {GESTURE_LABELS[currentGesture]}
            </div>
          )}
        </div>

        {/* Small Gameplay Webcam Preview */}
        <Webcam
          attachVideoElement={attachVideoElement}
          landmarksRef={landmarksRef}
          gestureRef={gestureRef}
          onRetry={onStartCamera}
          mode="hud"
        />
      </div>

      {/* Pause Modal Overlay */}
      {screen === 'paused' && (
        <div className="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#060a18]/75 p-4 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-3xl glass-panel border border-cyan-400/40 p-7 text-center shadow-2xl animate-slide-up">
            <h2 className="font-display text-4xl font-bold tracking-wider text-white">PAUSED</h2>
            <p className="mt-1 text-xs text-slate-300">Take a breather — your webcam stays active.</p>
            <div className="mt-6 flex flex-col gap-3">
              <button
                onClick={resumeGame}
                className="rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 py-3 font-display text-lg font-bold uppercase tracking-wider text-slate-950 transition hover:scale-[1.02]"
              >
                Resume
              </button>
              <button
                onClick={startGame}
                className="rounded-2xl border border-white/15 bg-white/10 py-3 font-display text-sm font-bold uppercase tracking-wider text-white transition hover:bg-white/20"
              >
                Restart Run
              </button>
              <button
                onClick={goToMenu}
                className="rounded-2xl border border-white/10 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300 transition hover:text-white"
              >
                Main Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
