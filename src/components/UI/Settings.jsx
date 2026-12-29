import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

export function Settings() {
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const resetHighScore = useGameStore((s) => s.resetHighScore);
  const setScreen = useGameStore((s) => s.setScreen);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#070b1a]/80 p-4 backdrop-blur-md overflow-y-auto">
      <div className="w-full max-w-2xl rounded-3xl glass-panel border border-cyan-400/30 p-6 shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-2xl font-bold text-white">
            Game <span className="text-cyan-300">Settings</span>
          </h2>
          <button
            onClick={() => setScreen('menu')}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-slate-200 transition hover:bg-white/15"
          >
            Back
          </button>
        </div>

        <div className="mt-5 space-y-5">
          {/* Audio */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-bold uppercase tracking-wider text-amber-300">
                Audio
              </span>
              <button
                onClick={() => updateSettings({ muted: !settings.muted })}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold ${
                  settings.muted
                    ? 'bg-rose-500/20 text-rose-200 border border-rose-400/40'
                    : 'bg-emerald-500/20 text-emerald-200 border border-emerald-400/40'
                }`}
              >
                {settings.muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                {settings.muted ? 'Muted' : 'Sound On'}
              </button>
            </div>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-slate-300">
                <span>Music Volume</span>
                <span>{Math.round(settings.musicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.musicVolume}
                onChange={(e) => updateSettings({ musicVolume: parseFloat(e.target.value) })}
                className="custom-range w-full"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-slate-300">
                <span>SFX Volume</span>
                <span>{Math.round(settings.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={settings.sfxVolume}
                onChange={(e) => updateSettings({ sfxVolume: parseFloat(e.target.value) })}
                className="custom-range w-full"
              />
            </label>
          </div>

          {/* Computer Vision Calibration */}
          <div className="rounded-2xl border border-white/10 bg-slate-950/45 p-4 space-y-3">
            <span className="font-display text-sm font-bold uppercase tracking-wider text-cyan-300">
              Vision &amp; Gesture Sensitivity
            </span>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-slate-300">
                <span>Center Lane Width (lower = easier left/right switch)</span>
                <span>{Math.round(settings.leanThreshold * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.07"
                max="0.24"
                step="0.01"
                value={settings.leanThreshold}
                onChange={(e) => updateSettings({ leanThreshold: parseFloat(e.target.value) })}
                className="custom-range w-full"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-slate-300">
                <span>Crouch Sensitivity</span>
                <span>{Math.round(settings.crouchRatioThreshold * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="0.88"
                step="0.02"
                value={settings.crouchRatioThreshold}
                onChange={(e) => updateSettings({ crouchRatioThreshold: parseFloat(e.target.value) })}
                className="custom-range w-full"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between text-slate-300">
                <span>Gesture Cooldown</span>
                <span>{settings.gestureCooldownMs} ms</span>
              </div>
              <input
                type="range"
                min="250"
                max="750"
                step="25"
                value={settings.gestureCooldownMs}
                onChange={(e) => updateSettings({ gestureCooldownMs: parseInt(e.target.value, 10) })}
                className="custom-range w-full"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-xs">
              {[
                { key: 'showWebcamPreview', label: 'Show Webcam' },
                { key: 'showSkeleton', label: 'Skeleton Overlay' },
                { key: 'mirrorWebcam', label: 'Mirror Camera' },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => updateSettings({ [t.key]: !settings[t.key] })}
                  className={`rounded-xl border px-3 py-2 font-semibold transition ${
                    settings[t.key]
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                      : 'border-white/10 bg-white/5 text-slate-400'
                  }`}
                >
                  {t.label}: {settings[t.key] ? 'ON' : 'OFF'}
                </button>
              ))}
            </div>
          </div>

          {/* Graphics Quality + High Score Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/45 p-4">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-300 font-semibold">Graphics:</span>
              {['low', 'medium', 'high'].map((q) => (
                <button
                  key={q}
                  onClick={() => updateSettings({ quality: q })}
                  className={`rounded-lg px-3 py-1 uppercase font-bold tracking-wider ${
                    settings.quality === q
                      ? 'bg-cyan-400 text-slate-950'
                      : 'bg-white/10 text-slate-300 hover:bg-white/15'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            <button
              onClick={resetHighScore}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset High Score
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
