import { CHARACTERS } from './data/characters';
import { MISSIONS } from './data/missions';
import { SIDE_MISSIONS } from './data/sideMissions';
import type { CharacterDef, MissionDef, WeaponDef, WeatherKind } from './types';

export const WEAPONS: WeaponDef[] = [
  {
    id: 'fists',
    name: 'Bare Knuckles',
    role: '3-Hit Melee & Officer Shove',
    melee: true,
    cd: 0.34,
    dmg: 28,
    pellets: 1,
    spread: 0,
    range: 46,
    col: '#f5b942',
    price: 0,
    pack: 0,
    packPrice: 0,
    max: 0
  },
  {
    id: 'pistol',
    name: '9mm Sidearm',
    role: 'Balanced Semi-Auto',
    cd: 0.24,
    dmg: 30,
    pellets: 1,
    spread: 0.02,
    range: 340,
    col: '#ffe08a',
    price: 0,
    pack: 24,
    packPrice: 30,
    max: 180
  },
  {
    id: 'smg',
    name: 'Compact SMG',
    role: 'Rapid Close Spray',
    cd: 0.085,
    dmg: 14,
    pellets: 1,
    spread: 0.1,
    range: 300,
    col: '#ffd166',
    price: 400,
    pack: 60,
    packPrice: 60,
    max: 400
  },
  {
    id: 'shotgun',
    name: 'Trench Shotgun',
    role: 'Heavy Spread Blast',
    cd: 0.78,
    dmg: 18,
    pellets: 7,
    spread: 0.24,
    range: 215,
    col: '#ffb4a2',
    price: 650,
    pack: 12,
    packPrice: 50,
    max: 60
  },
  {
    id: 'rifle',
    name: 'Carbine Rifle',
    role: 'Mid-Range Precision',
    cd: 0.135,
    dmg: 28,
    pellets: 1,
    spread: 0.032,
    range: 490,
    col: '#b9f3ff',
    price: 1100,
    pack: 45,
    packPrice: 90,
    max: 300
  },
  {
    id: 'sniper',
    name: 'Marksman Rifle',
    role: 'Long-Range Piercer',
    cd: 1.05,
    dmg: 125,
    pellets: 1,
    spread: 0.004,
    range: 840,
    col: '#ffffff',
    price: 1800,
    pack: 8,
    packPrice: 80,
    max: 40
  },
  {
    id: 'mil_carbine',
    name: 'XM-9 Spec-Ops Carbine',
    role: 'Fort Morrow Suppressed Rifle',
    militaryOnly: true,
    cd: 0.1,
    dmg: 38,
    pellets: 1,
    spread: 0.014,
    range: 560,
    col: '#a3e635',
    price: 0,
    pack: 50,
    packPrice: 120,
    max: 360
  },
  {
    id: 'mil_lmg',
    name: 'M249 SAW Squad LMG',
    role: 'Fort Morrow Heavy Belt-Fed',
    militaryOnly: true,
    cd: 0.072,
    dmg: 26,
    pellets: 1,
    spread: 0.065,
    range: 520,
    col: '#facc15',
    price: 0,
    pack: 100,
    packPrice: 160,
    max: 500
  },
  {
    id: 'mil_amr',
    name: 'M82 .50 Anti-Materiel',
    role: 'Fort Morrow Armor-Piercer',
    militaryOnly: true,
    cd: 1.15,
    dmg: 210,
    pellets: 1,
    spread: 0.002,
    range: 960,
    col: '#38bdf8',
    price: 0,
    pack: 6,
    packPrice: 150,
    max: 30
  },
  {
    id: 'mil_rail',
    name: 'X-7 Prototype Railgun',
    role: 'Fort Layer 5 Surprise Loot',
    militaryOnly: true,
    laser: true,
    cd: 0.72,
    dmg: 240,
    pellets: 1,
    spread: 0.001,
    range: 1040,
    col: '#f59e0b',
    price: 0,
    pack: 12,
    packPrice: 190,
    max: 80
  },
  {
    id: 'alien_laser',
    name: 'X-99 Hyperion Laser',
    role: 'Sector-0 Floor 5 Apex Beam',
    alienOnly: true,
    laser: true,
    cd: 0.16,
    dmg: 260,
    pellets: 1,
    spread: 0.0,
    range: 1120,
    col: '#22d3ee',
    price: 0,
    pack: 40,
    packPrice: 220,
    max: 999
  }
];

export const WEAPON_BY_ID: Record<string, WeaponDef> = Object.fromEntries(WEAPONS.map((w) => [w.id, w]));

/**
 * Strict gun visibility rule:
 * Only show a firearm in a character's hand when they actually own and equip a non-melee firearm.
 */
export function canDisplayHeldWeapon(
  weapon: WeaponDef | undefined,
  ownedGuns: Record<string, boolean>
): boolean {
  if (!weapon || weapon.melee) return false;
  return Boolean(ownedGuns[weapon.id]);
}

