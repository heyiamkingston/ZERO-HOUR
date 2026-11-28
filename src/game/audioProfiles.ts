import type { AnimalSpecies, EnemyPolicy, Ped, VehicleSpec } from './types';

export type VehicleEngineProfileId =
  | 'superbike'
  | 'dirtbike'
  | 'chopper'
  | 'motocop'
  | 'hatch'
  | 'sports'
  | 'supercar'
  | 'muscle'
  | 'electric'
  | 'suv'
  | 'truck'
  | 'tank'
  | 'emergency'
  | 'jetski'
  | 'boat_fast'
  | 'boat_heavy';

export type SfxKind =
  // Legacy / generic fallbacks
  | 'shot'
  | 'shot_heavy'
  | 'shot_smg'
  | 'boom'
  | 'pick'
  | 'buy'
  | 'win'
  | 'bad'
  | 'cp'
  | 'alert'
  | 'phone'
  | 'paper'
  | 'door'
  | 'hidden'
  | 'step'
  | 'hit'
  | 'engine'
  // Distinct per-weapon firearms + tank cannon
  | 'gun_pistol'
  | 'gun_smg'
  | 'gun_shotgun'
  | 'gun_rifle'
  | 'gun_sniper'
  | 'gun_suppressed'
  | 'gun_lmg'
  | 'gun_amr'
  | 'gun_railgun'
  | 'gun_alien_laser'
  | 'tank_cannon'
  // Melee / Punch
  | 'punch_swing'
  | 'punch_hit'
  | 'punch_ko'
  // Species-specific animal hurt cries
  | 'animal_deer'
  | 'animal_wolf'
  | 'animal_fox'
  | 'animal_dog'
  | 'animal_duck'
  | 'animal_rabbit'
  | 'animal_bird'
  // Police & Emergency
  | 'police_chirp'
  | 'police_radio'
  | 'ambulance_chirp'
  // Aliens & Bosses
  | 'alien_shot'
  | 'alien_hurt'
  | 'alien_death'
  | 'boss_alien_beam'
  | 'boss_overdrive'
  | 'boss_human_shot'
  | 'boss_defeat'
  // Vehicle explosions
  | 'car_blast'
  | 'tanker_blast';

export interface EngineSynthConfig {
  waveform: OscillatorType;
  subWaveform: OscillatorType;
  idleHz: number;
  maxHz: number;
  harmonicRatio: number;
  filterHz: number;
  filterMaxHz: number;
  filterQ: number;
  lfoHz: number;
  lfoDepth: number;
  noiseMix: number;
  gain: number;
  ignitionBaseHz: number;
  ignitionPeakHz: number;
}

