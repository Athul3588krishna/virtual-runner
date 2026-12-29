import React from 'react';
import { Camera, CameraOff, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { SkeletonOverlay } from './SkeletonOverlay';
import { useGameStore } from '../../store/gameStore';
import { GESTURE_LABELS, GESTURES } from '../../utils/constants';

const GESTURE_BADGE_STYLE = {
  [GESTURES.IDLE]: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
  [GESTURES.LEAN_LEFT]: 'bg-pink-500/25 text-pink-200 border-pink-400/50',
  [GESTURES.LEAN_RIGHT]: 'bg-pink-500/25 text-pink-200 border-pink-400/50',
  [GESTURES.JUMP]: 'bg-emerald-500/25 text-emerald-200 border-emerald-400/50',
  [GESTURES.SLIDE]: 'bg-amber-500/25 text-amber-200 border-amber-400/50',
};

/**
 * Always keeps a <video> element mounted so computer vision tracking continues
 * uninterrupted even when the player hides the visual webcam preview.
 */
export function Webcam({
  attachVideoElement,
  landmarksRef,
  gestureRef,
  onRetry,
  mode = 'hud', // 'hud' | 'setup' | 'hidden'
}) {
  const cameraStatus = useGameStore((s) => s.cameraStatus);
  const modelStatus = useGameStore((s) => s.modelStatus);
  const bodyDetected = useGameStore((s) => s.bodyDetected);
  const trackingConfidence = useGameStore((s) => s.trackingConfidence);
  const currentGesture = useGameStore((s) => s.currentGesture);
  const settings = useGameStore((s) => s.settings);
  const toggleWebcamPreview = useGameStore((s) => s.toggleWebcamPreview);

  const isPreviewHidden = mode === 'hud' && !settings.showWebcamPreview;
  const isSetup = mode === 'setup';
  const confidencePct = Math.round(trackingConfidence * 100);

  if (mode === 'hidden') {
    return (
      <video
        ref={attachVideoElement}
        playsInline
        muted
        autoPlay
        className="pointer-events-none fixed -left-[9999px] top-0 h-[240px] w-[320px] opacity-0"
      />
    );
  }

  return (
    <div
      className={
        isSetup
          ? 'relative w-full overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#0a1026] shadow-2xl'
          : isPreviewHidden
          ? 'pointer-events-auto relative flex items-center gap-2 rounded-xl glass-panel px-3 py-2 border border-cyan-400/30'
          : 'pointer-events-auto relative w-[224px] overflow-hidden rounded-2xl border border-cyan-400/40 bg-[#0a1026]/90 shadow-xl'
      }
    >
      {/* Persistent video element keeps tracking alive even when visually collapsed */}
      <div
        className={
          isPreviewHidden
            ? 'pointer-events-none fixed -left-[9999px] top-0 h-[240px] w-[320px] opacity-0'
            : isSetup
            ? 'relative aspect-[4/3] w-full overflow-hidden bg-slate-950'
            : 'relative aspect-[4/3] w-full overflow-hidden bg-slate-950'
        }
      >
        <video
          ref={attachVideoElement}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-cover ${settings.mirrorWebcam ? 'mirror' : ''}`}
        />

        <SkeletonOverlay
          landmarksRef={landmarksRef}
          gestureRef={gestureRef}
          width={isSetup ? 640 : 320}
          height={isSetup ? 480 : 240}
          mirror={settings.mirrorWebcam}
          visible={settings.showSkeleton}
        />

        {/* Status overlay when camera or model isn't ready */}
        {(cameraStatus !== 'ready' || modelStatus === 'loading' || modelStatus === 'error') && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 p-4 text-center">
            {cameraStatus === 'error' || modelStatus === 'error' ? (
              <>
                <CameraOff className="mb-2 h-7 w-7 text-rose-400" />
                <p className="text-xs font-medium text-rose-200">
                  {cameraStatus === 'error' ? 'Camera Unavailable' : 'Model Load Error'}
                </p>
                {onRetry && (
                  <button
                    onClick={onRetry}
                    className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 ring-1 ring-cyan-400/50 transition hover:bg-cyan-500/30"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Retry
                  </button>
                )}
              </>
            ) : (
              <>
                <div className="mb-2 h-6 w-6 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
                <p className="text-xs text-cyan-200">
                  {cameraStatus === 'requesting'
                    ? 'Requesting camera...'
                    : 'Loading Hand AI...'}
                </p>
              </>
            )}
          </div>
        )}

        {/* Top badge bar inside video */}
        {!isPreviewHidden && (
          <div className="absolute left-2 right-2 top-2 flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md ${
                cameraStatus === 'ready' && bodyDetected
                  ? 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                  : 'border-amber-400/50 bg-amber-500/20 text-amber-200'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  cameraStatus === 'ready' && bodyDetected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {cameraStatus !== 'ready'
                ? 'Offline'
                : bodyDetected
                ? `Hand ${confidencePct}%`
                : 'Show Hand'}
            </span>

            {!isSetup && (
              <button
                onClick={toggleWebcamPreview}
                title="Hide preview (keeps tracking active)"
                className="rounded-full bg-slate-900/75 p-1 text-slate-200 ring-1 ring-white/15 transition hover:bg-slate-800 hover:text-cyan-300"
              >
                <EyeOff className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Detected gesture pill */}
        {!isPreviewHidden && cameraStatus === 'ready' && (
          <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
            <span
              className={`rounded-lg border px-2 py-0.5 font-display text-[11px] font-bold tracking-wider backdrop-blur-md ${
                GESTURE_BADGE_STYLE[currentGesture] ?? GESTURE_BADGE_STYLE[GESTURES.IDLE]
              }`}
            >
              {GESTURE_LABELS[currentGesture] ?? 'RUNNING'}
            </span>
          </div>
        )}
      </div>

      {/* Compact collapsed bar when preview is hidden during gameplay */}
      {isPreviewHidden && (
        <>
          <Camera className={`h-4 w-4 ${bodyDetected ? 'text-emerald-400' : 'text-amber-400'}`} />
          <div className="flex flex-col leading-tight">
            <span className="font-display text-[10px] font-bold tracking-wider text-cyan-200">
              {GESTURE_LABELS[currentGesture] ?? 'TRACKING'}
            </span>
            <span className="text-[10px] text-slate-400">{confidencePct}% conf</span>
          </div>
          <button
            onClick={toggleWebcamPreview}
            title="Show webcam preview"
            className="ml-1 rounded-lg bg-white/10 p-1 text-slate-200 transition hover:bg-cyan-500/25 hover:text-cyan-200"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </>
      )}
    </div>
  );
}