export const FOODS = [
  { id: 'f_dog', name: 'Harbour Hot Dog', price: 3, hun: 18, hp: 4 },
  { id: 'f_taco', name: 'Ashline Street Taco', price: 6, hun: 28, hp: 8 },
  { id: 'f_burger', name: 'Double Night Burger', price: 10, hun: 44, hp: 14 },
  { id: 'f_meal', name: 'Diner Platter & Coffee', price: 18, hun: 72, hp: 24 }
];

export const BUST_HOLD_SECONDS = 3.0;
export const PULL_OUT_SECONDS = 1.05;
export const VEHICLE_STOP_SPEED_THRESHOLD = 52;

/**
 * Progressive Wanted Heat Point Thresholds (harder to rise from minor incidents!):
 * 0 -> 1★ requires 100 heat pts (e.g. multiple offenses, violent crime, or heist)
 * 1★ -> 2★ requires 260 pts
 * 2★ -> 3★ requires 480 pts
 * 3★ -> 4★ requires 740 pts
 * 4★ -> 5★ requires 1020 pts
 */
export const WANTED_THRESHOLDS = [0, 100, 260, 480, 740, 1020, 1340, 1700] as const;

export function wantedStarsFromHeat(heatPts: number): number {
  const h = Math.max(0, heatPts);
  for (let s = 7; s >= 1; s--) {
    if (h >= WANTED_THRESHOLDS[s]) return s;
  }
  return 0;
}

export function addWantedHeat(
  currentHeatPts: number,
  deltaPts: number,
  maxStars = 7
): { heatPts: number; stars: number } {
  const capPts = WANTED_THRESHOLDS[Math.max(0, Math.min(7, maxStars))] + 120;
  const nextHeat = Math.min(capPts, Math.max(0, currentHeatPts + deltaPts));
  return { heatPts: nextHeat, stars: wantedStarsFromHeat(nextHeat) };
}

export function decayWantedHeat(
  currentHeatPts: number,
  inPoliceSight: boolean,
  dt: number
): { heatPts: number; stars: number } {
  if (currentHeatPts <= 0 || inPoliceSight) {
    return { heatPts: Math.max(0, currentHeatPts), stars: wantedStarsFromHeat(currentHeatPts) };
  }
  // Sub-1-star minor suspicion cools quickly; active wanted cools steadily out of sight
  const rate = currentHeatPts < WANTED_THRESHOLDS[1] ? 22 : 11;
  const nextHeat = Math.max(0, currentHeatPts - rate * dt);
  return { heatPts: nextHeat, stars: wantedStarsFromHeat(nextHeat) };
}

export const WEATHER_LIST: WeatherKind[] = ['Clear', 'Cloudy', 'Rain', 'Storm', 'Fog'];

export function nextWeatherKind(current: WeatherKind, seedRoll: number): WeatherKind {
  const idx = WEATHER_LIST.indexOf(current);
  const step = Math.max(1, Math.floor(seedRoll * (WEATHER_LIST.length - 1)) + 1);
  return WEATHER_LIST[(Math.max(0, idx) + step) % WEATHER_LIST.length];
}

export function computeTaxiFare(distancePx: number): number {
  const meters = Math.max(100, distancePx / 10);
  return Math.max(18, Math.min(75, Math.round(14 + meters * 0.012)));
}

export interface WantedArrestState {
  pullOutT: number; // 0 .. PULL_OUT_SECONDS while police yank Arin from a stopped vehicle
  bustT: number; // 0 .. BUST_HOLD_SECONDS (3.0s) once on foot in arrest range
}

/**
 * Pure deterministic Wanted Arrest state machine:
 * 1) If player is IN a moving vehicle (speed >= threshold), police CANNOT bust or pull out — they must stop the car first.
 * 2) Once the vehicle is stopped/pinned (speed < threshold) and an officer is close, pullOutT builds; at PULL_OUT_SECONDS -> action 'pull_out'!
 * 3) Once on foot and officer is within arrest range, bustT counts smoothly for 3.0 seconds -> action 'busted'!
 */
export function stepWantedArrestState(
  state: WantedArrestState,
  input: {
    wanted: number;
    inVehicle: boolean;
    vehicleSpeed: number;
    officerCloseToVehicle: boolean;
    officerInArrestRange: boolean;
    dt: number;
  }
): { next: WantedArrestState; action: 'none' | 'pull_out' | 'busted' } {
  const next: WantedArrestState = { ...state };
  if (input.wanted <= 0) {
    next.pullOutT = 0;
    next.bustT = 0;
    return { next, action: 'none' };
  }

  if (input.inVehicle) {
    // Police MUST stop the vehicle first! Bust timer does not tick while inside a vehicle.
    next.bustT = Math.max(0, next.bustT - input.dt * 2);
    if (input.officerCloseToVehicle && Math.abs(input.vehicleSpeed) < VEHICLE_STOP_SPEED_THRESHOLD) {
      next.pullOutT += input.dt;
      if (next.pullOutT >= PULL_OUT_SECONDS) {
        next.pullOutT = 0;
        next.bustT = 0;
        return { next, action: 'pull_out' };
      }
    } else {
      next.pullOutT = Math.max(0, next.pullOutT - input.dt * 1.8);
    }
    return { next, action: 'none' };
  }

  // On foot: 3.0-second arrest timer when caught close by an officer
  next.pullOutT = 0;
  if (input.officerInArrestRange) {
    next.bustT += input.dt;
    if (next.bustT >= BUST_HOLD_SECONDS) {
      return { next: { pullOutT: 0, bustT: BUST_HOLD_SECONDS }, action: 'busted' };
    }
  } else {
    next.bustT = Math.max(0, next.bustT - input.dt * 1.4);
  }
  return { next, action: 'none' };
}