export const VEHICLE_ENGINE_CONFIGS: Record<VehicleEngineProfileId, EngineSynthConfig> = {
  superbike: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 132,
    maxHz: 425,
    harmonicRatio: 2.0,
    filterHz: 680,
    filterMaxHz: 2600,
    filterQ: 2.4,
    lfoHz: 22,
    lfoDepth: 8,
    noiseMix: 0.08,
    gain: 0.085,
    ignitionBaseHz: 145,
    ignitionPeakHz: 390
  },
  dirtbike: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 86,
    maxHz: 245,
    harmonicRatio: 1.5,
    filterHz: 460,
    filterMaxHz: 1550,
    filterQ: 2.0,
    lfoHz: 15,
    lfoDepth: 11,
    noiseMix: 0.12,
    gain: 0.09,
    ignitionBaseHz: 95,
    ignitionPeakHz: 235
  },
  chopper: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 50,
    maxHz: 145,
    harmonicRatio: 0.5,
    filterHz: 260,
    filterMaxHz: 820,
    filterQ: 1.8,
    lfoHz: 9.5,
    lfoDepth: 14,
    noiseMix: 0.14,
    gain: 0.11,
    ignitionBaseHz: 52,
    ignitionPeakHz: 138
  },
  motocop: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 118,
    maxHz: 370,
    harmonicRatio: 1.98,
    filterHz: 620,
    filterMaxHz: 2350,
    filterQ: 2.2,
    lfoHz: 20,
    lfoDepth: 7,
    noiseMix: 0.09,
    gain: 0.085,
    ignitionBaseHz: 128,
    ignitionPeakHz: 340
  },
  hatch: {
    waveform: 'triangle',
    subWaveform: 'sawtooth',
    idleHz: 66,
    maxHz: 190,
    harmonicRatio: 1.5,
    filterHz: 340,
    filterMaxHz: 1150,
    filterQ: 1.1,
    lfoHz: 14,
    lfoDepth: 4,
    noiseMix: 0.06,
    gain: 0.085,
    ignitionBaseHz: 74,
    ignitionPeakHz: 175
  },
  sports: {
    waveform: 'sawtooth',
    subWaveform: 'sawtooth',
    idleHz: 92,
    maxHz: 310,
    harmonicRatio: 1.5,
    filterHz: 480,
    filterMaxHz: 2050,
    filterQ: 2.3,
    lfoHz: 18,
    lfoDepth: 6,
    noiseMix: 0.1,
    gain: 0.095,
    ignitionBaseHz: 105,
    ignitionPeakHz: 295
  },
  supercar: {
    waveform: 'sawtooth',
    subWaveform: 'sawtooth',
    idleHz: 116,
    maxHz: 445,
    harmonicRatio: 2.02,
    filterHz: 640,
    filterMaxHz: 2900,
    filterQ: 3.1,
    lfoHz: 24,
    lfoDepth: 7,
    noiseMix: 0.09,
    gain: 0.095,
    ignitionBaseHz: 132,
    ignitionPeakHz: 420
  },
  muscle: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 48,
    maxHz: 175,
    harmonicRatio: 0.5,
    filterHz: 240,
    filterMaxHz: 1050,
    filterQ: 2.2,
    lfoHz: 11,
    lfoDepth: 12,
    noiseMix: 0.15,
    gain: 0.115,
    ignitionBaseHz: 56,
    ignitionPeakHz: 185
  },
  electric: {
    waveform: 'sine',
    subWaveform: 'triangle',
    idleHz: 185,
    maxHz: 620,
    harmonicRatio: 2.0,
    filterHz: 920,
    filterMaxHz: 3400,
    filterQ: 4.0,
    lfoHz: 6,
    lfoDepth: 2,
    noiseMix: 0.01,
    gain: 0.075,
    ignitionBaseHz: 240,
    ignitionPeakHz: 680
  },
  suv: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 56,
    maxHz: 162,
    harmonicRatio: 1.01,
    filterHz: 280,
    filterMaxHz: 940,
    filterQ: 1.4,
    lfoHz: 12,
    lfoDepth: 6,
    noiseMix: 0.09,
    gain: 0.095,
    ignitionBaseHz: 62,
    ignitionPeakHz: 150
  },
  truck: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 38,
    maxHz: 112,
    harmonicRatio: 0.5,
    filterHz: 195,
    filterMaxHz: 660,
    filterQ: 1.7,
    lfoHz: 8.5,
    lfoDepth: 10,
    noiseMix: 0.18,
    gain: 0.115,
    ignitionBaseHz: 42,
    ignitionPeakHz: 102
  },
  tank: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 33,
    maxHz: 86,
    harmonicRatio: 0.5,
    filterHz: 165,
    filterMaxHz: 540,
    filterQ: 2.0,
    lfoHz: 7.0,
    lfoDepth: 15,
    noiseMix: 0.28,
    gain: 0.125,
    ignitionBaseHz: 36,
    ignitionPeakHz: 84
  },
  emergency: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 62,
    maxHz: 225,
    harmonicRatio: 1.5,
    filterHz: 350,
    filterMaxHz: 1380,
    filterQ: 1.8,
    lfoHz: 15,
    lfoDepth: 6,
    noiseMix: 0.09,
    gain: 0.095,
    ignitionBaseHz: 72,
    ignitionPeakHz: 215
  },
  jetski: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 142,
    maxHz: 365,
    harmonicRatio: 1.5,
    filterHz: 720,
    filterMaxHz: 2200,
    filterQ: 1.9,
    lfoHz: 19,
    lfoDepth: 9,
    noiseMix: 0.24,
    gain: 0.088,
    ignitionBaseHz: 155,
    ignitionPeakHz: 345
  },
  boat_fast: {
    waveform: 'sawtooth',
    subWaveform: 'triangle',
    idleHz: 76,
    maxHz: 235,
    harmonicRatio: 1.25,
    filterHz: 390,
    filterMaxHz: 1450,
    filterQ: 1.5,
    lfoHz: 13,
    lfoDepth: 8,
    noiseMix: 0.25,
    gain: 0.095,
    ignitionBaseHz: 84,
    ignitionPeakHz: 225
  },
  boat_heavy: {
    waveform: 'sawtooth',
    subWaveform: 'square',
    idleHz: 42,
    maxHz: 118,
    harmonicRatio: 0.5,
    filterHz: 215,
    filterMaxHz: 680,
    filterQ: 1.4,
    lfoHz: 7.5,
    lfoDepth: 9,
    noiseMix: 0.22,
    gain: 0.105,
    ignitionBaseHz: 48,
    ignitionPeakHz: 110
  }
};

