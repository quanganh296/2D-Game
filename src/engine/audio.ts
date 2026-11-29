// Lightweight procedural Web Audio API retro RPG sound synthesizer

class RetroAudioEngine {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private beep(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.08,
    slideTo?: number,
    delay = 0
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  playClick() {
    this.beep(620, 0.045, 'square', 0.05, 840);
  }

  playSlash() {
    this.beep(480, 0.08, 'sawtooth', 0.06, 160);
  }

  playShoot() {
    this.beep(860, 0.07, 'square', 0.05, 320);
  }

  playMagic() {
    this.beep(520, 0.12, 'triangle', 0.07, 940);
  }

  playHit() {
    this.beep(190, 0.06, 'sawtooth', 0.06, 75);
  }

  playReaction() {
    this.beep(660, 0.08, 'triangle', 0.08, 990, 0);
    this.beep(990, 0.14, 'sine', 0.08, 1320, 0.06);
  }

  playSkill() {
    this.beep(440, 0.09, 'triangle', 0.08, 720, 0);
    this.beep(660, 0.14, 'sawtooth', 0.07, 980, 0.06);
  }

  playBurst() {
    this.beep(330, 0.12, 'sawtooth', 0.09, 660, 0);
    this.beep(523, 0.14, 'square', 0.08, 1046, 0.08);
    this.beep(784, 0.28, 'triangle', 0.1, 1568, 0.16);
  }

  playHeal() {
    this.beep(523, 0.1, 'sine', 0.07, 659, 0);
    this.beep(659, 0.12, 'sine', 0.07, 784, 0.08);
    this.beep(784, 0.18, 'sine', 0.07, 1046, 0.16);
  }

  playGachaMeteor(rarity: 3 | 4 | 5) {
    this.beep(300, 0.35, 'sine', 0.08, 900, 0);
    if (rarity === 5) {
      // Radiant golden 5* fanfare!
      const notes = [523, 659, 784, 1046, 1318, 1568];
      notes.forEach((n, idx) => {
        this.beep(n, 0.22, 'triangle', 0.09, n * 1.02, 0.32 + idx * 0.075);
      });
    } else if (rarity === 4) {
      const notes = [440, 554, 659, 880];
      notes.forEach((n, idx) => {
        this.beep(n, 0.18, 'triangle', 0.08, n, 0.32 + idx * 0.08);
      });
    } else {
      this.beep(440, 0.18, 'sine', 0.06, 523, 0.32);
    }
  }

  playLevelUp() {
    const notes = [440, 554, 659, 880];
    notes.forEach((n, i) => this.beep(n, 0.11, 'square', 0.06, n, i * 0.065));
  }

  playBreakthrough() {
    const notes = [392, 523, 659, 784, 1046, 1318];
    notes.forEach((n, i) => this.beep(n, 0.16, 'triangle', 0.09, n * 1.01, i * 0.075));
  }

  playVictory() {
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => this.beep(n, 0.18, 'square', 0.07, n, i * 0.1));
  }

  playDefeat() {
    const notes = [392, 349, 311, 261];
    notes.forEach((n, i) => this.beep(n, 0.2, 'sawtooth', 0.07, n * 0.96, i * 0.13));
  }
}

export const audio = new RetroAudioEngine();