/** Pure Fuel Tank burn calculation — 3x higher miles-per-liter petrol efficiency */
export function consumeVehicleFuel(fuel: number, burnPerSec: number, throttle01: number, speedRatio: number, dt: number): number {
  if (fuel <= 0) return 0;
  const activeFactor = throttle01 > 0 ? 0.35 + 0.65 * Math.min(1.2, speedRatio + 0.25) : 0.04;
  return Math.max(0, fuel - (burnPerSec / 3) * activeFactor * dt);
}

export interface DayNightVisuals {
  dayNumber: number;
  hour: number;
  minute: number;
  timeFormatted: string;
  phase: 'Dawn' | 'Day' | 'Dusk' | 'Night';
  darknessAlpha: number;
  tintColor: string;
  lightsOn: boolean;
}

export function formatGameClock(worldMinutes: number): string {
  const mod = ((Math.floor(worldMinutes) % 1440) + 1440) % 1440;
  const h = Math.floor(mod / 60);
  const m = mod % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Pure 24-hour Day-Night lighting & clock state */
export function getDayNightVisuals(worldMinutes: number): DayNightVisuals {
  const safeMins = Math.max(0, worldMinutes);
  const dayNumber = Math.floor(safeMins / 1440) + 1;
  const mod = safeMins % 1440;
  const hourFloat = mod / 60;
  const hour = Math.floor(hourFloat);
  const minute = Math.floor(mod % 60);
  const timeFormatted = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  // Dawn: 05:30–08:00 | Day: 08:00–17:30 | Dusk: 17:30–20:00 | Night: 20:00–05:30
  if (hourFloat >= 8.0 && hourFloat < 17.5) {
    return {
      dayNumber,
      hour,
      minute,
      timeFormatted,
      phase: 'Day',
      darknessAlpha: 0,
      tintColor: 'rgba(255, 250, 235, 0.04)',
      lightsOn: false
    };
  }
  if (hourFloat >= 5.5 && hourFloat < 8.0) {
    const t = (hourFloat - 5.5) / 2.5; // 0 -> 1 sunrise
    return {
      dayNumber,
      hour,
      minute,
      timeFormatted,
      phase: 'Dawn',
      darknessAlpha: Math.round((1 - t) * 0.34 * 1000) / 1000,
      tintColor: `rgba(245, 158, 92, ${(Math.sin(t * Math.PI) * 0.16).toFixed(3)})`,
      lightsOn: hourFloat < 6.8
    };
  }
  if (hourFloat >= 17.5 && hourFloat < 20.0) {
    const t = (hourFloat - 17.5) / 2.5; // 0 -> 1 sunset
    return {
      dayNumber,
      hour,
      minute,
      timeFormatted,
      phase: 'Dusk',
      darknessAlpha: Math.round(t * 0.36 * 1000) / 1000,
      tintColor: `rgba(234, 118, 56, ${(Math.sin(t * Math.PI) * 0.2).toFixed(3)})`,
      lightsOn: hourFloat >= 18.2
    };
  }
  return {
    dayNumber,
    hour,
    minute,
    timeFormatted,
    phase: 'Night',
    darknessAlpha: 0.4,
    tintColor: 'rgba(12, 24, 54, 0.24)',
    lightsOn: true
  };
}

export interface StoryState {
  ch: number;
  done: boolean;
  playerAge: number;
  rep: Record<string, number>;
  civ: number;
  ev: number;
  end: Record<string, number>;
  flags: Record<string, string | number>;
  endKey: string | null;
  revealedChars: string[];
  foundPapers: string[];
  foundCheckpoints: string[];
  completedMissions: string[];
  completedSideMissions: string[];
}

export function createInitialStoryState(playerAge = 28): StoryState {
  return {
    ch: 0,
    done: false,
    playerAge,
    rep: { adm: 0, pol: 0, knv: 0, fv: 0, hlx: 0, dock: 0 },
    civ: 5,
    ev: 0,
    end: { open: 0, order: 0, people: 0, black: 0, deal: 0 },
    flags: {},
    endKey: null,
    revealedChars: CHARACTERS.filter((c) => c.startsRevealed).map((c) => c.id),
    foundPapers: [],
    foundCheckpoints: [],
    completedMissions: [],
    completedSideMissions: []
  };
}

export function revealCharacterIds(story: StoryState, ids: string[]): string[] {
  const newlyRevealed: string[] = [];
  for (const id of ids) {
    if (!id) continue;
    if (!story.revealedChars.includes(id)) {
      story.revealedChars.push(id);
      newlyRevealed.push(id);
    }
  }
  return newlyRevealed;
}

export function getVisibleCharacters(story: StoryState): CharacterDef[] {
  return CHARACTERS.filter((c) => story.revealedChars.includes(c.id));
}

/** Phone Contacts exclude the player (Arin Vale) — you don't keep yourself in your own phone Contacts! */
export function getPhoneContacts(story: StoryState): CharacterDef[] {
  return CHARACTERS.filter((c) => c.id !== 'arin' && story.revealedChars.includes(c.id));
}

export function computeOverallProgressPct(story: StoryState, ownedVehiclesCount: number): number {
  const missionPart = (Math.min(story.completedMissions.length, MISSIONS.length) / MISSIONS.length) * 56;
  const checkpointPart = (Math.min(story.foundCheckpoints.length, MISSIONS.length) / MISSIONS.length) * 16;
  const sidePart = (Math.min(story.completedSideMissions.length, SIDE_MISSIONS.length) / Math.max(1, SIDE_MISSIONS.length)) * 13;
  const revealPart = (Math.min(story.revealedChars.length, CHARACTERS.length) / CHARACTERS.length) * 10;
  const fleetPart = Math.min(1, ownedVehiclesCount / 6) * 5;
  return Math.round(missionPart + checkpointPart + sidePart + revealPart + fleetPart);
}

export function applyChoiceEffects(story: StoryState, fx: string): string[] {
  const summary: string[] = [];
  const repLabels: Record<string, string> = {
    adm: 'City Hall',
    pol: 'VPD',
    knv: 'Red Knives',
    fv: 'Free Veyra',
    hlx: 'Helix',
    dock: 'Dock Union'
  };
  for (const raw of fx.split(',')) {
    const part = raw.trim();
    if (!part) continue;
    if (part.includes('=')) {
      const [k, v] = part.split('=');
      story.flags[k] = v;
      continue;
    }
    if (part.startsWith('end:')) {
      const m = part.slice(4).match(/^([a-z]+)([+-]\d+)$/);
      if (m) story.end[m[1]] = (story.end[m[1]] || 0) + parseInt(m[2], 10);
      continue;
    }
    const m = part.match(/^([a-z]+)([+-]\d+)$/);
    if (!m) continue;
    const k = m[1];
    const n = parseInt(m[2], 10);
    if (k === 'ev') {
      story.ev += n;
      summary.push(`Evidence ${n > 0 ? '+' : ''}${n}`);
    } else if (k === 'civ') {
      story.civ = Math.max(0, Math.min(10, story.civ + n));
      summary.push(`Civilian Safety ${n > 0 ? '+' : ''}${n}`);
    } else if (k in story.rep) {
      story.rep[k] = Math.max(-10, Math.min(10, (story.rep[k] || 0) + n));
      summary.push(`${repLabels[k]} ${n > 0 ? '+' : ''}${n}`);
    }
  }
  return summary;
}

export function computeEndingKey(story: StoryState): string {
  const scores: Record<string, number> = {
    open: (story.end.open || 0) + story.ev * 0.45 + story.civ * 0.2,
    order: (story.end.order || 0) + Math.max(0, story.rep.pol || 0) * 0.6 + Math.max(0, story.rep.adm || 0) * 0.4,
    people: (story.end.people || 0) + Math.max(0, story.rep.fv || 0) * 0.6 + Math.max(0, story.rep.dock || 0) * 0.4,
    black: (story.end.black || 0) + Math.max(0, story.rep.hlx || 0) * 0.65,
    deal: (story.end.deal || 0) + Math.max(0, story.rep.knv || 0) * 0.55
  };
  let best = 'open';
  let bestScore = -999;
  for (const k of Object.keys(scores)) {
    if (scores[k] > bestScore) {
      bestScore = scores[k];
      best = k;
    }
  }
  return best;
}

export interface ActiveMissionState {
  def: MissionDef;
  isStory: boolean;
  stepIndex: number;
  checkpointStepIndex: number;
  kills: number;
  needKills: number;
  timeLeft: number;
  attempts: number;
  hiddenFoundThisRun: boolean;
}

/**
 * Checkpoint Mission Retry Rule:
 * When failing a mission (wasted / busted / chase lost / timer expired),
 * keep the mission ON and restart directly at the failed action step (`checkpointStepIndex`)
 * so the player does NOT have to walk back and repeat earlier talk scenes!
 */
export function restartActiveMissionAtCheckpoint(active: ActiveMissionState): ActiveMissionState {
  const safeCheckpoint = Math.max(0, Math.min(active.checkpointStepIndex, active.def.steps.length - 1));
  return {
    ...active,
    stepIndex: safeCheckpoint,
    kills: 0,
    needKills: 0,
    timeLeft: 0,
    attempts: active.attempts + 1
  };
}

/** Full episode restart from Step 0 (used when player manually chooses full replay from Menu). */
export function restartActiveMissionFromStart(active: ActiveMissionState): ActiveMissionState {
  return {
    ...active,
    stepIndex: 0,
    checkpointStepIndex: 0,
    kills: 0,
    needKills: 0,
    timeLeft: 0,
    attempts: active.attempts + 1
  };
}

export const WITNESS_CALL_SECONDS = 5.0;
export const POLICE_REACH_SECONDS = 5.0;

export type HiddenCrimeEvent =
  | 'fight_witnessed'
  | 'crime_witnessed'
  | 'murder_confirmed'
  | 'same_car_kill'
  | 'fled_investigation'
  | 'indoor_alarm'
  | 'cop_killed'
  | 'police_car_burned'
  | 'car_burned'
  | 'tactical_escalation';

/**
 * Pure Hidden 7-Star Wanted Escalation Rules (never leaked to player UI):
 * - Street fight reported -> 0.5★ direct (police investigate who started it)
 * - Confirmed murder / indoor alarm / kill while staying in same crime car -> 1★
 * - Fleeing from police while under active investigation -> 2★
 * - Killing a police officer -> +0.5★ per officer up to 3.0★
 * - 4★ -> >= 10 police killed OR >= 5 police cars burned
 * - 5★ -> >= 20 police killed OR >= 10 police cars burned
 * - 6★ -> >= 30 police killed OR >= 15 police cars burned
 * - 7★ -> >= 40 police killed OR >= 20 police cars burned (one-shot Battle Tanks deployed!)
 */
export function evaluateHiddenWantedStars(state: {
  currentStars: number;
  event: HiddenCrimeEvent;
  burnedCars: number;
  burnedPoliceCars?: number;
  copsKilled: number;
}): number {
  let stars = Math.max(0, state.currentStars);
  const burnedCopCars = state.burnedPoliceCars ?? 0;

  if (state.event === 'fight_witnessed') {
    stars = Math.max(stars, 0.5);
  } else if (
    state.event === 'crime_witnessed' ||
    state.event === 'murder_confirmed' ||
    state.event === 'same_car_kill' ||
    state.event === 'indoor_alarm'
  ) {
    stars = Math.max(stars, 1);
  } else if (state.event === 'fled_investigation') {
    stars = Math.max(stars, 2);
  } else if (state.event === 'cop_killed') {
    if (stars < 3) {
      stars = Math.min(3, Math.round((stars + 0.5) * 2) / 2);
    }
    if (state.copsKilled >= 40) stars = Math.max(stars, 7);
    else if (state.copsKilled >= 30) stars = Math.max(stars, 6);
    else if (state.copsKilled >= 20) stars = Math.max(stars, 5);
    else if (state.copsKilled >= 10) stars = Math.max(stars, 4);
  } else if (state.event === 'police_car_burned') {
    if (burnedCopCars >= 20) stars = Math.max(stars, 7);
    else if (burnedCopCars >= 15) stars = Math.max(stars, 6);
    else if (burnedCopCars >= 10) stars = Math.max(stars, 5);
    else if (burnedCopCars >= 5) stars = Math.max(stars, 4);
  } else if (state.event === 'car_burned') {
    if (state.burnedCars >= 3) stars = Math.max(stars, 3);
  } else if (state.event === 'tactical_escalation') {
    stars = Math.max(stars, 4);
  }

  // Also check milestone thresholds on any police event
  if (state.copsKilled >= 40 || burnedCopCars >= 20) stars = Math.max(stars, 7);
  else if (state.copsKilled >= 30 || burnedCopCars >= 15) stars = Math.max(stars, 6);
  else if (state.copsKilled >= 20 || burnedCopCars >= 10) stars = Math.max(stars, 5);
  else if (state.copsKilled >= 10 || burnedCopCars >= 5) stars = Math.max(stars, 4);

  return Math.min(7, stars);
}

export type InvestigationVerdict = 'fled_to_2_stars' | 'arrest_npc' | 'confirm_player_1_star' | 'clear_warning';

/**
 * Pure police investigation resolution:
 * Call -> Police Arrive -> Investigate -> Confirm whose mistake -> Take Action!
 */
export function resolvePoliceInvestigationVerdict(input: {
  playerFled: boolean;
  crimeType: 'fight' | 'murder' | 'same_car_kill' | 'indoor' | 'other';
  aggressor: 'player' | 'npc';
  playerInSameCrimeCar: boolean;
}): InvestigationVerdict {
  if (input.playerFled) return 'fled_to_2_stars';
  if (input.aggressor === 'npc' && input.crimeType === 'fight') return 'arrest_npc';
  if (input.crimeType === 'same_car_kill') {
    return input.playerInSameCrimeCar ? 'confirm_player_1_star' : 'clear_warning';
  }
  if (input.crimeType === 'murder' || input.crimeType === 'indoor') {
    return 'confirm_player_1_star';
  }
  return 'clear_warning';
}

/**
 * Solid Oriented Bounding Box (OBB) collision push-out so pedestrians & player on foot
 * can NEVER pass through parked or moving vehicles.
 */
export function pushOutVehicleOBB(
  ent: { x: number; y: number },
  entR: number,
  veh: { x: number; y: number; a: number },
  halfL: number,
  halfW: number
): boolean {
  const dx = ent.x - veh.x;
  const dy = ent.y - veh.y;
  const maxR = Math.hypot(halfL, halfW) + entR + 2;
  if (Math.abs(dx) > maxR || Math.abs(dy) > maxR) return false;

  const ca = Math.cos(veh.a);
  const sa = Math.sin(veh.a);
  // Transform into vehicle local frame
  const lx = dx * ca + dy * sa;
  const ly = -dx * sa + dy * ca;

  const cx = Math.max(-halfL, Math.min(halfL, lx));
  const cy = Math.max(-halfW, Math.min(halfW, ly));
  const rx = lx - cx;
  const ry = ly - cy;
  const d2 = rx * rx + ry * ry;
  if (d2 >= entR * entR) return false;

  let pushLx = 0;
  let pushLy = 0;
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    const pen = entR - d;
    pushLx = (rx / d) * pen;
    pushLy = (ry / d) * pen;
  } else {
    // Center is inside the box — push out along closest side
    const penX = halfL - Math.abs(lx) + entR;
    const penY = halfW - Math.abs(ly) + entR;
    if (penX < penY) {
      pushLx = lx >= 0 ? penX : -penX;
    } else {
      pushLy = ly >= 0 ? penY : -penY;
    }
  }

  // Transform push vector back to world coordinates
  ent.x += pushLx * ca - pushLy * sa;
  ent.y += pushLx * sa + pushLy * ca;
  return true;
}

