class SoundSynth {
  private ctx: AudioContext | null = null;
  private sfxVolume = 0.8;
  private musicVolume = 0.5;
  private muted = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  constructor() {
    // AudioContext created on first user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(sfx: number, music: number, muted: boolean) {
    this.sfxVolume = sfx;
    this.musicVolume = music;
    this.muted = muted;
  }

  public playJump() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(450, this.ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.3 * this.sfxVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);
  }

  public playSlide() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    // Noise buffer for slide friction
    const bufferSize = this.ctx.sampleRate * 0.2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25 * this.sfxVolume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
    noise.stop(this.ctx.currentTime + 0.2);
  }

  public playCoin() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';

    osc1.frequency.setValueAtTime(987.77, now); // B5
    osc1.frequency.setValueAtTime(1318.51, now + 0.08); // E6

    osc2.frequency.setValueAtTime(1318.51, now);
    osc2.frequency.setValueAtTime(1760.00, now + 0.08); // A6

    gain.gain.setValueAtTime(0.2 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.25);
    osc2.stop(now + 0.25);
  }

  public playPowerUp() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.linearRampToValueAtTime(900, now + 0.3);

    gain.gain.setValueAtTime(0.35 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  public playJetpack() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.4);

    gain.gain.setValueAtTime(0.25 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.45);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playHoverboard() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, now);
    osc.frequency.linearRampToValueAtTime(800, now + 0.2);

    gain.gain.setValueAtTime(0.3 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playTrainHorn() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc2.type = 'triangle';

    osc1.frequency.setValueAtTime(220, now); // A3 warm low brass
    osc2.frequency.setValueAtTime(277.18, now); // C#4

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);

    gain.gain.setValueAtTime(0.1 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.5);
    osc2.stop(now + 0.5);
  }

  public playWallRun() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);

    gain.gain.setValueAtTime(0.15 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  public playCrash() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Heavy bass oscillator
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);

    oscGain.gain.setValueAtTime(0.5 * this.sfxVolume, now);
    oscGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    osc.connect(oscGain);
    oscGain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.4);

    // Noise burst
    const bufferSize = this.ctx.sampleRate * 0.3;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.4 * this.sfxVolume, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    noise.connect(noiseGain);
    noiseGain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + 0.3);
  }

  public playLevelUp() {
    if (this.muted || this.sfxVolume <= 0) return;
    this.initCtx();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Triumphant Arpeggiated Chords (C5 -> E5 -> G5 -> C6 -> E6 -> G6 Fanfare)
    const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const startTime = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2500, startTime);

      gain.gain.setValueAtTime(0.22 * this.sfxVolume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + 0.35);
    });

    // Shimmering High Bell Sparkle
    for (let i = 0; i < 4; i++) {
      const sparkleTime = now + 0.3 + i * 0.08;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(2093.00 + i * 200, sparkleTime);

      gain.gain.setValueAtTime(0.12 * this.sfxVolume, sparkleTime);
      gain.gain.exponentialRampToValueAtTime(0.001, sparkleTime + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(sparkleTime);
      osc.stop(sparkleTime + 0.2);
    }
  }

  public startMusic() {
    if (this.musicTimer !== null) return;
    this.musicStep = 0;

    const playBeat = () => {
      if (this.muted || this.musicVolume <= 0) return;
      this.initCtx();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const step = this.musicStep % 32; // 32-step pattern for 2-bar loop

      // --- 1. KICK DRUM (Every 4 steps: 0, 4, 8, 12, 16, 20, 24, 28) ---
      if (step % 4 === 0) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(160, now);
        kickOsc.frequency.exponentialRampToValueAtTime(35, now + 0.08);

        kickGain.gain.setValueAtTime(0.35 * this.musicVolume, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        kickOsc.connect(kickGain);
        kickGain.connect(this.ctx.destination);
        kickOsc.start(now);
        kickOsc.stop(now + 0.09);
      }

      // --- 2. SNARE / CLAP (Steps 4, 12, 20, 28) ---
      if (step % 8 === 4) {
        // Tone
        const snOsc = this.ctx.createOscillator();
        const snGain = this.ctx.createGain();
        snOsc.type = 'triangle';
        snOsc.frequency.setValueAtTime(180, now);
        snOsc.frequency.exponentialRampToValueAtTime(80, now + 0.1);
        snGain.gain.setValueAtTime(0.2 * this.musicVolume, now);
        snGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        snOsc.connect(snGain);
        snGain.connect(this.ctx.destination);
        snOsc.start(now);
        snOsc.stop(now + 0.1);

        // Noise
        const bufSize = this.ctx.sampleRate * 0.12;
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.ctx.createBufferSource();
        noise.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(1000, now);

        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.18 * this.musicVolume, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(this.ctx.destination);
        noise.start(now);
      }

      // --- 3. HI-HATS (16th notes with accents on offbeats) ---
      if (step % 2 === 1 || step % 4 === 2) {
        const bufSize = this.ctx.sampleRate * 0.03;
        const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

        const hat = this.ctx.createBufferSource();
        hat.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(7000, now);

        const hGain = this.ctx.createGain();
        const vol = (step % 2 === 1 ? 0.05 : 0.08) * this.musicVolume;
        hGain.gain.setValueAtTime(vol, now);
        hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        hat.connect(filter);
        filter.connect(hGain);
        hGain.connect(this.ctx.destination);
        hat.start(now);
      }

      // --- 4. BASSLINE (Driving Synth Bass in E Minor / C / D / Em) ---
      const bassPattern = [
        // Bar 1 (E Minor -> C Major)
        82.41, 82.41, 164.81, 82.41, 82.41, 123.47, 82.41, 146.83,
        65.41, 65.41, 130.81, 65.41, 65.41, 98.00, 65.41, 116.54,
        // Bar 2 (D Major -> Em / Bm)
        73.42, 73.42, 146.83, 73.42, 73.42, 110.00, 73.42, 130.81,
        82.41, 82.41, 164.81, 98.00, 110.00, 123.47, 146.83, 164.81
      ];

      const bassFreq = bassPattern[step];
      if (bassFreq) {
        const bassOsc = this.ctx.createOscillator();
        const bassFilter = this.ctx.createBiquadFilter();
        const bassGain = this.ctx.createGain();

        bassOsc.type = 'sawtooth';
        bassOsc.frequency.setValueAtTime(bassFreq, now);

        bassFilter.type = 'lowpass';
        bassFilter.frequency.setValueAtTime(650, now);
        bassFilter.frequency.exponentialRampToValueAtTime(200, now + 0.09);

        bassGain.gain.setValueAtTime(0.18 * this.musicVolume, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        bassOsc.connect(bassFilter);
        bassFilter.connect(bassGain);
        bassGain.connect(this.ctx.destination);

        bassOsc.start(now);
        bassOsc.stop(now + 0.1);
      }

      // --- 5. SYNTH LEAD MELODY (Smooth Upbeat Arcade Hook - No Alarm Tones) ---
      const melodyPattern: { [key: number]: number } = {
        0: 523.25,   // C5
        2: 659.25,   // E5
        4: 783.99,   // G5
        6: 659.25,   // E5
        8: 587.33,   // D5
        10: 523.25,  // C5
        12: 440.00,  // A4
        14: 523.25,  // C5

        16: 440.00,  // A4
        18: 523.25,  // C5
        20: 659.25,  // E5
        22: 587.33,  // D5
        24: 659.25,  // E5
        26: 783.99,  // G5
        28: 880.00,  // A5
        30: 659.25,  // E5
      };

      const leadFreq = melodyPattern[step];
      if (leadFreq) {
        const leadOsc = this.ctx.createOscillator();
        const leadFilter = this.ctx.createBiquadFilter();
        const leadGain = this.ctx.createGain();

        leadOsc.type = 'triangle'; // Smooth musical lead, non-piercing
        leadOsc.frequency.setValueAtTime(leadFreq, now);

        leadFilter.type = 'lowpass';
        leadFilter.frequency.setValueAtTime(1500, now);

        leadGain.gain.setValueAtTime(0.06 * this.musicVolume, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        leadOsc.connect(leadFilter);
        leadFilter.connect(leadGain);
        leadGain.connect(this.ctx.destination);

        leadOsc.start(now);
        leadOsc.stop(now + 0.12);
      }

      this.musicStep++;
    };

    this.musicTimer = window.setInterval(playBeat, 112); // ~134 BPM energetic speed!
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const sound = new SoundSynth();
