import {
  VEHICLE_ENGINE_CONFIGS,
  type SfxKind,
  type VehicleEngineProfileId
} from './audioProfiles';

export type { SfxKind, VehicleEngineProfileId } from './audioProfiles';
export {
  getAnimalHurtSfxKind,
  getEnemyShotSfxKind,
  getVehicleEngineProfile,
  getWeaponSfxKind
} from './audioProfiles';

type SirenMode = 'none' | 'police' | 'ambulance';

interface ContinuousEngineNodes {
  oscMain: OscillatorNode;
  oscSub: OscillatorNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  noiseSrc: AudioBufferSourceNode;
  noiseFilter: BiquadFilterNode;
  noiseGain: GainNode;
  filter: BiquadFilterNode;
  masterGain: GainNode;
  profile: VehicleEngineProfileId;
}

interface ContinuousSirenNodes {
  osc: OscillatorNode;
  osc2: OscillatorNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  filter: BiquadFilterNode;
  masterGain: GainNode;
  mode: SirenMode;
}

class SoundEngine {
  private ac: AudioContext | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private distCurve: Float32Array | null = null;
  private lastPlayed: Record<string, number> = {};
  private engineNodes: ContinuousEngineNodes | null = null;
  private sirenNodes: ContinuousSirenNodes | null = null;
  public enabled = true;
  public volume = 0.6;