/**
 * Pure Bike-vs-Car impact launch physics:
 * Launching velocity, airborne height impulse, and spin scale directly with impact speed!
 */
export function computeBikeCrashLaunch(
  bikeSpeed: number,
  carSpeed: number,
  awayNx: number,
  awayNy: number
): { shouldLaunch: boolean; vx: number; vy: number; vz: number; spin: number; damage: number } {
  const impactSpeed = Math.abs(bikeSpeed) + Math.abs(carSpeed) * 0.75;
  if (impactSpeed < 68) {
    return { shouldLaunch: false, vx: 0, vy: 0, vz: 0, spin: 0, damage: 0 };
  }
  const power = Math.min(1.65, (impactSpeed - 45) / 230);
  const launchSpd = 155 + power * 365;
  const len = Math.hypot(awayNx, awayNy) || 1;
  const nx = awayNx / len;
  const ny = awayNy / len;
  return {
    shouldLaunch: true,
    vx: nx * launchSpd,
    vy: ny * launchSpd,
    vz: 140 + power * 230,
    spin: (power >= 0.7 ? 10 : 6.5) * (nx >= 0 ? 1 : -1),
    damage: Math.round(10 + power * 24)
  };
}

/**
 * Strict Offscreen Spawn Rule:
 * Dynamic NPCs and vehicles MUST spawn strictly outside the player's currently visible camera rectangle.
 */
