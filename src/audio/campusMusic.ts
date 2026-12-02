// Procedural Web Audio API Background Music Engine ("Twilight Campus Breeze")
// Zero external audio dependencies — generates lush felt pads, pentatonic kalimba/ranad plucks,
// warm sub-bass, and stereo tape delay reverb purely in browser Web Audio.

const CHORDS: { bass: number; pad: number[]; scale: number[] }[] = [
  // Fmaj9
  {
    bass: 87.31, // F2
    pad: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    scale: [349.23, 392.0, 440.0, 523.25, 587.33, 698.46, 783.99, 880.0],
  },
  // Dm9
  {
    bass: 73.42, // D2
    pad: [146.83, 220.0, 261.63, 329.63, 349.23], // D3 A3 C4 E4 F4
    scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0],
  },
  // Bbmaj9
  {
    bass: 116.54, // Bb2
    pad: [233.08, 293.66, 349.23, 440.0, 523.25], // Bb3 D4 F4 A4 C5
    scale: [349.23, 392.0, 440.0, 466.16, 587.33, 698.46, 783.99, 880.0],
  },
  // C6add9
  {
    bass: 65.41, // C2
    pad: [196.0, 261.63, 293.66, 329.63, 440.0], // G3 C4 D4 E4 A4
    scale: [349.23, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0],
  },
];

// Gentle, lyrical 16-step pentatonic motif indices (null = rest for breathing space)
const MELODY_PATTERNS: (number | null)[][] = [
  [3, null, 4, 5, null, 4, 3, null, 1, null, 2, 3, null, 4, 2, null],
  [5, null, 6, 7, null, 5, 4, null, 3, 4, 5, null, 2, null, 1, null],
  [2, null, 3, 4, 6, null, 5, null, 4, null, 3, 2, null, 1, 2, null],
  [4, null, 5, 3, null, 2, 1, null, 0, null, 2, 3, null, 4, 3, null],
];