  public unlock() {
    if (!this.enabled) return;
    if (!this.ac) {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (Ctx) this.ac = new Ctx();
      } catch {
        this.ac = null;
      }
    }
    if (this.ac && this.ac.state === 'suspended') {
      this.ac.resume().catch(() => {});
    }
  }

  private getNoiseBuffer(): AudioBuffer | null {
    if (!this.ac) return null;
    if (this.noiseBuf) return this.noiseBuf;
    try {
      const len = Math.floor(this.ac.sampleRate * 2.0);
      const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuf = buf;
      return buf;
    } catch {
      return null;
    }
  }

  private getDistortionCurve(): Float32Array {
    if (this.distCurve) return this.distCurve;
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = ((3 + 18) * x * 20 * (Math.PI / 180)) / (Math.PI + 18 * Math.abs(x));
    }
    this.distCurve = curve;
    return curve;
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'square',
    vol = 0.12,
    slide = 1,
    delay = 0,
    attack = 0.004
  ) {
    if (!this.enabled || !this.ac) return;
    try {
      if (this.ac.state === 'suspended') {
        this.ac.resume().catch(() => {});
      }
      const now = this.ac.currentTime + delay;
      const osc = this.ac.createOscillator();
      const gain = this.ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(24, freq), now);
      if (slide !== 1) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), now + dur);
      }
      const v = Math.max(0.0002, vol * this.volume);
      if (attack > 0.005) {
        gain.gain.setValueAtTime(0.0002, now);
        gain.gain.linearRampToValueAtTime(v, now + attack);
      } else {
        gain.gain.setValueAtTime(v, now);
      }
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(this.ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    } catch {
      // Ignore audio errors in locked contexts
    }
  }

  private filteredTone(
    freq: number,
    endFreq: number,
    dur: number,
    type: OscillatorType,
    filterType: BiquadFilterType,
    filterFreq: number,
    filterEndFreq: number,
    q: number,
    vol: number,
    delay = 0,
    distort = false
  ) {
    if (!this.enabled || !this.ac) return;
    try {
      if (this.ac.state === 'suspended') {
        this.ac.resume().catch(() => {});
      }
      const now = this.ac.currentTime + delay;
      const osc = this.ac.createOscillator();
      const filter = this.ac.createBiquadFilter();
      const gain = this.ac.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(22, freq), now);
      if (endFreq !== freq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + dur);
      }

      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, filterFreq), now);
      if (filterEndFreq !== filterFreq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEndFreq), now + dur);
      }
      filter.Q.setValueAtTime(q, now);

      const v = Math.max(0.0002, vol * this.volume);
      gain.gain.setValueAtTime(v, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      if (distort) {
        const shaper = this.ac.createWaveShaper();
        shaper.curve = this.getDistortionCurve() as Float32Array<ArrayBuffer>;
        osc.connect(shaper);
        shaper.connect(filter);
      } else {
        osc.connect(filter);
      }
      filter.connect(gain);
      gain.connect(this.ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    } catch {
      // Ignore
    }
  }

  private noiseBurst(
    dur: number,
    filterType: BiquadFilterType,
    freq: number,
    q: number,
    vol: number,
    delay = 0,
    endFreq?: number,
    attack = 0.003
  ) {
    if (!this.enabled || !this.ac) return;
    const buf = this.getNoiseBuffer();
    if (!buf) return;
    try {
      if (this.ac.state === 'suspended') {
        this.ac.resume().catch(() => {});
      }
      const now = this.ac.currentTime + delay;
      const src = this.ac.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ac.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(Math.max(40, freq), now);
      if (endFreq && endFreq !== freq) {
        filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + dur);
      }
      filter.Q.setValueAtTime(q, now);

      const gain = this.ac.createGain();
      const v = Math.max(0.0002, vol * this.volume);
      if (attack > 0.005) {
        gain.gain.setValueAtTime(0.0002, now);
        gain.gain.linearRampToValueAtTime(v, now + attack);
      } else {
        gain.gain.setValueAtTime(v, now);
      }
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ac.destination);
      src.start(now, Math.random() * 0.8);
      src.stop(now + dur + 0.04);
    } catch {
      // Ignore
    }
  }

  /* ---------- Distinct Vehicle Ignition & Rev Burst ---------- */
  public playVehicleStart(profile: VehicleEngineProfileId) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ac) return;
    const now = performance.now();
    const key = `veh_start_${profile}`;
    if (this.lastPlayed[key] && now - this.lastPlayed[key] < 180) return;
    this.lastPlayed[key] = now;

    const cfg = VEHICLE_ENGINE_CONFIGS[profile] || VEHICLE_ENGINE_CONFIGS.hatch;
    const j = 0.96 + Math.random() * 0.08;

    if (profile === 'electric') {
      // Futuristic clean EV startup chime + rising turbine hum
      this.tone(440 * j, 0.14, 'sine', 0.08, 1.35, 0, 0.02);
      this.tone(660 * j, 0.2, 'triangle', 0.07, 1.25, 0.07, 0.02);
      this.filteredTone(190, 460, 0.28, 'sine', 'bandpass', 600, 1800, 2.5, 0.06, 0.04);
      return;
    }

    if (profile === 'tank') {
      // Heavy metallic starter clunk + deep diesel turbine spool
      this.noiseBurst(0.11, 'bandpass', 240, 1.8, 0.16, 0, 120);
      this.filteredTone(28, 72, 0.42, 'sawtooth', 'lowpass', 180, 440, 2.0, 0.22, 0.04, true);
      this.tone(42 * j, 0.36, 'square', 0.14, 1.45, 0.06, 0.04);
      return;
    }

    if (profile === 'supercar' || profile === 'superbike') {
      // Aggressive instant V12 / superbike bark!
      this.filteredTone(
        cfg.ignitionBaseHz * j,
        cfg.ignitionPeakHz * j,
        0.18,
        'sawtooth',
        'lowpass',
        650,
        2400,
        2.8,
        0.15,
        0,
        true
      );
      this.filteredTone(
        cfg.ignitionPeakHz * j,
        cfg.idleHz * 1.15,
        0.26,
        'sawtooth',
        'lowpass',
        2200,
        750,
        2.2,
        0.12,
        0.16
      );
      this.noiseBurst(0.14, 'bandpass', 1400, 1.2, 0.09, 0.02, 700);
      return;
    }

    if (profile === 'muscle' || profile === 'chopper') {
      // Deep throaty crank + lumpy V8 / V-twin blap!
      this.tone(52 * j, 0.09, 'square', 0.11, 1.25, 0);
      this.filteredTone(
        cfg.ignitionBaseHz * j,
        cfg.ignitionPeakHz * j,
        0.24,
        'sawtooth',
        'lowpass',
        280,
        980,
        2.4,
        0.19,
        0.07,
        true
      );
      this.noiseBurst(0.22, 'lowpass', 420, 1.0, 0.14, 0.06, 190);
      return;
    }

    if (profile === 'jetski' || profile === 'boat_fast' || profile === 'boat_heavy') {
      // Outboard marine cough + bubbling water splash
      this.filteredTone(
        cfg.ignitionBaseHz * j,
        cfg.ignitionPeakHz * j,
        0.22,
        'sawtooth',
        'lowpass',
        420,
        1250,
        1.6,
        0.13,
        0
      );
      this.noiseBurst(0.28, 'bandpass', 620, 0.9, 0.12, 0.03, 340);
      return;
    }

    // Standard / sports / truck / emergency starter crank + rev
    this.noiseBurst(0.08, 'bandpass', 720, 1.5, 0.08, 0, 420);
    this.filteredTone(
      cfg.ignitionBaseHz * j,
      cfg.ignitionPeakHz * j,
      0.21,
      cfg.waveform,
      'lowpass',
      cfg.filterHz,
      cfg.filterMaxHz * 0.72,
      cfg.filterQ,
      0.14,
      0.04
    );
    this.filteredTone(
      cfg.ignitionPeakHz * 0.9 * j,
      cfg.idleHz * 1.1,
      0.22,
      cfg.subWaveform,
      'lowpass',
      cfg.filterMaxHz * 0.6,
      cfg.filterHz,
      1.3,
      0.09,
      0.22
    );
  }

  /* ---------- Continuous Real-Time Vehicle Engine Loop ---------- */
  private ensureEngineNodes(profile: VehicleEngineProfileId): ContinuousEngineNodes | null {
    if (!this.ac || this.ac.state === 'suspended') return null;
    if (this.engineNodes) {
      if (this.engineNodes.profile !== profile) {
        const cfg = VEHICLE_ENGINE_CONFIGS[profile];
        this.engineNodes.oscMain.type = cfg.waveform;
        this.engineNodes.oscSub.type = cfg.subWaveform;
        this.engineNodes.profile = profile;
      }
      return this.engineNodes;
    }
    try {
      const cfg = VEHICLE_ENGINE_CONFIGS[profile];
      const now = this.ac.currentTime;
      const oscMain = this.ac.createOscillator();
      const oscSub = this.ac.createOscillator();
      const lfo = this.ac.createOscillator();
      const lfoGain = this.ac.createGain();
      const filter = this.ac.createBiquadFilter();
      const masterGain = this.ac.createGain();

      oscMain.type = cfg.waveform;
      oscSub.type = cfg.subWaveform;
      oscMain.frequency.setValueAtTime(cfg.idleHz, now);
      oscSub.frequency.setValueAtTime(cfg.idleHz * cfg.harmonicRatio, now);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(cfg.lfoHz, now);
      lfoGain.gain.setValueAtTime(cfg.lfoDepth, now);
      lfo.connect(lfoGain);
      lfoGain.connect(oscMain.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(cfg.filterHz, now);
      filter.Q.setValueAtTime(cfg.filterQ, now);

      const subGain = this.ac.createGain();
      subGain.gain.setValueAtTime(0.45, now);

      oscMain.connect(filter);
      oscSub.connect(subGain);
      subGain.connect(filter);

      // Exhaust / water / tank tread texture noise channel
      const noiseSrc = this.ac.createBufferSource();
      const nBuf = this.getNoiseBuffer();
      if (nBuf) noiseSrc.buffer = nBuf;
      noiseSrc.loop = true;
      const noiseFilter = this.ac.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(340, now);
      noiseFilter.Q.setValueAtTime(0.9, now);
      const noiseGain = this.ac.createGain();
      noiseGain.gain.setValueAtTime(0.0001, now);
      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(masterGain);

      masterGain.gain.setValueAtTime(0.0001, now);
      filter.connect(masterGain);
      masterGain.connect(this.ac.destination);

      oscMain.start(now);
      oscSub.start(now);
      lfo.start(now);
      noiseSrc.start(now);

      this.engineNodes = {
        oscMain,
        oscSub,
        lfo,
        lfoGain,
        noiseSrc,
        noiseFilter,
        noiseGain,
        filter,
        masterGain,
        profile
      };
      return this.engineNodes;
    } catch {
      return null;
    }
  }

  public updateEngineLoop(
    active: boolean,
    profile: VehicleEngineProfileId,
    speedNorm: number,
    boosting = false,
    throttle = false
  ) {
    if (!this.enabled || !active || !this.ac || this.ac.state !== 'running') {
      if (this.engineNodes && this.ac) {
        try {
          this.engineNodes.masterGain.gain.setTargetAtTime(0.0001, this.ac.currentTime, 0.05);
        } catch {
          // ignore
        }
      }
      return;
    }

    const nodes = this.ensureEngineNodes(profile);
    if (!nodes) return;

    try {
      const cfg = VEHICLE_ENGINE_CONFIGS[profile] || VEHICLE_ENGINE_CONFIGS.hatch;
      const now = this.ac.currentTime;
      const spd = Math.max(0, Math.min(1.35, speedNorm));

      // Simulated multi-gear RPM curve for wheeled vehicles (EVs & boats rev smoothly)
      const isContinuousRev =
        profile === 'electric' ||
        profile === 'jetski' ||
        profile === 'boat_fast' ||
        profile === 'boat_heavy' ||
        profile === 'tank';
      let rpmFrac = spd;
      if (!isContinuousRev && spd > 0.16) {
        const gearSaw = ((spd * 3.1) % 1) * 0.34;
        rpmFrac = Math.min(1.25, spd * 0.72 + gearSaw + (throttle ? 0.1 : 0));
      } else if (throttle) {
        rpmFrac = Math.min(1.25, spd + 0.12);
      }
      if (boosting) rpmFrac = Math.min(1.38, rpmFrac + 0.24);

      const targetHz = cfg.idleHz + (cfg.maxHz - cfg.idleHz) * rpmFrac;
      const filterTarget = cfg.filterHz + (cfg.filterMaxHz - cfg.filterHz) * Math.min(1.2, rpmFrac);
      const targetVol =
        cfg.gain *
        this.volume *
        (0.55 + 0.45 * Math.min(1, spd + (throttle ? 0.25 : 0))) *
        (boosting ? 1.25 : 1);

      nodes.oscMain.frequency.setTargetAtTime(Math.max(24, targetHz), now, 0.045);
      nodes.oscSub.frequency.setTargetAtTime(Math.max(20, targetHz * cfg.harmonicRatio), now, 0.045);
      nodes.lfo.frequency.setTargetAtTime(cfg.lfoHz * (0.85 + rpmFrac * 1.15), now, 0.06);
      nodes.lfoGain.gain.setTargetAtTime(cfg.lfoDepth * (0.7 + (throttle ? 0.45 : 0)), now, 0.06);
      nodes.filter.frequency.setTargetAtTime(filterTarget, now, 0.05);
      nodes.filter.Q.setTargetAtTime(cfg.filterQ + (boosting ? 1.2 : 0), now, 0.06);

      const noiseAmt = cfg.noiseMix * (0.35 + spd * 0.9 + (boosting ? 0.45 : 0));
      nodes.noiseFilter.frequency.setTargetAtTime(
        profile === 'boat_fast' || profile === 'jetski' || profile === 'boat_heavy'
          ? 500 + spd * 1100
          : 260 + spd * 680 + (boosting ? 500 : 0),
        now,
        0.06
      );
      nodes.noiseGain.gain.setTargetAtTime(noiseAmt, now, 0.05);
      nodes.masterGain.gain.setTargetAtTime(Math.max(0.0001, targetVol), now, 0.055);
    } catch {
      // ignore
    }
  }

  /* ---------- Continuous Police & Ambulance Siren Loop ---------- */
  private ensureSirenNodes(): ContinuousSirenNodes | null {
    if (!this.ac || this.ac.state !== 'running') return null;
    if (this.sirenNodes) return this.sirenNodes;
    try {
      const now = this.ac.currentTime;
      const osc = this.ac.createOscillator();
      const osc2 = this.ac.createOscillator();
      const lfo = this.ac.createOscillator();
      const lfoGain = this.ac.createGain();
      const filter = this.ac.createBiquadFilter();
      const masterGain = this.ac.createGain();

      osc.type = 'sawtooth';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc2.frequency.setValueAtTime(926, now);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(0.65, now);
      lfoGain.gain.setValueAtTime(290, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfoGain.connect(osc2.frequency);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.Q.setValueAtTime(1.6, now);

      masterGain.gain.setValueAtTime(0.0001, now);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(this.ac.destination);

      osc.start(now);
      osc2.start(now);
      lfo.start(now);

      this.sirenNodes = { osc, osc2, lfo, lfoGain, filter, masterGain, mode: 'none' };
      return this.sirenNodes;
    } catch {
      return null;
    }
  }

  public updateSirenLoop(mode: SirenMode, intensity: number) {
    if (!this.enabled || mode === 'none' || intensity <= 0.02 || !this.ac || this.ac.state !== 'running') {
      if (this.sirenNodes && this.ac) {
        try {
          this.sirenNodes.masterGain.gain.setTargetAtTime(0.0001, this.ac.currentTime, 0.08);
          this.sirenNodes.mode = 'none';
        } catch {
          // ignore
        }
      }
      return;
    }

    const nodes = this.ensureSirenNodes();
    if (!nodes) return;

    try {
      const now = this.ac.currentTime;
      const clamped = Math.max(0, Math.min(1, intensity));
      if (mode === 'police') {
        // Authentic patrol wail/yelp sweep (650Hz <-> 1270Hz)
        nodes.lfo.type = 'sine';
        nodes.osc.frequency.setTargetAtTime(960, now, 0.05);
        nodes.osc2.frequency.setTargetAtTime(966, now, 0.05);
        nodes.lfo.frequency.setTargetAtTime(clamped > 0.65 ? 1.55 : 0.68, now, 0.12);
        nodes.lfoGain.gain.setTargetAtTime(310, now, 0.06);
        nodes.filter.frequency.setTargetAtTime(1180, now, 0.06);
      } else {
        // Two-tone European/urban EMS Hi-Lo ambulance siren (660Hz / 880Hz)
        nodes.lfo.type = 'square';
        nodes.osc.frequency.setTargetAtTime(770, now, 0.05);
        nodes.osc2.frequency.setTargetAtTime(774, now, 0.05);
        nodes.lfo.frequency.setTargetAtTime(1.15, now, 0.06);
        nodes.lfoGain.gain.setTargetAtTime(115, now, 0.05);
        nodes.filter.frequency.setTargetAtTime(980, now, 0.06);
      }
      nodes.mode = mode;
      const vol = 0.072 * clamped * this.volume;
      nodes.masterGain.gain.setTargetAtTime(Math.max(0.0001, vol), now, 0.08);
    } catch {
      // ignore
    }
  }

  public stopContinuousLoops() {
    if (!this.ac) return;
    try {
      const now = this.ac.currentTime;
      if (this.engineNodes) {
        this.engineNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.035);
      }
      if (this.sirenNodes) {
        this.sirenNodes.masterGain.gain.setTargetAtTime(0.0001, now, 0.045);
        this.sirenNodes.mode = 'none';
      }
    } catch {
      // ignore
    }
  }

  /* ---------- One-Shot SFX Synthesis ---------- */
  public play(kind: SfxKind) {
    if (!this.enabled) return;
    this.unlock();
    const now = performance.now();
    const minGap =
      kind === 'step'
        ? 210
        : kind === 'gun_smg' || kind === 'gun_lmg' || kind === 'shot_smg'
          ? 45
          : kind === 'gun_suppressed'
            ? 55
            : 32;
    if (this.lastPlayed[kind] && now - this.lastPlayed[kind] < minGap) return;
    this.lastPlayed[kind] = now;

    const j = 0.93 + Math.random() * 0.14;

    switch (kind) {
      /* ==== DISTINCT FIREARMS ==== */
      case 'gun_pistol':
      case 'shot':
        // 9mm crisp crack + short punch + metallic slide click
        this.noiseBurst(0.095, 'bandpass', 1850 * j, 0.85, 0.24, 0, 520);
        this.tone(240 * j, 0.075, 'sawtooth', 0.16, 0.26);
        this.tone(1100 * j, 0.028, 'square', 0.05, 0.65, 0.045);
        break;

      case 'gun_smg':
      case 'shot_smg':
        // Compact rapid-fire pop-pop
        this.noiseBurst(0.06, 'bandpass', 2450 * j, 1.15, 0.2, 0, 880);
        this.tone(310 * j, 0.048, 'sawtooth', 0.13, 0.42);
        this.tone(1450 * j, 0.02, 'triangle', 0.045, 0.7, 0.02);
        break;

      case 'gun_shotgun':
        // Booming wide low-end buckshot blast + pump-action chk-chk!
        this.noiseBurst(0.24, 'lowpass', 1900 * j, 0.6, 0.34, 0, 220);
        this.filteredTone(145 * j, 34, 0.22, 'sawtooth', 'lowpass', 720, 140, 1.4, 0.28, 0, true);
        this.tone(82 * j, 0.24, 'triangle', 0.24, 0.32, 0.005);
        // Pump-action rack
        this.noiseBurst(0.04, 'highpass', 2400, 1.2, 0.08, 0.26);
        this.noiseBurst(0.045, 'bandpass', 1750, 1.6, 0.09, 0.33);
        break;

      case 'gun_rifle':
        // Punchy carbine supersonic crack + sharp chamber bark
        this.noiseBurst(0.135, 'bandpass', 2100 * j, 0.7, 0.28, 0, 420);
        this.filteredTone(195 * j, 52, 0.12, 'sawtooth', 'lowpass', 1400, 260, 1.5, 0.22, 0, true);
        this.tone(130 * j, 0.13, 'triangle', 0.16, 0.35, 0.008);
        break;

      case 'gun_sniper':
        // High-caliber thunder + supersonic whip crack + bolt click
        this.noiseBurst(0.32, 'lowpass', 2800 * j, 0.55, 0.35, 0, 180);
        this.noiseBurst(0.09, 'highpass', 3200, 0.9, 0.2, 0.015, 1100);
        this.filteredTone(165 * j, 30, 0.29, 'sawtooth', 'lowpass', 1200, 140, 1.6, 0.3, 0, true);
        this.tone(72 * j, 0.34, 'sine', 0.25, 0.38, 0.01);
        this.tone(1580, 0.035, 'square', 0.055, 0.85, 0.38);
        this.tone(1120, 0.04, 'square', 0.055, 1.15, 0.44);
        break;

      case 'gun_suppressed':
        // XM-9 Spec-Ops tactical suppressed pthwip + crisp bolt snap
        this.noiseBurst(0.075, 'highpass', 2600 * j, 1.4, 0.14, 0, 950);
        this.filteredTone(340 * j, 110, 0.065, 'triangle', 'bandpass', 1400, 480, 2.6, 0.13, 0);
        this.tone(1650 * j, 0.025, 'sine', 0.05, 0.6, 0.02);
        break;

      case 'gun_lmg':
        // M249 SAW heavy rhythmic chug + brass clink
        this.noiseBurst(0.115, 'bandpass', 1550 * j, 0.75, 0.26, 0, 340);
        this.filteredTone(148 * j, 46, 0.11, 'sawtooth', 'lowpass', 950, 210, 1.7, 0.22, 0, true);
        this.tone(2400 * j, 0.022, 'triangle', 0.05, 0.85, 0.04);
        break;

      case 'gun_amr':
        // M82 .50 Anti-Materiel earth-shaking cannon thunder + muzzle-brake metallic ring
        this.noiseBurst(0.42, 'lowpass', 2600 * j, 0.5, 0.42, 0, 130);
        this.filteredTone(125 * j, 22, 0.38, 'sawtooth', 'lowpass', 980, 95, 2.0, 0.36, 0, true);
        this.tone(58 * j, 0.44, 'sine', 0.32, 0.32, 0.008);
        this.tone(920 * j, 0.22, 'triangle', 0.07, 0.92, 0.03);
        break;

      case 'gun_railgun':
        // X-7 Prototype Railgun: rising EM charge + hyper-velocity sonic crack & electric zap
        this.tone(360 * j, 0.075, 'sine', 0.14, 4.2, 0);
        this.filteredTone(1850 * j, 160, 0.24, 'sawtooth', 'bandpass', 2900, 320, 4.2, 0.24, 0.04, true);
        this.noiseBurst(0.22, 'highpass', 2400, 0.9, 0.26, 0.045, 420);
        this.tone(86 * j, 0.28, 'sine', 0.26, 0.28, 0.045);
        break;

      case 'gun_alien_laser':
        // X-99 Hyperion Laser Cannon: resonant sci-fi plasma beam sweep + harmonic shimmer
        this.filteredTone(1420 * j, 220, 0.26, 'sawtooth', 'bandpass', 2400, 480, 5.5, 0.22, 0, true);
        this.tone(980 * j, 0.24, 'sine', 0.16, 0.28, 0.01);
        this.tone(2150 * j, 0.16, 'triangle', 0.1, 0.52, 0.015);
        this.tone(92 * j, 0.22, 'triangle', 0.2, 0.36, 0.008);
        break;

      case 'tank_cannon':
        // 120mm Main Battle Tank artillery blast + rolling shockwave
        this.noiseBurst(0.55, 'lowpass', 1500 * j, 0.55, 0.44, 0, 110);
        this.filteredTone(110 * j, 22, 0.48, 'sawtooth', 'lowpass', 620, 75, 1.8, 0.38, 0, true);
        this.tone(52 * j, 0.56, 'sine', 0.36, 0.26, 0.01);
        this.noiseBurst(0.4, 'bandpass', 420, 1.1, 0.16, 0.14, 140);
        break;

      case 'shot_heavy':
        this.noiseBurst(0.18, 'lowpass', 1600 * j, 0.7, 0.28, 0, 260);
        this.tone(135 * j, 0.17, 'sawtooth', 0.22, 0.24);
        this.tone(82 * j, 0.18, 'triangle', 0.18, 0.4, 0.01);
        break;

      /* ==== PUNCH & MELEE ==== */
      case 'punch_swing':
        // Aerodynamic fist whoosh
        this.noiseBurst(0.11, 'bandpass', 980 * j, 1.6, 0.14, 0, 340, 0.018);
        this.tone(175 * j, 0.08, 'sine', 0.055, 0.45, 0.008);
        break;

      case 'punch_hit':
        // Heavy flesh thud + sharp slap transient
        this.tone(128 * j, 0.11, 'triangle', 0.26, 0.28);
        this.tone(68 * j, 0.13, 'sine', 0.24, 0.42, 0.004);
        this.noiseBurst(0.065, 'bandpass', 1350 * j, 1.1, 0.2, 0, 360);
        break;

      case 'punch_ko':
        // Knockout 3rd-hit hook: bone-shaking sub-thump + crisp jaw crack!
        this.tone(155 * j, 0.16, 'sawtooth', 0.24, 0.2);
        this.tone(62 * j, 0.22, 'sine', 0.34, 0.32, 0.005);
        this.noiseBurst(0.09, 'highpass', 1800 * j, 0.9, 0.26, 0, 520);
        this.noiseBurst(0.14, 'lowpass', 580, 0.8, 0.24, 0.01, 140);
        break;

      /* ==== SPECIES-SPECIFIC ANIMAL HURT SOUNDS ==== */
      case 'animal_deer':
        // Plaintive distress deer bleat
        this.filteredTone(660 * j, 490 * j, 0.28, 'sawtooth', 'bandpass', 1100, 760, 4.2, 0.18, 0);
        this.tone(660 * j, 0.14, 'triangle', 0.1, 1.09, 0.01, 0.02);
        this.tone(540 * j, 0.16, 'triangle', 0.09, 0.78, 0.12);
        break;

      case 'animal_wolf':
        // Fierce canine snarl turning into a sharp pained yelp
        this.filteredTone(210 * j, 580 * j, 0.14, 'sawtooth', 'bandpass', 620, 1450, 2.8, 0.2, 0, true);
        this.filteredTone(580 * j, 270 * j, 0.22, 'sawtooth', 'bandpass', 1350, 520, 3.2, 0.18, 0.12);
        this.noiseBurst(0.12, 'bandpass', 920, 1.4, 0.08, 0, 480);
        break;

      case 'animal_fox':
        // Sharp high double-yip screech
        this.filteredTone(1180 * j, 740 * j, 0.11, 'sawtooth', 'bandpass', 1800, 1100, 3.5, 0.16, 0);
        this.filteredTone(1320 * j, 690 * j, 0.13, 'sawtooth', 'bandpass', 1950, 980, 3.5, 0.15, 0.12);
        break;

      case 'animal_dog':
        // Distressed canine whimper / yelp
        this.tone(720 * j, 0.09, 'triangle', 0.16, 1.48, 0, 0.01);
        this.tone(1040 * j, 0.18, 'sawtooth', 0.13, 0.44, 0.08);
        break;

      case 'animal_duck':
        // Unmistakable nasal mallard quack-squawk x2
        this.filteredTone(440 * j, 340 * j, 0.11, 'sawtooth', 'bandpass', 1280, 820, 5.0, 0.2, 0);
        this.filteredTone(470 * j, 310 * j, 0.14, 'sawtooth', 'bandpass', 1360, 740, 5.2, 0.19, 0.125);
        break;

      case 'animal_rabbit':
        // Rapid high frightened squeak
        this.tone(1750 * j, 0.085, 'sine', 0.15, 1.32, 0, 0.01);
        this.tone(2280 * j, 0.11, 'triangle', 0.13, 0.64, 0.08);
        break;

      case 'animal_bird':
        // Startled high avian squawk
        this.filteredTone(2150 * j, 1280 * j, 0.09, 'sawtooth', 'bandpass', 2600, 1500, 4.0, 0.13, 0);
        this.tone(2420 * j, 0.1, 'sine', 0.12, 0.68, 0.085);
        break;

      /* ==== POLICE & EMERGENCY ONE-SHOTS ==== */
      case 'police_chirp':
        // Classic patrol cruiser two-tone siren blip / whoop!
        this.filteredTone(640, 1340, 0.14, 'sawtooth', 'bandpass', 1100, 1700, 1.8, 0.16, 0);
        this.filteredTone(680, 1420, 0.16, 'sawtooth', 'bandpass', 1150, 1800, 1.8, 0.15, 0.16);
        break;

      case 'police_radio':
        // VHF Police Radio static squelch + dispatch confirmation tone
        this.noiseBurst(0.06, 'bandpass', 2600, 2.2, 0.11, 0);
        this.tone(1480, 0.055, 'sine', 0.09, 1, 0.045);
        this.tone(1180, 0.055, 'sine', 0.08, 1, 0.11);
        this.noiseBurst(0.055, 'bandpass', 2400, 2.0, 0.09, 0.17);
        break;

      case 'ambulance_chirp':
        // Quick EMS Hi-Lo horn chirp
        this.tone(660, 0.14, 'triangle', 0.12, 1, 0);
        this.tone(880, 0.16, 'triangle', 0.12, 1, 0.14);
        break;

      /* ==== ALIENS & BOSSES ==== */
      case 'alien_shot':
        // Eerie warbling extraterrestrial plasma pulse
        this.filteredTone(960 * j, 240, 0.16, 'sawtooth', 'bandpass', 1900, 460, 6.0, 0.18, 0);
        this.tone(1320 * j, 0.12, 'sine', 0.11, 0.38, 0.01);
        break;

      case 'alien_hurt':
        // Chitinous alien FM-like screech on impact
        this.filteredTone(1240 * j, 1880 * j, 0.09, 'sawtooth', 'bandpass', 2100, 3100, 5.5, 0.15, 0, true);
        this.filteredTone(1760 * j, 620 * j, 0.15, 'square', 'bandpass', 2200, 740, 4.5, 0.12, 0.07);
        break;

      case 'alien_death':
        // Descending alien plasma dissolve shriek
        this.filteredTone(1580 * j, 180, 0.42, 'sawtooth', 'bandpass', 2600, 260, 5.0, 0.2, 0, true);
        this.tone(420 * j, 0.36, 'sine', 0.16, 0.25, 0.04);
        this.noiseBurst(0.26, 'highpass', 1800, 1.5, 0.12, 0.06, 400);
        break;

      case 'boss_alien_beam':
        // Overlord multi-beam heavy plasma cannon roar
        this.filteredTone(780 * j, 130, 0.34, 'sawtooth', 'bandpass', 1800, 260, 4.2, 0.26, 0, true);
        this.filteredTone(1160 * j, 210, 0.28, 'square', 'bandpass', 2400, 420, 5.0, 0.18, 0.02);
        this.tone(84 * j, 0.34, 'sine', 0.26, 0.3, 0.01);
        break;

      case 'boss_overdrive':
        // Terrifying Boss Phase 2 Overdrive Roar!
        this.filteredTone(140, 42, 0.72, 'sawtooth', 'lowpass', 950, 180, 3.8, 0.32, 0, true);
        this.filteredTone(620, 1680, 0.35, 'sawtooth', 'bandpass', 1200, 3200, 5.5, 0.22, 0.06, true);
        this.filteredTone(1680, 260, 0.45, 'sawtooth', 'bandpass', 2900, 360, 4.5, 0.2, 0.38, true);
        this.noiseBurst(0.55, 'bandpass', 850, 1.2, 0.18, 0.08, 220);
        break;

      case 'boss_human_shot':
        // Heavy enforcer boss heavy rifle / tactical shotgun roar
        this.noiseBurst(0.22, 'lowpass', 2100 * j, 0.65, 0.32, 0, 240);
        this.filteredTone(138 * j, 34, 0.2, 'sawtooth', 'lowpass', 1050, 160, 1.8, 0.28, 0, true);
        this.tone(76 * j, 0.22, 'triangle', 0.22, 0.34, 0.01);
        break;

      case 'boss_defeat':
        // Dramatic boss collapse sub-drop + noir victory chord
        this.tone(110, 0.48, 'sawtooth', 0.24, 0.24, 0);
        this.noiseBurst(0.36, 'lowpass', 900, 0.7, 0.22, 0.02, 140);
        this.tone(392, 0.16, 'triangle', 0.15, 1, 0.22);
        this.tone(494, 0.16, 'triangle', 0.15, 1, 0.34);
        this.tone(587, 0.18, 'triangle', 0.16, 1, 0.46);
        this.tone(784, 0.38, 'triangle', 0.18, 1.01, 0.58);
        break;

      /* ==== CAR BLAST / VEHICLE EXPLOSIONS ==== */
      case 'car_blast':
      case 'boom':
        // Multi-layered cinematic car blast: initial crack + deep shockwave + roaring fire + debris!
        this.noiseBurst(0.11, 'highpass', 1600 * j, 0.7, 0.34, 0, 380);
        this.filteredTone(98 * j, 22, 0.65, 'sawtooth', 'lowpass', 540, 85, 1.8, 0.36, 0, true);
        this.tone(54 * j, 0.72, 'sine', 0.38, 0.28, 0.01);
        this.noiseBurst(0.82, 'lowpass', 980 * j, 0.7, 0.34, 0.03, 130);
        // Glass & shrapnel scatter crackle
        this.noiseBurst(0.12, 'bandpass', 3200, 1.8, 0.14, 0.14, 1400);
        this.noiseBurst(0.16, 'bandpass', 2400, 1.4, 0.11, 0.29, 900);
        break;

      case 'tanker_blast':
        // Colossal JP-8 Fuel Tanker twin-stage detonation!
        this.noiseBurst(0.16, 'highpass', 1400 * j, 0.6, 0.42, 0, 260);
        this.filteredTone(86 * j, 18, 0.92, 'sawtooth', 'lowpass', 620, 68, 2.0, 0.44, 0, true);
        this.tone(46 * j, 1.05, 'sine', 0.44, 0.24, 0.01);
        this.noiseBurst(1.15, 'lowpass', 1100, 0.65, 0.4, 0.04, 95);
        // Secondary fuel fireball surge
        this.noiseBurst(0.75, 'lowpass', 780, 0.8, 0.32, 0.24, 110);
        this.tone(64, 0.62, 'sawtooth', 0.26, 0.26, 0.24);
        this.noiseBurst(0.22, 'bandpass', 2900, 1.5, 0.15, 0.35, 950);
        break;

      /* ==== CORE UI & WORLD SFX ==== */
      case 'hit':
        this.tone(150 * j, 0.08, 'triangle', 0.16, 0.45);
        this.noiseBurst(0.045, 'bandpass', 1100 * j, 1.2, 0.1, 0, 420);
        break;
      case 'step':
        this.noiseBurst(0.032, 'bandpass', 520 * j, 1.4, 0.045, 0, 260);
        this.tone(105 * j, 0.028, 'triangle', 0.035, 0.6);
        break;
      case 'pick':
        this.tone(640 * j, 0.08, 'triangle', 0.11, 1.55);
        break;
      case 'buy':
        this.tone(520, 0.06, 'triangle', 0.1);
        this.tone(780, 0.09, 'triangle', 0.1, 1.05, 0.065);
        break;
      case 'win':
        this.tone(523, 0.11, 'triangle', 0.13);
        this.tone(659, 0.11, 'triangle', 0.13, 1, 0.11);
        this.tone(784, 0.22, 'triangle', 0.15, 1, 0.22);
        break;
      case 'bad':
        this.tone(220, 0.16, 'sawtooth', 0.12, 0.65);
        this.tone(145, 0.24, 'sawtooth', 0.12, 0.55, 0.14);
        break;
      case 'cp':
        this.tone(760, 0.08, 'triangle', 0.13, 1.28);
        break;
      case 'alert':
        this.tone(720, 0.11, 'square', 0.1);
        this.tone(880, 0.13, 'square', 0.1, 1, 0.15);
        break;
      case 'phone':
        this.tone(880, 0.07, 'sine', 0.12);
        this.tone(1174, 0.09, 'sine', 0.12, 1, 0.09);
        this.tone(1318, 0.12, 'sine', 0.1, 1, 0.19);
        break;
      case 'paper':
        this.noiseBurst(0.06, 'highpass', 2400, 1.2, 0.065, 0, 1200);
        this.tone(360, 0.045, 'triangle', 0.06, 1.45);
        break;
      case 'door':
        this.tone(180, 0.08, 'triangle', 0.1, 1.35);
        this.tone(240, 0.07, 'sine', 0.08, 0.9, 0.07);
        break;
      case 'hidden':
        this.tone(587, 0.09, 'sine', 0.13);
        this.tone(880, 0.1, 'sine', 0.14, 1, 0.09);
        this.tone(1174, 0.22, 'sine', 0.15, 1.02, 0.18);
        break;
      case 'engine':
        this.playVehicleStart('hatch');
        break;
    }
  }
}

export const sound = new SoundEngine();