export function isOutsideVisibleViewport(
  x: number,
  y: number,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number,
  zoom: number,
  margin = 160
): boolean {
  const safeZoom = Math.max(0.35, zoom);
  const halfW = (viewW / safeZoom) * 0.5 + margin;
  const halfH = (viewH / safeZoom) * 0.5 + margin;
  return Math.abs(x - camX) > halfW || Math.abs(y - camY) > halfH;
}

const CONTACT_CALL_LINES: Record<string, { answered: string[]; missed: string; sideId?: string }> = {
  mira: {
    answered: [
      'Arin, picked up between wrench jobs. Keep your eyes on the main lead—and check Vale Repairs if you need armor or a breather.',
      'I am right here at the bay. If you want extra cash before pushing the next main step, ask around for a street run.'
    ],
    missed: 'Mira did not pick up — garage air-wrench is roaring in the background. Voicemail left.',
    sideId: 'side_car_export'
  },
  niko: {
    answered: [
      'Niko here. Keep it brief—scanner traffic is lighting up. Bring any paper trail straight to me.',
      'Yeah, I picked up. Got a live tip on a contraband run at the airport if you want a side payout.'
    ],
    missed: 'Niko sent the call to voicemail — busy tailing a VPD convoy.',
    sideId: 'side_airport_contraband'
  },
  leena: {
    answered: [
      'Line is encrypted, Arin. Metro cameras are glitching near Northgate—good window if you move fast.',
      'Picked up on the second ring. Check the observatory relay if you want a clean side contract.'
    ],
    missed: 'No answer from Leena — burner signal dropped inside the subway tunnel.',
    sideId: 'side_observatory_signal'
  },
  mack: {
    answered: [
      'Mack speaking. Docks are tight tonight, kid. Watch who sees you throw punches.',
      'Picked up! Got a harbour boat chase brewing if you want fast cash on the water.'
    ],
    missed: 'Mack did not answer — crane shift on Redhook Pier.',
    sideId: 'side_boat_chase'
  },
  juno: {
    answered: [
      'Juno here! Engines humming. If you need a fast export job or tune-up, roll into the shop.',
      'Answered on the shop line. Apex Circuit is hosting a time trial if you want side money.'
    ],
    missed: 'Juno missed the call — paint booth doors closed.',
    sideId: 'side_apex_time_trial'
  },
  isha: {
    answered: [
      'Isha here. Eastbank is watching Meridian Hall closely—do not lose that archive lead.',
      'Glad you called, Arin. Keep pushing the main investigation; people are counting on the truth.'
    ],
    missed: 'Isha did not pick up — community council session in progress.',
    sideId: 'side_boardwalk_brawl'
  },
  rook: {
    answered: [
      'Keep this off the precinct log, Vale. Patrols are doubling down whenever witnesses dial in.',
      'Rook here. If you trigger a street brawl, cops will roll up to question witnesses—do not fire first.'
    ],
    missed: 'No answer — Det. Rook is stuck in an Internal Affairs briefing.',
    sideId: 'side_bridge_escape'
  },
  sana: {
    answered: [
      'Dr. Sana speaking. Ambulance crews are busy all over Veyra tonight—stay out of the ER.',
      'I picked up between shifts. Stop by the clinic anytime you need patching up.'
    ],
    missed: 'Dr. Sana could not answer — emergency trauma patient just rolled in from the ambulance bay.',
    sideId: 'side_fuel_run'
  },
  omar: {
    answered: [
      'Omar at the pier. Boats are fueled and ready along the shoreline.',
      'Picked up! Smugglers are running crates past the seawall if you want a side job.'
    ],
    missed: 'Omar missed your call — harbour tug horn drowned out the ring.',
    sideId: 'side_boat_chase'
  }
};

