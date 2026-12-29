import React from 'react';
import {
  Camera,
  HelpCircle,
  Play,
  Settings as SettingsIcon,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function MainMenu({ onStartCamera }) {
  const highScore = useGameStore((s) => s.highScore);
  const cameraStatus = useGameStore((s) => s.cameraStatus);
  const bodyDetected = useGameStore((s) => s.bodyDetected);
  const muted = useGameStore((s) => s.settings.muted);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  const handlePlay = async () => {
    if (cameraStatus !== 'ready') {
      await onStartCamera();
    }
    startGame();
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 md:p-10">
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full glass-panel px-4 py-2 border border-amber-400/35">
          <Trophy className="h-4 w-4 text-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Best
          </span>
          <span className="font-display text-lg font-bold text-amber-300">
            {highScore.toLocaleString()}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <div
            className={`hidden sm:inline-flex items-center gap-2 rounded-full glass-panel px-3.5 py-2 text-xs font-semibold border ${
              cameraStatus === 'ready' && bodyDetected
                ? 'border-emerald-400/40 text-emerald-300'
                : cameraStatus === 'ready'
                ? 'border-cyan-400/40 text-cyan-200'
                : 'border-white/15 text-slate-300'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                cameraStatus === 'ready' && bodyDetected
                  ? 'bg-emerald-400 animate-pulse'
                  : cameraStatus === 'ready'
                  ? 'bg-cyan-400'
                  : 'bg-slate-400'
              }`}
            />
            {cameraStatus === 'ready'
              ? bodyDetected
                ? 'Body Tracked'
                : 'Camera Ready'
              : 'Webcam Standby'}
          </div>

          <button
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="glass-panel rounded-full p-2.5 text-slate-200 transition hover:border-cyan-400/50 hover:text-cyan-300"
          >
            {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Center Original Logo + Primary CTA */}
      <div className="flex flex-col items-center text-center animate-slide-up">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping" />
          100% Hand-Signal Controlled
        </div>

        <h1 className="font-display text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.65)]">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-sky-200 to-cyan-400 neon-text-cyan">
            VISION
          </span>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-fuchsia-400 to-amber-300 neon-text-magenta">
            RUNNER
          </span>
          <span className="ml-2 inline-block align-top rounded-xl border border-cyan-300/60 bg-cyan-500/20 px-2.5 py-0.5 text-2xl sm:text-3xl text-cyan-200">
            3D
          </span>
        </h1>

        <p className="mt-3 max-w-md text-sm sm:text-base text-slate-200/90 drop-shadow">
          No keyboard. No mouse gameplay. Just show your hand — move left/right to switch lanes, open palm to jump, and close your fist to slide.
        </p>

        {/* Action Buttons */}
        <div className="pointer-events-auto mt-8 flex flex-col items-center gap-3 w-full max-w-xs">
          <button
            onClick={handlePlay}
            className="group relative flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500 px-8 py-4 font-display text-xl font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_28px_rgba(0,240,255,0.5)] transition hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(0,240,255,0.8)] active:scale-[0.98]"
          >
            <Play className="h-6 w-6 fill-slate-950 transition group-hover:translate-x-0.5" />
            Play Now
          </button>

          <button
            onClick={() => setScreen('camera-setup')}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl glass-panel border border-cyan-400/35 px-6 py-3 font-display text-sm font-semibold uppercase tracking-wider text-cyan-200 transition hover:bg-cyan-500/15 hover:border-cyan-300/60"
          >
            <Camera className="h-4 w-4" />
            Camera Setup &amp; Calibration
          </button>

          <div className="grid w-full grid-cols-2 gap-3">
            <button
              onClick={() => setScreen('how-to-play')}
              className="flex items-center justify-center gap-2 rounded-xl glass-panel px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-pink-400/50 hover:text-pink-200"
            >
              <HelpCircle className="h-4 w-4" />
              How to Play
            </button>
            <button
              onClick={() => setScreen('settings')}
              className="flex items-center justify-center gap-2 rounded-xl glass-panel px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:border-amber-400/50 hover:text-amber-200"
            >
              <SettingsIcon className="h-4 w-4" />
              Settings
            </button>
          </div>
        </div>
      </div>

      {/* Footer gesture legend */}
      <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium text-slate-300/90">
        <span className="glass-panel rounded-full px-3 py-1">Hand Left → Left Lane</span>
        <span className="glass-panel rounded-full px-3 py-1">Hand Right → Right Lane</span>
        <span className="glass-panel rounded-full px-3 py-1">Open Palm → Jump</span>
        <span className="glass-panel rounded-full px-3 py-1">Closed Fist → Slide</span>
      </div>
    </div>
  );
}
