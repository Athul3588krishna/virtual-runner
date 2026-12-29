import { Howl, Howler } from 'howler';

/**
 * Generates a mono 16-bit PCM WAV data URI from a synthesis callback.
 * Keeps all audio 100% self-contained with zero external network dependencies.
 */
function buildWavDataUri(durationSec, sampleRate, sampleFn) {
  const numSamples = Math.floor(durationSec * sampleRate);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const raw = sampleFn(t, durationSec, i);
    const clamped = Math.max(-1, Math.min(1, raw));
    view.setInt16(44 + i * 2, clamped * 32767, true);
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

class SoundManager {
  constructor() {
    this.initialized = false;
    this.sounds = {};
    this.music = null;
    this.musicVolume = 0.35;
    this.sfxVolume = 0.65;
    this.muted = false;
    this.lastFootstepTime = 0;
  }

  init() {
    if (this.initialized) return;
    this.initialized = true;

    const SR = 22050;

    // Coin pickup: bright two-note chime
    const coinUri = buildWavDataUri(0.22, SR, (t) => {
      const freq = t < 0.07 ? 987.77 : 1318.51;
      const env = Math.exp(-t * 14);
      return (Math.sin(2 * Math.PI * freq * t) * 0.65 + Math.sin(4 * Math.PI * freq * t) * 0.2) * env;
    });

    // Jump: rising synth sweep
    const jumpUri = buildWavDataUri(0.26, SR, (t, d) => {
      const p = t / d;
      const freq = 220 + 520 * p * p;
      const env = Math.sin(Math.PI * p) * (1 - p * 0.4);
      return (Math.sin(2 * Math.PI * freq * t) * 0.55 + Math.sin(4 * Math.PI * freq * t) * 0.15) * env;
    });

    // Slide: filtered noise swoosh
    const slideUri = buildWavDataUri(0.32, SR, (t, d, i) => {
      const p = t / d;
      const noise = Math.sin(i * 12.9898) * 43758.5453;
      const white = (noise - Math.floor(noise)) * 2 - 1;
      const tone = Math.sin(2 * Math.PI * (340 - 210 * p) * t);
      const env = Math.sin(Math.PI * p);
      return (white * 0.28 + tone * 0.32) * env;
    });

    // Lane switch tick
    const laneUri = buildWavDataUri(0.11, SR, (t, d) => {
      const p = t / d;
      const freq = 440 + 260 * p;
      return Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 28) * 0.4;
    });

    // Footstep
    const stepUri = buildWavDataUri(0.065, SR, (t, d, i) => {
      const noise = Math.sin(i * 78.233) * 43758.5453;
      const white = (noise - Math.floor(noise)) * 2 - 1;
      const thump = Math.sin(2 * Math.PI * 105 * t) * Math.exp(-t * 48);
      return (thump * 0.55 + white * 0.16 * Math.exp(-t * 60)) * 0.5;
    });

    // Collision crunch
    const collisionUri = buildWavDataUri(0.42, SR, (t, d, i) => {
      const env = Math.exp(-t * 7);
      const noise = Math.sin(i * 45.164) * 43758.5453;
      const white = (noise - Math.floor(noise)) * 2 - 1;
      const low = Math.sin(2 * Math.PI * (95 - 50 * (t / d)) * t);
      return (low * 0.7 + white * 0.45) * env;
    });

    // Shield break
    const shieldUri = buildWavDataUri(0.35, SR, (t) => {
      const env = Math.exp(-t * 9);
      return (
        Math.sin(2 * Math.PI * 660 * t) * 0.35 +
        Math.sin(2 * Math.PI * 990 * t) * 0.25 +
        Math.sin(2 * Math.PI * 1480 * t) * 0.2
      ) * env;
    });

    // Power-up arpeggio
    const powerupUri = buildWavDataUri(0.46, SR, (t) => {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const idx = Math.min(notes.length - 1, Math.floor(t / 0.1));
      const localT = t - idx * 0.1;
      const freq = notes[idx];
      const env = Math.exp(-localT * 10);
      return (Math.sin(2 * Math.PI * freq * t) * 0.55 + Math.sin(3 * Math.PI * freq * t) * 0.18) * env;
    });

    // Game over descending chord
    const gameOverUri = buildWavDataUri(0.85, SR, (t) => {
      const notes = [392.0, 349.23, 311.13, 261.63];
      const idx = Math.min(notes.length - 1, Math.floor(t / 0.2));
      const localT = t - idx * 0.2;
      const freq = notes[idx];
      const env = Math.exp(-localT * 5.2);
      return (Math.sin(2 * Math.PI * freq * t) * 0.5 + Math.sin(1 * Math.PI * freq * t) * 0.3) * env;
    });

    // Energetic synthwave-inspired background loop (4 seconds @ 120 BPM)
    const musicUri = buildWavDataUri(4.0, SR, (t) => {
      const beat = t * 2; // 120 BPM -> 2 beats/sec
      const barStep = Math.floor(t * 4) % 16; // 16th notes
      const bassNotes = [110, 110, 110, 110, 130.81, 130.81, 130.81, 130.81, 98, 98, 98, 98, 87.31, 87.31, 98, 98];
      const arpNotes = [440, 523.25, 659.25, 523.25, 523.25, 659.25, 783.99, 659.25, 392, 493.88, 587.33, 493.88, 349.23, 440, 523.25, 493.88];

      const stepT = (t * 4) % 1;
      const bassFreq = bassNotes[barStep];
      const arpFreq = arpNotes[barStep];

      const bass = Math.tanh(Math.sin(2 * Math.PI * bassFreq * t) * 1.8) * Math.exp(-stepT * 5) * 0.22;
      const arp = Math.sin(2 * Math.PI * arpFreq * t) * Math.exp(-stepT * 9) * 0.14;

      const kickT = beat % 1;
      const kick = Math.sin(2 * Math.PI * (120 * Math.exp(-kickT * 24) + 42) * kickT) * Math.exp(-kickT * 12) * 0.28;

      return (bass + arp + kick) * 0.72;
    });

    this.sounds = {
      coin: new Howl({ src: [coinUri], volume: this.sfxVolume * 0.7 }),
      jump: new Howl({ src: [jumpUri], volume: this.sfxVolume * 0.8 }),
      slide: new Howl({ src: [slideUri], volume: this.sfxVolume * 0.75 }),
      lane: new Howl({ src: [laneUri], volume: this.sfxVolume * 0.55 }),
      step: new Howl({ src: [stepUri], volume: this.sfxVolume * 0.35 }),
      collision: new Howl({ src: [collisionUri], volume: this.sfxVolume * 0.9 }),
      shield: new Howl({ src: [shieldUri], volume: this.sfxVolume * 0.8 }),
      powerup: new Howl({ src: [powerupUri], volume: this.sfxVolume * 0.85 }),
      gameOver: new Howl({ src: [gameOverUri], volume: this.sfxVolume * 0.85 }),
    };

    this.music = new Howl({
      src: [musicUri],
      loop: true,
      volume: this.musicVolume,
    });

    Howler.mute(this.muted);
  }

  unlock() {
    this.init();
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      Howler.ctx.resume().catch(() => {});
    }
  }

  play(name) {
    if (!this.initialized) this.init();
    if (this.muted) return;
    const sound = this.sounds[name];
    if (sound) sound.play();
  }

  playFootstep(intervalMs = 260) {
    if (this.muted || !this.initialized) return;
    const now = performance.now();
    if (now - this.lastFootstepTime >= intervalMs) {
      this.lastFootstepTime = now;
      this.play('step');
    }
  }

  startMusic() {
    this.unlock();
    if (this.music && !this.music.playing()) {
      this.music.play();
    }
  }

  pauseMusic() {
    if (this.music && this.music.playing()) {
      this.music.pause();
    }
  }

  stopMusic() {
    if (this.music) {
      this.music.stop();
    }
  }

  setMuted(muted) {
    this.muted = muted;
    Howler.mute(muted);
  }

  setMusicVolume(vol) {
    this.musicVolume = vol;
    if (this.music) this.music.volume(vol);
  }

  setSfxVolume(vol) {
    this.sfxVolume = vol;
    if (!this.initialized) return;
    const factors = {
      coin: 0.7,
      jump: 0.8,
      slide: 0.75,
      lane: 0.55,
      step: 0.35,
      collision: 0.9,
      shield: 0.8,
      powerup: 0.85,
      gameOver: 0.85,
    };
    Object.keys(factors).forEach((k) => {
      if (this.sounds[k]) {
        this.sounds[k].volume(vol * factors[k]);
      }
    });
  }
}

export const soundManager = new SoundManager();