export function resolveContactPhoneCall(input: {
  contactId: string;
  story: StoryState;
  activeMission: MissionDef | null;
  pendingReportTo: string | null;
  completedSides: Record<string, boolean>;
  callCount: number;
}): {
  contactId: string;
  contactName: string;
  contactColor: string;
  answered: boolean;
  statusLabel: string;
  replyText: string;
  mainMission: { id: string; title: string; detail: string; locId?: string } | null;
  sideMission: { id: string; title: string; reward: number; summary: string } | null;
} {
  const ch = CHARACTERS.find((c) => c.id === input.contactId);
  const name = ch?.name || 'Contact';
  const color = ch?.color || '#f59e0b';
  const cfg = CONTACT_CALL_LINES[input.contactId] || {
    answered: ['Picked up. Keep your head down and follow your current lead in Veyra.'],
    missed: `${name} did not answer. Try again shortly.`
  };

  // Important mission contacts or report targets always answer; ambient calls occasionally go to voicemail (~25%)
  const isMissionRelated =
    input.pendingReportTo === input.contactId ||
    input.activeMission?.who === input.contactId ||
    input.contactId === 'mira';
  const hash = (input.contactId.charCodeAt(0) + input.callCount * 7 + input.story.ch * 3) % 4;
  const answered = isMissionRelated ? true : hash !== 3;

  const mainMission =
    input.activeMission && (input.activeMission.who === input.contactId || input.contactId === 'mira' || input.pendingReportTo === input.contactId)
      ? {
          id: input.activeMission.id,
          title: `Ep. ${input.activeMission.num}: ${input.activeMission.title}`,
          detail: input.activeMission.summary,
          locId: input.activeMission.steps[0]?.locId
        }
      : null;

  let sideDef = cfg.sideId ? SIDE_MISSIONS.find((s) => s.id === cfg.sideId && !input.completedSides[s.id]) : undefined;
  if (!sideDef) {
    sideDef = SIDE_MISSIONS.find((s) => !input.completedSides[s.id]);
  }
  const sideMission =
    answered && sideDef
      ? { id: sideDef.id, title: sideDef.title, reward: sideDef.reward, summary: sideDef.summary }
      : null;

  if (!answered) {
    return {
      contactId: input.contactId,
      contactName: name,
      contactColor: color,
      answered: false,
      statusLabel: 'NO ANSWER · VOICEMAIL',
      replyText: cfg.missed,
      mainMission: null,
      sideMission: null
    };
  }

  const line = cfg.answered[input.callCount % cfg.answered.length];
  return {
    contactId: input.contactId,
    contactName: name,
    contactColor: color,
    answered: true,
    statusLabel: 'CONNECTED · ANSWERED',
    replyText: line,
    mainMission,
    sideMission
  };
}