export function getVehicleEngineProfile(
  spec?: Pick<VehicleSpec, 'key' | 'cls' | 'shape' | 'isBike' | 'isBoat' | 'police' | 'military'> | null
): VehicleEngineProfileId {
  if (!spec) return 'hatch';
  const key = (spec.key || '').toLowerCase();
  const shape = (spec.shape || '').toLowerCase();
  const cls = (spec.cls || '').toLowerCase();

  // Watercraft first
  if (spec.isBoat || shape === 'jetski' || shape === 'skiff' || shape === 'speedboat' || shape === 'patrolboat' || shape === 'tugboat' || shape === 'yacht') {
    if (shape === 'jetski' || key === 'jetski') return 'jetski';
    if (shape === 'speedboat' || shape === 'patrolboat' || key === 'speedboat' || key === 'patrolboat') return 'boat_fast';
    return 'boat_heavy';
  }

  // Tracked Tank
  if (shape === 'tank' || key === 'tank' || cls.includes('tank')) {
    if (shape === 'tanker' || key === 'tanker' || cls.includes('tanker')) return 'truck';
    return 'tank';
  }

  // Motorcycles
  if (spec.isBike) {
    if (shape === 'motocop' || spec.police) return 'motocop';
    if (shape === 'chopper' || key === 'chopper' || cls.includes('cruiser')) return 'chopper';
    if (shape === 'sportbike' || cls.includes('superbike') || cls.includes('track')) return 'superbike';
    return 'dirtbike';
  }

  // Electric
  if (cls.includes('electric') || key === 'asterion') return 'electric';

  // Emergency & Police cruisers
  if (shape === 'swat' || key === 'swat') return 'truck';
  if (spec.police || shape === 'ambulance' || cls.includes('emergency') || cls.includes('police')) return 'emergency';

  // Heavy trucks / military armored rigs / monster trucks
  if (
    shape === 'truck' ||
    shape === 'tanker' ||
    shape === 'apc' ||
    shape === 'miljeep' ||
    shape === 'monster' ||
    spec.military ||
    cls.includes('heavy') ||
    cls.includes('monster')
  ) {
    return 'truck';
  }

  // Off-road buggy sounds snappy like a dirt engine
  if (shape === 'buggy' || key === 'baja') return 'dirtbike';

  // Hypercars / Supercars
  if (shape === 'hypercar' || cls.includes('supercar') || cls.includes('hypercar') || key === 'solaris' || key === 'hyperion' || key === 'zenith') {
    return 'supercar';
  }

  // Muscle & Classic Lowrider V8
  if (shape === 'lowrider' || cls.includes('muscle') || cls.includes('lowrider') || key === 'ko82' || key === 'lowrider') {
    return 'muscle';
  }

  // Sports / Rally / Street Tuner
  if (cls.includes('sports') || cls.includes('rally') || cls.includes('tuner') || key === 'cinder' || key === 'kestrel' || key === 'drift_rx') {
    return 'sports';
  }

  // SUV / Van / Utility
  if (shape === 'suv' || shape === 'van' || shape === 'util' || cls.includes('suv') || cls.includes('van') || cls.includes('utility') || cls.includes('armored')) {
    return 'suv';
  }

  return 'hatch';
}

export function getWeaponSfxKind(weaponId: string): SfxKind {
  switch (weaponId) {
    case 'fists':
      return 'punch_swing';
    case 'pistol':
      return 'gun_pistol';
    case 'smg':
      return 'gun_smg';
    case 'shotgun':
      return 'gun_shotgun';
    case 'rifle':
      return 'gun_rifle';
    case 'sniper':
      return 'gun_sniper';
    case 'mil_carbine':
      return 'gun_suppressed';
    case 'mil_lmg':
      return 'gun_lmg';
    case 'mil_amr':
      return 'gun_amr';
    case 'mil_rail':
      return 'gun_railgun';
    case 'alien_laser':
      return 'gun_alien_laser';
    default:
      return 'gun_pistol';
  }
}

export function getAnimalHurtSfxKind(species: AnimalSpecies): SfxKind {
  switch (species) {
    case 'deer':
      return 'animal_deer';
    case 'wolf':
      return 'animal_wolf';
    case 'fox':
      return 'animal_fox';
    case 'dog':
      return 'animal_dog';
    case 'duck':
      return 'animal_duck';
    case 'rabbit':
      return 'animal_rabbit';
    case 'bird':
      return 'animal_bird';
    default:
      return 'animal_deer';
  }
}

export function getEnemyShotSfxKind(
  enemy: Pick<Ped, 'st' | 'boss' | 'alienBossId' | 'policy'> & { policy?: EnemyPolicy }
): SfxKind {
  if (enemy.alienBossId || (enemy.st === 'alien' && enemy.boss)) {
    return 'boss_alien_beam';
  }
  if (enemy.st === 'alien') {
    return 'alien_shot';
  }
  if (enemy.boss) {
    return 'boss_human_shot';
  }
  if (enemy.policy === 'sniper') {
    return 'gun_sniper';
  }
  if (enemy.st === 'soldier') {
    return 'gun_rifle';
  }
  if (enemy.st === 'officer' || enemy.st === 'guard') {
    return 'gun_pistol';
  }
  return 'gun_smg';
}
