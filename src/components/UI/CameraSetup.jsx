import React, { useEffect } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Crosshair,
  Play,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { Webcam } from '../Vision/Webcam';
import { useGameStore } from '../../store/gameStore';
import { GESTURES } from '../../utils/constants';

const GESTURE_CARDS = [
  { id: GESTURES.LEAN_LEFT, label: 'Hand Left', action: 'Left Lane', icon: ArrowLeft, color: 'text-pink-300 border-pink-400/50 bg-pink-500/20' },
  { id: GESTURES.LEAN_RIGHT, label: 'Hand Right', action: 'Right Lane', icon: ArrowRight, color: 'text-pink-300 border-pink-400/50 bg-pink-500/20' },
  { id: GESTURES.JUMP, label: 'Open Palm', action: 'Jump', icon: ArrowUp, color: 'text-emerald-300 border-emerald-400/50 bg-emerald-500/20' },
  { id: GESTURES.SLIDE, label: 'Closed Fist', action: 'Slide', icon: ArrowDown, color: 'text-amber-300 border-amber-400/50 bg-amber-500/20' },
];

export function CameraSetup({
  attachVideoElement,
  landmarksRef,
  gestureRef,
  onStartCamera,
  onRecalibrate,
}) {
  const cameraStatus = useGameStore((s) => s.cameraStatus);
  const cameraError = useGameStore((s) => s.cameraError);
  const modelStatus = useGameStore((s) => s.modelStatus);
  const modelError = useGameStore((s) => s.modelError);
  const bodyDetected = useGameStore((s) => s.bodyDetected);
  const fullBodyVisible = useGameStore((s) => s.fullBodyVisible);
  const trackingConfidence = useGameStore((s) => s.trackingConfidence);
  const currentGesture = useGameStore((s) => s.currentGesture);
  const setScreen = useGameStore((s) => s.setScreen);
  const startGame = useGameStore((s) => s.startGame);

  useEffect(() => {
    if (cameraStatus === 'idle') {
      onStartCamera();
    }
  }, [cameraStatus, onStartCamera]);

  const confidencePct = Math.round(trackingConfidence * 100);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070b1a]/80 p-4 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-4xl rounded-3xl glass-panel border border-cyan-400/30 p-5 sm:p-7 shadow-2xl animate-slide-up">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-white">
              Camera Setup &amp; <span className="text-cyan-300">Hand Calibration</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Hold one hand comfortably in front of your webcam inside the Left, Center, or Right lane zone.
            </p>
          </div>
          <button
            onClick={() => setScreen('menu')}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-white/15"
          >
            Back
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Live Webcam + Skeleton */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            <Webcam
              attachVideoElement={attachVideoElement}
              landmarksRef={landmarksRef}
              gestureRef={gestureRef}
              onRetry={onStartCamera}
              mode="setup"
            />

            {(cameraError || modelError) && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/40 bg-rose-500/15 p-3 text-xs text-rose-200">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                <span>{cameraError || modelError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                onClick={onRecalibrate}
                className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Crosshair className="h-4 w-4" />
                Calibrate Standing Pose
              </button>
              <button
                onClick={onStartCamera}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reconnect Camera
              </button>
            </div>
          </div>

          {/* Right: Tracking Status & Live Gesture Test */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              {/* Status pills */}
              <div className="rounded-2xl border border-white/10 bg-slate-950/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Webcam Status</span>
                  <span className={cameraStatus === 'ready' ? 'font-semibold text-emerald-300' : 'font-semibold text-amber-300'}>
                    {cameraStatus === 'ready' ? 'Connected' : cameraStatus === 'requesting' ? 'Requesting...' : cameraStatus === 'error' ? 'Error' : 'Idle'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">MediaPipe Hand AI</span>
                  <span className={modelStatus === 'ready' ? 'font-semibold text-emerald-300' : 'font-semibold text-cyan-300'}>
                    {modelStatus === 'ready' ? 'Ready' : modelStatus === 'loading' ? 'Loading...' : modelStatus === 'error' ? 'Error' : 'Waiting'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Hand Detection</span>
                  <span className={`inline-flex items-center gap-1 font-semibold ${fullBodyVisible ? 'text-emerald-300' : 'text-slate-400'}`}>
                    {fullBodyVisible && <CheckCircle2 className="h-3.5 w-3.5" />}
                    {fullBodyVisible ? 'Hand Detected' : 'Show Your Hand'}
                  </span>
                </div>
                <div className="pt-1">
                  <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                    <span>Tracking Confidence</span>
                    <span className="font-semibold text-cyan-300">{confidencePct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-150"
                      style={{ width: `${confidencePct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Live Gesture Test Grid */}
              <div>
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Live Gesture Test
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {GESTURE_CARDS.map((card) => {
                    const Icon = card.icon;
                    const active = currentGesture === card.id;
                    return (
                      <div
                        key={card.id}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-all ${
                          active
                            ? `${card.color} scale-[1.03] shadow-lg`
                            : 'border-white/10 bg-slate-900/50 text-slate-300'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <div className="leading-tight">
                          <div className="font-display text-xs font-bold">{card.label}</div>
                          <div className="text-[10px] opacity-80">{card.action}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={startGame}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-blue-500 px-6 py-3.5 font-display text-lg font-bold uppercase tracking-wider text-slate-950 shadow-[0_0_24px_rgba(0,240,255,0.45)] transition hover:scale-[1.02]"
            >
              <Play className="h-5 w-5 fill-slate-950" />
              Start Running
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