/* ---------- Overhead Speech Balloon Layout & Mission Dialogue Speaker Rules ---------- */
export interface SpeechBalloonLayout {
  left: number;
  top: number;
  tailOffsetX: number;
  flippedBelow: boolean;
}

/**
 * Computes clamped viewport coordinates for an overhead speech balloon pointing to (anchorX, anchorY).
 * Automatically shifts horizontally to stay on-screen while keeping its pointer tail aimed at the speaker,
 * and flips below the speaker with an upward tail if the speaker is too close to the top of the screen.
 */
export function computeSpeechBalloonPosition(
  anchorX: number,
  anchorY: number,
  balloonW: number,
  balloonH: number,
  viewW: number,
  viewH: number,
  margin = 16
): SpeechBalloonLayout {
  const safeW = Math.max(160, Math.min(balloonW, viewW - margin * 2));
  const rawLeft = anchorX - safeW * 0.5;
  const left = Math.max(margin, Math.min(viewW - safeW - margin, rawLeft));

  const headClearance = 34;
  const tailH = 12;
  let top = anchorY - headClearance - tailH - balloonH;
  let flippedBelow = false;

  if (top < margin) {
    flippedBelow = true;
    top = Math.min(viewH - balloonH - margin, anchorY + 26 + tailH);
  }
  top = Math.max(margin, Math.min(viewH - balloonH - margin, top));

  const tailOffsetX = Math.max(24, Math.min(safeW - 24, anchorX - left));
  return {
    left: Math.round(left),
    top: Math.round(top),
    tailOffsetX: Math.round(tailOffsetX),
    flippedBelow
  };
}

