// Procedural Web Audio sound effects & continuous vehicle loops — zero external dependencies

export class CityAudio {
  private ctx: AudioContext | null = null;
  private muted = false;
  private unlocked = false;

  // Continuous engine/propeller nodes (kept silent unless driving/flying)
  private carOsc: OscillatorNode | null = null;
  private carGain: GainNode | null = null;
  private carFilter: BiquadFilterNode | null = null;

  private planeOsc: OscillatorNode | null = null;
  private planeGain: GainNode | null = null;
  private planeFilter: BiquadFilterNode | null = null;

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    try {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.initContinuousLoops();
      this.unlocked = true;
    } catch {
      // Audio unavailable
    }
  }

  private initContinuousLoops(): void {
    if (!this.ctx) return;

    // Smooth sports car purr
    const carOsc = this.ctx.createOscillator();
    const carFilter = this.ctx.createBiquadFilter();
    const carGain = this.ctx.createGain();
    carOsc.type = 'sawtooth';
    carOsc.frequency.value = 62;
    carFilter.type = 'lowpass';
    carFilter.frequency.value = 180;
    carGain.gain.value = 0;
    carOsc.connect(carFilter);
    carFilter.connect(carGain);
    carGain.connect(this.ctx.destination);
    carOsc.start();
    this.carOsc = carOsc;
    this.carFilter = carFilter;
    this.carGain = carGain;

    // Warm propeller airplane hum
    const planeOsc = this.ctx.createOscillator();
    const planeFilter = this.ctx.createBiquadFilter();
    const planeGain = this.ctx.createGain();
    planeOsc.type = 'triangle';
    planeOsc.frequency.value = 78;
    planeFilter.type = 'lowpass';
    planeFilter.frequency.value = 240;
    planeGain.gain.value = 0;
    planeOsc.connect(planeFilter);
    planeFilter.connect(planeGain);
    planeGain.connect(this.ctx.destination);
    planeOsc.start();
    this.planeOsc = planeOsc;
    this.planeFilter = planeFilter;
    this.planeGain = planeGain;
  }

  public updateVehicleLoops(
    active: boolean,
    vehicle: 'foot' | 'car' | 'plane',
    speedRatio: number
  ): void {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1.5, speedRatio));

    if (this.carGain && this.carOsc && this.carFilter) {
      const targetGain = !this.muted && active && vehicle === 'car' ? 0.022 + clamped * 0.028 : 0;
      const targetFreq = 54 + clamped * 92;
      const targetCutoff = 160 + clamped * 340;
      this.carGain.gain.setTargetAtTime(targetGain, now, 0.08);
      this.carOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.carFilter.frequency.setTargetAtTime(targetCutoff, now, 0.08);
    }

    if (this.planeGain && this.planeOsc && this.planeFilter) {
      const targetGain = !this.muted && active && vehicle === 'plane' ? 0.024 + clamped * 0.024 : 0;
      const targetFreq = 68 + clamped * 68;
      const targetCutoff = 200 + clamped * 320;
      this.planeGain.gain.setTargetAtTime(targetGain, now, 0.1);
      this.planeOsc.frequency.setTargetAtTime(targetFreq, now, 0.1);
      this.planeFilter.frequency.setTargetAtTime(targetCutoff, now, 0.1);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted && this.ctx) {
      const now = this.ctx.currentTime;
      this.carGain?.gain.setTargetAtTime(0, now, 0.04);
      this.planeGain?.gain.setTargetAtTime(0, now, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playCoin(combo: number): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const semitones = Math.min(combo - 1, 10);
    const baseFreq = 698.46 * Math.pow(2, semitones / 12);

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(baseFreq, now);
    osc1.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, now + 0.085);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(baseFreq * 2, now);
    osc2.frequency.exponentialRampToValueAtTime(baseFreq * 2.98, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.36);
    osc2.stop(now + 0.36);
  }

  public playFootstep(isSprinting: boolean): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isSprinting ? 480 + Math.random() * 140 : 320 + Math.random() * 90;
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.value = isSprinting ? 0.05 : 0.03;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
  }

  public playJump(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playLand(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.09);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playBump(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.18);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 360;

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playVehicleSwitch(entering: boolean): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(entering ? 240 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(entering ? 520 : 220, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playBlasterShot(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.11);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1400;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playTargetHit(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.09);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  public playWaveClear(): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.1, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  public playUiTick(pitch = 440): void {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, now);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public dispose(): void {
    try {
      this.carOsc?.stop();
      this.planeOsc?.stop();
    } catch {
      // ignore already stopped
    }
    this.carOsc = null;
    this.planeOsc = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.unlocked = false;
  }
}