export class CampusMusicPlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private delayL: DelayNode | null = null;
  private delayR: DelayNode | null = null;
  private timerId: number | null = null;
  private enabled = true;
  private step = 0;
  private bar = 0;
  private disposed = false;

  public start(initiallyEnabled: boolean) {
    this.enabled = initiallyEnabled;
    if (this.disposed) return;

    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended' && this.enabled) {
      void this.ctx.resume().catch(() => {
        // Autoplay policy will unlock on first user interaction
      });
    }
  }

  public unlockFromGesture() {
    if (this.disposed) return;
    this.ensureContext();
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().then(() => {
        this.applyVolume();
      }).catch(() => {});
    }
  }

  public setEnabled(next: boolean) {
    this.enabled = next;
    if (this.disposed) return;
    this.ensureContext();
    if (next && this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    this.applyVolume();
  }

  private applyVolume() {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = this.enabled ? 0.36 : 0;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(target, now, 0.12);
  }

  private ensureContext() {
    if (this.ctx || this.disposed) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -16;
    compressor.knee.value = 18;
    compressor.ratio.value = 3;
    compressor.attack.value = 0.02;
    compressor.release.value = 0.25;

    const masterGain = ctx.createGain();
    masterGain.gain.value = this.enabled ? 0.36 : 0;

    const musicBus = ctx.createGain();
    musicBus.gain.value = 0.85;

    // Warm stereo ping-pong delay network for lush spatial depth
    const delayL = ctx.createDelay(1.0);
    delayL.delayTime.value = 0.41;
    const delayR = ctx.createDelay(1.0);
    delayR.delayTime.value = 0.61;

    const fbL = ctx.createGain();
    fbL.gain.value = 0.32;
    const fbR = ctx.createGain();
    fbR.gain.value = 0.28;

    const wetFilter = ctx.createBiquadFilter();
    wetFilter.type = 'lowpass';
    wetFilter.frequency.value = 1350;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.28;

    musicBus.connect(compressor);
    musicBus.connect(wetFilter);
    wetFilter.connect(delayL);
    delayL.connect(fbL);
    fbL.connect(delayR);
    delayR.connect(fbR);
    fbR.connect(delayL);

    delayL.connect(wetGain);
    delayR.connect(wetGain);
    wetGain.connect(compressor);

    compressor.connect(masterGain);
    masterGain.connect(ctx.destination);

    this.masterGain = masterGain;
    this.musicBus = musicBus;
    this.delayL = delayL;
    this.delayR = delayR;

    // 72 BPM -> 8th-note tick = ~416ms
    const stepMs = 416;
    this.timerId = window.setInterval(() => this.tickStep(), stepMs);
    this.tickStep();
  }

  private tickStep() {
    if (this.disposed || !this.ctx || !this.musicBus) return;
    if (this.ctx.state !== 'running' || !this.enabled) return;

    const now = this.ctx.currentTime + 0.04;
    const chord = CHORDS[this.bar % CHORDS.length];
    const stepInBar = this.step % 16;

    // Beat 1 of each bar: trigger lush warm pad chord + deep soft bass
    if (stepInBar === 0) {
      this.playWarmBass(chord.bass, now, 6.2);
      for (let i = 0; i < chord.pad.length; i++) {
        this.playPadVoice(chord.pad[i], now + i * 0.06, 6.1);
      }
    }

    // Half-bar soft harmonic shimmer accent
    if (stepInBar === 8) {
      this.playPadVoice(chord.pad[2] * 2, now, 2.8, 0.032);
    }

    // Lyrical pentatonic kalimba/ranad chime melody
    const pattern = MELODY_PATTERNS[this.bar % MELODY_PATTERNS.length];
    const noteIdx = pattern[stepInBar];
    if (noteIdx !== null && noteIdx !== undefined) {
      const freq = chord.scale[noteIdx % chord.scale.length];
      const vel = stepInBar % 4 === 0 ? 0.115 : 0.082;
      this.playPluck(freq, now, vel);
    }

    // Soft gentle arpeggio accompaniment on off-beats
    if (stepInBar === 2 || stepInBar === 6 || stepInBar === 10 || stepInBar === 14) {
      const arpFreq = chord.pad[(stepInBar / 2) % chord.pad.length] * 2;
      this.playPluck(arpFreq, now, 0.04);
    }

    this.step++;
    if (this.step % 16 === 0) {
      this.bar++;
    }
  }

  private playWarmBass(freq: number, time: number, dur: number) {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.16, time + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(gain);
    gain.connect(this.musicBus);
    osc.start(time);
    osc.stop(time + dur + 0.1);
  }

  private playPadVoice(freq: number, time: number, dur: number, peak = 0.055) {
    if (!this.ctx || !this.musicBus) return;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'sine';
    osc1.frequency.setValueAtTime(freq, time);
    osc2.frequency.setValueAtTime(freq * 1.0025, time); // subtle warm chorus detune

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(640, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.95);
    gain.gain.setValueAtTime(peak * 0.85, time + dur * 0.55);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + dur + 0.12);
    osc2.stop(time + dur + 0.12);
  }

  private playPluck(freq: number, time: number, peak: number) {
    if (!this.ctx || !this.musicBus) return;
    const oscMain = this.ctx.createOscillator();
    const oscOver = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overGain = this.ctx.createGain();

    oscMain.type = 'sine';
    oscMain.frequency.setValueAtTime(freq, time);

    // Subtle wooden ranad/kalimba harmonic overtone
    oscOver.type = 'triangle';
    oscOver.frequency.setValueAtTime(freq * 2.0, time);
    overGain.gain.setValueAtTime(0.18, time);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0006, time + 1.85);

    oscMain.connect(gain);
    oscOver.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.musicBus);

    oscMain.start(time);
    oscOver.start(time);
    oscMain.stop(time + 1.95);
    oscOver.stop(time + 1.95);
  }

  public dispose() {
    this.disposed = true;
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.delayL?.disconnect();
    this.delayR?.disconnect();
    this.musicBus?.disconnect();
    this.masterGain?.disconnect();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