export function resolveMissionDialogueSpeaker(
  cur: { speakerId: string; speakerName: string; text: string; choices?: Array<{ label: string; arinLine: string; replySpeakerId?: string; replySpeakerName?: string; replyText: string }> },
  choiceStage: 'none' | 'arin' | 'reply',
  pickedChoice: { label: string; arinLine: string; replySpeakerId?: string; replySpeakerName?: string; replyText: string } | null
): {
  speakerId: string;
  speakerName: string;
  text: string;
  anchorSpeakerId: string;
  hasPendingChoices: boolean;
} {
  const hasPendingChoices = Boolean(cur.choices && cur.choices.length > 0 && choiceStage === 'none');
  if (choiceStage === 'arin' && pickedChoice) {
    return {
      speakerId: 'arin',
      speakerName: 'Arin Vale',
      text: pickedChoice.arinLine,
      anchorSpeakerId: 'arin',
      hasPendingChoices: false
    };
  }
  if (choiceStage === 'reply' && pickedChoice) {
    const replyId = pickedChoice.replySpeakerId || cur.speakerId;
    return {
      speakerId: replyId,
      speakerName: pickedChoice.replySpeakerName || cur.speakerName,
      text: pickedChoice.replyText,
      anchorSpeakerId: replyId,
      hasPendingChoices: false
    };
  }
  return {
    speakerId: cur.speakerId,
    speakerName: cur.speakerName,
    text: cur.text,
    anchorSpeakerId: cur.speakerId,
    hasPendingChoices
  };
}

/* ---------- Post-Talk Character Departure & Living Scene Planner ---------- */
export type StorySceneKind = 'drop_and_exit' | 'linger_work' | 'walk_to_exit' | 'street_depart';

export interface StoryScenePlan {
  kind: StorySceneKind;
  partingLine: string;
  followUpLine: string;
  pauseSeconds: number;
  speed: number;
  shouldDespawnAtDoor: boolean;
}

const RESIDENT_ALLY_ROOMS: Record<string, string[]> = {
  mira: ['mira'],
  sana: ['clinic'],
  juno: ['juno'],
  mack: ['mack'],
  isha: ['civic'],
  omar: ['marina'],
  lena: ['lantern'],
  dev: ['broadcast', 'archive']
};

export function planPostTalkScene(input: {
  charId: string;
  indoor: boolean;
  interiorId?: string;
  nextStepType?: string;
  sameInteriorNext: boolean;
}): StoryScenePlan {
  const { charId, indoor, interiorId, nextStepType, sameInteriorNext } = input;
  const residentRooms = RESIDENT_ALLY_ROOMS[charId];
  const isResidentHere = Boolean(indoor && interiorId && residentRooms && residentRooms.includes(interiorId));

  if (indoor && nextStepType === 'paper' && sameInteriorNext) {
    return {
      kind: 'drop_and_exit',
      partingLine: 'I left the evidence right over there—grab it before VPD sweeps this floor.',
      followUpLine: 'Grab that evidence slip and move fast, Arin.',
      pauseSeconds: 0.75,
      speed: 74,
      shouldDespawnAtDoor: true
    };
  }

  if (isResidentHere) {
    return {
      kind: 'linger_work',
      partingLine: 'I will hold things down here and keep the line open—stay sharp, Arin.',
      followUpLine: 'Still watching the scanner for you, Arin. Follow your lead.',
      pauseSeconds: 0.7,
      speed: 52,
      shouldDespawnAtDoor: false
    };
  }

  if (indoor) {
    return {
      kind: 'walk_to_exit',
      partingLine: 'I have to slip out before someone logs us together. Meet you down the line.',
      followUpLine: 'Keep moving—we cannot be seen talking long.',
      pauseSeconds: 0.85,
      speed: 72,
      shouldDespawnAtDoor: true
    };
  }

  return {
    kind: 'street_depart',
    partingLine: 'Patrol sweeps this avenue every five minutes—I am heading out. Watch your back.',
    followUpLine: 'Keep your head low out here, Vale.',
    pauseSeconds: 0.8,
    speed: 76,
    shouldDespawnAtDoor: false
  };
}



