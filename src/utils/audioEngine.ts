import type { AudioTrack } from '../data/artistData';

/**
 * Lightweight Web Audio API hip-hop groove synthesizer.
 * Plays authentic rhythmic drum + 808 bass + atmospheric pad patterns
 * for each track so every Play button works immediately with zero external MP3 dependencies.
 */
class HipHopSynthEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private stepTimer: number | null = null;
  private currentStep = 0;
  private volume = 0.72;
  private muted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume * 0.45;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(vol: number, muted: boolean): void {
    this.volume = Math.max(0, Math.min(1, vol));
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume * 0.45,
        this.ctx.currentTime,
        0.02
      );
    }
  }

  public start(track: AudioTrack): void {
    this.stop();
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.currentStep = 0;
    const sixteenthMs = (60 / track.bpm / 4) * 1000;

    const triggerStep = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const step = this.currentStep % 16;

      // Kick pattern
      const kickSteps =
        track.mood === 'trap'
          ? [0, 3, 8, 10]
          : track.mood === 'boom-bap'
          ? [0, 7, 10]
          : [0, 6, 10, 14];
      if (kickSteps.includes(step)) {
        this.playKick(now, track.rootFreq);
      }

      // Snare / Clap on 4 & 12
      if (step === 4 || step === 12) {
        this.playSnare(now);
      }

      // Hi-hat groove
      if (step % 2 === 0 || (track.mood === 'trap' && (step === 11 || step === 15))) {
        this.playHat(now, step % 4 === 0 ? 0.14 : 0.07);
      }

      // Warm minor-7 chord stab on beat 1 and beat 3.5
      if (step === 0 || step === 10) {
        this.playChord(now, track.rootFreq * 4, step === 0 ? 0.42 : 0.28);
      }

      this.currentStep += 1;
    };

    triggerStep();
    this.stepTimer = window.setInterval(triggerStep, sixteenthMs);
  }

  public stop(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private playKick(time: number, rootFreq: number): void {
    if (!this.ctx || !this.masterGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(rootFreq * 2.4, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(36, rootFreq * 0.72), time + 0.14);

    gain.gain.setValueAtTime(0.9, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.34);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.36);
  }

  private playSnare(time: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1600, time);
    filter.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.45, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.13);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.14);
  }

  private playHat(time: number, level: number): void {
    if (!this.ctx || !this.masterGain) return;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(7200, time);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(level, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(time);
    noise.stop(time + 0.045);
  }

  private playChord(time: number, baseFreq: number, duration: number): void {
    if (!this.ctx || !this.masterGain) return;
    const ratios = [1, 1.189, 1.498, 1.782]; // Minor 7th
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(980, time);
    filter.connect(this.masterGain);

    ratios.forEach((ratio) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq * ratio, time);
      gain.gain.setValueAtTime(0.08, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

      osc.connect(gain);
      gain.connect(filter);
      osc.start(time);
      osc.stop(time + duration + 0.02);
    });
  }
}

export const synthEngine = new HipHopSynthEngine();
