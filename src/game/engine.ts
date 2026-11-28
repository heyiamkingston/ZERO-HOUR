import {
  getAnimalHurtSfxKind,
  getEnemyShotSfxKind,
  getVehicleEngineProfile,
  getWeaponSfxKind,
  sound
} from './audio';
import {
  type ActiveRentalInfo,
  BOAT_RENTAL_OFFERS,
  type BrowserSearchContext,
  CAR_RENTAL_OFFERS
} from './browser';
import { CHAPTER_NAMES, CHAR_BY_ID, CHARACTERS } from './data/characters';
import { getInteriorForPoi, INTERIORS } from './data/interiors';
import { CHOICES, ENDINGS, MISSIONS } from './data/missions';
import { SIDE_MISSIONS } from './data/sideMissions';
import { BOAT_POOL, CIV_TRAFFIC_POOL, computeVehicleSellPrice, GARAGE_MODS, VEHICLE_MODELS } from './data/vehicles';
import {
  drawAlienIsland25D,
  drawAnimal25D,
  drawBridges25D,
  drawBuilding25D,
  drawCityGround,
  drawDayNightOverlay,
  drawFlyovers25D,
  drawForestCamps25D,
  drawFortMorrowWalls25D,
  drawHauntedHouseEffects25D,
  drawHiddenCheckpointGlint,
  drawHuman25D,
  drawInterior25D,
  drawMilitaryCrates25D,
  drawPaperPickup25D,
  drawPoisPass,
  drawPonds25D,
  drawSpeechBubbles25D,
  drawSupplyCrates25D,
  drawTrafficLights25D,
  drawTree25D,
  drawTunnels25D,
  drawVehicle25D,
  drawWaterFeatures25D,
  drawWaterfrontPaths25D,
  drawWeatherOverlay,
  drawWitnessCallIndicators25D,
  type FloatText,
  type HiddenCpNode,
  type Particle,
  type Pickup,
  type RenderTarget,
  type Tracer,
  type WorldPaperNode
} from './renderer25d';
import {
  addWantedHeat,
  applyChoiceEffects,
  BUST_HOLD_SECONDS,
  canDisplayHeldWeapon,
  computeBikeCrashLaunch,
  computeEndingKey,
  computeOverallProgressPct,
  computeTaxiFare,
  consumeVehicleFuel,
  createInitialStoryState,
  decayWantedHeat,
  evaluateHiddenWantedStars,
  FOODS,
  formatGameClock,
  getDayNightVisuals,
  getVisibleCharacters,
  isOutsideVisibleViewport,
  nextWeatherKind,
  planPostTalkScene,
  POLICE_REACH_SECONDS,
  PULL_OUT_SECONDS,
  pushOutVehicleOBB,
  resolveContactPhoneCall,
  resolvePoliceInvestigationVerdict,
  restartActiveMissionAtCheckpoint,
  restartActiveMissionFromStart,
  revealCharacterIds,
  stepWantedArrestState,
  VEHICLE_STOP_SPEED_THRESHOLD,
  WANTED_THRESHOLDS,
  wantedStarsFromHeat,
  WEAPON_BY_ID,
  WEAPONS,
  WITNESS_CALL_SECONDS,
  type ActiveMissionState,
  type StoryState
} from './rules';
import type {
  AmbulanceJob,
  Animal,
  AnimalSpecies,
  ChoiceDef,
  DialogueLine,
  EnemyPolicy,
  GameMode,
  HudSnapshot,
  InteriorDef,
  InteriorProp,
  MapFilterCategory,
  MetroTrainAnim,
  MilitaryCrate,
  MissionDef,
  MissionStep,
  PaperEvidence,
  Ped,
  PhoneCallOutcome,
  PhoneMessage,
  Poi,
  PoliceInvestigation,
  Settings,
  SideMissionDef,
  SpeechBubble,
  StoredVehicle,
  TaxiDispatchState,
  Vehicle,
  WeatherKind,
  WitnessCallState
} from './types';
import {
  boatCollide,
  clamp,
  COAST_BUFFER,
  collideVehicleTrees,
  computeRoadGpsRoute,
  DIRA,
  distAtCell,
  DX,
  DY,
  edgeH,
  edgeOpenDir,
  edgeV,
  findNearestShoreMooring,
  generateCityWorld,
  getBridgeAt,
  getFlyoverAt,
  getTrafficLightState,
  isBridgePoint,
  isInsideSecretAirportZone,
  isLandCell,
  isRestrictedZone,
  isSolidPoint,
  isWaterPoint,
  laneOffsetForDir,
  NX,
  NY,
  P,
  POI_COL,
  POI_LABEL,
  POI_SYM,
  pushOutRect,
  randomRoadNode,
  raycastInteriorWalls,
  raycastWalls,
  riverCenterCol,
  roadHalfX,
  roadHalfY,
  stepBridgeAndFlyoverElevation,
  WORLD_H,
  WORLD_W,
  worldCollide,
  type CityWorld
} from './world';

const TAU = Math.PI * 2;
const SAVE_KEY = 'zero-hour-veyra-25d-save-v2';
const SET_KEY = 'zero-hour-veyra-25d-settings-v2';

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const ri = (a: number, b: number) => Math.floor(rnd(a, b + 1));
const angDiff = (a: number, b: number) => {
  let d = (b - a) % TAU;
  if (d > Math.PI) d -= TAU;
  if (d < -Math.PI) d += TAU;
  return d;
};
const turnTo = (a: number, b: number, maxStep: number) => a + clamp(angDiff(a, b), -maxStep, maxStep);
const dist2 = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

const CAM_PITCH_Y = 0.77; // ~50-degree 2.5D perspective camera tilt (sin 50° ≈ 0.766)
const CAR_COLS = ['#d94e34', '#e8a317', '#26a5c7', '#7b879c', '#8252d4', '#9ec74c', '#db529c', '#d4d8df', '#3dbab0', '#5878e6'];
const PED_JACKETS = ['#c28b48', '#b85b4c', '#5a8f6e', '#557e96', '#7e6694', '#b0647e', '#4c6587', '#8c765a'];
const FEMALE_OUTFITS = ['#c94a6a', '#2b8a82', '#9d5fa8', '#d97742', '#3b73b8', '#b5567b', '#528c63', '#c79b3b', '#7c4d8a'];
const FEMALE_HAIR_STYLES: ('long' | 'ponytail' | 'bob' | 'bun')[] = ['long', 'ponytail', 'bob', 'bun'];
const FEMALE_NAME_RE = /\b(mira|juno|sana|sloane|nadia|maya|tessa|isha|kira|leena|evelyn|lady|elena|clara|nurse|hostess)\b/i;
const HAIR_COLS = ['#1a1a22', '#3d281c', '#5c4028', '#8c7b65', '#27272a', '#6b3e26', '#7c3a21'];
const METRO_IDS = ['sub1', 'sub2', 'sub3', 'sub4', 'sub5', 'sub6'];

export interface ActiveModalPayload {
  kind:
    | 'none'
    | 'dialogue'
    | 'paper'
    | 'choice'
    | 'shop'
    | 'garage'
    | 'garage_home'
    | 'dealer'
    | 'fuel'
    | 'metro'
    | 'arcade'
    | 'race'
    | 'range'
    | 'ending'
    | 'mission_offer'
    | 'mission_failed';
  title?: string;
  subtitle?: string;
  whoId?: string;
  whoName?: string;
  lines?: DialogueLine[];
  paper?: PaperEvidence;
  choiceKey?: string;
  choice?: ChoiceDef;
  poi?: Poi;
  missionDef?: MissionDef;
  failInfo?: {
    reason: string;
    missionTitle: string;
    stepIndex: number;
    stepTotal: number;
    stepText: string;
    checkpointIndex: number;
  };
  ending?: { title: string; body: string; evq: number; civ: number; topFaction: string };
  arcadeState?: { reels: string[]; msg: string };
  onComplete?: () => void;
}

export class ZeroHourEngine {
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private mm: HTMLCanvasElement | null = null;
  private mctx: CanvasRenderingContext2D | null = null;
  private rafId = 0;
  private lastNow = 0;
  private nextUid = 1;

  public vw = 1280;
  public vh = 720;
  public dpr = 1;
  public baseZoom = 1.32; // Zoomed in closer for crisp 2.5D detail!

  public world!: CityWorld;
  public mode: GameMode = 'title';
  public time = 0;
  public worldMinutes = 17 * 60 + 20; // Day 1, 17:20 (Golden afternoon transitioning into Dusk -> Night -> Dawn)
  public gpsRoute: { x: number; y: number }[] = [];
  public gpsDistMeters = 0;
  private gpsRecalcT = 0;
  public hitstop = 0;
  public trauma = 0;
  public hudEmitTimer = 0;

  public settings: Settings = {
    sound: true,
    vol: 0.6,
    caps: true,
    mini: true,
    shake: true,
    diff: 1,
    zoomPref: 1.0,
    weather: true
  };

  public story: StoryState = createInitialStoryState();
  public stats = { robbers: 0, races: 0, rangeBest: 0, robs: 0, interiorsVisited: 0, carsSold: 0 };

  public pl = {
    x: 0,
    y: 0,
    a: Math.PI / 2,
    stride: 0,
    hp: 100,
    stamina: 100,
    armor: 0,
    maxArmor: 100,
    hunger: 85,
    cash: 150,
    heat: 0,
    heatPts: 0,
    elevated: false,
    bust: 0,
    pullOutT: 0,
    policeInterceptMsg: '',
    car: null as Vehicle | null,
    lastCar: null as Vehicle | null,
    cd: 0,
    lastShot: 99,
    st: 'play' as 'play' | 'wasted' | 'busted' | 'mission_retry',
    stT: 0,
    kits: 1,
    jerrycans: 1,
    fuelWarnT: 0,
    punchT: 0,
    punchCombo: 0,
    punchCd: 0,
    guns: { fists: true, pistol: true } as Record<string, boolean>,
    ammo: { fists: 999, pistol: 42 } as Record<string, number>,
    wi: 0,
    hitFlash: 0,
    starveT: 0,
    noAmmoT: 0,
    fleet: {} as Record<string, Vehicle['mods']>,
    fleetCol: {} as Record<string, string>,
    outX: 0,
    outY: 0,
    stepSoundT: 0,
    inPond: false,
    wet: 0,
    wetDripT: 0,
    wetPrintDist: 0
  };

  // Overhaul systems: overhead speech bubbles, 5s witness->5s police calls->investigation, hidden 7-star escalation, road-rage & carjack pull-out, ambulance hospital AI
  public speechBubbles: SpeechBubble[] = [];
  public witnessCalls: WitnessCallState[] = [];
  public activeInvestigations: PoliceInvestigation[] = [];
  public ambulanceJobs: AmbulanceJob[] = [];
  public halfStarWanted = false;
  private halfStarBonus = false;
  private halfStarTimer = 0;
  private burnedCarsCount = 0;
  private burnedPoliceCarsCount = 0;
  private copsKilledCount = 0;
  private roadStopTimer = 0;
  private roadRageCd = 0;
  private contactCallCount = 0;
  private policeChatCd = 0;
  private ambulanceAmbientCd = 28;
  private cameraAlertCd = 0;
  private airportTrespassCd = 0;
  private brawlerPullOut: { car: Vehicle; brawler: Ped; timer: number } | null = null;
  private activeSpaceTarget: {
    id: string;
    x: number;
    y: number;
    speaker: string;
    tag: string;
    line: string;
    arinReply: string;
    color: string;
    stage: 'prompt' | 'npc_spoke';
    indoor: boolean;
    onAfter?: () => void;
  } | null = null;

  public cam = { x: 0, y: 0 };
  public cars: Vehicle[] = [];
  public peds: Ped[] = [];
  public animals: Animal[] = [];
  public freeRoam = false;
  public policeDisabled = false;
  public myCarUid: number | null = null;
  public myBoatUid: number | null = null;
  public ownedBoats: string[] = [];
  public carRental: ActiveRentalInfo | null = null;
  public boatRental: ActiveRentalInfo | null = null;
  public phoneInitialTab: 'messages' | 'contacts' | 'browser' | 'status' | 'guide' = 'messages';
  public phoneBrowserQuery = 'boat';
  private animalSpawnT = 0;
  private wetPrints: { x: number; y: number; a: number; life: number; max: number }[] = [];
  private mapCacheCanvas: HTMLCanvasElement | null = null;
  private mapCacheSeed = -1;
  public pickups: Pickup[] = [];
  public tracers: Tracer[] = [];
  public floats: FloatText[] = [];
  // Zero-GC pooled particle ring buffer
  private particles: Particle[] = [];
  private partCursor = 0;

  // Enterable Interior state + Interactive Prop Tracking + Military Loot Crates
  public activeInterior: InteriorDef | null = null;
  public activeInteriorPoi: Poi | null = null;
  public interiorPeds: Ped[] = [];
  private visitedInteriorIds = new Set<string>();
  public usedInteriorProps = new Set<string>();
  public lootedCrates = new Set<string>();
  public interiorAlarmHacked = false;

  // Weather, 6-Bay Garage, Supplies, Hidden Places, Metro Auto Train, Taxi Dispatch, Sector-0 5-Floor Citadel & Map Filter
  public weather: WeatherKind = 'Clear';
  private weatherTimer = 140;
  private lightningFlash = 0;
  public storedVehicles: StoredVehicle[] = [];
  public lootedSupplies = new Set<string>();
  public discoveredPlaces = new Set<string>();
  public metroAnim: MetroTrainAnim | null = null;
  public taxiDispatch: TaxiDispatchState | null = null;
  public alienFloor = 0;
  public alienWaveCleared = new Set<number>();
  public alienPedestalsClaimed = new Set<number>();
  public mapFilter: MapFilterCategory = 'all';

  // Side Mission state
  public activeSideMission: {
    def: SideMissionDef;
    progress: number;
    target: number;
    stepText: string;
    targetX?: number;
    targetY?: number;
  } | null = null;

  // Mission, Chase, Paper, Phone, Hidden Checkpoint
  public activeMission: ActiveMissionState | null = null;
  public missionCar: Vehicle | null = null;
  public activePaperNode: WorldPaperNode | null = null;
  public activeHiddenCp: HiddenCpNode | null = null;
  public activeStoryNpc: Ped | null = null;
  public pendingPhoneStep: MissionStep | null = null;
  private cinematicBar = 0;
  private cinematicFocus: { x: number; y: number; t: number; indoor: boolean } | null = null;
  public messages: PhoneMessage[] = [];
  public collectedPapers: PaperEvidence[] = [];
  public wp: { x: number; y: number } | null = null;
  public offerIn = 6;
  public militaryTrespassCd = 0;

  public chase: {
    active: boolean;
    targetName: string;
    mode: 'foot' | 'bike' | 'car';
    veh: Vehicle | null;
    ped: Ped | null;
    maxDist: number;
    dist: number;
    hp: number;
    maxHp: number;
    flavor: string;
  } | null = null;

  public race: {
    cps: { x: number; y: number }[];
    i: number;
    t: number;
    cum: number[];
    total: number;
    off: number;
    rivals: { name: string; spd: number }[];
  } | null = null;

  public range: {
    t: number;
    score: number;
    hits: number;
    targets: { x: number; y: number; life: number; gold: boolean }[];
    spawnT: number;
    ox: number;
    oy: number;
  } | null = null;

  public modalPayload: ActiveModalPayload = { kind: 'none' };
  private arcadeState = { reels: ['777', '777', '777'], msg: 'Pick a wager. Three of a kind pays big.' };

  // HUD feedback banners/toasts/captions
  private toastMsg = '';
  private toastT = 0;
  private banner = { title: '', subtitle: '', tone: '' as HudSnapshot['banner']['tone'], t: 0 };
  private capQueue: { who: string; color: string; text: string; t: number }[] = [];
  private capCur: { who: string; color: string; text: string; t: number } | null = null;
  private cheatTimer = 0;
  private robTimer = 75;
  private couchAt = -999;

  // Input state (held vs edge-triggered)
  private keys: Record<string, boolean> = {};
  public touchKeys: Record<string, boolean> = {};
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onModalChange: (payload: ActiveModalPayload) => void;
  private onPhoneUpdate: () => void;

  // Full City Map state
  public mapView = { cx: 0, cy: 0, zoom: 1.2 };

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: {
      onHudUpdate: (snap: HudSnapshot) => void;
      onModalChange: (payload: ActiveModalPayload) => void;
      onPhoneUpdate: () => void;
    }
  ) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onHudUpdate = callbacks.onHudUpdate;
    this.onModalChange = callbacks.onModalChange;
    this.onPhoneUpdate = callbacks.onPhoneUpdate;

    // Pre-allocate zero-GC particle pool
    for (let i = 0; i < 220; i++) {
      this.particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, col: '#fff', size: 3 });
    }

    this.loadSettings();
    const sv = this.peekSave();
    this.initWorld(sv ? sv.seed : ((Math.random() * 4294967295) >>> 0) || 1337);
    this.handleResize();

    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.clearInputs);
    document.addEventListener('visibilitychange', this.clearInputs);
    this.cv.addEventListener('contextmenu', this.handleContextMenu);

    this.lastNow = performance.now();
    this.loop(this.lastNow);
  }

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    if (this.mode === 'play' && this.pl.st === 'play' && !this.pl.car) {
      this.performPunch();
    }
  };

  public attachMinimap(canvas: HTMLCanvasElement | null) {
    this.mm = canvas;
    this.mctx = canvas ? canvas.getContext('2d') : null;
    if (this.mm) {
      this.mm.width = Math.round(this.mm.clientWidth * this.dpr) || 140;
      this.mm.height = Math.round(this.mm.clientHeight * this.dpr) || 140;
    }
  }

  public destroy() {
    cancelAnimationFrame(this.rafId);
    sound.stopContinuousLoops();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.clearInputs);
    document.removeEventListener('visibilitychange', this.clearInputs);
    this.cv.removeEventListener('contextmenu', this.handleContextMenu);
  }

  private clearInputs = () => {
    for (const k in this.keys) this.keys[k] = false;
    for (const k in this.touchKeys) this.touchKeys[k] = false;
  };

  private handleResize = () => {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.vw = this.cv.clientWidth || window.innerWidth;
    this.vh = this.cv.clientHeight || window.innerHeight;
    this.cv.width = Math.round(this.vw * this.dpr);
    this.cv.height = Math.round(this.vh * this.dpr);
    this.baseZoom = clamp(this.vw / 960, 1.05, 1.48); // Closer 2.5D framing!
    if (this.mm) {
      this.mm.width = Math.round(this.mm.clientWidth * this.dpr) || 140;
      this.mm.height = Math.round(this.mm.clientHeight * this.dpr) || 140;
    }
    if (this.world) this.render();
  };

  private loadSettings() {
    try {
      const raw = localStorage.getItem(SET_KEY);
      if (raw) Object.assign(this.settings, JSON.parse(raw));
    } catch {
      // ignore
    }
    sound.enabled = this.settings.sound;
    sound.volume = this.settings.vol;
  }

  public updateSettings(patch: Partial<Settings>) {
    Object.assign(this.settings, patch);
    sound.enabled = this.settings.sound;
    sound.volume = this.settings.vol;
    if (!this.settings.sound) sound.stopContinuousLoops();
    if (this.world) this.render();
    try {
      localStorage.setItem(SET_KEY, JSON.stringify(this.settings));
    } catch {
      // ignore
    }
    this.recomputeGpsRoute();
    this.emitHud(true);
  }

  public peekSave(): { seed: number; ch: number } | null {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      return d && typeof d.ch === 'number' && d.seed ? d : null;
    } catch {
      return null;
    }
  }

  public saveGame() {
    try {
      localStorage.setItem(
        SAVE_KEY,
        JSON.stringify({
          seed: this.world.seed,
          worldMinutes: this.worldMinutes,
          weather: this.weather,
          story: this.story,
          cash: this.pl.cash,
          guns: this.pl.guns,
          ammo: this.pl.ammo,
          kits: this.pl.kits,
          jerrycans: this.pl.jerrycans,
          armor: this.pl.armor,
          maxArmor: this.pl.maxArmor,
          hunger: this.pl.hunger,
          fleet: this.pl.fleet,
          fleetCol: this.pl.fleetCol,
          storedVehicles: this.storedVehicles,
          stats: this.stats,
          messages: this.messages.slice(-40),
          collectedPapers: this.collectedPapers,
          lootedCrates: Array.from(this.lootedCrates),
          lootedSupplies: Array.from(this.lootedSupplies),
          discoveredPlaces: Array.from(this.discoveredPlaces),
          alienPedestalsClaimed: Array.from(this.alienPedestalsClaimed)
        })
      );
    } catch {
      // ignore
    }
  }

  private loadSavedData() {
    try {
      const d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
      if (!d) return false;
      if (typeof d.worldMinutes === 'number' && Number.isFinite(d.worldMinutes)) {
        this.worldMinutes = d.worldMinutes;
      }
      if (d.weather) this.weather = d.weather;
      if (d.story) {
        this.story = { ...createInitialStoryState(), ...d.story };
      }
      this.pl.cash = Number(d.cash) || 0;
      this.pl.guns = d.guns && d.guns.pistol ? { fists: true, ...d.guns } : { fists: true, pistol: true };
      this.pl.ammo = { fists: 999, ...(d.ammo || { pistol: 42 }) };
      this.pl.kits = clamp(d.kits | 0, 0, 10);
      this.pl.jerrycans = clamp(typeof d.jerrycans === 'number' ? d.jerrycans | 0 : 1, 0, 6);
      this.pl.maxArmor = clamp(Number(d.maxArmor) || 100, 100, 180);
      this.pl.armor = clamp(Number(d.armor) || 0, 0, this.pl.maxArmor);
      this.pl.hunger = clamp(Number(d.hunger) || 80, 25, 100);
      this.pl.fleet = d.fleet || {};
      this.pl.fleetCol = d.fleetCol || {};
      this.storedVehicles = Array.isArray(d.storedVehicles) ? d.storedVehicles : [];
      if (d.stats) Object.assign(this.stats, d.stats);
      if (Array.isArray(d.messages)) this.messages = d.messages;
      if (Array.isArray(d.collectedPapers)) this.collectedPapers = d.collectedPapers;
      if (Array.isArray(d.lootedCrates)) this.lootedCrates = new Set(d.lootedCrates);
      if (Array.isArray(d.lootedSupplies)) this.lootedSupplies = new Set(d.lootedSupplies);
      if (Array.isArray(d.discoveredPlaces)) this.discoveredPlaces = new Set(d.discoveredPlaces);
      if (Array.isArray(d.alienPedestalsClaimed)) this.alienPedestalsClaimed = new Set(d.alienPedestalsClaimed);
      return true;
    } catch {
      return false;
    }
  }

  public getClockInfo() {
    const dayNumber = Math.floor(this.worldMinutes / (24 * 60)) + 1;
    const visuals = getDayNightVisuals(this.worldMinutes);
    return {
      dayNumber,
      timeFormatted: formatGameClock(this.worldMinutes),
      dayPhase: visuals.phase,
      visuals
    };
  }

  public advanceTimeHours(hours: number) {
    this.worldMinutes += Math.max(1, hours) * 60;
    const clk = this.getClockInfo();
    this.toast(`Time advanced to Day ${clk.dayNumber} · ${clk.timeFormatted} (${clk.dayPhase.toUpperCase()})`, 3.2);
    this.saveGame();
    this.emitHud(true);
    if (this.world) this.render();
  }

  public wipeSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
  }

  public initWorld(seed: number) {
    if (!this.world || this.world.seed !== seed) {
      this.world = generateCityWorld(seed);
      this.mapCacheCanvas = null;
      this.mapCacheSeed = -1;
    } else {
      // Reset mutable discovery flags cleanly when reusing the existing 5x world
      if (this.world.hauntedHouse) this.world.hauntedHouse.discovered = false;
      const hPoi = this.world.pois.find((p) => p.id === 'haunted_house');
      if (hPoi) hPoi.hidden = true;
      this.mapCacheCanvas = null;
      this.mapCacheSeed = -1;
    }
    this.cars = [];
    this.peds = [];
    this.animals = [];
    this.pickups = [];
    this.tracers = [];
    this.floats = [];
    this.activeInterior = null;
    this.activeInteriorPoi = null;
    this.interiorPeds = [];
    this.activeMission = null;
    this.missionCar = null;
    this.activePaperNode = null;
    this.activeHiddenCp = null;
    this.activeStoryNpc = null;
    this.pendingPhoneStep = null;
    this.chase = null;
    this.race = null;
    this.range = null;
    this.wp = null;

    this.pl.x = this.world.startPos.x;
    this.pl.y = this.world.startPos.y;
    this.pl.a = Math.PI / 2;
    this.pl.car = null;
    this.pl.st = 'play';
    this.pl.hp = 100;
    this.pl.heat = 0;
    this.pl.heatPts = 0;
    this.halfStarWanted = false;
    this.halfStarBonus = false;
    this.halfStarTimer = 0;
    this.burnedCarsCount = 0;
    this.burnedPoliceCarsCount = 0;
    this.copsKilledCount = 0;
    this.activeInvestigations = [];
    this.witnessCalls = [];
    this.roadStopTimer = 0;
    this.roadRageCd = 0;
    this.pl.elevated = false;
    this.pl.bust = 0;
    this.metroAnim = null;
    this.taxiDispatch = null;
    this.alienFloor = 0;
    this.cam.x = this.pl.x;
    this.cam.y = this.pl.y;
    this.mapView.cx = WORLD_W / 2;
    this.mapView.cy = WORLD_H / 2;

    this.seedInitialVehicles();
    this.seedCompoundGuards();
    this.seedInitialAnimals();
    this.emitHud(true);
  }

  private makeVehicle(
    x: number,
    y: number,
    dir: number,
    kind: Vehicle['kind'],
    drv: Vehicle['drv'],
    col?: string,
    model?: string
  ): Vehicle {
    const m = model || (kind === 'cop' ? 'cop' : kind === 'mil' ? 'miljeep' : CIV_TRAFFIC_POOL[ri(0, CIV_TRAFFIC_POOL.length - 1)]);
    const M = VEHICLE_MODELS[m] || VEHICLE_MODELS.mako;
    let finalCol = col || (Math.random() < 0.45 ? M.col : CAR_COLS[ri(0, CAR_COLS.length - 1)]);
    if (m === 'taxi') finalCol = '#f4c20d';
    if (m === 'util') finalCol = '#d97706';
    if (m === 'hgv') finalCol = '#8a8f99';
    if (m === 'cop' || m === 'motocop') finalCol = '#f1f5f9';
    if (m === 'swat') finalCol = '#1e293b';
    if (m === 'ambulance') finalCol = '#f8fafc';
    if (m === 'apc' || m === 'miljeep' || m === 'tank' || m === 'tanker') finalCol = M.col;

    return {
      uid: this.nextUid++,
      x,
      y,
      a: DIRA[dir] ?? 0,
      v: 0,
      lean: 0,
      dir,
      kind,
      drv,
      m,
      col: finalCol,
      hp: M.hp,
      maxhp: M.hp,
      fuel: M.fuelCap ?? 100,
      maxFuel: M.fuelCap ?? 100,
      last: '',
      r: M.isBike ? 8 : M.isBoat ? 17 : Math.max(13, M.Wd * 0.64),
      t: Math.random() * 9,
      stuck: 0,
      life: 0,
      mods: { eng: 0, nitro: 0, arm: 0, tire: 0, susp: 0, brk: 0, spoiler: 0, neon: 0, exhaust: 0, tint: 0, plate: '' },
      nitro: 100,
      nitroActive: false,
      hitFlash: 0,
      stoppedByLight: false
    };
  }

  private seedInitialVehicles() {
    const cnt = Math.min(180, Math.round(this.world.landCount * 0.42));
    let placed = 0;
    for (let guard = 0; placed < cnt && guard < cnt * 5; guard++) {
      const horiz = Math.random() < 0.5;
      const p = horiz ? rnd(80, WORLD_W - 80) : rnd(80, WORLD_H - 80);
      const road = horiz ? ri(1, NY - 1) : ri(1, NX - 1);
      if (Math.abs(p - Math.round(p / P) * P) < 110) continue;
      const cell = Math.floor(p / P);
      if (horiz ? !edgeH(this.world, cell, road) : !edgeV(this.world, road, cell)) continue;
      const half = horiz ? roadHalfY(this.world, road) : roadHalfX(this.world, road);
      const side = (Math.random() < 0.5 ? -1 : 1) * (half - 16);
      const dir = horiz ? (Math.random() < 0.5 ? 0 : 2) : Math.random() < 0.5 ? 1 : 3;
      const x = horiz ? p : road * P + side;
      const y = horiz ? road * P + side : p;
      if (Math.hypot(x - this.world.startPos.x, y - this.world.startPos.y) < 180) continue;
      if (isRestrictedZone(this.world, x, y, 120).restricted) continue;
      this.cars.push(this.makeVehicle(x, y, dir, 'civ', 'none'));
      placed++;
    }
    // Showcase new 2.5D cars at key new locations
    const casinoPos = this.world.locPos.casino;
    if (casinoPos) this.cars.push(this.makeVehicle(casinoPos.x + 62, casinoPos.y + 42, 0, 'civ', 'none', '#e11d48', 'hyperion'));
    const trackPos = this.world.locPos.racetrack;
    if (trackPos) this.cars.push(this.makeVehicle(trackPos.x + 56, trackPos.y + 48, 0, 'civ', 'none', '#f97316', 'drift_rx'));
    const beachPos = this.world.locPos.beachclub;
    if (beachPos) this.cars.push(this.makeVehicle(beachPos.x - 52, beachPos.y + 46, 0, 'civ', 'none', '#7c3aed', 'lowrider'));

    // Starter rides right outside Vale Repairs: Arin's Mako Sprint AND Street Scrambler Motorcycle!
    const sp = this.world.startPos;
    this.cars.push(this.makeVehicle(sp.x - 24, sp.y + 62, 1, 'civ', 'none', '#f3a712', 'mako'));
    this.cars.push(this.makeVehicle(sp.x + 26, sp.y + 52, 1, 'civ', 'none', '#f59e0b', 'scrambler'));

    // VPD Central Police Station parked fleet (Cruiser, Interceptor Bike, SWAT Van)
    const pol = this.world.locPos.police;
    if (pol) {
      this.cars.push(this.makeVehicle(pol.x - 56, pol.y + 56, 0, 'cop', 'none', '#f1f5f9', 'cop'));
      this.cars.push(this.makeVehicle(pol.x + 12, pol.y + 56, 0, 'cop', 'none', '#f1f5f9', 'motocop'));
      this.cars.push(this.makeVehicle(pol.x + 68, pol.y + 56, 0, 'cop', 'none', '#1e293b', 'swat'));
    }

    // Fort Morrow 13x10 5-Layer Military Superbase parked fleet: Battle Tanks, Explosive JP-8 Fuel Tankers, APCs & Tactical 4x4s!
    for (const spn of this.world.fortLayout.tankSpawns) {
      const v = this.makeVehicle(spn.x, spn.y, 0, 'mil', 'none', undefined, spn.model);
      v.a = spn.a;
      this.cars.push(v);
    }

    // Veyra Auto Exchange showroom lot showcase rides
    const dlr = this.world.locPos.dealer;
    if (dlr) {
      this.cars.push(this.makeVehicle(dlr.x - 58, dlr.y + 54, 0, 'civ', 'none', '#f97316', 'solaris'));
      this.cars.push(this.makeVehicle(dlr.x + 12, dlr.y + 54, 0, 'civ', 'none', '#14b8a6', 'volt'));
      this.cars.push(this.makeVehicle(dlr.x + 62, dlr.y + 54, 0, 'civ', 'none', '#00b4d8', 'kestrel'));
    }

    // Moored Boats at Marina Piers (Skiff, Speedboat, Patrol Boat, Tugboat) + Bay Boats!
    const marinaIds = ['marina', 'marina_w', 'marina_s'];
    const boatTypes: string[] = ['speedboat', 'skiff', 'patrolboat', 'tugboat'];
    for (let mi = 0; mi < marinaIds.length; mi++) {
      const mp = this.world.locPos[marinaIds[mi]];
      if (!mp) continue;
      // Search nearby water spots right next to the marina pier
      let moored = 0;
      for (const [ox, oy] of [
        [0, 56],
        [44, 56],
        [-44, 56],
        [62, 0],
        [-62, 0],
        [0, -56],
        [56, 44],
        [-56, 44]
      ]) {
        const bx = mp.x + ox;
        const by = mp.y + oy;
        if (isWaterPoint(this.world, bx, by) && !isBridgePoint(this.world, bx, by)) {
          const bm = boatTypes[(mi + moored) % boatTypes.length];
          const bVeh = this.makeVehicle(bx, by, 0, bm === 'patrolboat' ? 'cop' : 'boat', 'none', undefined, bm);
          this.cars.push(bVeh);
          moored++;
          if (moored >= 3) break;
        }
      }
    }

    // Ambient bay boats cruising the deep coastal water channels
    let bayBoats = 0;
    for (let tries = 0; tries < 80 && bayBoats < 14; tries++) {
      const bx = rnd(260, WORLD_W - 260);
      const by = rnd(260, WORLD_H - 260);
      if (!isWaterPoint(this.world, bx, by) || isBridgePoint(this.world, bx, by)) continue;
      if (this.cars.some((o) => Math.hypot(o.x - bx, o.y - by) < 160)) continue;
      const bm = BOAT_POOL[ri(0, BOAT_POOL.length - 1)];
      const bVeh = this.makeVehicle(bx, by, ri(0, 3), 'boat', 'ai', undefined, bm);
      bVeh.v = 65;
      this.cars.push(bVeh);
      bayBoats++;
    }
  }

  private seedCompoundGuards() {
    // 1. Fort Morrow 5-Layer Superbase Garrison across Layers 1..5
    const fl = this.world.fortLayout;
    for (const lay of fl.layers) {
      const b = lay.bounds;
      const count = lay.layer >= 4 ? 5 : 4;
      for (let k = 0; k < count; k++) {
        const sx = b.x + 240 + ((k + 0.5) / count) * Math.max(400, b.w - 480);
        const sy = b.y + b.h * (k % 2 === 0 ? 0.38 : 0.68);
        const s = this.spawnPed(sx, sy, 'soldier');
        s.hp = s.maxhp = 85 + lay.layer * 14;
        s.life = 99999;
        s.col = lay.layer >= 4 ? '#364531' : '#4b5943';
        s.pantsCol = '#2c3527';
        s.hat = 'helmet';
        s.policy = k % 3 === 0 ? 'kiter' : k % 3 === 1 ? 'charger' : 'flanker';
        worldCollide(this.world, s, 7);
      }
    }

    // 2. VPD Central HQ Yard Officers
    const pol = this.world.locPos.police;
    if (pol) {
      for (let k = 0; k < 2; k++) {
        const o = this.spawnPed(pol.x + (k === 0 ? -42 : 42), pol.y + 22, 'officer');
        o.hp = o.maxhp = 65;
        o.life = 99999;
        o.col = '#1e3a8a';
        o.hat = 'cap';
      }
    }

    // 3. Sector-0 Isolated Alien Island Outdoor Garrison:
    //    Stage A: West Beach Gate Guards -> Stage B: Outer Alien Army -> (Crystal Maze) -> Stage C: Inner Alien Army
    const ai = this.world.alienIsland;
    const spawnAlienOutdoor = (
      cx: number,
      cy: number,
      count: number,
      spreadX: number,
      spreadY: number,
      tier: Ped['alienTier'],
      zone: Ped['alienZone'],
      hp: number
    ) => {
      for (let k = 0; k < count; k++) {
        const ang = (k / Math.max(1, count)) * TAU;
        const ax = cx + Math.cos(ang) * spreadX * (0.45 + (k % 2) * 0.45);
        const ay = cy + Math.sin(ang) * spreadY * (0.45 + (k % 3) * 0.25);
        const aPed = this.spawnPed(ax, ay, 'alien');
        aPed.hp = aPed.maxhp = hp;
        aPed.life = 99999;
        aPed.col = tier === 'brute' ? '#0e7490' : '#155e75';
        aPed.pantsCol = '#082f49';
        aPed.hat = 'visor';
        aPed.alienTier = tier;
        aPed.alienZone = zone;
        aPed.displayName = tier === 'brute' ? 'Xeno Enforcer' : zone === 'gate' ? 'Alien Gate Guard' : 'Alien Trooper';
        aPed.policy = k % 2 === 0 ? 'kiter' : 'charger';
        worldCollide(this.world, aPed, 8);
      }
    };
    spawnAlienOutdoor(ai.gateGuardCenter.x, ai.gateGuardCenter.y, 4, 90, 120, 'guard', 'gate', 95);
    spawnAlienOutdoor(ai.outerArmyCenter.x, ai.outerArmyCenter.y, 7, 220, 320, 'trooper', 'outer', 115);
    spawnAlienOutdoor(ai.innerArmyCenter.x, ai.innerArmyCenter.y, 7, 220, 320, 'brute', 'inner', 145);

    // Alien Boss #1: Xeno-Warden Krell guarding Sector-0 Outer Courtyard!
    const krell = this.spawnPed(ai.outerArmyCenter.x + 40, ai.outerArmyCenter.y, 'alien');
    krell.hp = krell.maxhp = 520;
    krell.life = 99999;
    krell.boss = true;
    krell.col = '#0f2f3f';
    krell.pantsCol = '#082f49';
    krell.hat = 'visor';
    krell.alienTier = 'overlord';
    krell.alienZone = 'outer';
    krell.alienBossId = 'krell';
    krell.alienBossTitle = 'Sector-0 Gate Commander';
    krell.alienBossPhase = 1;
    krell.alienBossAbilityT = 2.6;
    krell.displayName = 'XENO-WARDEN KRELL';
    krell.policy = 'kiter';
    worldCollide(this.world, krell, 12);

    // Alien Boss #2: Hive-Matriarch Vexis guarding the Crystal Maze exit!
    const vexis = this.spawnPed(ai.innerArmyCenter.x - 45, ai.innerArmyCenter.y, 'alien');
    vexis.hp = vexis.maxhp = 680;
    vexis.life = 99999;
    vexis.boss = true;
    vexis.col = '#3b0764';
    vexis.pantsCol = '#1e1b4b';
    vexis.hat = 'visor';
    vexis.alienTier = 'overlord';
    vexis.alienZone = 'inner';
    vexis.alienBossId = 'vexis';
    vexis.alienBossTitle = 'Crystal Maze Sovereign';
    vexis.alienBossPhase = 1;
    vexis.alienBossAbilityT = 2.4;
    vexis.displayName = 'HIVE-MATRIARCH VEXIS';
    vexis.policy = 'flanker';
    worldCollide(this.world, vexis, 12);

    // 4. Hidden Alien Scout guarding Crashed UFO Cove on Kestrel Cay!
    const ufoPlace = this.world.hiddenPlaces.find((h) => h.hasAlien);
    if (ufoPlace) {
      spawnAlienOutdoor(ufoPlace.x, ufoPlace.y, 2, 70, 70, 'guard', 'hidden', 105);
    }
  }

  public beginGame(loadExisting: boolean, playerAge = 28) {
    sound.unlock();
    this.freeRoam = false;
    this.policeDisabled = false;
    const sv = this.peekSave();
    let fresh = true;
    if (loadExisting && sv) {
      this.initWorld(sv.seed);
      this.loadSavedData();
      fresh = false;
    } else {
      this.wipeSave();
      this.story = createInitialStoryState(playerAge);
      this.worldMinutes = 17 * 60 + 25; // Late afternoon rolling smoothly into Dusk & Night
      this.stats = { robbers: 0, races: 0, rangeBest: 0, robs: 0, interiorsVisited: 0, carsSold: 0 };
      this.pl.cash = 150;
      this.pl.guns = { fists: true, pistol: true };
      this.pl.ammo = { fists: 999, pistol: 42 };
      this.pl.kits = 1;
      this.pl.jerrycans = 1;
      this.pl.armor = 0;
      this.pl.maxArmor = 100;
      this.pl.hunger = 85;
      this.pl.wi = 0; // Start unarmed (Bare Knuckles) so gun is ONLY visible when drawn!
      this.pl.fleet = {};
      this.pl.fleetCol = {};
      this.storedVehicles = [];
      this.weather = 'Clear';
      this.messages = [];
      this.collectedPapers = [];
      this.lootedCrates.clear();
      this.lootedSupplies.clear();
      this.discoveredPlaces.clear();
      this.alienWaveCleared.clear();
      this.alienPedestalsClaimed.clear();
      this.usedInteriorProps.clear();
      this.activeSideMission = null;
      this.initWorld(((Math.random() * 4294967295) >>> 0) || 1337);
      this.saveGame();
    }

    this.mode = 'play';
    document.body.dataset.state = 'playing';
    this.clearInputs();
    this.capQueue = [];
    this.capCur = null;

    if (fresh) {
      const ageLine =
        this.story.playerAge <= 24
          ? 'Twenty-two and already driving faster than half the dock couriers in Veyra—just keep both mirrors clean.'
          : this.story.playerAge >= 34
            ? 'Thirty-six years of coastal salt and late shifts—you still fix everyone else’s mess before fixing your own bike.'
            : 'Twenty-eight and still chasing late parcels across every wet bridge in Ashline.';

      // Organic 3-character opening (Arin, Mira, Tomas Rook) shown through actions & lived-in speech—never direct role labels!
      this.pushPhoneMessage(
        'mira',
        'Mira Vale',
        `Wiped the welding grease off the bay scanner just in time to catch your face on a leaked Northgate feed. ${ageLine} Keys to your bike and the Mako are on the curb—go see what Samir dropped on Platform 9.`,
        true,
        'EP01'
      );
      this.pushPhoneMessage(
        'rook',
        'Tomas Rook',
        'Saw a familiar jacket by the Vale bay door on my drive off shift. Whatever you do tonight, stay off the main dispatch channels—two precinct cruisers just got pulled to Northgate without a sergeant’s signature.',
        true,
        'EP01'
      );
      this.say('Mira Vale', 'Arin, I’m locking the shutter on the bay—don’t make me scrub another dent out of your bumper tonight.', 4.0);
      this.say('Tomas Rook', 'Your dad used to leave his toolbox open in the rain too. Keep your head low near Northgate Station.', 4.4);
      this.say('Arin Vale', 'Samir wouldn’t text from a burner unless something broke wide open. I’m taking the bike up to Platform 9.', 4.0);
      // Start Episode 1 seamlessly with zero chapter-start popup
      this.startMission(MISSIONS[0], true);
    } else {
      const nextIdx = Math.min(MISSIONS.length - 1, this.story.ch);
      if (!this.story.done) {
        this.startMission(MISSIONS[nextIdx], true);
      }
      this.toast(`Welcome back to Veyra · Episode ${Math.min(MISSIONS.length, this.story.ch + 1)} active.`, 3.2);
    }

    this.recomputeGpsRoute();
    this.emitHud(true);
  }

  public beginFreeRoam() {
    sound.unlock();
    this.freeRoam = true;
    this.policeDisabled = false;
    this.story = createInitialStoryState(28);
    this.worldMinutes = 14 * 60 + 15; // Crisp sunlit afternoon for exploring forests, rivers, ponds & city
    this.stats = { robbers: 0, races: 0, rangeBest: 0, robs: 0, interiorsVisited: 0, carsSold: 0 };
    this.pl.cash = 2500;
    this.pl.guns = { fists: true, pistol: true, smg: true };
    this.pl.ammo = { fists: 999, pistol: 90, smg: 180 };
    this.pl.kits = 4;
    this.pl.jerrycans = 3;
    this.pl.armor = 50;
    this.pl.maxArmor = 100;
    this.pl.hunger = 100;
    this.pl.wi = 0;
    this.pl.fleet = {};
    this.pl.fleetCol = {};
    this.storedVehicles = [];
    this.weather = 'Clear';
    this.messages = [];
    this.collectedPapers = [];
    this.lootedCrates.clear();
    this.lootedSupplies.clear();
    this.discoveredPlaces.clear();
    this.alienWaveCleared.clear();
    this.alienPedestalsClaimed.clear();
    this.usedInteriorProps.clear();
    this.activeSideMission = null;
    this.initWorld(this.world ? this.world.seed : (((Math.random() * 4294967295) >>> 0) || 4242));

    this.mode = 'play';
    document.body.dataset.state = 'playing';
    this.clearInputs();
    this.capQueue = [];
    this.capCur = null;
    this.activeMission = null;
    this.toast('Free Roam active — open Menu [Esc] or Phone [T] for Free Roam Options.', 3.6);
    this.emitHud(true);
  }

  public toggleFreeRoamMode() {
    this.freeRoam = !this.freeRoam;
    if (this.freeRoam) {
      this.activeMission = null;
      this.activePaperNode = null;
      this.activeHiddenCp = null;
      this.pendingPhoneStep = null;
      this.toast('Free Roam enabled — story objectives paused.', 2.8);
    } else {
      this.policeDisabled = false;
      this.toast('Story Mode restored — pick an episode from Menu → Story.', 2.8);
    }
    this.emitHud(true);
  }

  public togglePoliceDisabled() {
    this.policeDisabled = !this.policeDisabled;
    if (this.policeDisabled) {
      this.pl.heat = 0;
      this.pl.heatPts = 0;
      this.pl.bust = 0;
      this.pl.pullOutT = 0;
      this.pl.policeInterceptMsg = '';
      this.toast('Police response disabled (Free Roam).', 2.6);
    } else {
      this.toast('Police response active.', 2.6);
    }
    this.emitHud(true);
  }

  public setTimeOfDay(hour: number) {
    const dayIdx = Math.floor(this.worldMinutes / 1440);
    this.worldMinutes = dayIdx * 1440 + Math.round(hour * 60);
    const clk = this.getClockInfo();
    this.toast(`Time set to ${clk.timeFormatted} (${clk.dayPhase}).`, 2.4);
    this.emitHud(true);
    if (this.world) this.render();
  }

  public spawnFreeRoamVehicle(modelKey: string) {
    const spec = VEHICLE_MODELS[modelKey];
    if (!spec) return;
    if (this.activeInterior) {
      this.toast('Step outside to spawn a vehicle.', 2.4);
      return;
    }
    if (spec.isBoat) {
      // Place boat at nearest Marina pier or nearby river/coast water!
      const marina = this.world.locPos.marina || { x: this.pl.x, y: this.pl.y };
      const bx = marina.x + 120;
      const by = marina.y + 40;
      const boat = this.makeVehicle(bx, by, 0, 'civ', 'none', spec.col, modelKey);
      boat.nitro = 100;
      this.cars.push(boat);
      this.pl.car = boat;
      boat.drv = 'player';
      this.pl.x = boat.x;
      this.pl.y = boat.y;
      this.cam.x = boat.x;
      this.cam.y = boat.y;
      sound.play('win');
      this.toast(`Launched ${spec.name} on the water!`, 2.8);
      this.emitHud(true);
      return;
    }
    const sx = this.pl.x + Math.cos(this.pl.a) * 56;
    const sy = this.pl.y + Math.sin(this.pl.a) * 56;
    const v = this.makeVehicle(sx, sy, 0, 'civ', 'none', spec.col, modelKey);
    v.a = this.pl.a;
    v.mods = { eng: 2, nitro: 2, arm: 1, tire: 2, susp: 1, brk: 2, spoiler: 1, neon: 0, exhaust: 1, tint: 1, plate: 'ROAM' };
    v.nitro = 100;
    worldCollide(this.world, v, v.r);
    this.cars.push(v);
    sound.play('cp');
    this.toast(`Delivered ${spec.name} right beside you! Press [E] to drive.`, 2.8);
    this.emitHud(true);
  }

  public teleportFreeRoam(destId: string) {
    let tx = this.world.startPos.x;
    let ty = this.world.startPos.y;
    let label = 'Veyra City';

    if (destId === 'forest_north') {
      tx = 32 * P + P * 0.5;
      ty = 18 * P + P * 0.5;
      label = 'Whispering Pines Forest';
    } else if (destId === 'river_valley') {
      // Place Arin right on the scenic mossy west bank directly overlooking Silverbrook River!
      const rj = 48;
      const rc = riverCenterCol(rj);
      const bankCell = this.world.blocks[(rc - 1) * NY + rj];
      if (bankCell && !bankCell.water && !bankCell.river) {
        tx = rc * P - 24;
        ty = rj * P + P * 0.5;
      } else {
        tx = (rc - 1) * P + P * 0.65;
        ty = rj * P + P * 0.5;
      }
      this.pl.a = 0; // Face East straight across the sparkling river!
      label = 'Silverbrook River Valley';
    } else if (destId === 'pond_emerald') {
      const pn = this.world.ponds[0];
      if (pn) {
        tx = pn.x;
        ty = pn.y + pn.ry + 18;
        this.pl.a = -Math.PI / 2; // Face North directly toward the pond shoreline!
        label = pn.name;
      }
    } else if (this.world.locPos[destId]) {
      tx = this.world.locPos[destId].x;
      ty = this.world.locPos[destId].y + 42;
      const poi = this.world.pois.find((p) => p.id === destId);
      label = poi?.name || destId;
    }

    if (this.activeInterior) this.exitInterior();
    if (this.pl.car) {
      this.pl.car.drv = 'none';
      this.pl.car = null;
    }
    this.pl.x = tx;
    this.pl.y = ty;
    this.pl.elevated = false;
    this.pl.inPond = false;
    this.pl.wet = 0;
    this.pl.wetPrintDist = 0;
    this.wetPrints = [];
    worldCollide(this.world, this.pl, 8);
    this.cam.x = this.pl.x;
    this.cam.y = this.pl.y;
    this.animals = [];
    this.seedInitialAnimals();
    sound.play('cp');
    this.toast(`Explored to ${label}.`, 2.6);
    this.emitHud(true);
    this.render();
  }

  public grantFreeRoamCash(amount: number) {
    this.pl.cash += amount;
    sound.play('win');
    this.floatText(this.pl.x, this.pl.y - 24, `+$${amount.toLocaleString()}`, '#4ade80');
    this.emitHud(true);
  }

  public fullRestoreAndRepair() {
    this.pl.hp = 100;
    this.pl.armor = this.pl.maxArmor;
    this.pl.hunger = 100;
    this.pl.kits = 5;
    this.pl.jerrycans = 3;
    if (this.pl.car) {
      this.pl.car.hp = this.pl.car.maxhp;
      this.pl.car.fuel = this.pl.car.maxFuel;
      this.pl.car.nitro = 100;
    }
    sound.play('win');
    this.toast('Full health, armor, kits & vehicle restored!', 2.6);
    this.emitHud(true);
  }

  public returnToTitle() {
    this.saveGame();
    this.closeModal();
    this.mode = 'title';
    document.body.dataset.state = 'title';
    this.emitHud(true);
  }

  public setMode(m: GameMode) {
    this.mode = m;
    if (m === 'play') document.body.dataset.state = 'playing';
    else if (m === 'menu' || m === 'map' || m === 'phone' || m === 'paper' || m === 'dlg' || m === 'shop' || m === 'choice') {
      document.body.dataset.state = 'paused';
      this.clearInputs();
    } else if (m === 'ending') {
      document.body.dataset.state = 'gameover';
      this.clearInputs();
    } else {
      document.body.dataset.state = 'title';
    }
    this.emitHud(true);
  }

  public closeModal() {
    const prev = this.modalPayload;
    this.modalPayload = { kind: 'none' };
    this.onModalChange(this.modalPayload);
    if (this.mode !== 'title') this.setMode('play');
    if (prev.onComplete) prev.onComplete();
  }

  public openMenu() {
    if (this.mode === 'title') return;
    this.setMode('menu');
  }

  public openPhone(initialTab: 'messages' | 'contacts' | 'browser' | 'status' | 'guide' = 'messages', browserQuery?: string) {
    if (this.mode === 'title') return;
    this.phoneInitialTab = initialTab;
    if (browserQuery !== undefined) this.phoneBrowserQuery = browserQuery;
    sound.play('phone');
    for (const m of this.messages) m.read = true;
    this.setMode('phone');
    this.onPhoneUpdate();
  }

  public openPhoneBrowser(query = 'boat') {
    this.openPhone('browser', query);
  }

  public openMap(fitFullWorld = true) {
    if (this.mode === 'title') return;
    if (fitFullWorld) {
      this.mapView.cx = WORLD_W / 2;
      this.mapView.cy = WORLD_H / 2;
      this.mapView.zoom = 0.96;
    } else {
      this.mapView.cx = this.pl.x;
      this.mapView.cy = this.pl.y;
    }
    this.setMode('map');
  }

  public pushPhoneMessage(fromId: string, fromName: string, text: string, incoming: boolean, missionTag?: string) {
    const ts = formatGameClock(this.worldMinutes);
    this.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fromId,
      fromName,
      text,
      timestamp: ts,
      read: !incoming || this.mode === 'phone',
      incoming,
      missionTag
    });
    if (incoming) sound.play('phone');
    this.onPhoneUpdate();
    this.emitHud(true);
  }

  public sendPhoneReport(contactId: string) {
    const step = this.pendingPhoneStep;
    const ch = CHAR_BY_ID[contactId];
    if (!ch) return;

    if (step && step.t === 'phone' && step.reportTo === contactId) {
      this.pushPhoneMessage('arin', 'Arin Vale', step.reportText || 'Reporting in with new evidence.', false, this.activeMission?.def.id);
      if (step.revealChars?.length) this.revealCharsWithNotice(step.revealChars);
      const reply = step.reportReply || 'Copy that. Stay sharp and move to the next lead.';
      this.pushPhoneMessage(contactId, ch.name, reply, true, this.activeMission?.def.id);
      this.pendingPhoneStep = null;
      this.toast(`Reported to ${ch.name}! New objective active.`, 3.6);
      sound.play('cp');
      this.advanceMissionStep();
      this.saveGame();
      this.onPhoneUpdate();
      return;
    }

    // Ambient check-in replies for revealed contacts
    this.pushPhoneMessage('arin', 'Arin Vale', `Checking in, ${ch.shortName}. Any word on the streets?`, false);
    const ambient: Record<string, string> = {
      mira: 'Shop lights are on, Arin. Come by Vale Repairs if you need rest or a fresh look at the board.',
      niko: 'Police scanner is hot tonight. Bring me anything stamped on paper—digital feeds can’t be trusted.',
      leena: 'Signal relays are running ragged across Central Line. Watch the tunnel access points.',
      mack: 'Redhook is quiet as long as Kade’s cruisers stay north of the bridge.',
      juno: 'Swing by the garage anytime—I’ve got fresh bikes, armor plates, and clean tags ready.',
      isha: 'Eastbank families are holding steady. Let me know the second you pull anything from the Archive.',
      rook: 'Keep calls short. Internal Affairs is watching Precinct switchboards.',
      sana: 'Clinic doors stay unlocked all night if you take a hit.',
      omar: 'Pier cranes are standing by. Call when you need the harbour moving.'
    };
    this.pushPhoneMessage(
      contactId,
      ch.name,
      ambient[contactId] || 'Keep your head down and stick to the mission lead.',
      true
    );
    this.onPhoneUpdate();
  }

  public initiateContactCall(contactId: string): PhoneCallOutcome {
    this.contactCallCount++;
    const ch = CHAR_BY_ID[contactId];
    const hasPendingMainReport = !!(
      this.pendingPhoneStep &&
      this.pendingPhoneStep.t === 'phone' &&
      this.pendingPhoneStep.reportTo === contactId
    );
    const completedSidesMap: Record<string, boolean> = {};
    for (const id of this.story.completedSideMissions) completedSidesMap[id] = true;

    const outcome = resolveContactPhoneCall({
      contactId,
      story: this.story,
      activeMission: this.activeMission?.def || MISSIONS[this.story.ch] || null,
      pendingReportTo: hasPendingMainReport ? contactId : null,
      completedSides: completedSidesMap,
      callCount: this.contactCallCount
    });

    if (hasPendingMainReport && outcome.answered) {
      const reply = this.pendingPhoneStep?.reportReply || outcome.replyText;
      this.sendPhoneReport(contactId);
      outcome.statusLabel = 'CONNECTED · MISSION REPORT';
      outcome.replyText = reply;
    } else if (ch) {
      this.pushPhoneMessage('arin', 'Arin Vale', `Calling ${ch.shortName}...`, false);
      this.pushPhoneMessage(
        contactId,
        ch.name,
        outcome.answered ? outcome.replyText : `[${outcome.statusLabel}] ${outcome.replyText}`,
        true
      );
    }
    sound.play(outcome.answered ? 'phone' : 'bad');
    this.onPhoneUpdate();
    this.emitHud(true);
    return outcome;
  }

  public startSideMissionById(sideId: string) {
    const def = SIDE_MISSIONS.find((s) => s.id === sideId);
    if (!def) return;
    this.startSideMission(def);
    this.setMode('play');
  }

  public requestVehicleDrop(modelKey: string) {
    if (this.activeInterior) {
      this.toast('Step outside to the street before calling a drop.');
      return;
    }
    const M = VEHICLE_MODELS[modelKey];
    if (!M) return;
    if (!this.pl.fleet[modelKey] && modelKey !== 'scrambler' && modelKey !== 'mako') {
      this.toast(`Buy and save ${M.name} at Juno's Garage first.`);
      return;
    }
    const spX = this.pl.x + Math.cos(this.pl.a) * 58;
    const spY = this.pl.y + Math.sin(this.pl.a) * 58;
    const v = this.makeVehicle(spX, spY, 1, 'civ', 'none', this.pl.fleetCol[modelKey] || M.col, modelKey);
    if (this.pl.fleet[modelKey]) {
      v.mods = { ...this.pl.fleet[modelKey] };
      this.applyVehicleMods(v);
      v.hp = v.maxhp;
    }
    v.owned = true;
    worldCollide(this.world, v, v.r + 4);
    this.cars.push(v);
    this.toast(`${M.name} delivered nearby!`);
    sound.play('buy');
    this.setMode('play');
  }

  public setWaypointToLocation(locId: string) {
    const pos = this.world.locPos[locId];
    if (!pos) return;
    this.wp = { x: pos.x, y: pos.y };
    this.recomputeGpsRoute();
    this.toast(`GPS Route locked: ${this.world.locName[locId] || locId}`);
    sound.play('cp');
    this.setMode('play');
  }

  public setWaypointToCoords(x: number, y: number, label: string) {
    this.wp = { x, y };
    this.recomputeGpsRoute();
    this.toast(`GPS Route locked: ${label}`, 3.0);
    sound.play('cp');
    this.setMode('play');
    this.emitHud(true);
  }

  private findNearestNavigableWater(cx: number, cy: number) {
    return findNearestShoreMooring(this.world, cx, cy);
  }

  public summonMyCar() {
    if (this.mode === 'title') return;
    if (this.activeInterior) {
      this.toast('Step outside first to summon your car to the curb.', 2.6);
      return;
    }
    const modelKey =
      this.carRental?.modelKey ||
      Object.keys(this.pl.fleet).find((k) => !VEHICLE_MODELS[k]?.isBoat) ||
      'mako';
    const M = VEHICLE_MODELS[modelKey] || VEHICLE_MODELS.mako;

    // Locate clear street curb right beside Arin
    let spX = this.pl.x + 68;
    let spY = this.pl.y + 18;
    for (const [ox, oy] of [
      [74, 18],
      [-74, 18],
      [0, 76],
      [0, -76],
      [110, 44],
      [-110, -44]
    ]) {
      const tx = clamp(this.pl.x + ox, 120, WORLD_W - 120);
      const ty = clamp(this.pl.y + oy, 120, WORLD_H - 120);
      if (!isSolidPoint(this.world, tx, ty) && !isWaterPoint(this.world, tx, ty)) {
        spX = tx;
        spY = ty;
        break;
      }
    }

    let car = this.myCarUid ? this.cars.find((c) => c.uid === this.myCarUid && !VEHICLE_MODELS[c.m]?.isBoat) : undefined;
    if (car && car !== this.pl.car) {
      car.x = spX;
      car.y = spY;
      car.v = 0;
      car.drv = 'none';
      car.elevated = false;
      car.hp = Math.max(car.hp, car.maxhp * 0.85);
      car.fuel = Math.max(car.fuel, car.maxFuel * 0.65);
      worldCollide(this.world, car, car.r + 4);
    } else if (!car) {
      car = this.makeVehicle(spX, spY, 0, 'civ', 'none', this.pl.fleetCol[modelKey] || M.col, modelKey);
      if (this.pl.fleet[modelKey]) {
        car.mods = { ...this.pl.fleet[modelKey] };
        this.applyVehicleMods(car);
        car.hp = car.maxhp;
      }
      car.owned = true;
      worldCollide(this.world, car, car.r + 4);
      this.cars.push(car);
      this.myCarUid = car.uid;
    }

    this.wp = { x: car.x, y: car.y };
    this.recomputeGpsRoute();
    this.floatText(car.x, car.y - 26, `MY CAR · ${M.name.toUpperCase()}`, '#38bdf8');
    this.toast(`My Car (${M.name}) delivered right beside you! Press [E] to drive.`, 3.2);
    sound.play('buy');
    this.setMode('play');
    this.emitHud(true);
  }

  public summonMyBoat() {
    if (this.mode === 'title') return;
    if (this.activeInterior) {
      this.toast('Step outside first to launch or locate your boat.', 2.6);
      return;
    }
    const modelKey = this.boatRental?.modelKey || this.ownedBoats[0] || 'skiff';
    const M = VEHICLE_MODELS[modelKey] || VEHICLE_MODELS.skiff;
    const spot = this.findNearestNavigableWater(this.pl.x, this.pl.y);

    let boat = this.myBoatUid ? this.cars.find((c) => c.uid === this.myBoatUid && VEHICLE_MODELS[c.m]?.isBoat) : undefined;
    if (boat && boat !== this.pl.car) {
      boat.x = spot.boatX;
      boat.y = spot.boatY;
      boat.a = spot.boatAngle;
      boat.v = 0;
      boat.drv = 'none';
      boat.hp = Math.max(boat.hp, boat.maxhp * 0.9);
      boat.fuel = Math.max(boat.fuel, boat.maxFuel * 0.75);
      boatCollide(this.world, boat, boat.r);
    } else if (!boat) {
      boat = this.makeVehicle(spot.boatX, spot.boatY, spot.boatAngle, 'boat', 'none', M.col, modelKey);
      boat.owned = true;
      boatCollide(this.world, boat, boat.r);
      this.cars.push(boat);
      this.myBoatUid = boat.uid;
    }

    // Route GPS straight to the walkable shoreline beach/bank right beside the moored boat!
    this.wp = { x: spot.shoreX, y: spot.shoreY };
    this.recomputeGpsRoute();
    const distM = Math.round(Math.hypot(spot.shoreX - this.pl.x, spot.shoreY - this.pl.y) / 3.4);
    this.floatText(boat.x, boat.y - 26, `MY BOAT · ${M.name.toUpperCase()}`, '#22d3ee');
    this.toast(
      distM <= 35
        ? `My Boat (${M.name}) moored right at the shoreline! Walk to the water's edge and press [E].`
        : `My Boat (${M.name}) moored at the nearest shore (${distM}m)! Follow GPS to the bank and press [E].`,
      3.8
    );
    sound.play('cp');
    this.setMode('play');
    this.emitHud(true);
  }

  public rentVehicleFromBrowser(kind: 'car' | 'boat', modelKey: string, hours: number): boolean {
    const offers = kind === 'boat' ? BOAT_RENTAL_OFFERS : CAR_RENTAL_OFFERS;
    const offer = offers.find((o) => o.modelKey === modelKey);
    const M = VEHICLE_MODELS[modelKey];
    if (!offer || !M) return false;
    const cost = hours >= 3 ? offer.threeHourRate : offer.hourlyRate * Math.max(1, hours);
    if (this.pl.cash < cost) {
      this.toast(`Need $${cost.toLocaleString()} to rent ${M.name} for ${hours}h.`, 2.8);
      sound.play('alert');
      return false;
    }
    this.pl.cash -= cost;
    const info: ActiveRentalInfo = {
      modelKey,
      name: M.name,
      hourlyRate: offer.hourlyRate,
      hoursTotal: hours,
      expiresAtMin: this.worldMinutes + hours * 60
    };
    if (kind === 'boat') {
      this.boatRental = info;
      const spot = this.findNearestNavigableWater(this.pl.x, this.pl.y);
      const boat = this.makeVehicle(spot.boatX, spot.boatY, spot.boatAngle, 'boat', 'none', M.col, modelKey);
      boat.owned = true;
      boatCollide(this.world, boat, boat.r);
      this.cars.push(boat);
      this.myBoatUid = boat.uid;
      this.wp = { x: spot.shoreX, y: spot.shoreY };
      this.recomputeGpsRoute();
      this.toast(`Rented ${M.name} for ${hours}h (-$${cost})! Moored at the nearest shoreline — GPS locked.`, 3.8);
    } else {
      this.carRental = info;
      this.myCarUid = null;
      this.summonMyCar();
      this.toast(`Rented ${M.name} for ${hours}h (-$${cost})! Delivered curbside.`, 3.6);
    }
    sound.play('buy');
    this.saveGame();
    this.onPhoneUpdate();
    this.emitHud(true);
    return true;
  }

  public buyVehicleFromBrowser(kind: 'car' | 'boat', modelKey: string): boolean {
    const M = VEHICLE_MODELS[modelKey];
    if (!M) return false;
    const price = M.price;
    if (this.pl.cash < price) {
      this.toast(`Need $${price.toLocaleString()} to buy ${M.name}.`, 2.8);
      sound.play('alert');
      return false;
    }
    this.pl.cash -= price;
    if (kind === 'boat') {
      if (!this.ownedBoats.includes(modelKey)) this.ownedBoats.unshift(modelKey);
      this.boatRental = null;
      const spot = this.findNearestNavigableWater(this.pl.x, this.pl.y);
      const boat = this.makeVehicle(spot.boatX, spot.boatY, spot.boatAngle, 'boat', 'none', M.col, modelKey);
      boat.owned = true;
      boatCollide(this.world, boat, boat.r);
      this.cars.push(boat);
      this.myBoatUid = boat.uid;
      this.wp = { x: spot.shoreX, y: spot.shoreY };
      this.recomputeGpsRoute();
      this.toast(`Purchased ${M.name} (-$${price.toLocaleString()})! Moored right at the shoreline — GPS locked.`, 4.0);
    } else {
      this.pl.fleet[modelKey] = { eng: 0, arm: 0, tire: 0, brk: 0, tint: 0, plate: 'VEYRA' };
      this.pl.fleetCol[modelKey] = M.col;
      this.carRental = null;
      this.myCarUid = null;
      this.summonMyCar();
      this.toast(`Purchased ${M.name} (-$${price.toLocaleString()})! Added to My Car fleet.`, 4.0);
    }
    sound.play('win');
    this.saveGame();
    this.onPhoneUpdate();
    this.emitHud(true);
    return true;
  }

  public getBrowserContext(): BrowserSearchContext {
    const myCar = this.myCarUid ? this.cars.find((c) => c.uid === this.myCarUid) : null;
    const myBoat = this.myBoatUid ? this.cars.find((c) => c.uid === this.myBoatUid) : null;
    return {
      playerX: this.pl.x,
      playerY: this.pl.y,
      cash: Math.round(this.pl.cash),
      worldMinutes: this.worldMinutes,
      pois: this.world.pois,
      ponds: this.world.ponds,
      ownedCars: Object.keys(this.pl.fleet).filter((k) => !VEHICLE_MODELS[k]?.isBoat),
      ownedBoats: this.ownedBoats,
      carRental: this.carRental,
      boatRental: this.boatRental,
      myCarPos: myCar ? { x: myCar.x, y: myCar.y, name: VEHICLE_MODELS[myCar.m]?.name || myCar.m } : null,
      myBoatPos: myBoat ? { x: myBoat.x, y: myBoat.y, name: VEHICLE_MODELS[myBoat.m]?.name || myBoat.m } : null
    };
  }

  public applyDialogueChoiceRep(repDelta?: Partial<Record<string, number>>) {
    if (!repDelta) return;
    for (const [k, delta] of Object.entries(repDelta)) {
      if (typeof delta === 'number' && k in this.story.rep) {
        this.story.rep[k] = clamp((this.story.rep[k] || 0) + delta, -5, 10);
      }
    }
    this.saveGame();
  }

  private revealCharsWithNotice(ids: string[]) {
    const added = revealCharacterIds(this.story, ids);
    for (const id of added) {
      const ch = CHAR_BY_ID[id];
      if (ch) {
        this.toast(`New Contact: ${ch.name}`, 3.2);
      }
    }
  }

  /* ---------- Missions (No Chapter-Start Popups + Checkpoint Retry) ---------- */
  public startMission(def: MissionDef, isStory = true) {
    this.clearMissionEntities();
    this.activeMission = {
      def,
      isStory,
      stepIndex: -1,
      checkpointStepIndex: 0,
      kills: 0,
      needKills: 0,
      timeLeft: 0,
      attempts: 0,
      hiddenFoundThisRun: false
    };
    this.revealCharsWithNotice([def.who]);
    this.setupHiddenCheckpointForMission(def);
    this.advanceMissionStep();
    const firstStep = def.steps[0];
    this.pushSpeechBubble(
      this.pl.x,
      this.pl.y,
      `EP. ${def.num} · ${def.title}`,
      firstStep?.text || def.summary,
      '#fbbf24',
      4.6,
      -999,
      false
    );
    this.emitHud(true);
  }

  public failActiveMission(reason: string) {
    if (!this.activeMission) return;
    if (this.pl.car) {
      this.pl.car.drv = 'none';
      this.pl.car = null;
    }
    this.pl.heat = 0;
    this.pl.bust = 0;
    this.pl.pullOutT = 0;
    this.pl.st = 'play';
    this.clearInputs();
    sound.play('bad');

    const cpIdx = this.activeMission.checkpointStepIndex;
    const cpStep = this.activeMission.def.steps[cpIdx] || this.getCurrentStep();
    this.modalPayload = {
      kind: 'mission_failed',
      title: 'MISSION FAILED',
      failInfo: {
        reason,
        missionTitle: this.activeMission.def.title,
        stepIndex: Math.min(this.activeMission.def.steps.length, cpIdx + 1),
        stepTotal: this.activeMission.def.steps.length,
        stepText: cpStep?.text || this.activeMission.def.title,
        checkpointIndex: cpIdx
      }
    };
    this.setMode('dlg');
    this.onModalChange(this.modalPayload);
    this.emitHud(true);
  }

  public exitActiveMission() {
    this.clearMissionEntities();
    this.activeMission = null;
    this.modalPayload = { kind: 'none' };
    this.onModalChange(this.modalPayload);
    this.pl.hp = 100;
    this.pl.heat = 0;
    this.pl.bust = 0;
    this.pl.st = 'play';
    this.setMode('play');
    this.toast('Mission exited. Open Menu → Missions anytime to resume.', 3.2);
    this.recomputeGpsRoute();
    this.emitHud(true);
  }

  public restartCurrentMission(fullRestart = false) {
    if (!this.activeMission) return;
    this.clearMissionEntities();

    // Clear modal and police chasers cleanly, restore health/armor/ammo like GTA checkpoint retry
    this.modalPayload = { kind: 'none' };
    this.onModalChange(this.modalPayload);
    for (let i = this.cars.length - 1; i >= 0; i--) {
      if ((this.cars[i].kind === 'cop' || this.cars[i].kind === 'mil') && this.cars[i].drv === 'ai') {
        this.cars.splice(i, 1);
      }
    }
    for (let i = this.peds.length - 1; i >= 0; i--) {
      if (this.peds[i].st === 'officer' && this.peds[i].life < 500) this.peds.splice(i, 1);
    }
    this.pl.hp = 100;
    this.pl.armor = Math.max(this.pl.armor, 25);
    this.pl.hunger = Math.max(this.pl.hunger, 65);
    this.pl.ammo.pistol = Math.max(this.pl.ammo.pistol || 0, 30);
    this.pl.heat = 0;
    this.pl.bust = 0;
    this.pl.pullOutT = 0;
    this.pl.st = 'play';
    this.setMode('play');

    if (fullRestart) {
      if (this.activeInterior) this.exitInterior();
      this.activeMission = restartActiveMissionFromStart(this.activeMission);
      this.activeMission.stepIndex = -1;
      this.setupHiddenCheckpointForMission(this.activeMission.def);
      this.advanceMissionStep();
      this.toast(`Restarted Episode ${this.activeMission.def.num} from Step 1`, 3.2);
      this.recomputeGpsRoute();
      this.emitHud(true);
      return;
    }

    // GTA-style Checkpoint Retry (DEFAULT): keeps all earlier steps done, resets failed step (e.g. 0/15 kills)!
    const cpState = restartActiveMissionAtCheckpoint(this.activeMission);
    const cpIdx = cpState.checkpointStepIndex;
    const cpStep = cpState.def.steps[cpIdx];
    this.activeMission = cpState;

    if (cpStep) {
      if (this.activeInterior) this.exitInterior();
      const locKey =
        (cpStep.t === 'chase' && cpStep.chase?.startLocId) ||
        cpStep.locId ||
        cpStep.interiorId ||
        'mira';
      const anchor = this.world.locPos[locKey] || this.world.startPos;
      this.pl.x = clamp(anchor.x + 28, 120, WORLD_W - 120);
      this.pl.y = clamp(anchor.y + 42, 120, WORLD_H - 120);
      worldCollide(this.world, this.pl, 8);
      this.cam.x = this.pl.x;
      this.cam.y = this.pl.y;

      if (cpStep.t === 'chase' || cpStep.t === 'drive' || cpStep.t === 'escape') {
        const rideModel = cpStep.t === 'chase' && cpStep.chase?.mode === 'bike' ? 'scrambler' : 'mako';
        const ride = this.makeVehicle(this.pl.x + 36, this.pl.y + 20, 0, 'civ', 'none', '#f59e0b', rideModel);
        worldCollide(this.world, ride, ride.r + 4);
        this.cars.push(ride);
      }
    }

    this.activeMission.stepIndex = cpIdx - 1;
    this.setupHiddenCheckpointForMission(this.activeMission.def);
    this.advanceMissionStep();
    this.toast(`Checkpoint Retry: ${cpStep?.text || this.activeMission.def.title}`, 3.6);
    this.recomputeGpsRoute();
    this.emitHud(true);
  }

  private setupHiddenCheckpointForMission(def: MissionDef) {
    const hc = def.hiddenCheckpoint;
    if (!hc || this.story.foundCheckpoints.includes(hc.id)) {
      this.activeHiddenCp = null;
      return;
    }
    if (hc.inInterior) {
      this.activeHiddenCp = {
        id: hc.id,
        x: hc.ix ?? 160,
        y: hc.iy ?? 160,
        interiorId: hc.locId
      };
    } else {
      const base = this.world.locPos[hc.locId] || this.world.startPos;
      const pt = { x: base.x + (hc.wxOffset ?? 120), y: base.y + (hc.wyOffset ?? 90) };
      worldCollide(this.world, pt, 12);
      this.activeHiddenCp = { id: hc.id, x: pt.x, y: pt.y };
    }
  }

  private clearMissionEntities() {
    for (let i = this.peds.length - 1; i >= 0; i--) {
      if (
        this.peds[i].st === 'thug' ||
        this.peds[i].st === 'storyNpc' ||
        this.peds[i].st === 'storyExit' ||
        this.peds[i].st === 'suspect'
      ) {
        this.peds.splice(i, 1);
      }
    }
    for (let i = this.interiorPeds.length - 1; i >= 0; i--) {
      if (
        this.interiorPeds[i].st === 'storyNpc' ||
        this.interiorPeds[i].st === 'storyExit' ||
        this.interiorPeds[i].st === 'thug'
      ) {
        this.interiorPeds.splice(i, 1);
      }
    }
    if (this.chase?.veh) {
      const idx = this.cars.indexOf(this.chase.veh);
      if (idx >= 0) this.cars.splice(idx, 1);
    }
    this.chase = null;
    this.missionCar = null;
    this.activePaperNode = null;
    this.activeStoryNpc = null;
    this.pendingPhoneStep = null;
    this.cinematicFocus = null;
  }

  public getCurrentStep(): MissionStep | null {
    if (!this.activeMission) return null;
    return this.activeMission.def.steps[this.activeMission.stepIndex] ?? null;
  }

  private advanceMissionStep() {
    const m = this.activeMission;
    if (!m) return;

    // Keep finished story NPC alive so they play a natural post-talk scene instead of vanishing!
    const finishedStoryNpc = this.activeStoryNpc;
    this.activePaperNode = null;
    this.activeStoryNpc = null;
    this.pendingPhoneStep = null;
    for (let i = this.peds.length - 1; i >= 0; i--) {
      if (this.peds[i].st === 'storyNpc' && this.peds[i] !== finishedStoryNpc) {
        this.peds.splice(i, 1);
      }
    }
    for (let i = this.interiorPeds.length - 1; i >= 0; i--) {
      if (this.interiorPeds[i].st === 'storyNpc' && this.interiorPeds[i] !== finishedStoryNpc) {
        this.interiorPeds.splice(i, 1);
      }
    }

    m.stepIndex++;
    const st = m.def.steps[m.stepIndex];
    if (!st) {
      this.completeMission();
      return;
    }

    // Lock checkpoint at every reached step so failing NEVER sends the player back to prior talk/dialogue steps!
    if (m.stepIndex > m.checkpointStepIndex) {
      m.checkpointStepIndex = m.stepIndex;
    }

    m.kills = 0;
    m.needKills = 0;
    m.timeLeft = st.time ?? 0;

    if (st.heat && this.pl.heat < st.heat) this.pl.heat = st.heat;

    if (st.t === 'enter') {
      // If player is ALREADY inside the required interior, advance immediately!
      if (this.activeInterior && st.interiorId && this.activeInterior.id === st.interiorId) {
        this.advanceMissionStep();
        return;
      }
    } else if (st.t === 'talk') {
      this.spawnStoryNpcForStep(st);
    } else if (st.t === 'paper') {
      this.spawnPaperForStep(st);
    } else if (st.t === 'phone') {
      this.pendingPhoneStep = st;
      if (st.revealChars?.length) this.revealCharsWithNotice(st.revealChars);
      const target = CHAR_BY_ID[st.reportTo || 'mira'];
      this.toast(`Press T to open your Phone and report to ${target?.name || 'your contact'}!`, 4.5);
      sound.play('phone');
    } else if (st.t === 'chase') {
      this.startChaseStep(st);
    } else if (st.t === 'kill') {
      const n = st.n ?? 4;
      m.needKills = n + (st.boss ? 1 : 0);
      this.spawnHostileSquad(st.locId || 'ashline', n, !!st.boss, st.bossName);
    } else if (st.t === 'car') {
      const loc = this.world.locPos[st.locId || 'juno'] || this.world.startPos;
      const cell = this.world.locCell[st.locId || 'juno'];
      const sx = cell ? cell.i * P - 18 : loc.x - 42;
      const sy = loc.y + 34;
      const v = this.makeVehicle(sx, sy, 1, 'civ', 'none', undefined, st.vehicleModel || 'red');
      v.mission = true;
      worldCollide(this.world, v, v.r + 4);
      this.cars.push(v);
      this.missionCar = v;
    } else if (st.t === 'choice' && st.choiceKey) {
      const ch = CHOICES[st.choiceKey];
      if (ch) {
        this.modalPayload = {
          kind: 'choice',
          choiceKey: st.choiceKey,
          choice: ch,
          whoId: m.def.who,
          whoName: CHAR_BY_ID[m.def.who]?.name || 'Veyra'
        };
        this.setMode('choice');
        this.onModalChange(this.modalPayload);
      }
    } else if (st.t === 'ending') {
      this.completeMission();
      return;
    }

    if (finishedStoryNpc) {
      this.startPostTalkCharacterScene(finishedStoryNpc, st);
    }

    this.emitHud(true);
  }

  private startPostTalkCharacterScene(npc: Ped, nextStep?: MissionStep) {
    const ch = CHAR_BY_ID[npc.charId || ''];
    const cleanName = ch?.name || (npc.displayName || 'Contact').replace(/\s*\[E\]\s*$/i, '');
    const indoor = Boolean(this.activeInterior && this.interiorPeds.includes(npc));
    const intr = indoor ? this.activeInterior : null;
    const sameInteriorNext = Boolean(
      intr && nextStep?.interiorId && nextStep.interiorId === intr.id
    );

    const plan = planPostTalkScene({
      charId: npc.charId || 'contact',
      indoor,
      interiorId: intr?.id,
      nextStepType: nextStep?.t,
      sameInteriorNext
    });

    npc.st = 'storyExit';
    npc.displayName = cleanName;
    npc.life = 99999;

    const waypoints: { x: number; y: number }[] = [];
    let initialPhase: NonNullable<Ped['storyScene']>['phase'] = 'pause';

    if (plan.kind === 'drop_and_exit' && intr) {
      if (this.activePaperNode && this.activePaperNode.interiorId === intr.id) {
        const px = clamp(this.activePaperNode.x - 24, 34, intr.w - 34);
        const py = clamp(this.activePaperNode.y + 10, 34, intr.h - 34);
        waypoints.push({ x: px, y: py });
      }
      waypoints.push({ x: intr.exitX, y: intr.exitY });
      initialPhase = 'to_drop';
    } else if (plan.kind === 'linger_work' && intr) {
      const stationX = clamp(npc.x + (npc.x > intr.w * 0.5 ? -44 : 44), 48, intr.w - 48);
      const stationY = clamp(npc.y - 24, 48, intr.h - 68);
      waypoints.push({ x: stationX, y: stationY });
      initialPhase = 'pause';
    } else if (plan.kind === 'walk_to_exit' && intr) {
      waypoints.push({ x: intr.exitX, y: intr.exitY });
      initialPhase = 'pause';
    } else {
      // Street departure: walk naturally down the block until strictly outside visible viewport
      const awayA = Math.atan2(npc.y - this.pl.y, npc.x - this.pl.x);
      const heading = Number.isFinite(awayA) ? awayA + rnd(-0.35, 0.35) : rnd(0, TAU);
      npc.a = heading;
      waypoints.push({
        x: clamp(npc.x + Math.cos(heading) * 900, 140, WORLD_W - 140),
        y: clamp(npc.y + Math.sin(heading) * 900, 140, WORLD_H - 140)
      });
      initialPhase = 'pause';
    }

    npc.storyScene = {
      kind: plan.kind,
      phase: initialPhase,
      timer: plan.pauseSeconds,
      waypoints,
      speed: plan.speed,
      partingLine: plan.partingLine,
      followUpLine: plan.followUpLine,
      spokeParting: false,
      dropSparksDone: false,
      homeX: npc.x,
      homeY: npc.y
    };

    // Immediate parting overhead speech balloon + brief non-blocking cinematic camera beat
    const bubbleCol = ch?.color || '#fbbf24';
    if (plan.kind !== 'drop_and_exit') {
      this.pushSpeechBubble(npc.x, npc.y, cleanName, plan.partingLine, bubbleCol, 4.2, npc.uid, false);
      npc.storyScene.spokeParting = true;
    } else {
      this.pushSpeechBubble(npc.x, npc.y, cleanName, 'Follow my eyes—dropping the proof right here.', bubbleCol, 2.8, npc.uid, false);
    }

    const focusX =
      plan.kind === 'drop_and_exit' && this.activePaperNode
        ? (npc.x + this.activePaperNode.x) * 0.5
        : npc.x;
    const focusY =
      plan.kind === 'drop_and_exit' && this.activePaperNode
        ? (npc.y + this.activePaperNode.y) * 0.5
        : npc.y;
    this.cinematicFocus = {
      x: focusX,
      y: focusY,
      t: plan.kind === 'drop_and_exit' ? 2.1 : 1.5,
      indoor
    };
  }

  private spawnStoryNpcForStep(st: MissionStep) {
    const ch = CHAR_BY_ID[st.charId || 'mira'] || CHARACTERS[1];
    const inInt = !!st.interiorId;
    let x = 380;
    let y = 260;

    if (inInt) {
      const def = getInteriorForPoi(st.interiorId!, 'loc', st.interiorId!);
      x = def.w * 0.5;
      y = def.h * 0.55;
      if (st.interiorId === 'northgate') {
        x = 240;
        y = 290;
      } else if (st.interiorId === 'police') {
        x = 460;
        y = 210;
      } else if (st.interiorId === 'archive') {
        x = 420;
        y = 280;
      } else if (st.interiorId === 'mira') {
        x = 380;
        y = 180;
      } else if (st.interiorId === 'juno') {
        x = 420;
        y = 295;
      } else if (st.interiorId === 'mack') {
        x = 500;
        y = 210;
      } else if (st.interiorId === 'lantern') {
        x = 410;
        y = 280;
      } else if (st.interiorId === 'broadcast') {
        x = 410;
        y = 285;
      }
    } else {
      const base = this.world.locPos[st.locId || 'civic'] || this.world.startPos;
      x = base.x - 16;
      y = base.y + 18;
      worldCollide(this.world, { x, y }, 10);
    }

    const npc: Ped = {
      uid: this.nextUid++,
      x,
      y,
      a: Math.PI / 2,
      st: 'storyNpc',
      col: ch.jacket,
      hairCol: ch.hair,
      pantsCol: '#1f2937',
      hat: ch.hat || 'none',
      t: 0,
      axis: 0,
      dir: 0,
      cd: 0,
      windup: 0,
      windupMax: 0,
      life: 99999,
      flee: 0,
      hp: 999,
      maxhp: 999,
      stride: 0,
      hitFlash: 0,
      koT: 0,
      koVx: 0,
      koVy: 0,
      charId: ch.id,
      displayName: `${ch.name} [E]`,
      gender: FEMALE_NAME_RE.test(ch.name) ? 'female' : 'male',
      hairStyle: FEMALE_NAME_RE.test(ch.name) ? 'long' : 'short',
      skirt: FEMALE_NAME_RE.test(ch.name) && ch.id !== 'juno',
      interiorOnly: inInt
    };

    this.activeStoryNpc = npc;
    if (inInt) {
      if (this.activeInterior && this.activeInterior.id === st.interiorId) {
        this.interiorPeds.push(npc);
      }
    } else {
      this.peds.push(npc);
    }
  }

  private spawnPaperForStep(st: MissionStep) {
    if (!st.paper) return;
    if (st.interiorId) {
      const def = getInteriorForPoi(st.interiorId, 'loc', st.interiorId);
      let x = def.w * 0.5;
      let y = 175;
      if (st.interiorId === 'northgate') {
        x = 460;
        y = 300;
      } else if (st.interiorId === 'police') {
        x = 670;
        y = 210;
      } else if (st.interiorId === 'helix') {
        x = 440;
        y = 200;
      } else if (st.interiorId === 'archive') {
        x = 420;
        y = 408;
      } else if (st.interiorId === 'military') {
        x = 450;
        y = 175;
      } else if (st.interiorId === 'meridian') {
        x = 430;
        y = 165;
      } else if (st.interiorId === 'mack') {
        x = 650;
        y = 165;
      }
      this.activePaperNode = { x, y, title: st.paper.title, interiorId: st.interiorId };
    } else {
      const base = this.world.locPos[st.locId || 'tunnel'] || this.world.startPos;
      const pt = { x: base.x - 22, y: base.y + 12 };
      worldCollide(this.world, pt, 10);
      this.activePaperNode = { x: pt.x, y: pt.y, title: st.paper.title };
    }
  }

  private startChaseStep(st: MissionStep) {
    if (!st.chase) return;
    if (this.activeInterior) this.exitInterior();

    const cfg = st.chase;
    const startBase = this.world.locPos[cfg.startLocId] || { x: this.pl.x, y: this.pl.y };
    const sx = clamp(startBase.x + 150, 120, WORLD_W - 120);
    const sy = clamp(startBase.y + 40, 120, WORLD_H - 120);

    // Ensure a fast pursuit bike/car is right near the player so the chase feels awesome immediately!
    if (!this.pl.car) {
      const rx = this.pl.x + 42;
      const ry = this.pl.y + 28;
      const ride = this.makeVehicle(rx, ry, 0, 'civ', 'none', '#e63946', cfg.mode === 'bike' ? 'volt' : 'red');
      worldCollide(this.world, ride, ride.r + 4);
      this.cars.push(ride);
    }

    if (cfg.mode === 'foot') {
      const p = this.spawnPed(sx, sy, 'suspect');
      p.hp = p.maxhp = cfg.hp;
      p.displayName = cfg.targetName;
      p.col = '#ef4444';
      this.chase = {
        active: true,
        targetName: cfg.targetName,
        mode: 'foot',
        veh: null,
        ped: p,
        maxDist: cfg.maxDist,
        dist: dist2(this.pl, p),
        hp: cfg.hp,
        maxHp: cfg.hp,
        flavor: cfg.flavor
      };
    } else {
      const roadX = Math.round(sx / P) * P;
      const roadY = Math.round(sy / P) * P;
      const v = this.makeVehicle(roadX, roadY, 0, 'chase', 'suspect', '#ef4444', cfg.vehicleModel || (cfg.mode === 'bike' ? 'scrambler' : 'asterion'));
      v.hp = v.maxhp = cfg.hp;
      v.v = cfg.speed * 0.7;
      this.cars.push(v);
      this.chase = {
        active: true,
        targetName: cfg.targetName,
        mode: cfg.mode === 'bike' ? 'bike' : 'car',
        veh: v,
        ped: null,
        maxDist: cfg.maxDist,
        dist: dist2(this.pl, v),
        hp: cfg.hp,
        maxHp: cfg.hp,
        flavor: cfg.flavor
      };
    }

    sound.play('alert');
    this.showBanner('PURSUIT STARTED', cfg.flavor, 'checkpoint', 3.0);
    this.toast(`CHASE: ${cfg.targetName} is fleeing! Stay close & stop them!`, 4.2);
  }

  private spawnHostileSquad(locId: string, count: number, hasBoss: boolean, bossName?: string) {
    const cell = this.world.locCell[locId];
    const center = cell ? { x: cell.i * P, y: cell.j * P } : this.world.locPos[locId] || this.world.startPos;
    const policies: EnemyPolicy[] = ['flanker', 'kiter', 'charger', 'sniper'];

    for (let i = 0; i < count + (hasBoss ? 1 : 0); i++) {
      const isBoss = hasBoss && i === count;
      const ang = (i / Math.max(1, count)) * TAU;
      const rad = isBoss ? 18 : 65 + (i % 3) * 38;
      const pt = { x: center.x + Math.cos(ang) * rad, y: center.y + Math.sin(ang) * rad };
      worldCollide(this.world, pt, 10);
      const p = this.spawnPed(pt.x, pt.y, 'thug');
      p.policy = isBoss ? 'charger' : policies[i % policies.length];
      p.hp = p.maxhp = isBoss ? 340 : p.policy === 'charger' ? 75 : p.policy === 'sniper' ? 45 : 55;
      p.col = isBoss ? '#eab308' : p.policy === 'sniper' ? '#334155' : p.policy === 'charger' ? '#991b1b' : '#b91c1c';
      p.hat = isBoss ? 'visor' : p.policy === 'sniper' ? 'beanie' : 'none';
      p.boss = isBoss;
      if (isBoss) p.displayName = bossName || 'Heavy Commander';
      p.cd = rnd(0.4, 1.1);
    }
  }

  private completeMission() {
    const m = this.activeMission;
    if (!m) return;
    const def = m.def;
    this.pl.cash += def.reward;
    this.floatText(this.pl.x, this.pl.y - 24, `+$${def.reward}`, '#fbbf24');
    sound.play('win');
    this.showBanner('MISSION PASSED', `+$${def.reward.toLocaleString('en-US')} · ${def.title}`, 'passed', 3.4);

    if (m.isStory) {
      if (!this.story.completedMissions.includes(def.id)) {
        this.story.completedMissions.push(def.id);
      }
      this.revealCharsWithNotice(def.revealChars);
      if (this.story.ch < def.num) this.story.ch = def.num;
      const isFinal = def.num >= MISSIONS.length;
      if (isFinal) {
        this.story.done = true;
        this.story.endKey = computeEndingKey(this.story);
      }

      this.clearMissionEntities();
      this.activeMission = null;
      this.saveGame();

      const whoCh = CHAR_BY_ID[def.who];
      // Note: NEVER uses the word "twist"!
      this.pushPhoneMessage(
        def.who,
        whoCh?.name || 'Mira Vale',
        `Episode ${def.num} complete: ${def.outcomeNote}`,
        true,
        def.id
      );

      if (isFinal) {
        this.openEndingModal();
      } else {
        // Seamlessly begin the next episode with zero blocking chapter-start popups!
        const nextDef = MISSIONS[this.story.ch];
        if (nextDef) {
          this.startMission(nextDef, true);
        }
      }
    } else {
      this.clearMissionEntities();
      this.activeMission = null;
      this.saveGame();
    }

    this.recomputeGpsRoute();
    this.emitHud(true);
  }

  public acceptNextMission(def?: MissionDef) {
    this.modalPayload = { kind: 'none' };
    this.onModalChange(this.modalPayload);
    this.setMode('play');
    if (def) {
      this.startMission(def, true);
    }
  }

  public pickChoiceOption(index: number) {
    if (this.modalPayload.kind !== 'choice' || !this.modalPayload.choice) return;
    const opt = this.modalPayload.choice.opts[index];
    if (!opt) return;
    const notes = applyChoiceEffects(this.story, opt.fx);
    this.say('Arin Vale', opt.label, 2.8);
    if (notes.length) this.toast(notes.join(' · '), 4.2);
    sound.play('pick');
    this.modalPayload = { kind: 'none' };
    this.onModalChange(this.modalPayload);
    this.setMode('play');
    this.advanceMissionStep();
    this.saveGame();
  }

  public openEndingModal() {
    const k = this.story.endKey || computeEndingKey(this.story);
    const e = ENDINGS[k] || ENDINGS.open;
    const evq = clamp(Math.round(this.story.ev + 4), 0, 16);
    let topFaction = 'Independent';
    let bestVal = -99;
    for (const [fk, fv] of Object.entries(this.story.rep)) {
      if (fv > bestVal) {
        bestVal = fv;
        topFaction = fk;
      }
    }
    this.modalPayload = {
      kind: 'ending',
      ending: { title: e.title, body: e.body, evq, civ: this.story.civ, topFaction }
    };
    this.setMode('ending');
    this.onModalChange(this.modalPayload);
  }

  /* ---------- Enter / Exit Building Interiors ---------- */
  private loadAlienCitadelFloor(floorNum: number) {
    const key = `alien_citadel_f${clamp(floorNum, 1, 5)}`;
    const def = INTERIORS[key] || INTERIORS.alien_citadel_f1;
    this.activeInterior = def;
    this.alienFloor = clamp(floorNum, 1, 5);
    this.pl.x = def.spawnX;
    this.pl.y = def.spawnY;
    this.pl.a = -Math.PI / 2;
    this.cam.x = def.w / 2;
    this.cam.y = def.h / 2;
    this.interiorPeds = [];

    if (!this.alienWaveCleared.has(this.alienFloor)) {
      const waveCount = 3 + this.alienFloor; // F1:4, F2:5, F3:6 (Vexis), F4:7, F5:8 (Apex Overlord Hyperion)
      for (let k = 0; k < waveCount; k++) {
        const isVexis = this.alienFloor === 3 && k === 0;
        const isHyperion = this.alienFloor === 5 && k === 0;
        const isBoss = isVexis || isHyperion;
        const ax = 150 + ((k + 0.5) / waveCount) * (def.w - 300);
        const ay = 190 + (k % 2) * 110;
        const bossHp = isHyperion ? 950 : isVexis ? 620 : 80 + this.alienFloor * 26;
        this.interiorPeds.push({
          uid: this.nextUid++,
          x: ax,
          y: ay,
          a: Math.PI / 2,
          st: 'alien',
          alienTier: isBoss ? 'overlord' : this.alienFloor >= 4 ? 'brute' : 'trooper',
          alienZone: 'floor',
          alienBossId: isHyperion ? 'hyperion' : isVexis ? 'vexis' : undefined,
          alienBossTitle: isHyperion ? 'Sanctum Apex Overlord' : isVexis ? 'Citadel Hive-Matriarch' : undefined,
          alienBossPhase: isBoss ? 1 : undefined,
          alienBossAbilityT: isBoss ? 2.4 : undefined,
          col: isHyperion ? '#1e1b4b' : isVexis ? '#3b0764' : '#0e7490',
          hairCol: '#0f172a',
          pantsCol: '#082f49',
          hat: 'visor',
          t: 0,
          axis: 0,
          dir: 0,
          cd: rnd(0.6, 1.3),
          windup: 0,
          windupMax: 0,
          life: 99999,
          flee: 0,
          hp: bossHp,
          maxhp: bossHp,
          stride: 0,
          hitFlash: 0,
          koT: 0,
          koVx: 0,
          koVy: 0,
          boss: isBoss,
          displayName: isHyperion ? 'APEX OVERLORD HYPERION' : isVexis ? 'HIVE-MATRIARCH VEXIS' : `Floor ${this.alienFloor} Alien`,
          interiorOnly: true
        });
      }
      this.showBanner(
        `CITADEL FLOOR ${this.alienFloor} / 5`,
        `Clear ${waveCount} Alien Wave Hostiles to unlock the Unique Relic Pedestal!`,
        'checkpoint',
        3.4
      );
    } else {
      this.toast(`Floor ${this.alienFloor} cleared — claim the pedestal or ascend the stairs!`, 2.8);
    }
    this.emitHud(true);
  }

  public enterBuilding(poi: Poi) {
    if (this.pl.car) {
      this.toast('Step out of your vehicle first (E) to enter the building.');
      return;
    }
    const def = getInteriorForPoi(poi.id, poi.type, poi.name);
    this.pl.outX = this.pl.x;
    this.pl.outY = this.pl.y;
    this.activeInterior = def;
    this.activeInteriorPoi = poi;
    this.metroAnim = null;

    if (poi.type === 'alien_citadel') {
      this.loadAlienCitadelFloor(1);
      sound.play('door');
      return;
    }

    this.alienFloor = 0;
    if (poi.type === 'tunnel') {
      const tun = this.world.tunnels.find((t) => t.id === poi.id);
      this.pl.x = tun ? tun.ix : def.spawnX;
      this.pl.y = tun ? tun.iy : def.spawnY;
    } else {
      this.pl.x = def.spawnX;
      this.pl.y = def.spawnY;
    }
    this.pl.a = -Math.PI / 2;
    this.cam.x = this.pl.x;
    this.cam.y = this.pl.y;

    if (!this.visitedInteriorIds.has(def.id)) {
      this.visitedInteriorIds.add(def.id);
      this.stats.interiorsVisited++;
    }

    // Build interior NPCs & armed security guards
    this.interiorPeds = [];
    this.interiorAlarmHacked = false;
    if (def.ambientNpcs) {
      for (const n of def.ambientNpcs) {
        const isGuard = !!n.isGuard;
        this.interiorPeds.push({
          uid: this.nextUid++,
          x: n.x,
          y: n.y,
          a: Math.PI / 2,
          st: isGuard ? 'guard' : 'walk',
          col: n.col,
          hairCol: '#1f2937',
          pantsCol: isGuard ? '#0f172a' : '#1e293b',
          hat: isGuard ? 'cap' : 'none',
          t: 0,
          axis: 0,
          dir: 0,
          cd: rnd(0.4, 0.9),
          windup: 0,
          windupMax: 0,
          life: 99999,
          flee: 0,
          hp: isGuard ? 65 : 999,
          maxhp: isGuard ? 65 : 999,
          stride: 0,
          hitFlash: 0,
          koT: 0,
          koVx: 0,
          koVy: 0,
          displayName: n.name,
          gender: FEMALE_NAME_RE.test(n.name) ? 'female' : 'male',
          hairStyle: FEMALE_NAME_RE.test(n.name) ? 'long' : 'short',
          skirt: FEMALE_NAME_RE.test(n.name),
          interiorOnly: true
        });
      }
    }

    // Underground Tunnels harbor 2 hidden Alien Scouts lurking in the deep east alcove!
    if (poi.type === 'tunnel') {
      for (let k = 0; k < 2; k++) {
        this.interiorPeds.push({
          uid: this.nextUid++,
          x: 1080 + k * 54,
          y: 260 + k * 70,
          a: Math.PI,
          st: 'alien',
          alienTier: 'guard',
          alienZone: 'hidden',
          col: '#0e7490',
          hairCol: '#0f172a',
          pantsCol: '#082f49',
          hat: 'visor',
          t: 0,
          axis: 0,
          dir: 0,
          cd: 1.0,
          windup: 0,
          windupMax: 0,
          life: 99999,
          flee: 0,
          hp: 90,
          maxhp: 90,
          stride: 0,
          hitFlash: 0,
          koT: 0,
          koVx: 0,
          koVy: 0,
          displayName: 'Hidden Tunnel Alien',
          interiorOnly: true
        });
      }
    }

    // Check if active mission step is 'enter' for this building
    const step = this.getCurrentStep();
    if (step && step.t === 'enter' && (step.interiorId === def.id || step.locId === poi.id)) {
      sound.play('cp');
      this.advanceMissionStep();
    } else if (step && step.t === 'talk' && step.interiorId === def.id && this.activeStoryNpc) {
      this.interiorPeds.push(this.activeStoryNpc);
    }

    sound.play('door');
    this.toast(`Entered: ${def.name}`, 2.6);
    this.emitHud(true);
  }

  public exitInterior() {
    if (!this.activeInterior) return;
    const name = this.activeInterior.name;
    this.activeInterior = null;
    this.activeInteriorPoi = null;
    this.interiorPeds = [];
    this.metroAnim = null;
    this.alienFloor = 0;
    this.pl.x = this.pl.outX;
    this.pl.y = this.pl.outY;
    this.pl.a = Math.PI / 2;
    this.cam.x = this.pl.x;
    this.cam.y = this.pl.y;
    sound.play('door');
    this.toast(`Stepped outside ${name}`, 2.2);
    this.emitHud(true);
  }

  private alertInteriorGuards() {
    let alerted = 0;
    for (const p of this.interiorPeds) {
      if (p.st === 'guard' && p.koT <= 0) {
        p.st = 'officer';
        p.cd = 0.55;
        alerted++;
      }
    }
    if (alerted > 0) {
      sound.play('alert');
      this.toast(`Interior security alerted! (${alerted} armed guards)`, 3.2);
    }
  }

  private findNearestInteractiveProp(maxExtraDist = 36): InteriorProp | null {
    if (!this.activeInterior) return null;
    let best: InteriorProp | null = null;
    let bd = 1e9;
    for (const pr of this.activeInterior.props) {
      if (!pr.action) continue;
      if (
        pr.id &&
        this.usedInteriorProps.has(pr.id) &&
        pr.action !== 'vending' &&
        pr.action !== 'armor_bench' &&
        pr.action !== 'rest_couch' &&
        pr.action !== 'dealer_desk' &&
        pr.action !== 'fuel_counter' &&
        pr.action !== 'metro_board' &&
        pr.action !== 'tunnel_ladder' &&
        pr.action !== 'garage_terminal' &&
        pr.action !== 'alien_stairs_up' &&
        pr.action !== 'interior_stairs'
      ) {
        continue;
      }
      const cx = pr.x + pr.w / 2;
      const cy = pr.y + pr.h / 2;
      const d = Math.hypot(this.pl.x - cx, this.pl.y - cy);
      const lim = Math.max(pr.w, pr.h) * 0.58 + maxExtraDist;
      if (d < lim && d < bd) {
        bd = d;
        best = pr;
      }
    }
    return best;
  }

  private triggerInteriorPropAction(pr: InteriorProp) {
    if (!pr.action || !this.activeInterior) return;
    const key = pr.id || `${this.activeInterior.id}_${pr.label}`;
    const act = pr.action;

    if (act === 'dealer_desk') {
      this.openPoiModal(this.activeInteriorPoi || { id: 'dealer', type: 'dealer', x: this.pl.outX, y: this.pl.outY, name: 'Veyra Auto Exchange', robT: 0, desc: 'Buy or sell rides.' });
      return;
    }
    if (act === 'fuel_counter') {
      this.openPoiModal(this.activeInteriorPoi || { id: 'fuel', type: 'fuel', x: this.pl.outX, y: this.pl.outY, name: 'Veyra Fuel Mart', robT: 0, desc: 'Refuel and buy jerrycans.' });
      return;
    }
    if (act === 'rest_couch') {
      if (this.time - this.couchAt < 25) {
        this.toast('You already rested a moment ago.');
        return;
      }
      this.couchAt = this.time;
      this.pl.hp = 100;
      this.pl.hunger = Math.max(this.pl.hunger, 65);
      this.worldMinutes += 6 * 60; // Sleep 6 hours (passes Day <-> Night!)
      const clk = this.getClockInfo();
      sound.play('pick');
      this.floatText(this.pl.x, this.pl.y - 24, '+6 HRS REST', '#5ee49b');
      this.toast(`Rested 6 hours — now Day ${clk.dayNumber}, ${clk.timeFormatted} (${clk.dayPhase}).`);
      this.saveGame();
      this.emitHud(true);
      return;
    }
    if (act === 'vending') {
      if (!this.spend(8)) return;
      this.pl.hunger = Math.min(100, this.pl.hunger + 30);
      this.pl.hp = Math.min(100, this.pl.hp + 15);
      sound.play('buy');
      this.floatText(this.pl.x, this.pl.y - 22, '+30 FOOD', '#ff9f43');
      this.toast('Grabbed hot coffee & snack ($8).');
      this.emitHud(true);
      return;
    }
    if (act === 'armor_bench') {
      if (this.pl.armor >= 100) {
        this.toast('Armor vest is already at 100%.');
        return;
      }
      if (!this.spend(120)) return;
      this.pl.armor = Math.min(100, this.pl.armor + 50);
      sound.play('buy');
      this.floatText(this.pl.x, this.pl.y - 22, '+50 ARMOR', '#38bdf8');
      this.toast(`Body armor plated to ${Math.round(this.pl.armor)}%!`);
      this.emitHud(true);
      return;
    }
    if (act === 'hack_terminal' || act === 'alarm_disable') {
      this.usedInteriorProps.add(key);
      this.interiorAlarmHacked = true;
      if (this.activeInterior.cameras) {
        for (const cam of this.activeInterior.cameras) cam.disabled = true;
      }
      const bonus = pr.lootCash ?? (act === 'alarm_disable' ? 180 : 140);
      this.pl.cash += bonus;
      sound.play('cp');
      this.floatText(this.pl.x, this.pl.y - 24, `SECURITY DISABLED +$${bonus}`, '#38bdf8');
      this.toast('Cameras & alarm grid looped! Indoor security response delayed!', 4.2);
      // If a live indoor witness saw Arin hacking, they start a 5s phone call (can be stopped!)
      if (act === 'hack_terminal') {
        this.startWitnessCall(this.pl.x, this.pl.y, true, 1, 'indoor_hack');
      }
      this.saveGame();
      this.emitHud(true);
      return;
    }
    if (act === 'interior_stairs') {
      const targetId = pr.targetInteriorId;
      const targetDef = targetId ? INTERIORS[targetId] : null;
      if (targetDef) {
        this.activeInterior = targetDef;
        this.pl.x = targetDef.spawnX;
        this.pl.y = targetDef.spawnY;
        this.cam.x = this.pl.x;
        this.cam.y = this.pl.y;
        this.interiorPeds = [];
        if (targetDef.ambientNpcs) {
          for (const n of targetDef.ambientNpcs) {
            const isGuard = n.role === 'guard';
            this.interiorPeds.push({
              uid: this.nextUid++,
              x: n.x,
              y: n.y,
              a: Math.PI / 2,
              st: isGuard ? 'guard' : 'walk',
              col: isGuard ? '#1e3a8a' : n.col,
              hairCol: '#1f2937',
              pantsCol: '#1e293b',
              hat: isGuard ? 'cap' : 'none',
              t: 0,
              axis: 0,
              dir: 0,
              cd: 0,
              windup: 0,
              windupMax: 0,
              life: 99999,
              flee: 0,
              hp: isGuard ? 70 : 50,
              maxhp: isGuard ? 70 : 50,
              stride: 0,
              hitFlash: 0,
              koT: 0,
              koVx: 0,
              koVy: 0,
              displayName: n.name,
              gender: FEMALE_NAME_RE.test(n.name) ? 'female' : 'male',
              hairStyle: FEMALE_NAME_RE.test(n.name) ? 'long' : 'short',
              skirt: FEMALE_NAME_RE.test(n.name),
              interiorOnly: true
            });
          }
        }
        sound.play('door');
        this.toast(`Moved to ${targetDef.name}`, 2.8);
        this.emitHud(true);
      }
      return;
    }
    if (act === 'locked_room_door') {
      this.usedInteriorProps.add(key);
      sound.play('cp');
      this.toast(`Unlocked ${pr.label || 'Restricted Room'}!`, 3.0);
      this.startWitnessCall(this.pl.x, this.pl.y, true, 1, 'indoor_breach');
      this.emitHud(true);
      return;
    }
    if (act === 'loot_locker') {
      this.usedInteriorProps.add(key);
      const cash = pr.lootCash ?? 160;
      this.pl.cash += cash;
      if (this.pl.kits < 5) this.pl.kits++;
      if (this.pl.jerrycans < 3) this.pl.jerrycans++;
      sound.play('pick');
      this.floatText(this.pl.x, this.pl.y - 24, `+$${cash} & GEAR`, '#5ee49b');
      this.toast(`Ransacked ${pr.label || 'Locker'}: +$${cash}, +Medkit & Jerrycan!`, 3.6);
      if (!this.interiorAlarmHacked) {
        this.startWitnessCall(this.pl.x, this.pl.y, true, 1, 'indoor_steal');
      }
      this.saveGame();
      this.emitHud(true);
      return;
    }
    if (act === 'metro_board') {
      if (this.metroAnim?.active) return;
      this.openPoiModal(
        this.activeInteriorPoi || {
          id: 'sub1',
          type: 'metro',
          x: this.pl.outX,
          y: this.pl.outY,
          name: 'Metro Station',
          robT: 0,
          desc: 'Metro Station'
        }
      );
      return;
    }
    if (act === 'garage_terminal') {
      this.openPoiModal(
        this.activeInteriorPoi || {
          id: 'player_garage',
          type: 'garage_home',
          x: this.pl.outX,
          y: this.pl.outY,
          name: "ARIN'S 6-BAY GARAGE",
          robT: 0,
          desc: 'Personal 6-Bay Garage'
        }
      );
      return;
    }
    if (act === 'tunnel_ladder') {
      const targetId = pr.targetTunnelId;
      const dest = targetId ? this.world.tunnels.find((t) => t.id === targetId) : null;
      if (dest) {
        this.pl.outX = dest.x;
        this.pl.outY = dest.y + 34;
        this.exitInterior();
        this.cheatTimer = 10;
        this.toast(`Emerged via ${dest.name}!`, 3.0);
      } else {
        this.exitInterior();
      }
      return;
    }
    if (act === 'alien_pedestal') {
      const floorNum = pr.floorNum || this.alienFloor || 1;
      const aliveAliens = this.interiorPeds.filter((p) => p.st === 'alien' && p.koT <= 0).length;
      if (aliveAliens > 0) {
        this.toast(`Eliminate the remaining ${aliveAliens} Floor ${floorNum} aliens first!`, 3.0);
        sound.play('bad');
        return;
      }
      this.usedInteriorProps.add(key);
      this.alienPedestalsClaimed.add(floorNum);
      if (pr.uniqueRewardId === 'exo_armor') {
        this.pl.maxArmor = Math.max(this.pl.maxArmor, 150);
        this.pl.armor = this.pl.maxArmor;
        this.showBanner('FLOOR 1 RELIC CLAIMED!', 'Exo-Weave Nano-Armor: Max Armor upgraded to 150!', 'passed', 3.6);
      } else if (pr.uniqueRewardId === 'bio_stim') {
        this.pl.kits = Math.min(10, this.pl.kits + 5);
        this.pl.hp = 100;
        this.pl.hunger = 100;
        this.showBanner('FLOOR 2 RELIC CLAIMED!', 'Alien Bio-Stim Pack: +5 Medkits & Full Health!', 'passed', 3.6);
      } else if (pr.uniqueRewardId === 'quantum_core') {
        this.pl.cash += 4500;
        for (const w of this.ownedWeapons()) {
          if (!w.melee) this.pl.ammo[w.id] = w.max;
        }
        this.showBanner('FLOOR 3 RELIC CLAIMED!', 'Quantum Data Core: +$4,500 & Full Weapon Ammo!', 'passed', 3.6);
      } else if (pr.uniqueRewardId === 'xeno_shield') {
        this.pl.maxArmor = Math.max(this.pl.maxArmor, 180);
        this.pl.armor = this.pl.maxArmor;
        this.pl.hp = 100;
        this.showBanner('FLOOR 4 RELIC CLAIMED!', 'Xeno-Phase Shield: Max Armor upgraded to 180!', 'passed', 3.6);
      } else if (pr.uniqueRewardId === 'hyperion_laser' || pr.weaponId === 'alien_laser') {
        const lw = WEAPON_BY_ID.alien_laser;
        if (lw) {
          this.pl.guns.alien_laser = true;
          this.pl.ammo.alien_laser = lw.max;
          const idx = this.ownedWeapons().findIndex((x) => x.id === 'alien_laser');
          if (idx >= 0) this.pl.wi = idx;
        }
        this.showBanner(
          'X-99 HYPERION LASER CANNON!',
          'Floor 5 Apex Weapon Unlocked — 260 DMG Piercing Plasma Beam!',
          'passed',
          5.2
        );
        this.toast('Equipped X-99 Hyperion Laser Cannon! Press Q or number keys to switch.', 4.5);
      }
      sound.play('win');
      this.burst(this.pl.x, this.pl.y - 12, 22, ['#22d3ee', '#a855f7', '#f8fafc'], 160, 0.55, 4.5);
      this.saveGame();
      this.emitHud(true);
      return;
    }
    if (act === 'alien_stairs_up') {
      const floorNum = pr.floorNum || this.alienFloor || 1;
      const aliveAliens = this.interiorPeds.filter((p) => p.st === 'alien' && p.koT <= 0).length;
      if (aliveAliens > 0) {
        this.toast(`Clear Floor ${floorNum} alien wave (${aliveAliens} left) before ascending!`, 3.0);
        sound.play('bad');
        return;
      }
      sound.play('door');
      this.loadAlienCitadelFloor(floorNum + 1);
      return;
    }
    if (act === 'loot_military_crate') {
      const wId = pr.weaponId || 'mil_carbine';
      this.usedInteriorProps.add(key);
      this.grantMilitaryWeaponLoot(key, wId, pr.label || 'Military Armory Crate', true);
      return;
    }
    if (act === 'rob_vault' || act === 'rob_register') {
      this.usedInteriorProps.add(key);
      const take = pr.lootCash ?? (act === 'rob_vault' ? 1100 : 320);
      this.pl.cash += take;
      this.stats.robs++;
      if (!this.interiorAlarmHacked) {
        this.startWitnessCall(this.pl.x, this.pl.y, true, 1, 'indoor_heist');
      } else {
        this.addHeatPoints(65, 1);
      }
      sound.play('win');
      this.showBanner(
        act === 'rob_vault' ? 'VAULT CRACKED!' : 'HEIST LOOT SECURED!',
        `+$${take.toLocaleString('en-US')} · ${this.interiorAlarmHacked ? 'Cameras looped — clean exit!' : 'Witnesses calling VPD (5s)!'}`,
        'passed',
        3.2
      );
      this.alertInteriorGuards();
      if (act === 'rob_vault' && this.activeInterior.id === 'bank') {
        this.advanceSideMissionProgress('bank_vault', 1);
      } else if (this.activeInterior.id === 'pawn') {
        this.advanceSideMissionProgress('pawn_heist', 1);
      }
      this.saveGame();
      this.emitHud(true);
      return;
    }
  }

  private lootMilitaryCrate(cr: MilitaryCrate) {
    if (cr.weaponId) {
      this.grantMilitaryWeaponLoot(cr.id, cr.weaponId, cr.label, false);
      return;
    }
    this.lootedCrates.add(cr.id);
    const amt = cr.surpriseAmount || 1;
    let detail = '';
    if (cr.surpriseKind === 'gold') {
      this.pl.cash += amt;
      detail = `+$${amt.toLocaleString('en-US')} Black-Budget Bullion!`;
    } else if (cr.surpriseKind === 'exo_armor') {
      this.pl.maxArmor = Math.max(this.pl.maxArmor, amt);
      this.pl.armor = this.pl.maxArmor;
      detail = `Armor upgraded to ${this.pl.maxArmor}!`;
    } else if (cr.surpriseKind === 'med_case') {
      this.pl.kits = Math.min(10, this.pl.kits + amt);
      this.pl.hp = 100;
      detail = `+${amt} Trauma Medkits & Full HP!`;
    } else if (cr.surpriseKind === 'tanker_fuel') {
      this.pl.jerrycans = Math.min(6, this.pl.jerrycans + amt);
      detail = `+${amt} JP-8 Jerrycans!`;
    } else if (cr.surpriseKind === 'sat_intel') {
      this.story.ev += amt;
      this.pl.cash += 1200;
      detail = `+${amt} Classified Evidence & +$1,200!`;
    }
    this.addHeatPoints(120);
    sound.play('win');
    this.burst(this.pl.x, this.pl.y - 12, 16, ['#facc15', '#bef264', '#f8fafc'], 140, 0.45, 4);
    this.floatText(this.pl.x, this.pl.y - 26, cr.label.toUpperCase(), '#facc15');
    this.showBanner(`FORT LAYER ${cr.layer || '?'} SURPRISE LOOT!`, `${cr.label} — ${detail}`, 'passed', 3.6);
    this.saveGame();
    this.emitHud(true);
  }

  private grantMilitaryWeaponLoot(crateId: string, weaponId: string, label: string, fromInterior: boolean) {
    const w = WEAPON_BY_ID[weaponId];
    if (!w) return;
    this.lootedCrates.add(crateId);
    const alreadyOwned = !!this.pl.guns[w.id];
    this.pl.guns[w.id] = true;
    const ammoGrant = w.pack * 2;
    this.pl.ammo[w.id] = Math.min(w.max, (this.pl.ammo[w.id] || 0) + ammoGrant);
    this.pl.armor = Math.min(this.pl.maxArmor, this.pl.armor + 25);
    const ownedIdx = this.ownedWeapons().findIndex((x) => x.id === w.id);
    if (ownedIdx >= 0) this.pl.wi = ownedIdx;

    // Realistic military base security response (alarm override terminal lowers heat!)
    this.setMinHeatStars(fromInterior && this.interiorAlarmHacked ? 2 : 4);
    if (fromInterior) {
      this.alertInteriorGuards();
    }
    sound.play('win');
    this.burst(this.pl.x, this.pl.y - 12, 16, ['#bef264', '#facc15', '#f8fafc'], 140, 0.45, 4);
    this.floatText(this.pl.x, this.pl.y - 26, `LOOTED ${w.name.toUpperCase()}`, '#bef264');
    this.showBanner(
      alreadyOwned ? 'MILITARY AMMO RESUPPLIED' : 'MILITARY WEAPON LOOTED!',
      `${w.name} (+${ammoGrant} rds) · ${fromInterior && this.interiorAlarmHacked ? 'Alarm Bypassed (2★)' : 'FORT MORROW LOCKDOWN (4★)'}`,
      'passed',
      3.8
    );
    this.toast(`Looted ${label}: ${w.name} equipped! Escape Fort Morrow!`, 4.0);
    this.saveGame();
    this.emitHud(true);
  }

  /* ---------- Interactions (E key) ---------- */
  public pressInteract() {
    if (this.mode !== 'play' || this.pl.st !== 'play') return;

    // 1. Inside an interior map
    if (this.activeInterior) {
      // Exit doorway check
      if (Math.hypot(this.pl.x - this.activeInterior.exitX, this.pl.y - this.activeInterior.exitY) < 48) {
        this.exitInterior();
        return;
      }

      // Inspect Paper Evidence inside interior
      if (
        this.activePaperNode &&
        this.activePaperNode.interiorId === this.activeInterior.id &&
        Math.hypot(this.pl.x - this.activePaperNode.x, this.pl.y - this.activePaperNode.y) < 46
      ) {
        this.inspectActivePaper();
        return;
      }

      // Talk to Mission Story NPC inside interior
      if (this.activeStoryNpc && this.interiorPeds.includes(this.activeStoryNpc)) {
        if (Math.hypot(this.pl.x - this.activeStoryNpc.x, this.pl.y - this.activeStoryNpc.y) < 58) {
          this.triggerStoryTalk();
          return;
        }
      }

      // Interactive building props (Vaults, CCTV Terminals, Lockers, Displays, Vending, Armor Bench, Auto Exchange Desk)
      const nearProp = this.findNearestInteractiveProp(38);
      if (nearProp) {
        this.triggerInteriorPropAction(nearProp);
        return;
      }

      // Ambient interior NPC or Shop counter
      for (const npc of this.interiorPeds) {
        if (npc.koT > 0 || npc.st === 'officer') continue;
        if (Math.hypot(this.pl.x - npc.x, this.pl.y - npc.y) < 62) {
          if (this.activeInterior.shopType && this.activeInteriorPoi) {
            this.openPoiModal(this.activeInteriorPoi);
            return;
          }
          const ambient = this.activeInterior.ambientNpcs?.find((a) => a.name === npc.displayName);
          if (ambient) {
            this.say(ambient.name, ambient.line, 4.2);
            sound.play('pick');
            return;
          }
        }
      }

      // Direct shop counter interaction inside shop interiors
      if (this.activeInterior.shopType && this.activeInteriorPoi) {
        for (const pr of this.activeInterior.props) {
          if (pr.kind === 'counter' || pr.kind === 'bar' || pr.kind === 'sofa') {
            const cx = pr.x + pr.w / 2;
            const cy = pr.y + pr.h / 2;
            if (Math.hypot(this.pl.x - cx, this.pl.y - cy) < Math.max(pr.w, pr.h) * 0.6 + 34) {
              this.openPoiModal(this.activeInteriorPoi);
              return;
            }
          }
        }
      }
      return;
    }

    // 2. Outdoors: Paper Evidence on street
    if (this.activePaperNode && !this.activePaperNode.interiorId && !this.pl.car) {
      if (Math.hypot(this.pl.x - this.activePaperNode.x, this.pl.y - this.activePaperNode.y) < 48) {
        this.inspectActivePaper();
        return;
      }
    }

    // 3. Outdoors: Talk to Story NPC on street
    if (this.activeStoryNpc && !this.activeStoryNpc.interiorOnly && !this.pl.car) {
      if (Math.hypot(this.pl.x - this.activeStoryNpc.x, this.pl.y - this.activeStoryNpc.y) < 58) {
        this.triggerStoryTalk();
        return;
      }
    }

    // 3b. Outdoors: Loot Special Fort Morrow 5-Layer Crates (Weapons + Surprising Loots!)
    if (!this.pl.car) {
      for (const cr of this.world.militaryCrates) {
        if (this.lootedCrates.has(cr.id)) continue;
        if (Math.hypot(this.pl.x - cr.x, this.pl.y - cr.y) < 54) {
          this.lootMilitaryCrate(cr);
          return;
        }
      }
      // 3c. Outdoors: Loot Map-Wide Supply Crates
      for (const sc of this.world.supplyCrates) {
        if (this.lootedSupplies.has(sc.id)) continue;
        if (Math.hypot(this.pl.x - sc.x, this.pl.y - sc.y) < 52) {
          this.lootedSupplies.add(sc.id);
          if (sc.kind === 'med') {
            this.pl.kits = Math.min(10, this.pl.kits + sc.amount);
            this.floatText(sc.x, sc.y - 20, `+${sc.amount} MEDKIT`, '#22c55e');
          } else if (sc.kind === 'cash') {
            this.pl.cash += sc.amount;
            this.floatText(sc.x, sc.y - 20, `+$${sc.amount}`, '#fbbf24');
          } else if (sc.kind === 'fuel') {
            this.pl.jerrycans = Math.min(6, this.pl.jerrycans + sc.amount);
            this.floatText(sc.x, sc.y - 20, `+${sc.amount} JERRYCAN`, '#f97316');
          } else if (sc.kind === 'armor') {
            this.pl.armor = Math.min(this.pl.maxArmor, this.pl.armor + sc.amount);
            this.floatText(sc.x, sc.y - 20, `+${sc.amount} ARMOR`, '#38bdf8');
          } else if (sc.kind === 'ammo') {
            const cw = this.curWeapon();
            const targetId = cw.melee ? 'pistol' : cw.id;
            const wd = WEAPON_BY_ID[targetId];
            if (wd) this.pl.ammo[targetId] = Math.min(wd.max, (this.pl.ammo[targetId] || 0) + sc.amount);
            this.floatText(sc.x, sc.y - 20, `+${sc.amount} AMMO`, '#fde047');
          } else if (sc.kind === 'alien_relic') {
            this.pl.cash += sc.amount;
            this.story.ev++;
            this.floatText(sc.x, sc.y - 20, `ALIEN RELIC +$${sc.amount}`, '#22d3ee');
          }
          sound.play('pick');
          this.toast(`Looted Supply: ${sc.label}!`, 2.8);
          this.saveGame();
          this.emitHud(true);
          return;
        }
      }
      // 3d. Re-open Taxi Destination Picker if dispatched Yellow Cab is waiting right beside Arin
      if (this.taxiDispatch?.active && this.taxiDispatch.phase === 'selecting_map') {
        const cab = this.cars.find((c) => c.uid === this.taxiDispatch?.carUid);
        if (cab && dist2(cab, this.pl) < 96) {
          this.openMap(true);
          return;
        }
      }
    }

    // 4. Outdoors: Near POI / Building Entrance
    if (!this.pl.car) {
      const q = this.nearPoi(52);
      if (q) {
        if (q.type === 'race' || q.type === 'range' || q.type === 'marina') {
          this.openPoiModal(q);
          return;
        }
        if (q.interiorId || q.type === 'metro' || q.type === 'tunnel' || q.type === 'garage_home' || q.type === 'alien_citadel') {
          this.enterBuilding(q);
          return;
        }
        this.openPoiModal(q);
        return;
      }
    } else {
      // Drive-in Garage, Personal 6-Bay Garage, Auto Exchange, Gas Station, Marina Fuel Dock, or Street Race while in vehicle!
      const q = this.nearPoi(104);
      if (q && (q.type === 'race' || q.type === 'garage' || q.type === 'garage_home' || q.type === 'dealer' || q.type === 'fuel' || q.type === 'marina')) {
        this.openPoiModal(q);
        return;
      }
    }

    // 5. Exit current vehicle / bike / boat
    if (this.pl.car) {
      const c = this.pl.car;
      const spec = VEHICLE_MODELS[c.m];
      if (Math.abs(c.v) > 190) {
        this.toast('Slow down before bailing out!');
        return;
      }
      if (spec?.isBoat) {
        // Find nearest shoreline / boardwalk / pier within 160px so Arin steps cleanly onto land!
        let foundLand: { x: number; y: number } | null = null;
        for (let r = 24; r <= 160 && !foundLand; r += 16) {
          for (let k = 0; k < 16; k++) {
            const ang = (k / 16) * TAU;
            const tx = c.x + Math.cos(ang) * r;
            const ty = c.y + Math.sin(ang) * r;
            if (!isWaterPoint(this.world, tx, ty) && !isSolidPoint(this.world, tx, ty)) {
              foundLand = { x: tx, y: ty };
              break;
            }
          }
        }
        if (!foundLand) {
          this.toast('Pull closer to a shoreline, beach, or pier to step ashore!');
          return;
        }
        this.pl.x = foundLand.x;
        this.pl.y = foundLand.y;
        this.pl.a = c.a;
        c.drv = 'none';
        c.v *= 0.2;
        this.pl.lastCar = c;
        this.pl.car = null;
        sound.play('door');
        this.toast('Stepped onto the shoreline.', 2.0);
        this.emitHud(true);
        return;
      }

      const sideDist = spec?.isBike ? 18 : 26;
      this.pl.x = c.x + Math.cos(c.a + Math.PI / 2) * sideDist;
      this.pl.y = c.y + Math.sin(c.a + Math.PI / 2) * sideDist;
      this.pl.a = c.a;
      c.drv = 'none';
      this.pl.lastCar = c;
      this.pl.car = null;
      worldCollide(this.world, this.pl, 7);
      sound.play('door');
      this.emitHud(true);
      return;
    }

    // 6. Board nearest car, motorcycle, or moored boat!
    let best: Vehicle | null = null;
    let bd = 140;
    for (const c of this.cars) {
      if (c.drv === 'suspect') continue;
      const spec = VEHICLE_MODELS[c.m];
      const maxReach = spec?.isBoat ? 135 : 54;
      const d = Math.hypot(c.x - this.pl.x, c.y - this.pl.y);
      if (d < maxReach && d < bd) {
        bd = d;
        best = c;
      }
    }
    if (!best) return;
    if (best.drv === 'ai') {
      const isBrawler = best.kind === 'civ' && Math.random() < 0.48;
      const p = this.spawnPed(
        best.x + Math.cos(best.a + 1.57) * 24,
        best.y + Math.sin(best.a + 1.57) * 24,
        isBrawler ? 'brawler' : 'flee'
      );
      if (isBrawler) {
        p.isBrawler = true;
        p.startedFight = true;
        p.canFight = true;
        p.hp = p.maxhp = 54;
        p.life = 48;
        best.drv = 'player';
        best.v *= 0.12;
        this.pl.car = best;
        this.pl.lastCar = best;
        this.brawlerPullOut = { car: best, brawler: p, timer: 0.9 };
        this.pushSpeechBubble(p.x, p.y, 'Driver', 'HEY! GET OUT OF MY RIDE!', '#fb923c', 3.4, p.uid, false);
        this.toast('The driver is grabbing the door to yank you out!', 2.6);
        sound.play('alert');
        this.emitHud(true);
        return;
      } else {
        p.flee = 5;
        if (best.kind === 'civ') {
          this.startWitnessCall(best.x, best.y, false, 1, 'carjack');
        }
      }
      if (best.kind === 'mil') {
        this.applyHiddenCrime({ kind: 'military_breach' });
        this.toast('Armored military unit hijacked! Tactical 4★ response!', 3.6);
      } else if (best.kind === 'cop') {
        this.setMinHeatStars(2);
        this.toast('You commandeered a VPD cruiser!', 3.0);
      } else {
        this.toast('Vehicle commandeered.');
      }
    } else if (best.kind === 'cop') {
      this.startWitnessCall(best.x, best.y, false, 1, 'cop_car_theft');
    } else if (best.kind === 'mil') {
      this.applyHiddenCrime({ kind: 'military_breach' });
    }

    best.drv = 'player';
    this.pl.car = best;
    this.pl.lastCar = best;
    best.stuck = 0;
    const spec = VEHICLE_MODELS[best.m];
    sound.playVehicleStart(getVehicleEngineProfile(spec));
    if (spec) {
      this.toast(
        `${spec.isBoat ? 'Boarded' : spec.isBike ? 'Mounted' : 'Entered'} ${spec.name} (Fuel ${Math.round(best.fuel)}%)`,
        2.2
      );
    }
    this.emitHud(true);
  }

  private triggerStoryTalk() {
    const step = this.getCurrentStep();
    if (!step || step.t !== 'talk' || !step.dialogue) return;
    if (step.revealChars?.length) this.revealCharsWithNotice(step.revealChars);
    const ch = CHAR_BY_ID[step.charId || 'mira'];
    sound.play('pick');
    this.modalPayload = {
      kind: 'dialogue',
      title: ch?.name || 'Conversation',
      subtitle: ch?.role || '',
      whoId: step.charId,
      whoName: ch?.name,
      lines: step.dialogue,
      onComplete: () => {
        this.advanceMissionStep();
      }
    };
    this.setMode('dlg');
    this.onModalChange(this.modalPayload);
  }

  private inspectActivePaper() {
    const step = this.getCurrentStep();
    if (!step || step.t !== 'paper' || !step.paper) return;
    const paper = step.paper;
    if (step.revealChars?.length) this.revealCharsWithNotice(step.revealChars);
    if (!this.story.foundPapers.includes(paper.id)) {
      this.story.foundPapers.push(paper.id);
      this.collectedPapers.push(paper);
      this.story.ev++;
    }
    sound.play('paper');
    this.modalPayload = {
      kind: 'paper',
      paper,
      onComplete: () => {
        this.toast(`Evidence logged: ${paper.title}`, 3.5);
        this.advanceMissionStep();
        this.saveGame();
      }
    };
    this.setMode('paper');
    this.onModalChange(this.modalPayload);
  }

  private openPoiModal(q: Poi) {
    if (q.type === 'garage') {
      this.modalPayload = { kind: 'garage', poi: q };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'garage_home') {
      this.modalPayload = { kind: 'garage_home', poi: q };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'dealer') {
      this.modalPayload = { kind: 'dealer', poi: q };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'fuel' || q.type === 'marina') {
      this.modalPayload = { kind: 'fuel', poi: q };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'metro') {
      this.modalPayload = { kind: 'metro', poi: q };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'arcade') {
      this.modalPayload = { kind: 'arcade', poi: q, arcadeState: { ...this.arcadeState } };
      this.setMode('shop');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'race') {
      this.modalPayload = { kind: 'race', poi: q };
      this.setMode('dlg');
      this.onModalChange(this.modalPayload);
      return;
    }
    if (q.type === 'range') {
      this.modalPayload = { kind: 'range', poi: q };
      this.setMode('dlg');
      this.onModalChange(this.modalPayload);
      return;
    }
    this.modalPayload = { kind: 'shop', poi: q };
    this.setMode('shop');
    this.onModalChange(this.modalPayload);
  }

  /* ---------- Car Selling Area (Own or Sell), Fuel Tank & Jerrycans ---------- */
  public getNearbySellableVehicle(): Vehicle | null {
    if (this.pl.car) return this.pl.car;
    if (this.pl.lastCar && this.cars.includes(this.pl.lastCar)) {
      const refX = this.activeInterior ? this.pl.outX : this.pl.x;
      const refY = this.activeInterior ? this.pl.outY : this.pl.y;
      if (Math.hypot(this.pl.lastCar.x - refX, this.pl.lastCar.y - refY) < 260) return this.pl.lastCar;
    }
    return null;
  }

  public dealerAction(action: string, poi?: Poi) {
    if (action === 'sell_current') {
      const v = this.getNearbySellableVehicle();
      if (!v) {
        this.toast('Drive or park a vehicle outside Veyra Auto Exchange to sell it!');
        return;
      }
      const spec = VEHICLE_MODELS[v.m] || VEHICLE_MODELS.mako;
      const payout = computeVehicleSellPrice(v);
      if (this.pl.car === v) {
        this.pl.car = null;
        this.pl.x = v.x + 28;
        this.pl.y = v.y;
      }
      if (this.pl.lastCar === v) this.pl.lastCar = null;
      const idx = this.cars.indexOf(v);
      if (idx >= 0) this.cars.splice(idx, 1);
      this.pl.cash += payout;
      this.stats.carsSold++;
      sound.play('win');
      this.floatText(this.pl.x, this.pl.y - 24, `SOLD +$${payout}`, '#5ee49b');
      this.toast(`Sold ${spec.name} for $${payout.toLocaleString('en-US')}!`, 3.6);
      this.advanceSideMissionProgress('car_export', 1);
      this.saveGame();
      this.emitHud(true);
      this.onModalChange({ ...this.modalPayload });
      return;
    }

    if (action.startsWith('sell_fleet:')) {
      const m = action.slice(11);
      const spec = VEHICLE_MODELS[m];
      if (!spec || !this.pl.fleet[m]) return;
      const payout = computeVehicleSellPrice({
        m,
        hp: spec.hp,
        maxhp: spec.hp,
        mods: this.pl.fleet[m],
        owned: true
      });
      delete this.pl.fleet[m];
      delete this.pl.fleetCol[m];
      this.pl.cash += payout;
      this.stats.carsSold++;
      sound.play('win');
      this.toast(`Sold owned ${spec.name} title for $${payout.toLocaleString('en-US')}!`, 3.4);
      this.advanceSideMissionProgress('car_export', 1);
      this.saveGame();
      this.emitHud(true);
      this.onModalChange({ ...this.modalPayload });
      return;
    }

    if (action.startsWith('buy:')) {
      const m = action.slice(4);
      const spec = VEHICLE_MODELS[m];
      if (!spec || !this.spend(spec.price)) return;
      this.pl.fleet[m] = { eng: 0, arm: 0, tire: 0, brk: 0, tint: 0, plate: '' };
      this.pl.fleetCol[m] = spec.col;
      if (spec.isBoat) {
        const mp = this.world.locPos.marina || this.world.locPos.harbour || this.world.startPos;
        const spot = this.findNearestNavigableWater(mp.x, mp.y);
        const boat = this.makeVehicle(spot.boatX, spot.boatY, spot.boatAngle, 'boat', 'none', spec.col, m);
        boat.owned = true;
        boatCollide(this.world, boat, boat.r);
        this.cars.push(boat);
        if (!this.ownedBoats.includes(m)) this.ownedBoats.unshift(m);
        this.myBoatUid = boat.uid;
        this.wp = { x: spot.shoreX, y: spot.shoreY };
        this.recomputeGpsRoute();
        this.toast(`${spec.name} purchased & moored right at the shoreline (GPS set)!`, 4.2);
      } else {
        this.spawnGarageVehicle(poi, m);
        this.toast(`${spec.name} purchased & parked outside the showroom!`, 3.6);
      }
      sound.play('buy');
      this.saveGame();
      this.emitHud(true);
      this.onModalChange({ ...this.modalPayload });
    }
  }

  public fuelAction(action: string, _poi?: Poi) {
    if (action === 'fill') {
      const v = this.getNearbySellableVehicle();
      if (!v) {
        this.toast('Pull a vehicle or boat up to the pump first.');
        return;
      }
      const missing = Math.max(0, v.maxFuel - v.fuel);
      if (missing < 2) {
        this.toast('Fuel tank is already full!');
        return;
      }
      const cost = Math.max(8, Math.ceil(missing * 0.55));
      if (!this.spend(cost)) return;
      v.fuel = v.maxFuel;
      sound.play('buy');
      this.floatText(this.pl.x, this.pl.y - 24, 'TANK 100%', '#38bdf8');
      this.toast(`Refueled ${VEHICLE_MODELS[v.m]?.name || 'Vehicle'} to 100% (-$${cost}).`, 3.0);
      this.advanceSideMissionProgress('fuel_refill', 1);
    } else if (action === 'jerrycan') {
      if (this.pl.jerrycans >= 3) {
        this.toast('Already carrying max 3 portable Jerrycans.');
        return;
      }
      if (!this.spend(35)) return;
      this.pl.jerrycans++;
      sound.play('buy');
      this.toast(`Bought Portable Jerrycan (${this.pl.jerrycans}/3). Press G to refuel anywhere!`, 3.5);
    }
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  public refuelWithJerrycan() {
    if (this.mode !== 'play' || this.pl.st !== 'play' || this.activeInterior) return;
    if (this.pl.jerrycans <= 0) {
      this.toast('No Jerrycans left! Buy one at any Fuel Station (amber G icon).');
      return;
    }
    let target = this.pl.car;
    if (!target) {
      let bd = 72;
      for (const c of this.cars) {
        const d = Math.hypot(c.x - this.pl.x, c.y - this.pl.y);
        if (d < bd) {
          bd = d;
          target = c;
        }
      }
    }
    if (!target) {
      this.toast('Stand beside or sit inside a vehicle to pour a Jerrycan.');
      return;
    }
    if (target.fuel >= target.maxFuel - 2) {
      this.toast('Tank is already full.');
      return;
    }
    this.pl.jerrycans--;
    target.fuel = Math.min(target.maxFuel, target.fuel + 55);
    sound.play('pick');
    this.floatText(target.x, target.y - 22, '+55% FUEL', '#fbbf24');
    this.toast(`Poured Jerrycan into ${VEHICLE_MODELS[target.m]?.name || 'vehicle'} (${Math.round(target.fuel)}%).`, 3.0);
    this.advanceSideMissionProgress('fuel_refill', 1);
    this.emitHud(true);
  }

  /* ---------- Side Missions ---------- */
  public startSideMission(def: SideMissionDef) {
    this.closeModal();
    if (this.activeInterior) this.exitInterior();

    let target = 1;
    let stepText = def.summary;
    const loc = this.world.locPos[def.locId] || this.world.startPos;

    if (def.kind === 'bank_heist' || def.kind === 'pawn_repo') {
      target = 1;
      stepText = def.kind === 'bank_heist' ? 'Enter Veyra Credit Bank & crack the Main Vault (E)' : 'Enter Golden Crown Pawn & empty the Back-Room Safe (E)';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'car_export') {
      target = 1;
      stepText = 'Drive any vehicle to Veyra Auto Exchange & sell it';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'fuel_run') {
      target = 1;
      stepText = 'Refuel any vehicle at a Gas Station or pour a Jerrycan (G)';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'boardwalk_brawl' || def.kind === 'bare_knuckle') {
      target = def.enemiesCount ?? 3;
      stepText = `Knock out ${target} street toughs using Punch [F]`;
      this.spawnHostileSquad(def.locId, target, false);
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'boat_chase') {
      target = 1;
      stepText = 'Pilot any boat from the Marina across the bay channel';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'bridge_escape') {
      target = 1;
      this.pl.heat = Math.max(this.pl.heat, 2.3);
      stepText = 'Cross a steel bridge and lose your 2-Star Police Heat!';
      const br = this.world.bridges[0];
      if (br) this.wp = { x: br.x + br.w / 2, y: br.y + br.h / 2 };
    } else if (def.kind === 'casino_vip' || def.kind === 'airport_contraband' || def.kind === 'crimson_bouncer') {
      target = def.enemiesCount ?? 4;
      stepText =
        def.kind === 'casino_vip'
          ? `Neutralize ${target} syndicate guards outside Grand Veyra Casino`
          : def.kind === 'airport_contraband'
            ? `Eliminate ${target} armed smugglers on Veyra Intl Airport apron`
            : `Clear out ${target} rival enforcers outside Crimson Nightclub`;
      this.spawnHostileSquad(def.locId, target, def.kind !== 'crimson_bouncer');
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'apex_time_trial') {
      target = 1;
      stepText = 'Drive at 145+ km/h near Apex Motorsport Circuit (use Shift NOS!)';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'observatory_signal') {
      target = 1;
      stepText = 'Reach Solaris Observatory cliffside dish to calibrate Sector-0 radar';
      this.wp = { x: loc.x, y: loc.y };
    } else if (def.kind === 'alien_boss_bounty') {
      target = 1;
      stepText = 'Sail to Sector-0 Alien Island & defeat any multi-phase Alien Boss';
      const targetLoc = this.world.locPos[def.targetLocId || 'alien_citadel'] || loc;
      this.wp = { x: targetLoc.x, y: targetLoc.y };
    }

    this.activeSideMission = {
      def,
      progress: 0,
      target,
      stepText,
      targetX: this.wp?.x,
      targetY: this.wp?.y
    };
    sound.play('cp');
    this.recomputeGpsRoute();
    this.pushSpeechBubble(
      this.pl.x,
      this.pl.y,
      `SIDE JOB · ${def.title} (+$${def.reward})`,
      stepText,
      '#38bdf8',
      5.0,
      -999,
      false
    );
    this.emitHud(true);
  }

  public cancelSideMission() {
    if (!this.activeSideMission) return;
    const title = this.activeSideMission.def.title;
    this.activeSideMission = null;
    this.toast(`Cancelled side job: ${title}`);
    this.emitHud(true);
  }

  public advanceSideMissionProgress(
    eventKind:
      | 'bank_vault'
      | 'pawn_heist'
      | 'car_export'
      | 'fuel_refill'
      | 'punch_ko'
      | 'boat_cruise'
      | 'bridge_escaped'
      | 'squad_kill'
      | 'apex_speed'
      | 'obs_calibrate'
      | 'alien_boss_ko',
    amount = 1
  ) {
    const sm = this.activeSideMission;
    if (!sm) return;
    const id = sm.def.id;
    let matches = false;
    if (eventKind === 'bank_vault' && sm.def.kind === 'bank_heist') matches = true;
    if (eventKind === 'pawn_heist' && sm.def.kind === 'pawn_repo') matches = true;
    if (eventKind === 'car_export' && sm.def.kind === 'car_export') matches = true;
    if (eventKind === 'fuel_refill' && sm.def.kind === 'fuel_run') matches = true;
    if (eventKind === 'punch_ko' && (sm.def.kind === 'boardwalk_brawl' || sm.def.kind === 'bare_knuckle')) matches = true;
    if (eventKind === 'boat_cruise' && sm.def.kind === 'boat_chase') matches = true;
    if (eventKind === 'bridge_escaped' && sm.def.kind === 'bridge_escape') matches = true;
    if (
      eventKind === 'squad_kill' &&
      (sm.def.kind === 'casino_vip' || sm.def.kind === 'airport_contraband' || sm.def.kind === 'crimson_bouncer')
    ) {
      matches = true;
    }
    if (eventKind === 'apex_speed' && sm.def.kind === 'apex_time_trial') matches = true;
    if (eventKind === 'obs_calibrate' && sm.def.kind === 'observatory_signal') matches = true;
    if (eventKind === 'alien_boss_ko' && sm.def.kind === 'alien_boss_bounty') matches = true;

    if (!matches) return;
    sm.progress += amount;
    if (sm.progress >= sm.target) {
      const reward = sm.def.reward;
      const title = sm.def.title;
      if (!this.story.completedSideMissions.includes(id)) {
        this.story.completedSideMissions.push(id);
      }
      this.pl.cash += reward;
      this.activeSideMission = null;
      sound.play('win');
      this.showBanner('SIDE JOB COMPLETE', `${title} · +$${reward.toLocaleString('en-US')}`, 'passed', 3.5);
      this.saveGame();
      this.emitHud(true);
    } else {
      this.floatText(this.pl.x, this.pl.y - 24, `${sm.progress}/${sm.target}`, '#fbbf24');
      this.emitHud(true);
    }
  }

  /* ---------- Shop / Garage / Metro / Arcade / Mini-Games Actions ---------- */
  public spend(amount: number): boolean {
    if (this.pl.cash < amount) {
      this.toast(`Not enough cash. Need $${amount - this.pl.cash} more.`);
      sound.play('bad');
      return false;
    }
    this.pl.cash -= amount;
    return true;
  }

  public buyShopItem(id: string, poi?: Poi) {
    if (id.startsWith('f_')) {
      const f = FOODS.find((x) => x.id === id);
      if (!f) return;
      if (this.pl.hunger >= 98) {
        this.toast('You are already full.');
        return;
      }
      if (!this.spend(f.price)) return;
      this.pl.hunger = Math.min(100, this.pl.hunger + f.hun);
      this.pl.hp = Math.min(100, this.pl.hp + f.hp);
      this.toast(`Ate ${f.name}. Hunger ${Math.round(this.pl.hunger)}%`);
    } else if (id === 'bar') {
      if (this.pl.hunger >= 98 || !this.spend(4)) return;
      this.pl.hunger = Math.min(100, this.pl.hunger + 18);
    } else if (id === 'kit') {
      if (this.pl.kits >= 5) {
        this.toast('Carrying max 5 medkits.');
        return;
      }
      if (!this.spend(60)) return;
      this.pl.kits++;
      this.toast(`Medkit bought (${this.pl.kits}/5). Press H to heal.`);
    } else if (id === 'armor') {
      if (this.pl.armor >= 100 || !this.spend(140)) return;
      this.pl.armor = Math.min(100, this.pl.armor + 50);
      this.toast(`Armor vest equipped (${Math.round(this.pl.armor)}%).`);
    } else if (id === 'heal') {
      const cost = Math.ceil((100 - this.pl.hp) * 0.8);
      if (cost <= 0 || !this.spend(cost)) return;
      this.pl.hp = 100;
      this.toast('Patched up to full health.');
    } else if (id.startsWith('g_')) {
      const w = WEAPON_BY_ID[id.slice(2)];
      if (!w || this.pl.guns[w.id]) return;
      if (w.militaryOnly) {
        this.toast('Fort Morrow Military Exclusive — loot it from the military base!', 3.2);
        return;
      }
      if (!this.spend(w.price)) return;
      this.pl.guns[w.id] = true;
      this.pl.ammo[w.id] = (this.pl.ammo[w.id] || 0) + w.pack;
      this.pl.wi = this.ownedWeapons().findIndex((x) => x.id === w.id);
      this.toast(`${w.name} purchased with ${w.pack} rounds.`);
    } else if (id.startsWith('a_')) {
      const w = WEAPON_BY_ID[id.slice(2)];
      if (!w || (this.pl.ammo[w.id] || 0) >= w.max || !this.spend(w.packPrice)) return;
      this.pl.ammo[w.id] = Math.min(w.max, (this.pl.ammo[w.id] || 0) + w.pack);
      this.toast(`${w.name} ammo: ${this.pl.ammo[w.id]}`);
    } else if (id === 'couch') {
      if (this.time - this.couchAt < 90) {
        this.toast('You just rested. Give it a minute.');
        return;
      }
      this.couchAt = this.time;
      this.pl.hp = 100;
      this.pl.hunger = Math.max(this.pl.hunger, 50);
      this.toast('Rested at Vale Repairs. Health restored.');
    } else if (id === 'rob' && poi) {
      if (this.time < poi.robT) {
        this.toast('Register is already empty.');
        return;
      }
      if ((this.pl.ammo[this.curWeapon().id] || 0) <= 0) {
        this.toast('You need a loaded gun to hold up the till.');
        return;
      }
      const take = (poi.type === 'gun' ? ri(30, 65) : ri(15, 38)) * 10;
      poi.robT = this.time + 280;
      this.pl.cash += take;
      this.pl.heat = Math.max(this.pl.heat, 2.2);
      this.stats.robs++;
      this.toast(`Cleared $${take} from the till! Two Wanted Stars!`);
      sound.play('win');
      this.closeModal();
      this.saveGame();
      return;
    }
    sound.play('buy');
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  public garageAction(action: string, poi?: Poi) {
    const c = this.pl.car;
    if (action.startsWith('buy:')) {
      const m = action.slice(4);
      const spec = VEHICLE_MODELS[m];
      if (!spec || !this.spend(spec.price)) return;
      this.pl.fleet[m] = { eng: 0, arm: 0, tire: 0, brk: 0, tint: 0, plate: '' };
      this.pl.fleetCol[m] = spec.col;
      this.spawnGarageVehicle(poi, m);
      this.toast(`${spec.name} bought & parked outside!`);
    } else if (action.startsWith('out:')) {
      const m = action.slice(4);
      this.spawnGarageVehicle(poi, m, this.pl.fleet[m], this.pl.fleetCol[m]);
      this.toast(`${VEHICLE_MODELS[m]?.name} pulled out to the curb.`);
    } else if (c) {
      if (action === 'repair') {
        const rc = Math.ceil((c.maxhp - c.hp) * 3.5);
        if (rc <= 0 || !this.spend(rc)) return;
        c.hp = c.maxhp;
      } else if (action.startsWith('mod:')) {
        const k = action.slice(4) as keyof Vehicle['mods'];
        const modDef = GARAGE_MODS.find((x) => x.k === k);
        if (!modDef) return;
        const lv = Number(c.mods[k]) || 0;
        if (lv >= modDef.max || !this.spend(modDef.price(lv))) return;
        (c.mods as unknown as Record<string, number>)[k] = lv + 1;
        this.applyVehicleMods(c);
        if (k === 'arm') c.hp = c.maxhp;
      } else if (action.startsWith('paint:')) {
        if (!this.spend(150)) return;
        c.col = action.slice(6);
      } else if (action === 'plate') {
        if (!this.spend(80)) return;
        c.mods.plate = `${String.fromCharCode(65 + ri(0, 25), 65 + ri(0, 25))}-${ri(100, 999)}`;
        this.pl.heat = Math.max(0, this.pl.heat - 0.8);
      } else if (action === 'save') {
        this.pl.fleet[c.m] = { ...c.mods };
        this.pl.fleetCol[c.m] = c.col;
        c.owned = true;
        this.toast('Build saved to your fleet.');
      }
    }
    sound.play('buy');
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  private spawnGarageVehicle(poi: Poi | undefined, model: string, mods?: Vehicle['mods'], col?: string) {
    const base = poi ? { x: poi.x - 52, y: poi.y } : { x: this.pl.outX - 42, y: this.pl.outY + 30 };
    const v = this.makeVehicle(base.x, base.y, 1, 'civ', 'none', col || VEHICLE_MODELS[model]?.col, model);
    if (mods) {
      v.mods = { ...mods };
      this.applyVehicleMods(v);
      v.hp = v.maxhp;
    }
    v.owned = true;
    worldCollide(this.world, v, v.r + 4);
    this.cars.push(v);
  }

  private applyVehicleMods(c: Vehicle) {
    const M = VEHICLE_MODELS[c.m] || VEHICLE_MODELS.mako;
    const ratio = c.hp / Math.max(1, c.maxhp);
    c.maxhp = M.hp + 35 * (c.mods.arm || 0);
    c.hp = Math.min(c.maxhp, Math.max(1, ratio * c.maxhp));
  }

  public isMetroClosed(id: string): boolean {
    const fl = this.story.flags.metro;
    return fl === 'closeall' || (fl === 'close3' && (id === 'sub2' || id === 'sub3' || id === 'sub4'));
  }

  public getMetroStations(): { id: string; name: string; dist: number; closed: boolean }[] {
    return METRO_IDS.filter((id) => !!this.world.locPos[id]).map((id) => ({
      id,
      name: this.world.locName[id] || id,
      dist: Math.round(dist2(this.world.locPos[id], this.pl)),
      closed: this.isMetroClosed(id)
    }));
  }

  public setWeather(w: WeatherKind) {
    this.weather = w;
    this.weatherTimer = 150;
    this.lightningFlash = 0;
    this.toast(`Weather changed to ${w.toUpperCase()}.`, 2.2);
    this.saveGame();
    this.emitHud(true);
  }

  /* ---------- Personal 6-Bay Garage ---------- */
  public storeCurrentVehicleInGarage() {
    const target = this.getNearbySellableVehicle();
    if (!target) {
      this.toast('Drive or park a vehicle outside Arin’s 6-Bay Garage first!');
      return;
    }
    const spec = VEHICLE_MODELS[target.m];
    if (spec?.isBoat) {
      this.toast('Boats cannot be parked inside a land garage.');
      return;
    }
    if (this.storedVehicles.length >= 6) {
      this.toast('All 6 garage bays are full! Pull out a vehicle first.');
      return;
    }
    const saved: StoredVehicle = {
      id: `bay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      m: target.m,
      col: target.col,
      hp: target.maxhp,
      maxhp: target.maxhp,
      fuel: target.maxFuel,
      maxFuel: target.maxFuel,
      mods: { ...target.mods }
    };
    this.storedVehicles.push(saved);
    if (this.pl.car === target) {
      this.pl.car = null;
      this.pl.x = target.x + 28;
      this.pl.y = target.y;
    }
    if (this.pl.lastCar === target) this.pl.lastCar = null;
    const idx = this.cars.indexOf(target);
    if (idx >= 0) this.cars.splice(idx, 1);
    sound.play('door');
    this.toast(`Stored ${spec?.name || target.m} in Bay ${this.storedVehicles.length}/6 (repaired & refueled)!`, 3.2);
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  public pullOutStoredVehicle(bayId: string) {
    const idx = this.storedVehicles.findIndex((s) => s.id === bayId);
    if (idx < 0) return;
    const sv = this.storedVehicles[idx];
    this.storedVehicles.splice(idx, 1);
    const poi = this.world.pois.find((p) => p.id === 'player_garage');
    const base = poi ? { x: poi.x + 48, y: poi.y + 42 } : { x: this.pl.outX + 36, y: this.pl.outY + 36 };
    const v = this.makeVehicle(base.x, base.y, 1, 'civ', 'none', sv.col, sv.m);
    v.mods = { ...sv.mods };
    this.applyVehicleMods(v);
    v.hp = sv.hp;
    v.fuel = sv.fuel;
    v.owned = true;
    worldCollide(this.world, v, v.r + 4);
    this.cars.push(v);
    this.pl.lastCar = v;
    sound.playVehicleStart(getVehicleEngineProfile(VEHICLE_MODELS[sv.m]));
    this.toast(`Pulled ${VEHICLE_MODELS[sv.m]?.name || sv.m} onto the garage driveway!`, 3.0);
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  public serviceStoredVehicle(bayId: string, action: 'repair' | 'refuel' | 'paint', hex?: string) {
    const sv = this.storedVehicles.find((s) => s.id === bayId);
    if (!sv) return;
    if (action === 'repair') {
      if (!this.spend(40)) return;
      sv.hp = sv.maxhp;
      sound.play('buy');
      this.toast('Bay vehicle repaired to 100% ($40).');
    } else if (action === 'refuel') {
      if (!this.spend(25)) return;
      sv.fuel = sv.maxFuel;
      sound.play('buy');
      this.toast('Bay vehicle tank filled to 100% ($25).');
    } else if (action === 'paint' && hex) {
      if (!this.spend(60)) return;
      sv.col = hex;
      sound.play('buy');
      this.toast('Bay vehicle repainted ($60).');
    }
    this.saveGame();
    this.emitHud(true);
    this.onModalChange({ ...this.modalPayload });
  }

  /* ---------- Metro Auto Train In/Out Animation ---------- */
  public boardMetroTrain(destId: string) {
    if (this.isMetroClosed(destId)) {
      this.toast('Station closed during emergency.');
      return;
    }
    if (!this.spend(15)) return;
    const p = this.world.locPos[destId];
    if (!p) return;
    this.closeModal();

    if (this.activeInterior && this.activeInterior.id.startsWith('metro_')) {
      this.metroAnim = {
        active: true,
        phase: 'arrive',
        t: 0,
        fromStationId: this.activeInteriorPoi?.id || 'sub1',
        toStationId: destId,
        toStationName: this.world.locName[destId] || destId,
        trainX: -480,
        doorsOpen: 0
      };
      sound.play('buy');
      this.toast(`Metro Express inbound for ${this.world.locName[destId]}...`, 2.6);
      this.emitHud(true);
      return;
    }

    this.pl.x = p.x - 36;
    this.pl.y = p.y;
    this.cam.x = this.pl.x;
    this.cam.y = this.pl.y;
    sound.play('buy');
    this.toast(`Arrived: ${this.world.locName[destId]}`);
    this.emitHud(true);
  }

  public travelMetro(id: string) {
    this.boardMetroTrain(id);
  }

  /* ---------- Taxi Contact Call -> Cab Arrives -> Non-Restricted Map Picker -> 2s Load ---------- */
  public isPointRestrictedForTaxi(x: number, y: number, poi?: Poi | null): { restricted: boolean; reason: string } {
    if (poi && (poi.restricted || poi.type === 'military' || poi.type === 'police' || poi.type === 'alien_citadel' || poi.type === 'prison')) {
      return { restricted: true, reason: `${poi.name} is a RESTRICTED zone — taxis cannot enter!` };
    }
    const rz = isRestrictedZone(this.world, x, y, 110);
    if (rz.restricted) {
      return { restricted: true, reason: `${rz.reason || 'Restricted compound'} — taxis cannot enter!` };
    }
    if (isWaterPoint(this.world, x, y) && !isBridgePoint(this.world, x, y, 16)) {
      return { restricted: true, reason: 'Pick a land or street destination — taxis cannot drive on open ocean!' };
    }
    return { restricted: false, reason: '' };
  }

  public callTaxiToPlayer() {
    if (this.activeInterior) {
      this.toast('Step outside to the street before calling Veyra Yellow Cab!', 3.2);
      return;
    }
    if (this.pl.car && VEHICLE_MODELS[this.pl.car.m]?.isBoat) {
      this.toast('Step ashore first — Yellow Cabs cannot reach open water!', 3.2);
      return;
    }
    const curCheck = this.isPointRestrictedForTaxi(this.pl.x, this.pl.y);
    if (curCheck.restricted) {
      this.toast(`Dispatch refused: ${curCheck.reason}`, 3.6);
      sound.play('bad');
      return;
    }
    if (this.pl.car) {
      this.pl.car.drv = 'none';
      this.pl.x = this.pl.car.x + Math.cos(this.pl.car.a + Math.PI / 2) * 28;
      this.pl.y = this.pl.car.y + Math.sin(this.pl.car.a + Math.PI / 2) * 28;
      this.pl.car = null;
      worldCollide(this.world, this.pl, 7.5);
    }

    // Find a clean nearby street spot ~240–300px away for the Yellow Cab to roll in from
    let spawnX = this.pl.x + 250;
    let spawnY = this.pl.y;
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * TAU;
      const tx = clamp(this.pl.x + Math.cos(ang) * 255, 160, WORLD_W - 160);
      const ty = clamp(this.pl.y + Math.sin(ang) * 255, 160, WORLD_H - 160);
      if (!isWaterPoint(this.world, tx, ty) && !isSolidPoint(this.world, tx, ty)) {
        spawnX = tx;
        spawnY = ty;
        break;
      }
    }
    const cab = this.makeVehicle(spawnX, spawnY, 0, 'civ', 'ai', '#f4c20d', 'taxi');
    cab.a = Math.atan2(this.pl.y - spawnY, this.pl.x - spawnX);
    cab.v = 140;
    this.cars.push(cab);

    this.taxiDispatch = {
      active: true,
      phase: 'approaching',
      destId: '',
      destName: '',
      destX: 0,
      destY: 0,
      fare: 0,
      carUid: cab.uid,
      timer: 0,
      duration: 2.0
    };

    this.pushPhoneMessage(
      'taxi_dispatch',
      'Veyra Yellow Cab',
      'Copy that! Yellow Cab #42 is pulling up to your curb right now — pick any non-restricted drop-off on the map when it arrives.',
      true
    );
    this.closeModal();
    sound.play('phone');
    this.toast('Yellow Cab #42 dispatched! Pulling up to your curb...', 3.2);
    this.emitHud(true);
  }

  public confirmTaxiDestination(destX: number, destY: number, destName: string, poi?: Poi | null) {
    if (!this.taxiDispatch?.active) return;
    const check = this.isPointRestrictedForTaxi(destX, destY, poi);
    if (check.restricted) {
      this.toast(check.reason, 3.4);
      sound.play('bad');
      return;
    }
    const fare = computeTaxiFare(Math.hypot(destX - this.pl.x, destY - this.pl.y));
    if (!this.spend(fare)) return;

    this.taxiDispatch.phase = 'transit';
    this.taxiDispatch.destId = poi?.id || 'custom';
    this.taxiDispatch.destName = destName;
    this.taxiDispatch.destX = destX;
    this.taxiDispatch.destY = destY;
    this.taxiDispatch.fare = fare;
    this.taxiDispatch.timer = 0;
    this.taxiDispatch.duration = 2.0; // Exact 2-second loading transition!

    this.closeModal();
    sound.playVehicleStart(getVehicleEngineProfile(VEHICLE_MODELS.taxi));
    this.toast(`Paid $${fare} fare — heading to ${destName}...`, 2.2);
    this.emitHud(true);
  }

  public cancelTaxiDispatch() {
    if (!this.taxiDispatch) return;
    const cabIdx = this.cars.findIndex((c) => c.uid === this.taxiDispatch?.carUid);
    if (cabIdx >= 0) this.cars.splice(cabIdx, 1);
    this.taxiDispatch = null;
    this.toast('Taxi ride cancelled.', 2.0);
    this.emitHud(true);
  }

  public arcadeSpin(kind: 'slot' | 'flip', bet: number) {
    if (!this.spend(bet)) return;
    if (kind === 'slot') {
      const pool = ['CHR', 'CHR', 'CHR', 'LEM', 'LEM', 'BELL', 'BELL', 'BAR', '777'];
      const r = [0, 1, 2].map(() => pool[ri(0, pool.length - 1)]);
      let mult = 0;
      if (r[0] === r[1] && r[1] === r[2]) {
        mult = ({ '777': 30, BAR: 14, BELL: 9, LEM: 6, CHR: 4 } as Record<string, number>)[r[0]] || 4;
      } else {
        const ch = r.filter((x) => x === 'CHR').length;
        mult = ch === 2 ? 2 : ch === 1 ? 0.25 : 0;
      }
      const win = Math.round(bet * mult);
      this.pl.cash += win;
      this.arcadeState = {
        reels: r,
        msg: win > bet ? `JACKPOT +$${win - bet}!` : win > 0 ? `Returned $${win}` : `No match (-$${bet})`
      };
      sound.play(win >= bet * 4 ? 'win' : win > 0 ? 'pick' : 'bad');
    } else {
      const won = Math.random() < 0.48;
      if (won) this.pl.cash += bet * 2;
      this.arcadeState = {
        reels: [won ? 'HEADS' : 'TAILS'],
        msg: won ? `WIN +$${bet}!` : `Lost $${bet}`
      };
      sound.play(won ? 'win' : 'bad');
    }
    this.modalPayload = { ...this.modalPayload, arcadeState: { ...this.arcadeState } };
    this.saveGame();
    this.emitHud(true);
    this.onModalChange(this.modalPayload);
  }

  public startStreetRace(poi: Poi) {
    if (!this.pl.car) {
      this.toast('Get in a car or motorcycle first!');
      return;
    }
    if (!this.spend(50)) return;
    this.closeModal();
    let ix = Math.round(poi.x / P);
    let iy = Math.round(poi.y / P);
    const cps: { x: number; y: number }[] = [];
    for (let k = 0; k < 5; k++) {
      const n = randomRoadNode(this.world);
      ix = n.ix;
      iy = n.iy;
      cps.push({ x: ix * P, y: iy * P });
    }
    let prev = { x: poi.x, y: poi.y };
    let total = 0;
    const cum: number[] = [];
    for (const c of cps) {
      total += Math.abs(c.x - prev.x) + Math.abs(c.y - prev.y);
      cum.push(total);
      prev = c;
    }
    const diffMult = [0.92, 1, 1.08][this.settings.diff];
    this.race = {
      cps,
      i: 0,
      t: 0,
      cum,
      total,
      off: 0,
      rivals: ['Rex', 'Tina Turbo', 'Big Mo'].map((name) => ({ name, spd: (225 + rnd(0, 42)) * diffMult }))
    };
    sound.play('alert');
    this.toast('Street Race LIVE! Hit the purple checkpoints!');
    this.emitHud(true);
  }

  public startShootingRange() {
    if (this.pl.car) {
      this.toast('Step out of your vehicle first.');
      return;
    }
    if (!this.spend(30)) return;
    this.closeModal();
    this.range = { t: 45, score: 0, hits: 0, targets: [], spawnT: 0.3, ox: this.pl.x, oy: this.pl.y };
    sound.play('alert');
    this.toast('Range HOT! 45 seconds — free ammo!');
    this.emitHud(true);
  }

  /* ---------- Weapons & Kits ---------- */
  public ownedWeapons() {
    return WEAPONS.filter((w) => this.pl.guns[w.id]);
  }

  public curWeapon() {
    const owned = this.ownedWeapons();
    if (this.pl.wi >= owned.length) this.pl.wi = 0;
    return owned[this.pl.wi] || WEAPONS[0];
  }

  public selectWeapon(index: number) {
    const owned = this.ownedWeapons();
    if (index < 0 || index >= owned.length) return;
    this.pl.wi = index;
    const w = owned[index];
    this.toast(`${w.name} (${this.pl.ammo[w.id] || 0})`, 1.5);
    this.emitHud(true);
  }

  public cycleWeapon() {
    const owned = this.ownedWeapons();
    if (owned.length < 2) {
      this.toast('Visit a Gun Shop for more weapons.');
      return;
    }
    this.selectWeapon((this.pl.wi + 1) % owned.length);
  }

  public useMedkit() {
    if (this.mode !== 'play' || this.pl.st !== 'play') return;
    if (this.pl.kits <= 0) {
      this.toast('No medkits. Buy them at a Corner Store or Clinic.');
      return;
    }
    if (this.pl.hp >= 100) {
      this.toast('Health is already full.');
      return;
    }
    this.pl.kits--;
    this.pl.hp = Math.min(100, this.pl.hp + 60);
    this.floatText(this.pl.x, this.pl.y - 20, '+60 HP', '#5ee49b');
    sound.play('pick');
    this.emitHud(true);
  }

  /* ---------- Punch / Melee Combat (F key, Right-Click, or Bare Knuckles) ---------- */
  public performPunch() {
    if (this.mode !== 'play' || this.pl.st !== 'play' || this.pl.car || this.pl.punchCd > 0) return;
    this.pl.punchCd = 0.28;
    this.pl.punchT = 0.24;
    this.pl.punchCombo = (this.pl.punchCombo + 1) % 3;
    const isFinisher = this.pl.punchCombo === 0;
    const dmg = isFinisher ? 34 : 24;
    const dx = Math.cos(this.pl.a);
    const dy = Math.sin(this.pl.a);

    // Small crisp forward step lunge
    this.pl.x += dx * 8;
    this.pl.y += dy * 8;
    if (this.activeInterior) {
      this.pl.x = clamp(this.pl.x, 12, this.activeInterior.w - 12);
      this.pl.y = clamp(this.pl.y, 12, this.activeInterior.h - 12);
    } else {
      worldCollide(this.world, this.pl, 7.5);
    }

    sound.play('punch_swing');
    const activePedList = this.activeInterior ? this.interiorPeds : this.peds;
    let landed = false;

    for (const p of activePedList) {
      if (p.koT > 0 || p.st === 'storyNpc' || p.st === 'storyExit') continue;
      const rx = p.x - this.pl.x;
      const ry = p.y - this.pl.y;
      const d = Math.hypot(rx, ry);
      if (d > 54) continue;
      const dot = (rx * dx + ry * dy) / Math.max(0.01, d);
      if (d > 22 && dot < 0.15) continue;

      landed = true;
      // Knockback + Stun!
      const push = isFinisher ? 26 : 16;
      p.x += dx * push;
      p.y += dy * push;
      p.stunT = isFinisher ? 1.35 : 0.85;
      if (!this.activeInterior) worldCollide(this.world, p, 7);

      // Shoving an arresting officer resets the 3-second bust countdown!
      if (p.st === 'officer' || p.st === 'soldier' || p.st === 'guard') {
        if (this.pl.bust > 0) {
          this.pl.bust = 0;
          this.floatText(this.pl.x, this.pl.y - 30, 'SHOVED BACK!', '#fbbf24');
        }
        if (p.st === 'guard') this.alertInteriorGuards();
      }

      const wasAlive = p.hp > 0;
      this.hitPed(p, dmg, dx, dy);
      if (wasAlive && p.hp <= 0) {
        this.advanceSideMissionProgress('punch_ko', 1);
      }
      this.burst(p.x, p.y - 10, 7, ['#fbbf24', '#f8fafc', '#ef4444'], 125, 0.25, 3.5);
    }

    // Melee hunting against nearby forest wildlife!
    if (!this.activeInterior) {
      for (let k = this.animals.length - 1; k >= 0; k--) {
        const an = this.animals[k];
        if (an.species === 'bird') continue;
        const rx = an.x - this.pl.x;
        const ry = an.y - this.pl.y;
        const d = Math.hypot(rx, ry);
        if (d > 56) continue;
        const dot = (rx * dx + ry * dy) / Math.max(0.01, d);
        if (d > 24 && dot < 0.1) continue;
        landed = true;
        this.hitAnimal(an, dmg, dx, dy);
        break;
      }
    }

    if (landed) {
      sound.play(isFinisher ? 'punch_ko' : 'punch_hit');
      this.hitstop = Math.max(this.hitstop, isFinisher ? 0.055 : 0.025);
      this.addTrauma(isFinisher ? 0.24 : 0.12);
      this.floatText(this.pl.x + dx * 18, this.pl.y - 26, isFinisher ? 'KO HOOK!' : 'POW!', '#fbbf24');
    }
    this.emitHud(true);
  }

  /* ---------- Input Handling ---------- */
  private handleKeyDown = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();

    if (this.mode === 'title') {
      if (k === 'enter' || k === ' ') {
        e.preventDefault();
        this.beginGame(true);
      }
      return;
    }

    if (this.mode === 'menu' || this.mode === 'map' || this.mode === 'phone' || this.mode === 'paper' || this.mode === 'shop' || this.mode === 'dlg') {
      if (this.modalPayload.kind === 'mission_failed') {
        if (k === 'enter' || k === ' ') {
          e.preventDefault();
          this.restartCurrentMission(false);
        }
        return;
      }
      if (k === 'escape' || (k === 'p' && this.mode === 'menu') || (k === 'm' && this.mode === 'map') || (k === 't' && this.mode === 'phone')) {
        e.preventDefault();
        this.closeModal();
      }
      return;
    }

    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === ' ' && !e.repeat && this.mode === 'play' && this.handleSpaceInteraction()) {
      return;
    }
    this.keys[k] = true;
    if (e.repeat || this.mode !== 'play') return;

    if (k === 'e') this.pressInteract();
    else if (k === 'f') this.performPunch();
    else if (k === 'g') this.refuelWithJerrycan();
    else if (k === 'q') this.cycleWeapon();
    else if (k === 'h') this.useMedkit();
    else if (k === 't' || k === 'tab') {
      e.preventDefault();
      this.openPhone();
    } else if (k === 'm') this.openMap();
    else if (k === 'escape' || k === 'p') this.openMenu();
    else if (k === '[') this.updateSettings({ zoomPref: clamp(Math.round((this.settings.zoomPref - 0.1) * 10) / 10, 0.8, 1.35) });
    else if (k === ']') this.updateSettings({ zoomPref: clamp(Math.round((this.settings.zoomPref + 0.1) * 10) / 10, 0.8, 1.35) });
    else if (k.length === 1 && k >= '1' && k <= '9') this.selectWeapon(Number(k) - 1);
    else if (k === '0') this.selectWeapon(9);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.key.toLowerCase()] = false;
  };

  private inp = {
    up: () => !!(this.keys['w'] || this.keys['arrowup'] || this.touchKeys.up || this.touchKeys['w']),
    down: () => !!(this.keys['s'] || this.keys['arrowdown'] || this.touchKeys.down || this.touchKeys['s']),
    left: () => !!(this.keys['a'] || this.keys['arrowleft'] || this.touchKeys.left || this.touchKeys['a']),
    right: () => !!(this.keys['d'] || this.keys['arrowright'] || this.touchKeys.right || this.touchKeys['d']),
    fire: () => !!(this.keys[' '] || this.touchKeys.fire || this.touchKeys[' ']),
    sprint: () => !!this.keys['shift']
  };

  /* ---------- Particles, Damage, Feedback ---------- */
  private burst(x: number, y: number, n: number, cols: string[], sp: number, life: number, size: number) {
    for (let i = 0; i < n; i++) {
      const p = this.particles[this.partCursor];
      this.partCursor = (this.partCursor + 1) % this.particles.length;
      const a = rnd(0, TAU);
      const s = rnd(sp * 0.25, sp);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(a) * s;
      p.vy = Math.sin(a) * s;
      p.life = rnd(life * 0.5, life);
      p.max = life;
      p.col = cols[ri(0, cols.length - 1)];
      p.size = rnd(size * 0.6, size);
    }
  }

  private addTrauma(amount: number) {
    this.trauma = clamp(this.trauma + amount, 0, 1);
  }

  private floatText(x: number, y: number, txt: string, col = '#5ee49b') {
    this.floats.push({ x, y, txt, col, life: 1.15 });
  }

  public toast(msg: string, secs = 3.2) {
    this.toastMsg = msg;
    this.toastT = secs;
    this.emitHud(true);
  }

  private showBanner(title: string, subtitle: string, tone: HudSnapshot['banner']['tone'], secs: number) {
    this.banner = { title, subtitle, tone, t: secs };
    this.emitHud(true);
  }

  public worldToScreen(wx: number, wy: number): { x: number; y: number } {
    const speedZoomOut = this.pl.car ? Math.min(0.2, Math.abs(this.pl.car.v) / 2200) : 0;
    const z = this.activeInterior
      ? clamp(this.vw / 940, 0.9, 1.32) * this.settings.zoomPref
      : this.baseZoom * this.settings.zoomPref * (1 - speedZoomOut);
    const pitchY = this.activeInterior ? 1.0 : CAM_PITCH_Y;
    return {
      x: this.vw / 2 + (wx - this.cam.x) * z,
      y: this.vh / 2 + (wy - this.cam.y) * z * pitchY
    };
  }

  public getDialogueSpeakerAnchor(speakerId?: string, fallbackCharId?: string): { x: number; y: number } {
    const id = speakerId || fallbackCharId || 'arin';
    if (id === 'arin') {
      return this.worldToScreen(this.pl.x, this.pl.y);
    }
    const list = this.activeInterior ? this.interiorPeds : this.peds;
    if (this.activeStoryNpc && list.includes(this.activeStoryNpc)) {
      if (!speakerId || this.activeStoryNpc.charId === id || id === fallbackCharId) {
        return this.worldToScreen(this.activeStoryNpc.x, this.activeStoryNpc.y);
      }
    }
    const ch = CHAR_BY_ID[id];
    const match = list.find(
      (p) =>
        p.koT <= 0 &&
        (p.charId === id ||
          (ch && (p.displayName === ch.name || p.displayName === ch.shortName)))
    );
    if (match) {
      return this.worldToScreen(match.x, match.y);
    }
    if (this.activeStoryNpc && list.includes(this.activeStoryNpc)) {
      return this.worldToScreen(this.activeStoryNpc.x, this.activeStoryNpc.y);
    }
    return this.worldToScreen(this.pl.x, this.pl.y);
  }

  private say(who: string, text: string, secs?: number) {
    if (!this.settings.caps) return;
    const ch = CHARACTERS.find((c) => c.name === who || c.shortName === who);
    const color = ch?.color || (who === 'Dispatch' ? '#38bdf8' : who === 'Narrator' ? '#94a3b8' : '#fbbf24');
    const ttl = secs || Math.max(3.2, text.length * 0.055);
    const list = this.activeInterior ? this.interiorPeds : this.peds;
    let tx = this.pl.x;
    let ty = this.pl.y;
    let uid: number | undefined = -999;
    if (who !== 'Arin Vale' && who !== 'Arin') {
      const npc = list.find(
        (p) =>
          p.koT <= 0 &&
          ((ch && p.charId === ch.id) || p.displayName === who || (ch && p.displayName === ch.shortName))
      );
      if (npc) {
        tx = npc.x;
        ty = npc.y;
        uid = npc.uid;
      }
    }
    this.pushSpeechBubble(tx, ty, who, text, color, ttl, uid, false);
  }

  private addHeatPoints(deltaPts: number, maxStars = 7) {
    if (this.policeDisabled) return;
    const res = addWantedHeat(this.pl.heatPts, deltaPts, maxStars);
    this.pl.heatPts = res.heatPts;
    this.pl.heat = res.stars;
    if (res.stars >= 3) this.halfStarBonus = false;
  }

  private setMinHeatStars(stars: number) {
    if (this.policeDisabled) return;
    const clamped = clamp(stars, 0, 7);
    const whole = Math.floor(clamped);
    const hasHalf = clamped - whole >= 0.49 && whole < 3;
    const minPts = whole > 0 ? WANTED_THRESHOLDS[whole] + 15 : 0;
    const prev = this.wanted();
    if (whole === 0 && hasHalf) {
      this.halfStarWanted = true;
      this.halfStarTimer = Math.max(this.halfStarTimer, 22);
    } else if (whole >= 1) {
      this.halfStarWanted = false;
      if (this.pl.heatPts < minPts) {
        this.pl.heatPts = minPts;
        this.pl.heat = wantedStarsFromHeat(this.pl.heatPts);
      }
      if (whole < 3) {
        if (hasHalf && this.pl.heat === whole) {
          this.halfStarBonus = true;
        } else if (!hasHalf && this.pl.heat >= whole && clamped > prev) {
          this.halfStarBonus = false;
        }
      } else {
        this.halfStarBonus = false;
      }
    }
    if (this.wanted() > prev) sound.play('police_chirp');
  }

  private addHeat(h: number) {
    if (this.policeDisabled) return;
    this.addHeatPoints(h * 48, 7);
  }

  public wanted(): number {
    if (this.policeDisabled) return 0;
    const base = wantedStarsFromHeat(this.pl.heatPts);
    if (base === 0 && this.halfStarWanted) return 0.5;
    if (base >= 1 && base < 3 && this.halfStarBonus) return base + 0.5;
    return base;
  }

  private applyHiddenCrime(
    ev:
      | { kind: 'fight_witnessed' }
      | { kind: 'witness_reported' }
      | { kind: 'murder_confirmed' }
      | { kind: 'same_car_kill' }
      | { kind: 'fled_investigation' }
      | { kind: 'indoor_crime_witnessed' }
      | { kind: 'cop_killed'; copsKilledCount: number }
      | { kind: 'police_car_burned'; burnedPoliceCarsCount: number }
      | { kind: 'cars_burned'; burnedCarsCount: number }
      | { kind: 'military_breach' }
  ) {
    if (this.policeDisabled) return;
    const cur = this.wanted();
    const mappedEvent =
      ev.kind === 'fight_witnessed'
        ? 'fight_witnessed'
        : ev.kind === 'witness_reported'
          ? 'crime_witnessed'
          : ev.kind === 'murder_confirmed'
            ? 'murder_confirmed'
            : ev.kind === 'same_car_kill'
              ? 'same_car_kill'
              : ev.kind === 'fled_investigation'
                ? 'fled_investigation'
                : ev.kind === 'indoor_crime_witnessed'
                  ? 'indoor_alarm'
                  : ev.kind === 'cop_killed'
                    ? 'cop_killed'
                    : ev.kind === 'police_car_burned'
                      ? 'police_car_burned'
                      : ev.kind === 'cars_burned'
                        ? 'car_burned'
                        : 'tactical_escalation';
    const next = evaluateHiddenWantedStars({
      currentStars: cur,
      event: mappedEvent,
      burnedCars: ev.kind === 'cars_burned' ? ev.burnedCarsCount : this.burnedCarsCount,
      burnedPoliceCars: ev.kind === 'police_car_burned' ? ev.burnedPoliceCarsCount : this.burnedPoliceCarsCount,
      copsKilled: ev.kind === 'cop_killed' ? ev.copsKilledCount : this.copsKilledCount
    });
    if (next === 0.5 && cur < 0.5) {
      this.halfStarWanted = true;
      this.halfStarTimer = 24;
      sound.play('police_radio');
      this.emitHud(true);
      return;
    }
    if (next >= 1) {
      this.halfStarWanted = false;
      this.setMinHeatStars(next);
      if (next >= 4 && cur < 4) {
        this.spawnRoadblockUnits();
      }
      if (next >= 7 && cur < 7) {
        this.spawnTankUnits();
      }
      this.emitHud(true);
    }
  }

  private spawnTankUnits() {
    for (let k = 0; k < 2; k++) {
      this.spawnAmbientVehicle('mil', this.pl.x, this.pl.y);
    }
    this.toast('HEAVY ARMOR DEPLOYED!', 3.6);
    sound.play('alert');
  }

  private pushSpeechBubble(
    x: number,
    y: number,
    speaker: string,
    text: string,
    color = '#fbbf24',
    ttl = 4.2,
    entityUid?: number,
    awaitSpace = false
  ) {
    // Replace existing bubble from same entity/speaker so bubbles never stack messily
    const idx = this.speechBubbles.findIndex(
      (b) => (entityUid !== undefined && b.entityUid === entityUid) || (b.speaker === speaker && Math.hypot(b.x - x, b.y - y) < 80)
    );
    const next: SpeechBubble = {
      id: `sb_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      x,
      y,
      speaker,
      text,
      color,
      ttl,
      entityUid,
      awaitSpace
    };
    if (idx >= 0) this.speechBubbles[idx] = next;
    else this.speechBubbles.push(next);
    if (this.speechBubbles.length > 8) this.speechBubbles.shift();
  }

  private startWitnessCall(
    x: number,
    y: number,
    indoor: boolean,
    targetStars: 0.5 | 1,
    reason: string,
    meta?: {
      crimeType?: 'fight' | 'murder' | 'same_car_kill' | 'indoor' | 'other';
      aggressor?: 'player' | 'npc';
      aggressorUid?: number;
      crimeCarUid?: number;
    }
  ) {
    if (this.policeDisabled) return;
    if (this.wanted() >= targetStars && meta?.crimeType !== 'same_car_kill') return;
    if (this.witnessCalls.some((wc) => wc.indoor === indoor && wc.targetStars >= targetStars)) return;

    const list = indoor ? this.interiorPeds : this.peds;
    let witness: Ped | null = null;
    let bestD = indoor ? 720 : 420;
    for (const p of list) {
      if (p.koT > 0 || p.st === 'storyNpc' || p.st === 'thug' || p.st === 'alien' || p.st === 'brawler') continue;
      if (!indoor && p.st !== 'walk' && p.st !== 'flee') continue;
      if (p.witnessCalling) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bestD) {
        bestD = d;
        witness = p;
      }
    }
    if (!witness && !indoor) return;
    if (witness) {
      witness.witnessCalling = true;
      witness.npcActivity = 'phone';
      this.pushSpeechBubble(
        witness.x,
        witness.y,
        witness.displayName || 'Witness',
        targetStars === 0.5 ? '911! There is a street fight breaking out!' : '911! Send police right now!',
        targetStars === 0.5 ? '#fde047' : '#f87171',
        3.2,
        witness.uid,
        false
      );
    }
    const crimeType: WitnessCallState['crimeType'] =
      meta?.crimeType ?? (indoor ? 'indoor' : targetStars === 0.5 ? 'fight' : 'other');
    this.witnessCalls.push({
      id: `wc_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      witnessUid: witness?.uid ?? -1,
      x: witness ? witness.x : x,
      y: witness ? witness.y : y,
      phase: 'calling',
      timer: WITNESS_CALL_SECONDS,
      indoor,
      targetStars,
      reason,
      crimeType,
      aggressor: meta?.aggressor ?? 'player',
      aggressorUid: meta?.aggressorUid,
      crimeCarUid: meta?.crimeCarUid
    });
    sound.play('phone');
  }

  private spawnInvestigatingOfficersNear(tx: number, ty: number): number[] {
    const z = this.baseZoom * this.settings.zoomPref;
    const uids: number[] = [];
    for (let tries = 0; tries < 28 && uids.length < 2; tries++) {
      const ang = rnd(0, TAU);
      const dist = rnd(580, 860);
      const sx = clamp(tx + Math.cos(ang) * dist, 120, WORLD_W - 120);
      const sy = clamp(ty + Math.sin(ang) * dist, 120, WORLD_H - 120);
      if (isSolidPoint(this.world, sx, sy) || isWaterPoint(this.world, sx, sy)) continue;
      if (!isOutsideVisibleViewport(sx, sy, this.cam.x, this.cam.y, this.vw, this.vh, z, 135)) continue;
      const cop = this.spawnPed(sx, sy, 'officer');
      cop.life = 42;
      cop.investigateT = 26;
      cop.hp = cop.maxhp = 60;
      cop.displayName = uids.length === 0 ? 'Ofc. Reyes' : 'Ofc. Miller';
      uids.push(cop.uid);
    }
    return uids;
  }

  private spawnRoadblockUnits() {
    for (let k = 0; k < 2; k++) {
      this.spawnAmbientVehicle('cop', this.pl.x, this.pl.y);
      this.spawnAmbientVehicle('mil', this.pl.x, this.pl.y);
    }
  }

  private handleSpaceInteraction(): boolean {
    if (this.pl.st !== 'play') return false;
    // 1. If a speech bubble is waiting for Arin's SPACE reply, advance it!
    const waitingIdx = this.speechBubbles.findIndex((b) => b.awaitSpace);
    if (waitingIdx >= 0) {
      const b = this.speechBubbles[waitingIdx];
      b.awaitSpace = false;
      b.ttl = 0.8;
      if (this.activeSpaceTarget && this.activeSpaceTarget.stage === 'npc_spoke') {
        const tgt = this.activeSpaceTarget;
        this.pushSpeechBubble(this.pl.x, this.pl.y, 'Arin Vale', tgt.arinReply, '#38bdf8', 3.4, -999, false);
        sound.play('pick');
        const cb = tgt.onAfter;
        this.activeSpaceTarget = null;
        if (cb) cb();
        this.emitHud(true);
        return true;
      }
      // Chase speech reply
      this.pushSpeechBubble(this.pl.x, this.pl.y, 'Arin Vale', 'Stop running — talk to me before VPD locks this block down!', '#38bdf8', 3.2, -999, false);
      if (this.chase?.ped) {
        this.chase.ped.stunT = 1.4;
      } else if (this.chase?.veh) {
        this.chase.veh.v *= 0.45;
      }
      sound.play('pick');
      this.emitHud(true);
      return true;
    }

    // 2. If approaching an interactable NPC with overhead prompt, SPACE starts their speech balloon!
    if (this.activeSpaceTarget && this.activeSpaceTarget.stage === 'prompt') {
      const tgt = this.activeSpaceTarget;
      if (tgt.id.startsWith('story_') && tgt.onAfter) {
        this.activeSpaceTarget = null;
        tgt.onAfter();
        this.emitHud(true);
        return true;
      }
      tgt.stage = 'npc_spoke';
      this.pushSpeechBubble(tgt.x, tgt.y, tgt.speaker, tgt.line, tgt.color, 999, undefined, true);
      sound.play('pick');
      this.emitHud(true);
      return true;
    }

    return false;
  }

  private hurtPlayer(d: number) {
    const mult = [0.68, 1.0, 1.35][this.settings.diff];
    let dmg = d * mult;
    if (this.pl.car) {
      const M = VEHICLE_MODELS[this.pl.car.m];
      if (M?.isBike) {
        this.pl.hp -= dmg * 0.55;
        this.pl.hitFlash = 0.08;
      }
      this.hurtCar(this.pl.car, dmg * 0.5);
      return;
    }
    if (this.pl.armor > 0) {
      const ab = Math.min(this.pl.armor, dmg * 0.62);
      this.pl.armor -= ab;
      dmg -= ab;
    }
    this.pl.hp -= dmg;
    this.pl.hitFlash = 0.09;
    this.addTrauma(0.28);
    sound.play('hit');
  }

  private hurtCar(c: Vehicle, d: number) {
    if (d <= 0) return;
    const dmg = d * (1 - 0.14 * (c.mods.arm || 0));
    c.hp -= dmg;
    c.hitFlash = 0.06;
    if (c === this.pl.car) this.addTrauma(Math.min(0.55, dmg * 0.03));

    if (this.chase && this.chase.veh === c) {
      this.chase.hp = Math.max(0, c.hp);
      if (c.hp <= 0) {
        this.completeChaseSuccess(c.x, c.y);
        return;
      }
    }

    if (c.hp <= 0) this.explodeCar(c);
  }

  private explodeCar(c: Vehicle) {
    const idx = this.cars.indexOf(c);
    if (idx < 0) return;
    this.cars.splice(idx, 1);
    const isTanker = c.m === 'tanker';
    const blastR = isTanker ? 185 : 92;
    this.burst(
      c.x,
      c.y,
      isTanker ? 60 : 34,
      ['#fbbf24', '#f97316', '#ef4444', '#64748b', '#1e293b'],
      isTanker ? 380 : 270,
      isTanker ? 1.25 : 0.9,
      isTanker ? 13 : 9
    );
    this.addTrauma(isTanker ? 1.0 : 0.85);
    this.hitstop = isTanker ? 0.08 : 0.055;
    sound.play(isTanker ? 'tanker_blast' : 'car_blast');
    if (isTanker) {
      this.floatText(c.x, c.y - 24, 'JP-8 TANKER DETONATION!', '#f97316');
    }

    if (c === this.pl.car) {
      this.pl.car = null;
      this.pl.hp -= isTanker ? 75 : 48;
      this.toast(isTanker ? 'JP-8 Fuel Tanker exploded!' : 'Your vehicle blew up!');
    }
    for (const o of [...this.cars]) {
      if (o !== c && dist2(o, c) < blastR) {
        o.hp -= isTanker ? 120 : 44;
        if (o.hp <= 0) this.explodeCar(o);
      }
    }
    for (const p of this.peds) {
      if (p.koT <= 0 && dist2(p, c) < blastR) this.knockOutPed(p, false, p.x - c.x, p.y - c.y);
    }
    if (!this.pl.car && dist2(this.pl, c) < blastR) this.hurtPlayer(isTanker ? 58 : 36);
    this.burnedCarsCount++;
    if (c.kind === 'cop' || c.kind === 'mil') {
      this.burnedPoliceCarsCount++;
      this.applyHiddenCrime({ kind: 'police_car_burned', burnedPoliceCarsCount: this.burnedPoliceCarsCount });
      if (this.wanted() < 3) this.addHeatPoints(isTanker ? 120 : 65, 3);
    } else if (this.burnedCarsCount >= 3) {
      this.applyHiddenCrime({ kind: 'cars_burned', burnedCarsCount: this.burnedCarsCount });
    } else {
      this.startWitnessCall(c.x, c.y, false, 1, 'car_explosion', { crimeType: 'other', aggressor: 'player' });
    }
  }

  private spawnPed(x: number, y: number, st: Ped['st'], axis?: number): Ped {
    const isWoman = st === 'walk' ? Math.random() < 0.52 : st === 'officer' && Math.random() < 0.25;
    const outfitCol =
      st === 'officer'
        ? '#1e3a8a'
        : st === 'soldier'
          ? '#4b5943'
          : isWoman
            ? FEMALE_OUTFITS[ri(0, FEMALE_OUTFITS.length - 1)]
            : PED_JACKETS[ri(0, PED_JACKETS.length - 1)];
    const p: Ped = {
      uid: this.nextUid++,
      x,
      y,
      a: rnd(0, TAU),
      st,
      col: outfitCol,
      hairCol: HAIR_COLS[ri(0, HAIR_COLS.length - 1)],
      pantsCol: st === 'officer' ? '#0f172a' : st === 'soldier' ? '#2c3527' : isWoman ? '#27272a' : '#1e293b',
      hat: st === 'officer' ? 'cap' : st === 'soldier' ? 'helmet' : !isWoman && Math.random() < 0.16 ? 'beanie' : 'none',
      gender: isWoman ? 'female' : 'male',
      hairStyle: isWoman ? FEMALE_HAIR_STYLES[ri(0, FEMALE_HAIR_STYLES.length - 1)] : 'short',
      skirt: isWoman && st === 'walk' && Math.random() < 0.56,
      hasPurse: isWoman && st === 'walk' && Math.random() < 0.62,
      t: rnd(1.5, 4.5),
      axis: axis ?? ri(0, 1),
      dir: Math.random() < 0.5 ? 1 : -1,
      cd: 0,
      windup: 0,
      windupMax: 0,
      life: 60,
      flee: 0,
      hp: 34,
      maxhp: 34,
      stride: rnd(0, TAU),
      hitFlash: 0,
      koT: 0,
      koVx: 0,
      koVy: 0,
      canFight: st === 'walk' && Math.random() < 0.34
    };
    this.peds.push(p);
    return p;
  }

  private seedInitialAnimals() {
    // Seed ducks on every nearby pond, forest wildlife, neighborhood dogs & soaring birds
    for (const pn of this.world.ponds) {
      if (Math.hypot(pn.x - this.pl.x, pn.y - this.pl.y) < 3500) {
        for (let k = 0; k < 2; k++) {
          this.spawnAnimal('duck', pn.x + rnd(-pn.rx * 0.45, pn.rx * 0.45), pn.y + rnd(-pn.ry * 0.45, pn.ry * 0.45), pn.x, pn.y);
        }
      }
    }
    for (let k = 0; k < 12; k++) {
      this.spawnAmbientAnimalNear(this.pl.x, this.pl.y);
    }
  }

  private spawnAnimal(species: AnimalSpecies, x: number, y: number, homeX = x, homeY = y): Animal {
    const colMap: Record<AnimalSpecies, string[]> = {
      deer: ['#b47b4a', '#a66d3e', '#c28a59'],
      fox: ['#d95f27', '#c24d1b'],
      wolf: ['#64748b', '#475569', '#78716c'],
      rabbit: ['#d6cfc4', '#b8a898', '#f1ece4'],
      duck: ['#a8a29e', '#78716c', '#d6d3d1'],
      dog: ['#b87a42', '#7c4e28', '#d4a66a', '#475569'],
      bird: ['#e2e8f0', '#94a3b8', '#cbd5e1']
    };
    const pal = colMap[species];
    const baseSpd = species === 'bird' ? rnd(85, 130) : species === 'duck' ? rnd(16, 26) : rnd(24, 52);
    const maxHpMap: Record<AnimalSpecies, number> = {
      deer: 45,
      wolf: 55,
      fox: 30,
      rabbit: 18,
      duck: 18,
      dog: 36,
      bird: 15
    };
    const maxhp = maxHpMap[species] || 30;
    const an: Animal = {
      uid: this.nextUid++,
      species,
      x,
      y,
      a: rnd(0, TAU),
      speed: baseSpd,
      baseSpeed: baseSpd,
      stride: rnd(0, TAU),
      timer: rnd(1.5, 4.5),
      state: species === 'bird' ? 'fly' : species === 'duck' ? 'swim' : 'walk',
      col: pal[ri(0, pal.length - 1)],
      accentCol: species === 'fox' ? '#f8fafc' : species === 'duck' ? '#15803d' : '#f1f5f9',
      scale: rnd(0.92, 1.08),
      altitude: species === 'bird' ? rnd(70, 125) : 0,
      homeX,
      homeY,
      homeR: species === 'duck' ? 85 : 340,
      hp: maxhp,
      maxhp,
      hitFlash: 0
    };
    this.animals.push(an);
    return an;
  }

  private spawnAmbientAnimalNear(cx: number, cy: number) {
    if (this.animals.length >= 28) return;
    // 1. Check for nearby ponds to populate with ducks
    for (const pn of this.world.ponds) {
      if (Math.hypot(pn.x - cx, pn.y - cy) < 1300) {
        const duckCount = this.animals.filter((a) => a.species === 'duck' && Math.hypot(a.x - pn.x, a.y - pn.y) < pn.rx + 80).length;
        if (duckCount < 3) {
          this.spawnAnimal('duck', pn.x + rnd(-pn.rx * 0.4, pn.rx * 0.4), pn.y + rnd(-pn.ry * 0.4, pn.ry * 0.4), pn.x, pn.y);
          return;
        }
      }
    }

    // 2. Try spawning biome-appropriate wildlife within 240..980 px of camera/player
    const ang = rnd(0, TAU);
    const dist = rnd(260, 960);
    const sx = clamp(cx + Math.cos(ang) * dist, 120, WORLD_W - 120);
    const sy = clamp(cy + Math.sin(ang) * dist, 120, WORLD_H - 120);
    const ci = clamp(Math.floor(sx / P), 0, NX - 1);
    const cj = clamp(Math.floor(sy / P), 0, NY - 1);
    const bl = this.world.blocks[ci * NY + cj];
    if (!bl) return;

    if (Math.random() < 0.22) {
      this.spawnAnimal('bird', sx, sy, cx, cy);
      return;
    }

    if (bl.river) {
      this.spawnAnimal('duck', sx, sy, sx, sy);
      return;
    }
    if (bl.water || bl.alienIsland || bl.compound === 'military' || bl.compound === 'prison') return;

    if (bl.forest || bl.compound === 'haunted') {
      const hmr = this.world.hauntedHouse.manorRect;
      const hcx = hmr.x + hmr.w * 0.5;
      const hcy = hmr.y + hmr.h * 0.5;
      const nearHaunted = Math.hypot(sx - hcx, sy - hcy) < 1800;
      const roll = Math.random();
      const sp: AnimalSpecies = nearHaunted && roll < 0.35 ? 'wolf' : roll < 0.42 ? 'deer' : roll < 0.72 ? 'fox' : 'rabbit';
      this.spawnAnimal(sp, sx, sy, sx, sy);
    } else if (bl.park) {
      this.spawnAnimal(Math.random() < 0.55 ? 'rabbit' : 'dog', sx, sy, sx, sy);
    } else if (Math.random() < 0.45) {
      this.spawnAnimal('dog', sx, sy, sx, sy);
    }
  }

  private updateAnimals(dt: number) {
    this.animalSpawnT -= dt;
    if (this.animalSpawnT <= 0) {
      this.animalSpawnT = 0.65;
      this.spawnAmbientAnimalNear(this.pl.x, this.pl.y);
    }

    for (let k = this.animals.length - 1; k >= 0; k--) {
      const a = this.animals[k];
      if ((a.hitFlash ?? 0) > 0) a.hitFlash = Math.max(0, (a.hitFlash ?? 0) - dt);
      const dPl = Math.hypot(a.x - this.pl.x, a.y - this.pl.y);
      if (dPl > 1850) {
        this.animals.splice(k, 1);
        continue;
      }

      // Fallen / knocked-down animal (hit by car or bike)
      if (a.state === 'down' || (a.koT ?? 0) > 0) {
        a.koT = (a.koT ?? 0.01) + dt;
        a.x += (a.koVx ?? 0) * dt;
        a.y += (a.koVy ?? 0) * dt;
        a.koVx = (a.koVx ?? 0) * Math.pow(0.06, dt);
        a.koVy = (a.koVy ?? 0) * Math.pow(0.06, dt);
        worldCollide(this.world, a, 7);
        if (a.koT >= 4.5) {
          this.animals.splice(k, 1);
        }
        continue;
      }

      if (a.species === 'bird') {
        a.a += Math.sin(this.time * 0.6 + a.uid) * 0.35 * dt;
        a.x += Math.cos(a.a) * a.speed * dt;
        a.y += Math.sin(a.a) * a.speed * dt;
        continue;
      }

      if (a.species === 'duck') {
        a.timer -= dt;
        if (a.timer <= 0) {
          a.timer = rnd(2.2, 5.0);
          const toHome = Math.atan2(a.homeY - a.y, a.homeX - a.x);
          a.a = Math.hypot(a.x - a.homeX, a.y - a.homeY) > 70 ? toHome + rnd(-0.6, 0.6) : rnd(0, TAU);
        }
        const nx = a.x + Math.cos(a.a) * a.speed * dt;
        const ny = a.y + Math.sin(a.a) * a.speed * dt;
        // Stay inside pond or river water
        const inPond = this.world.ponds.some(
          (pn) => ((nx - pn.x) / (pn.rx - 10)) ** 2 + ((ny - pn.y) / (pn.ry - 10)) ** 2 <= 1
        );
        const ci = clamp(Math.floor(nx / P), 0, NX - 1);
        const cj = clamp(Math.floor(ny / P), 0, NY - 1);
        if (inPond || this.world.blocks[ci * NY + cj]?.river) {
          a.x = nx;
          a.y = ny;
        } else {
          a.a += Math.PI * 0.85;
        }
        a.stride += dt * 4;
        continue;
      }

      // Hostile dog (provoked when attacked) chases and bites the player!
      if (a.species === 'dog' && a.hostile) {
        a.biteCd = Math.max(0, (a.biteCd ?? 0) - dt);
        a.timer -= dt;
        if (this.pl.st !== 'play' || dPl > 480 || a.timer <= 0) {
          a.hostile = false;
          a.state = 'walk';
          a.timer = rnd(2.0, 4.0);
        } else {
          a.state = 'chase';
          const toPl = Math.atan2(this.pl.y - a.y, this.pl.x - a.x);
          a.a = turnTo(a.a, toPl, 10 * dt);
          if (dPl > 20) {
            const chaseSpd = 162;
            const nx = a.x + Math.cos(a.a) * chaseSpd * dt;
            const ny = a.y + Math.sin(a.a) * chaseSpd * dt;
            if (!isSolidPoint(this.world, nx, ny) && !isWaterPoint(this.world, nx, ny)) {
              a.x = nx;
              a.y = ny;
              a.stride += chaseSpd * dt * 0.16;
            }
          }
          if (dPl < 26 && (a.biteCd ?? 0) <= 0 && !this.pl.car && this.pl.st === 'play') {
            a.biteCd = 0.95;
            this.hurtPlayer(9);
            sound.play('animal_dog');
            this.burst(this.pl.x, this.pl.y - 6, 6, ['#ef4444', '#fca5a5'], 95, 0.24, 3.0);
            this.floatText(this.pl.x, this.pl.y - 24, 'DOG BITE!', '#ef4444');
          }
          continue;
        }
      }

      // Land animals: deer, fox, wolf, rabbit, dog
      const startled =
        (dPl < (this.pl.car ? 210 : 120) && a.species !== 'dog') ||
        (this.pl.lastShot < 1.2 && dPl < 420 && !a.hostile);

      if (startled) {
        a.state = 'flee';
        a.a = Math.atan2(a.y - this.pl.y, a.x - this.pl.x) + rnd(-0.25, 0.25);
        a.timer = rnd(1.8, 3.2);
      } else {
        a.timer -= dt;
        if (a.timer <= 0) {
          if (a.state === 'walk' && Math.random() < 0.42) {
            a.state = 'graze';
            a.timer = rnd(1.5, 3.6);
          } else {
            a.state = 'walk';
            a.a = rnd(0, TAU);
            a.timer = rnd(2.2, 5.2);
          }
        }
      }

      const spd =
        a.state === 'graze'
          ? 0
          : a.state === 'flee'
            ? a.species === 'deer'
              ? 145
              : a.species === 'rabbit'
                ? 115
                : 125
            : a.species === 'rabbit'
              ? 44
              : 38;

      if (spd > 0) {
        const nx = a.x + Math.cos(a.a) * spd * dt;
        const ny = a.y + Math.sin(a.a) * spd * dt;
        const ci = clamp(Math.floor(nx / P), 0, NX - 1);
        const cj = clamp(Math.floor(ny / P), 0, NY - 1);
        const bl = this.world.blocks[ci * NY + cj];
        const hitsPond = this.world.ponds.some(
          (pn) => ((nx - pn.x) / (pn.rx + 12)) ** 2 + ((ny - pn.y) / (pn.ry + 12)) ** 2 <= 1
        );
        if (bl && !bl.water && !hitsPond && !isSolidPoint(this.world, nx, ny)) {
          a.x = nx;
          a.y = ny;
          a.stride += spd * dt * 0.14;
        } else {
          a.a += Math.PI * 0.72;
        }
      }
    }
  }

  private knockOutPed(p: Ped, byPlayer: boolean, kx = 0, ky = 0) {
    if (p.koT > 0) return;
    const len = Math.hypot(kx, ky) || 1;
    p.koT = 0.01;
    p.koVx = (kx / len) * 95;
    p.koVy = (ky / len) * 95;
    this.burst(p.x, p.y, 10, p.st === 'thug' ? ['#ef4444', '#b91c1c', '#e2e8f0'] : ['#e2e8f0', '#94a3b8'], 110, 0.45, 4.5);
    this.hitstop = Math.max(this.hitstop, p.boss ? 0.075 : 0.032);

    if (p.st === 'suspect' && this.chase && this.chase.ped === p) {
      this.completeChaseSuccess(p.x, p.y);
      return;
    }

    if (p.st === 'robber') {
      this.pickups.push({ x: p.x, y: p.y, t: 'cash', v: (p.loot || ri(8, 22) * 10) + 65, life: 50 });
      this.stats.robbers++;
      this.floatText(p.x, p.y - 16, 'ROBBER DOWN', '#ff9f1c');
      sound.play('win');
      return;
    }

    if (p.st === 'thug' || p.st === 'alien') {
      if (p.alienBossId) {
        this.pl.cash += 2500;
        this.showBanner('ALIEN BOSS DEFEATED', `${p.displayName || 'Sector-0 Overlord'} neutralized · +$2,500`, 'passed', 4.0);
        this.burst(p.x, p.y - 12, 26, ['#22d3ee', '#f43f5e', '#c084fc', '#ffffff'], 220, 0.7, 5);
        sound.play('boss_defeat');
        this.advanceSideMissionProgress('alien_boss_ko', 1);
      } else {
        if (p.boss) {
          sound.play('boss_defeat');
        } else if (p.st === 'alien') {
          sound.play('alien_death');
        }
        this.addHeat(0.035);
        this.dropLoot(p.x, p.y, true);
        if (byPlayer) this.advanceSideMissionProgress('squad_kill', 1);
      }
      if (this.activeMission && this.getCurrentStep()?.t === 'kill') {
        this.activeMission.kills++;
        if (this.activeMission.kills >= this.activeMission.needKills) {
          this.toast('Hostiles neutralized!');
          this.advanceMissionStep();
        }
      }
      return;
    }

    // If this knocked-out NPC was calling the police, CANCEL the 5s witness call (0 stars)!
    for (let wi = this.witnessCalls.length - 1; wi >= 0; wi--) {
      const wc = this.witnessCalls[wi];
      if (wc.witnessUid === p.uid && wc.phase === 'calling') {
        this.witnessCalls.splice(wi, 1);
        p.witnessCalling = false;
        this.floatText(p.x, p.y - 26, 'WITNESS SILENCED!', '#34d399');
        this.toast('Stopped the witness before they reached dispatch!', 2.6);
      }
    }

    if (p.st === 'officer' || p.st === 'soldier') {
      if (byPlayer) {
        this.copsKilledCount++;
        this.applyHiddenCrime({ kind: 'cop_killed', copsKilledCount: this.copsKilledCount });
        // Nearby surviving officers call backup via overhead text boxes!
        for (const other of this.peds) {
          if (other !== p && other.st === 'officer' && other.koT <= 0 && dist2(other, p) < 420) {
            this.pushSpeechBubble(other.x, other.y, other.displayName || 'VPD Officer', 'OFFICER DOWN! Requesting immediate Code-3 backup!', '#60a5fa', 3.8, other.uid, false);
            sound.play('police_radio');
            break;
          }
        }
      }
      this.pickups.push({ x: p.x, y: p.y, t: 'cash', v: 110, life: 45 });
      if (Math.random() < 0.4) this.dropLoot(p.x + 10, p.y, false);
    } else if (byPlayer) {
      // Civilian downed: if driving a vehicle, flag that exact car; otherwise murder investigation!
      const inCarNow = this.pl.car;
      this.startWitnessCall(p.x, p.y, !!this.activeInterior, 1, inCarNow ? 'same_car_kill' : 'murder', {
        crimeType: inCarNow ? 'same_car_kill' : 'murder',
        aggressor: 'player',
        crimeCarUid: inCarNow?.uid
      });
      if (!this.activeInterior) {
        this.dispatchAmbulanceTo(p.x, p.y);
      }
      if (Math.random() < 0.5) this.pickups.push({ x: p.x, y: p.y, t: 'cash', v: ri(1, 5) * 10, life: 40 });
    }
  }

  private dropLoot(x: number, y: number, rich: boolean) {
    this.pickups.push({ x, y, t: 'cash', v: ri(2, rich ? 9 : 6) * 10, life: 45 });
    if (Math.random() < 0.45) {
      const own = this.ownedWeapons();
      const w = own[ri(0, own.length - 1)];
      this.pickups.push({ x: x + rnd(-14, 14), y: y + rnd(-14, 14), t: 'ammo', w: w.id, v: Math.ceil(w.pack / 2), life: 45 });
    }
    if (Math.random() < 0.14) this.pickups.push({ x: x + rnd(-12, 12), y: y + rnd(-12, 12), t: 'kit', v: 1, life: 45 });
  }

  private hitPed(p: Ped, dmg: number, dx: number, dy: number) {
    if (p.st === 'storyNpc' || p.st === 'storyExit' || p.koT > 0) return;
    p.hp -= dmg;
    p.hitFlash = 0.07;
    this.burst(p.x, p.y, 4, p.st === 'alien' ? ['#22d3ee', '#c084fc'] : ['#ef4444', '#fca5a5'], 85, 0.25, 3);
    sound.play(p.st === 'alien' ? 'alien_hurt' : 'hit');

    if (this.chase && this.chase.ped === p) {
      this.chase.hp = Math.max(0, p.hp);
    }

    if (p.hp <= 0) {
      this.knockOutPed(p, true, dx, dy);
    } else if (p.st === 'brawler') {
      // Fight witnessed while fighting back against an aggressive NPC
      this.startWitnessCall(p.x, p.y, !!this.activeInterior, 0.5, 'street_fight', {
        crimeType: 'fight',
        aggressor: p.startedFight ? 'npc' : 'player',
        aggressorUid: p.startedFight ? p.uid : undefined
      });
    } else if (p.st === 'walk' || p.st === 'flee') {
      // Fight witnessed by bystanders -> triggers 5s call -> police investigate who started it!
      this.startWitnessCall(p.x, p.y, !!this.activeInterior, 0.5, 'street_fight', {
        crimeType: 'fight',
        aggressor: 'player'
      });
      if (p.canFight) {
        p.st = 'brawler';
        p.isBrawler = true;
        p.hp = Math.max(p.hp, 42);
        p.maxhp = Math.max(p.maxhp, 46);
        p.flee = 0;
        p.life = 45;
        p.a = Math.atan2(this.pl.y - p.y, this.pl.x - p.x);
        this.pushSpeechBubble(p.x, p.y, p.displayName || 'Local', 'You picked the wrong person!', '#fb923c', 2.8, p.uid, false);
      } else {
        p.st = 'flee';
        p.flee = 5;
        p.a = Math.atan2(p.y - this.pl.y, p.x - this.pl.x);
      }
    }
  }

  private hitAnimal(an: Animal, dmg: number, dx: number, dy: number) {
    const curHp = (an.hp ?? an.maxhp ?? 30) - dmg;
    an.hp = curHp;
    an.hitFlash = 0.16;
    this.burst(an.x, an.y - 6, 7, ['#ef4444', '#fca5a5', an.col], 105, 0.28, 3.2);
    sound.play(getAnimalHurtSfxKind(an.species));

    if (curHp <= 0) {
      const idx = this.animals.indexOf(an);
      if (idx >= 0) this.animals.splice(idx, 1);
      const rewardMap: Record<AnimalSpecies, { cash: number; label: string; food: number }> = {
        deer: { cash: 95, label: 'VENISON & ANTLERS', food: 22 },
        wolf: { cash: 120, label: 'WOLF PELT BOUNTY', food: 14 },
        fox: { cash: 65, label: 'RED FOX PELT', food: 10 },
        duck: { cash: 45, label: 'WILD MALLARD', food: 16 },
        rabbit: { cash: 35, label: 'RABBIT PELT', food: 14 },
        dog: { cash: 20, label: 'HUNTED', food: 0 },
        bird: { cash: 30, label: 'FEATHER TROPHY', food: 6 }
      };
      const r = rewardMap[an.species] || { cash: 40, label: 'GAME HARVESTED', food: 12 };
      this.pl.cash += r.cash;
      this.pl.hunger = clamp(this.pl.hunger + r.food, 0, 100);
      this.floatText(an.x, an.y - 24, `+$${r.cash} ${r.label}`, '#34d399');
      this.toast(`Hunted ${an.species}! Earned $${r.cash}${r.food > 0 ? ` & +${r.food} Stamina` : ''}.`, 2.8);
      sound.play('pick');
      this.emitHud(true);
    } else if (an.species === 'dog') {
      // Attacking a dog makes it aggressive — it chases Arin and bites back!
      an.hostile = true;
      an.state = 'chase';
      an.biteCd = 0.25;
      an.timer = 14;
      an.a = Math.atan2(this.pl.y - an.y, this.pl.x - an.x);
      this.floatText(an.x, an.y - 20, 'GRRR!', '#f87171');
    } else {
      an.state = 'flee';
      an.a = Math.atan2(an.y - this.pl.y + dy * 10, an.x - this.pl.x + dx * 10);
      an.timer = 4.2;
      an.x += dx * 10;
      an.y += dy * 10;
    }
  }

  private completeChaseSuccess(x: number, y: number) {
    if (!this.chase) return;
    const name = this.chase.targetName;
    if (this.chase.veh) {
      const idx = this.cars.indexOf(this.chase.veh);
      if (idx >= 0) this.cars.splice(idx, 1);
      this.burst(x, y, 22, ['#fbbf24', '#f97316', '#e2e8f0'], 190, 0.7, 6);
    }
    this.chase = null;
    sound.play('win');
    this.showBanner('TARGET STOPPED', `${name} intercepted!`, 'passed', 2.4);
    this.advanceMissionStep();
  }

  private fireTankCannon(tank: Vehicle) {
    if (this.pl.cd > 0) return;
    this.pl.cd = 1.35;
    this.pl.lastShot = 0;
    const dx = Math.cos(tank.a);
    const dy = Math.sin(tank.a);
    const startX = tank.x + dx * 32;
    const startY = tank.y + dy * 32;
    const range = 520;
    const endX = startX + dx * range;
    const endY = startY + dy * range;
    const wallRay = raycastWalls(this.world, startX, startY, endX, endY);
    let bt = wallRay.hit ? wallRay.t * range : range;
    for (const c of this.cars) {
      if (c === tank) continue;
      const rx = c.x - startX;
      const ry = c.y - startY;
      const t = rx * dx + ry * dy;
      if (t > 0 && t < bt && Math.abs(-rx * dy + ry * dx) < c.r + 10) bt = t;
    }
    const ix = startX + dx * bt;
    const iy = startY + dy * bt;
    this.tracers.push({ x1: startX, y1: startY, x2: ix, y2: iy, life: 0.16, col: '#fb923c', w: 5.5, laser: true });
    this.burst(ix, iy, 28, ['#fbbf24', '#f97316', '#ef4444', '#f8fafc'], 240, 0.7, 9);
    sound.play('tank_cannon');
    this.addTrauma(0.65);
    this.addHeatPoints(85);
    for (const o of [...this.cars]) {
      if (o !== tank && Math.hypot(o.x - ix, o.y - iy) < 115) this.hurtCar(o, 180);
    }
    for (const p of this.peds) {
      if (p.koT <= 0 && p.st !== 'storyNpc' && Math.hypot(p.x - ix, p.y - iy) < 115) {
        this.hitPed(p, 190, p.x - ix, p.y - iy);
      }
    }
  }

  private shoot() {
    if (this.pl.cd > 0 || this.pl.car || this.pl.st !== 'play') return;
    const w = this.curWeapon();
    if (w.melee) {
      this.performPunch();
      return;
    }
    if (!this.range && (this.pl.ammo[w.id] || 0) <= 0) {
      this.pl.cd = 0.28;
      if (this.pl.noAmmoT <= 0) {
        this.toast(`Out of ammo for ${w.name}. Buy ammo at a Gun Shop or press F to Punch.`);
        this.pl.noAmmoT = 2.4;
      }
      return;
    }

    if (!this.range) this.pl.ammo[w.id]--;
    this.pl.cd = w.cd;
    this.pl.lastShot = 0;
    sound.play(getWeaponSfxKind(w.id));

    if (this.activeInterior) {
      this.alertInteriorGuards();
    } else if (!this.range) {
      const combat = this.peds.some((p) => (p.st === 'thug' || p.st === 'alien') && p.koT <= 0 && dist2(p, this.pl) < 680);
      this.addHeatPoints(combat ? 2 : 9);
    }

    const activePedList = this.activeInterior ? this.interiorPeds : this.peds;
    let hitAuthority = false;

    for (let n = 0; n < w.pellets; n++) {
      const ang = this.pl.a + rnd(-w.spread, w.spread);
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);

      // Walls stop bullets/lasers cleanly (both exterior buildings and interior partitions)!
      const endX = this.pl.x + dx * w.range;
      const endY = this.pl.y + dy * w.range;
      const wallRay = this.activeInterior
        ? raycastInteriorWalls(this.activeInterior, this.pl.x, this.pl.y, endX, endY)
        : raycastWalls(this.world, this.pl.x, this.pl.y, endX, endY);

      let bt = wallRay.hit ? wallRay.t * w.range : w.range;
      let hitWall = wallRay.hit;
      let hitPedTarget: Ped | null = null;
      let hitAnimalTarget: Animal | null = null;
      let hitCarTarget: Vehicle | null = null;
      let hitRangeT: { x: number; y: number; life: number; gold: boolean } | null = null;

      // Piercing beam for X-99 Hyperion Laser Cannon & X-7 Railgun!
      if (w.laser) {
        const ix = this.pl.x + dx * bt;
        const iy = this.pl.y + dy * bt;
        this.tracers.push({
          x1: this.pl.x + dx * 12,
          y1: this.pl.y + dy * 12,
          x2: ix,
          y2: iy,
          life: 0.16,
          col: w.col,
          w: w.id === 'alien_laser' ? 5.2 : 3.8,
          laser: true
        });
        for (const p of activePedList) {
          if (p.koT > 0 || p.st === 'storyNpc') continue;
          const rx = p.x - this.pl.x;
          const ry = p.y - this.pl.y;
          const t = rx * dx + ry * dy;
          if (t > 0 && t <= bt && Math.abs(-rx * dy + ry * dx) < (p.boss ? 18 : 13)) {
            this.hitPed(p, w.dmg, dx, dy);
            this.burst(p.x, p.y - 8, 8, [w.col, '#ffffff', '#a855f7'], 150, 0.35, 3.6);
          }
        }
        if (!this.activeInterior) {
          for (const an of [...this.animals]) {
            if (an.species === 'bird') continue;
            const rx = an.x - this.pl.x;
            const ry = an.y - this.pl.y;
            const t = rx * dx + ry * dy;
            if (t > 0 && t <= bt && Math.abs(-rx * dy + ry * dx) < 16) {
              this.hitAnimal(an, w.dmg, dx, dy);
            }
          }
          for (const c of [...this.cars]) {
            const rx = c.x - this.pl.x;
            const ry = c.y - this.pl.y;
            const t = rx * dx + ry * dy;
            if (t > 0 && t <= bt && Math.abs(-rx * dy + ry * dx) < c.r + 6) {
              this.hurtCar(c, w.dmg * 0.85);
              if (c.kind === 'cop' || c.kind === 'mil') hitAuthority = true;
            }
          }
        }
        if (hitWall) this.burst(ix, iy, 8, [w.col, '#ffffff'], 135, 0.28, 3.2);
        continue;
      }

      for (const p of activePedList) {
        if (p.koT > 0 || p.st === 'storyNpc') continue;
        const rx = p.x - this.pl.x;
        const ry = p.y - this.pl.y;
        const t = rx * dx + ry * dy;
        if (t < 0 || t > bt) continue;
        if (Math.abs(-rx * dy + ry * dx) < (p.boss ? 14 : 9)) {
          bt = t;
          hitWall = false;
          hitPedTarget = p;
          hitAnimalTarget = null;
          hitCarTarget = null;
          hitRangeT = null;
        }
      }

      if (!this.activeInterior) {
        for (const an of this.animals) {
          if (an.species === 'bird') continue;
          const rx = an.x - this.pl.x;
          const ry = an.y - this.pl.y;
          const t = rx * dx + ry * dy;
          if (t < 0 || t > bt) continue;
          const hitRad = an.species === 'deer' || an.species === 'wolf' ? 15 : 12;
          if (Math.abs(-rx * dy + ry * dx) < hitRad) {
            bt = t;
            hitWall = false;
            hitAnimalTarget = an;
            hitPedTarget = null;
            hitCarTarget = null;
            hitRangeT = null;
          }
        }
        for (const c of this.cars) {
          const rx = c.x - this.pl.x;
          const ry = c.y - this.pl.y;
          const t = rx * dx + ry * dy;
          if (t < 0 || t > bt) continue;
          if (Math.abs(-rx * dy + ry * dx) < c.r + 3) {
            bt = t;
            hitWall = false;
            hitCarTarget = c;
            hitPedTarget = null;
            hitAnimalTarget = null;
            hitRangeT = null;
          }
        }
      }

      if (this.range) {
        for (const rt of this.range.targets) {
          const rx = rt.x - this.pl.x;
          const ry = rt.y - this.pl.y;
          const t = rx * dx + ry * dy;
          if (t < 0 || t > bt) continue;
          if (Math.abs(-rx * dy + ry * dx) < 14) {
            bt = t;
            hitWall = false;
            hitRangeT = rt;
            hitPedTarget = null;
            hitAnimalTarget = null;
            hitCarTarget = null;
          }
        }
      }

      const ix = this.pl.x + dx * bt;
      const iy = this.pl.y + dy * bt;
      this.tracers.push({
        x1: this.pl.x + dx * 12,
        y1: this.pl.y + dy * 12,
        x2: ix,
        y2: iy,
        life: 0.075,
        col: w.col,
        w: w.id === 'sniper' || w.id === 'mil_amr' ? 3 : 2
      });

      if (hitRangeT) {
        this.hitRangeTarget(hitRangeT);
      } else if (hitPedTarget) {
        this.hitPed(hitPedTarget, w.dmg, dx, dy);
      } else if (hitAnimalTarget) {
        this.hitAnimal(hitAnimalTarget, w.dmg, dx, dy);
      } else if (hitCarTarget) {
        this.hurtCar(hitCarTarget, w.dmg * 0.72);
        this.burst(ix, iy, 4, ['#fbbf24', '#e2e8f0'], 110, 0.25, 3);
        if (hitCarTarget.drv === 'ai' && hitCarTarget.kind === 'civ') hitCarTarget.v = 200;
        if (hitCarTarget.kind === 'cop' || hitCarTarget.kind === 'mil') hitAuthority = true;
      } else if (hitWall) {
        this.burst(ix, iy, 4, ['#cbd5e1', '#fbbf24', '#94a3b8'], 95, 0.22, 2.6);
      }
    }

    if (hitAuthority) this.addHeatPoints(32);
    this.burst(this.pl.x + Math.cos(this.pl.a) * 14, this.pl.y + Math.sin(this.pl.a) * 14, 4, [w.col, '#ffffff'], 90, 0.12, 3);
    this.addTrauma(w.laser ? 0.34 : w.id === 'shotgun' ? 0.22 : w.id === 'sniper' ? 0.28 : 0.08);
  }

  private hitRangeTarget(t: { x: number; y: number; life: number; gold: boolean }) {
    if (!this.range) return;
    const idx = this.range.targets.indexOf(t);
    if (idx >= 0) this.range.targets.splice(idx, 1);
    const v = (t.gold ? 25 : 10) + (dist2(t, this.pl) > 190 ? 5 : 0);
    this.range.score += v;
    this.range.hits++;
    this.floatText(t.x, t.y - 12, `+${v}`, '#fbbf24');
    sound.play('pick');
    this.burst(t.x, t.y, 6, ['#fbbf24', '#ffffff'], 90, 0.3, 3);
  }

  /* ---------- Defeat / Mission Retry (Mission STAYS ON & Restarts from Step 1!) ---------- */
  private triggerDown(kind: 'wasted' | 'busted') {
    if (this.pl.car) {
      this.pl.car.drv = 'none';
      this.pl.car = null;
    }
    this.pl.heat = 0;
    this.pl.heatPts = 0;
    this.halfStarWanted = false;
    this.halfStarBonus = false;
    this.halfStarTimer = 0;
    this.witnessCalls = [];
    this.activeInvestigations = [];
    this.brawlerPullOut = null;
    this.roadStopTimer = 0;
    this.pl.bust = 0;
    sound.play('bad');

    // GTA-style Mission Failed checkpoint flow (defaults to Checkpoint Retry!)
    if (this.activeMission) {
      this.failActiveMission(kind === 'wasted' ? 'Arin was knocked out in combat.' : 'Arin was arrested by VPD officers.');
      return;
    }

    this.pl.st = kind;
    this.pl.stT = 2.6;
    const lost = Math.floor(this.pl.cash * (kind === 'wasted' ? 0.15 : 0.25));
    this.pl.cash -= lost;
    this.showBanner(
      kind === 'wasted' ? 'WASTED' : 'BUSTED',
      lost > 0 ? `${kind === 'wasted' ? 'Hospital bill' : 'Bail & fines'}: -$${lost}` : 'Back to Vale Repairs.',
      kind,
      2.6
    );
  }

  private finishRespawn() {
    const wasMissionRetry = this.pl.st === 'mission_retry';
    if (this.activeInterior) this.exitInterior();

    // Clear police chasers cleanly
    for (let i = this.cars.length - 1; i >= 0; i--) {
      if ((this.cars[i].kind === 'cop' || this.cars[i].kind === 'mil') && this.cars[i].drv === 'ai') {
        this.cars.splice(i, 1);
      }
    }
    for (let i = this.peds.length - 1; i >= 0; i--) {
      if (this.peds[i].st === 'officer' && this.peds[i].life < 500) this.peds.splice(i, 1);
    }

    this.pl.hp = 100;
    this.pl.armor = Math.max(this.pl.armor, 20);
    this.pl.hunger = Math.max(this.pl.hunger, 60);
    this.pl.heat = 0;
    this.pl.heatPts = 0;
    this.halfStarWanted = false;
    this.halfStarBonus = false;
    this.activeInvestigations = [];
    this.pl.elevated = false;
    this.pl.bust = 0;
    this.pl.pullOutT = 0;
    this.pl.st = 'play';
    this.pl.a = Math.PI / 2;

    if (wasMissionRetry && this.activeMission) {
      // Retry directly from the failed checkpoint without teleporting back to Vale Repairs or redoing dialogue!
      this.restartCurrentMission(false);
    } else {
      this.pl.x = this.world.startPos.x;
      this.pl.y = this.world.startPos.y;
      this.cam.x = this.pl.x;
      this.cam.y = this.pl.y;
      if (!this.cars.some((c) => dist2(c, this.world.startPos) < 160)) {
        this.cars.push(this.makeVehicle(this.world.startPos.x + 26, this.world.startPos.y + 52, 1, 'civ', 'none', '#f59e0b', 'scrambler'));
        this.cars.push(this.makeVehicle(this.world.startPos.x - 24, this.world.startPos.y + 62, 1, 'civ', 'none', '#f3a712', 'mako'));
      }
      this.saveGame();
    }
    this.emitHud(true);
  }

  /* ---------- Simulation Loop ---------- */
  private loop = (now: number) => {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - this.lastNow) / 1000));
    this.lastNow = now;

    if (this.mode === 'title') {
      // Live atmospheric 2.5D city camera flyover on Title Screen!
      this.time += rawDt;
      const cx = this.world.startPos.x + Math.cos(this.time * 0.14) * 520;
      const cy = this.world.startPos.y + Math.sin(this.time * 0.11) * 420;
      this.cam.x = clamp(cx, 400, WORLD_W - 400);
      this.cam.y = clamp(cy, 400, WORLD_H - 400);
      this.updateAmbientVehiclesOnly(rawDt);
      this.render();
    } else if (this.mode === 'play') {
      this.updateGame(rawDt);
      this.render();
      this.renderMinimap();
      this.hudEmitTimer -= rawDt;
      if (this.hudEmitTimer <= 0) {
        this.hudEmitTimer = 0.09; // ~11Hz React HUD sync — zero 60Hz reconciliation!
        this.emitHud(false);
      }
    } else if (this.mode === 'dlg' || this.mode === 'choice') {
      // Keep the scene softly alive during speech-balloon conversations with noir cinematic framing!
      this.time += rawDt * 0.55;
      this.cinematicBar += (1 - this.cinematicBar) * Math.min(1, rawDt * 5.5);
      if (this.activeStoryNpc) {
        const mx = (this.pl.x + this.activeStoryNpc.x) * 0.5;
        const my = (this.pl.y + this.activeStoryNpc.y) * 0.5;
        const smooth = 1 - Math.pow(0.015, rawDt);
        this.cam.x += (mx - this.cam.x) * smooth;
        this.cam.y += (my - this.cam.y) * smooth;
      }
      this.render();
    } else {
      sound.stopContinuousLoops();
    }
    if (this.mode !== 'play') {
      sound.stopContinuousLoops();
    }

    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateAmbientVehiclesOnly(dt: number) {
    const act = this.cars.filter((c) => Math.abs(c.x - this.cam.x) < 1200 && Math.abs(c.y - this.cam.y) < 1200);
    let aiCount = 0;
    for (const c of act) {
      if (c.drv === 'ai') {
        aiCount++;
        this.updateVehicle(c, dt, act);
      }
    }
    if (aiCount < 14) this.spawnAmbientVehicle('civ', this.cam.x, this.cam.y);
  }

  private updateGame(rawDt: number) {
    this.time += rawDt;
    // Day-Night Time Clock (~1.25 in-game minutes per real second => full 24h cycle in ~19 minutes)
    this.worldMinutes += rawDt * 1.25;
    if (this.carRental && this.worldMinutes >= this.carRental.expiresAtMin) {
      this.toast(`Car rental (${this.carRental.name}) expired.`, 3.0);
      this.carRental = null;
      this.emitHud(true);
    }
    if (this.boatRental && this.worldMinutes >= this.boatRental.expiresAtMin) {
      this.toast(`Boat rental (${this.boatRental.name}) expired.`, 3.0);
      this.boatRental = null;
      this.emitHud(true);
    }
    this.trauma = Math.max(0, this.trauma - rawDt * 1.45);
    this.pl.hitFlash = Math.max(0, this.pl.hitFlash - rawDt);
    if (this.toastT > 0) this.toastT -= rawDt;
    if (this.banner.t > 0) this.banner.t -= rawDt;

    // Dynamic Weather Cycle + Storm Lightning Flash
    if (this.settings.weather) {
      this.weatherTimer -= rawDt;
      if (this.weatherTimer <= 0) {
        this.weatherTimer = rnd(115, 195);
        this.weather = nextWeatherKind(this.weather, Math.random());
      }
      if (this.weather === 'Storm') {
        this.lightningFlash = Math.max(0, this.lightningFlash - rawDt * 2.8);
        if (Math.random() < rawDt * 0.14) {
          this.lightningFlash = 0.9;
          sound.play('boom');
        }
      } else {
        this.lightningFlash = 0;
      }
    } else {
      this.lightningFlash = 0;
    }

    // Update captions
    if (this.capCur) {
      this.capCur.t -= rawDt;
      if (this.capCur.t <= 0) this.capCur = null;
    }
    if (!this.capCur && this.capQueue.length) {
      this.capCur = this.capQueue.shift()!;
    }

    // Real-time hitstop freeze on heavy hits/explosions
    if (this.hitstop > 0) {
      this.hitstop -= rawDt;
      return;
    }

    const dt = rawDt;
    this.pl.cd = Math.max(0, this.pl.cd - dt);
    this.pl.punchT = Math.max(0, this.pl.punchT - dt);
    this.pl.punchCd = Math.max(0, this.pl.punchCd - dt);
    this.pl.fuelWarnT = Math.max(0, this.pl.fuelWarnT - dt);
    this.pl.noAmmoT = Math.max(0, this.pl.noAmmoT - dt);
    this.pl.lastShot += dt;
    this.pl.stepSoundT = Math.max(0, this.pl.stepSoundT - dt);

    // Update pooled particles & tracers & floaters
    for (const q of this.particles) {
      if (!q.active) continue;
      q.life -= dt;
      if (q.life <= 0) {
        q.active = false;
        continue;
      }
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.93;
      q.vy *= 0.93;
    }
    for (let k = this.tracers.length - 1; k >= 0; k--) {
      this.tracers[k].life -= dt;
      if (this.tracers[k].life <= 0) this.tracers.splice(k, 1);
    }
    for (let k = this.floats.length - 1; k >= 0; k--) {
      this.floats[k].life -= dt;
      this.floats[k].y -= 24 * dt;
      if (this.floats[k].life <= 0) this.floats.splice(k, 1);
    }

    const playing = this.pl.st === 'play';

    // Handle Interior simulation separately (crisp & fast)
    if (this.activeInterior) {
      this.updateInterior(dt, playing);
      return;
    }

    // Taxi Dispatch State Machine (Approaching curb -> Auto-open Map Picker -> 2-sec Loading -> Arrive!)
    if (this.taxiDispatch?.active) {
      const td = this.taxiDispatch;
      td.timer += dt;
      if (td.phase === 'approaching') {
        const cab = this.cars.find((c) => c.uid === td.carUid);
        if (cab) {
          const dx = this.pl.x - cab.x;
          const dy = this.pl.y - cab.y;
          const d = Math.hypot(dx, dy);
          if (d < 84 || td.timer >= 3.8) {
            cab.v = 0;
            cab.drv = 'none';
            td.phase = 'selecting_map';
            td.timer = 0;
            sound.play('cp');
            this.toast('Yellow Cab #42 arrived! Pick any non-restricted destination on the map.', 3.6);
            this.openMap(true);
            return;
          } else {
            const ang = Math.atan2(dy, dx);
            cab.a = turnTo(cab.a, ang, 8 * dt);
            cab.v = clamp(d * 1.6, 85, 220);
            cab.x += Math.cos(cab.a) * cab.v * dt;
            cab.y += Math.sin(cab.a) * cab.v * dt;
            worldCollide(this.world, cab, cab.r);
          }
        } else {
          td.phase = 'selecting_map';
          this.openMap(true);
          return;
        }
      } else if (td.phase === 'transit') {
        if (td.timer >= td.duration) {
          // 2.0-second loading complete — arrive at destination curb with cab!
          const cab = this.cars.find((c) => c.uid === td.carUid);
          this.pl.x = td.destX;
          this.pl.y = td.destY;
          this.pl.elevated = false;
          worldCollide(this.world, this.pl, 8);
          if (cab) {
            cab.x = this.pl.x + 36;
            cab.y = this.pl.y + 18;
            cab.v = 0;
            cab.drv = 'none';
            worldCollide(this.world, cab, cab.r);
          }
          this.cam.x = this.pl.x;
          this.cam.y = this.pl.y;
          const arrivedName = td.destName;
          const paid = td.fare;
          this.taxiDispatch = null;
          sound.play('win');
          this.floatText(this.pl.x, this.pl.y - 26, `ARRIVED · -$${paid}`, '#facc15');
          this.toast(`Arrived at ${arrivedName}! Paid $${paid} cab fare.`, 3.4);
          this.recomputeGpsRoute();
          this.saveGame();
          this.emitHud(true);
        } else {
          this.emitHud(true);
        }
        return;
      }
    }

    // Exterior player movement on foot + Pond wading & wetness physics
    if (playing && !this.pl.car) {
      const prevX = this.pl.x;
      const prevY = this.pl.y;
      let mx = (this.inp.right() ? 1 : 0) - (this.inp.left() ? 1 : 0);
      let my = (this.inp.down() ? 1 : 0) - (this.inp.up() ? 1 : 0);
      const len = Math.hypot(mx, my);
      const wadeMult = this.pl.inPond ? 0.72 : 1;
      if (len > 0) {
        mx /= len;
        my /= len;
        this.pl.a = turnTo(this.pl.a, Math.atan2(my, mx), 16 * dt);
        const wantsSprint = this.inp.sprint() && this.pl.stamina > 2;
        if (wantsSprint) {
          this.pl.stamina = Math.max(0, this.pl.stamina - 22 * dt);
        } else {
          const regen = this.pl.hunger > 30 ? 15 : 7;
          this.pl.stamina = Math.min(100, this.pl.stamina + regen * dt);
        }
        const sp = (wantsSprint ? 195 : 132) * wadeMult;
        this.pl.x += mx * sp * dt;
        this.pl.y += my * sp * dt;
        this.pl.stride += sp * dt * 0.085;
        if (this.pl.stepSoundT <= 0) {
          sound.play('step');
          this.pl.stepSoundT = wantsSprint ? 0.24 : 0.34;
          if (this.pl.inPond) {
            this.burst(this.pl.x, this.pl.y - 2, 5, ['#bae6fd', '#38bdf8', '#e0f2fe'], 48, 0.38, 2.6);
          }
        }
      } else {
        const regen = this.pl.hunger > 30 ? 22 : 10;
        this.pl.stamina = Math.min(100, this.pl.stamina + regen * dt);
      }
      stepBridgeAndFlyoverElevation(this.world, this.pl, 7.5, false);
      worldCollide(this.world, this.pl, 7.5);
      // Solid vehicle hulls — player on foot cannot walk through parked or moving cars/bikes!
      for (const c of this.cars) {
        if (Boolean(c.elevated) !== Boolean(this.pl.elevated)) continue;
        if ((c.flyZ ?? 0) > 18) continue;
        const spec = VEHICLE_MODELS[c.m] || VEHICLE_MODELS.mako;
        const scale = spec.isBike ? 0.68 : 1.0;
        pushOutVehicleOBB(this.pl, 8.5, c, spec.L * scale * 0.5, spec.Wd * scale * 0.5);
      }

      // Check if Arin is wading inside any freshwater pond -> becomes SOAKED / WET!
      let insidePond = false;
      if (!this.pl.elevated) {
        for (const pn of this.world.ponds) {
          const rx = Math.max(12, pn.rx - 4);
          const ry = Math.max(10, pn.ry - 4);
          const dx = (this.pl.x - pn.x) / rx;
          const dy = (this.pl.y - pn.y) / ry;
          if (dx * dx + dy * dy <= 1) {
            insidePond = true;
            break;
          }
        }
      }

      if (insidePond) {
        if (!this.pl.inPond) {
          sound.play('step');
          this.toast('Wading in the pond — you are soaked!', 2.6);
          this.burst(this.pl.x, this.pl.y - 2, 12, ['#e0f2fe', '#38bdf8', '#7dd3fc'], 64, 0.48, 3.0);
        }
        this.pl.inPond = true;
        this.pl.wet = 18;
      } else {
        this.pl.inPond = false;
        if (this.pl.wet > 0) {
          this.pl.wet = Math.max(0, this.pl.wet - dt);
          const moved = Math.hypot(this.pl.x - prevX, this.pl.y - prevY);
          this.pl.wetPrintDist += moved;
          if (this.pl.wetPrintDist >= 15) {
            this.pl.wetPrintDist = 0;
            this.wetPrints.push({ x: this.pl.x, y: this.pl.y + 1, a: this.pl.a, life: 7.5, max: 7.5 });
            if (this.wetPrints.length > 80) this.wetPrints.shift();
          }
          this.pl.wetDripT -= dt;
          if (this.pl.wetDripT <= 0) {
            this.pl.wetDripT = 0.22;
            this.burst(this.pl.x, this.pl.y - 12, 2, ['#7dd3fc', '#bae6fd'], 22, 0.34, 2.0);
          }
        }
      }

      if (this.inp.fire()) this.shoot();
    } else if (this.pl.car) {
      this.pl.inPond = false;
      if (this.pl.wet > 0) this.pl.wet = Math.max(0, this.pl.wet - dt * 1.5);
    }

    // Decay fading wet footprints on dry ground
    for (let k = this.wetPrints.length - 1; k >= 0; k--) {
      this.wetPrints[k].life -= dt;
      if (this.wetPrints[k].life <= 0) this.wetPrints.splice(k, 1);
    }

    // Active nearby vehicles
    const actCars = this.cars.filter(
      (c) =>
        c === this.pl.car ||
        c.drv === 'suspect' ||
        c.uid === this.taxiDispatch?.carUid ||
        (Math.abs(c.x - this.pl.x) < 1300 && Math.abs(c.y - this.pl.y) < 1300)
    );
    for (const c of actCars) {
      if (c.uid === this.taxiDispatch?.carUid && this.taxiDispatch.phase === 'approaching') continue;
      this.updateVehicle(c, dt, actCars);
    }
    this.resolveCarCollisions(actCars);

    if (this.pl.car) {
      this.pl.x = this.pl.car.x;
      this.pl.y = this.pl.car.y;
      this.pl.a = this.pl.car.a;
      this.pl.elevated = !!this.pl.car.elevated;
      if (playing && this.pl.car.m === 'tank' && this.inp.fire()) {
        this.fireTankCannon(this.pl.car);
      }

      // Stopping in the middle of the road for a few moments -> angry drivers/locals come to fight!
      this.roadRageCd = Math.max(0, this.roadRageCd - dt);
      const carSpec = VEHICLE_MODELS[this.pl.car.m];
      if (playing && !carSpec?.isBoat && !this.brawlerPullOut && Math.abs(this.pl.car.v) < 12) {
        const nearRoadX = Math.abs(this.pl.car.x - Math.round(this.pl.car.x / P) * P) < 42;
        const nearRoadY = Math.abs(this.pl.car.y - Math.round(this.pl.car.y / P) * P) < 42;
        const ci = clamp(Math.floor(this.pl.car.x / P), 0, NX - 1);
        const cj = clamp(Math.floor(this.pl.car.y / P), 0, NY - 1);
        const blk = this.world.blocks[ci * NY + cj];
        const onCityRoad = (nearRoadX || nearRoadY) && blk && !blk.forest && !blk.water && !blk.park;
        if (onCityRoad) {
          this.roadStopTimer += dt;
          if (this.roadStopTimer >= 4.5 && this.roadRageCd <= 0) {
            this.roadStopTimer = 0;
            this.roadRageCd = 16;
            let triggered = 0;
            // First grab nearby walking locals on sidewalk
            for (const p of this.peds) {
              if (triggered >= 2) break;
              if (p.koT > 0 || p.st !== 'walk' || p.arrested) continue;
              if (dist2(p, this.pl) < 260) {
                p.st = 'brawler';
                p.isBrawler = true;
                p.startedFight = true;
                p.canFight = true;
                p.hp = p.maxhp = 48;
                p.life = 40;
                this.pushSpeechBubble(
                  p.x,
                  p.y,
                  p.displayName || 'Driver',
                  triggered === 0 ? 'Hey! Blocking the whole road?! Get out here!' : 'Move your car or catch these hands!',
                  '#fb923c',
                  3.2,
                  p.uid,
                  false
                );
                triggered++;
              }
            }
            // If no pedestrians nearby, an angry blocked motorist steps out!
            if (triggered === 0) {
              const blockedCar = this.cars.find(
                (o) => o !== this.pl.car && o.kind === 'civ' && o.drv === 'ai' && dist2(o, this.pl) < 240
              );
              const sx = blockedCar ? blockedCar.x + Math.cos(blockedCar.a + 1.57) * 24 : this.pl.x + 56;
              const sy = blockedCar ? blockedCar.y + Math.sin(blockedCar.a + 1.57) * 24 : this.pl.y + 38;
              if (!isSolidPoint(this.world, sx, sy) && !isWaterPoint(this.world, sx, sy)) {
                const angry = this.spawnPed(sx, sy, 'brawler');
                angry.isBrawler = true;
                angry.startedFight = true;
                angry.canFight = true;
                angry.hp = angry.maxhp = 48;
                angry.life = 40;
                this.pushSpeechBubble(
                  angry.x,
                  angry.y,
                  'Driver',
                  'You stopped right in the middle of the road! Step out!',
                  '#fb923c',
                  3.4,
                  angry.uid,
                  false
                );
                triggered = 1;
              }
            }
            if (triggered > 0) {
              sound.play('alert');
              this.toast('You blocked traffic — angry locals are coming to fight!', 3.2);
            }
          }
        } else {
          this.roadStopTimer = Math.max(0, this.roadStopTimer - dt * 2.5);
        }
      } else {
        this.roadStopTimer = Math.max(0, this.roadStopTimer - dt * 2.5);
      }
    } else {
      this.roadStopTimer = 0;
    }

    // Forest Campsite Crate & Floating Water Salvage Pickups (Forest & Water Travel exploration!)
    if (playing) {
      for (const camp of this.world.forestCamps) {
        if (!camp.hasCrate || camp.crateLooted) continue;
        if (Math.hypot(this.pl.x - camp.x, this.pl.y - camp.y) < 48) {
          camp.crateLooted = true;
          const bonus = 175 + ((camp.id.charCodeAt(camp.id.length - 1) * 23) % 95);
          this.pl.cash += bonus;
          this.pl.hunger = clamp(this.pl.hunger + 24, 0, 100);
          sound.play('pick');
          this.burst(camp.x, camp.y - 6, 12, ['#fbbf24', '#34d399', '#fde68a'], 110, 0.45, 3.5);
          this.floatText(camp.x, camp.y - 24, `+$${bonus} CAMP SUPPLIES`, '#34d399');
          this.toast(`Found ${camp.name} supply cache! +$${bonus} & rations.`, 3.0);
          this.emitHud(true);
        }
      }
      for (const wf of this.world.waterFeatures) {
        if (wf.kind !== 'salvage' || wf.collected) continue;
        if (Math.hypot(this.pl.x - wf.x, this.pl.y - wf.y) < 48) {
          wf.collected = true;
          const reward = wf.rewardCash ?? 240;
          this.pl.cash += reward;
          sound.play('pick');
          this.burst(wf.x, wf.y, 14, ['#bae6fd', '#38bdf8', '#fbbf24'], 120, 0.5, 4);
          this.floatText(wf.x, wf.y - 22, `+$${reward} MARINE SALVAGE`, '#38bdf8');
          this.toast(`Scooped floating harbor salvage! +$${reward}`, 3.0);
          this.emitHud(true);
        }
      }
    }

    // Hidden Places discovery check (including the Secret Haunted House deep in Misty Hollow Woods!)
    if (playing) {
      for (const hp of this.world.hiddenPlaces) {
        if (this.discoveredPlaces.has(hp.id)) continue;
        if (Math.hypot(this.pl.x - hp.x, this.pl.y - hp.y) < hp.r) {
          this.discoveredPlaces.add(hp.id);
          this.pl.cash += hp.rewardCash;
          if (hp.id === 'hp_haunted_house') {
            this.world.hauntedHouse.discovered = true;
            const hhPoi = this.world.pois.find((p) => p.id === 'haunted_house');
            if (hhPoi) hhPoi.hidden = false;
            this.mapCacheCanvas = null;
          }
          sound.play('win');
          this.showBanner('HIDDEN PLACE DISCOVERED!', `${hp.name} · +$${hp.rewardCash} Explorer Bonus!`, 'checkpoint', 4.0);
          this.toast(hp.desc, 4.5);
          this.saveGame();
          this.emitHud(true);
        }
      }
    }

    // Update living wildlife & neighborhood animals
    this.updateAnimals(dt);

    // Update pedestrians & enemy AI (with attack token cap of 3 simultaneous shooters)
    let attackTokens = 3;
    for (let k = this.peds.length - 1; k >= 0; k--) {
      attackTokens = this.updatePed(this.peds[k], k, dt, attackTokens);
    }

    // Pickups
    for (let k = this.pickups.length - 1; k >= 0; k--) {
      const u = this.pickups[k];
      u.life -= dt;
      if (u.life <= 0) {
        this.pickups.splice(k, 1);
        continue;
      }
      if (!playing || dist2(u, this.pl) >= 28) continue;
      if (u.t === 'cash') {
        this.pl.cash += u.v;
        this.floatText(u.x, u.y - 10, `+$${u.v}`);
      } else if (u.t === 'ammo' && u.w) {
        const w = WEAPON_BY_ID[u.w];
        if (w) {
          this.pl.ammo[u.w] = Math.min(w.max, (this.pl.ammo[u.w] || 0) + u.v);
          this.floatText(u.x, u.y - 10, `+${u.v} ${w.name}`, '#fde047');
        }
      } else if (u.t === 'food') {
        if (this.pl.hunger >= 98) continue;
        this.pl.hunger = Math.min(100, this.pl.hunger + u.v);
        this.floatText(u.x, u.y - 10, '+FOOD', '#ff9f43');
      } else if (u.t === 'kit') {
        if (this.pl.kits >= 5) continue;
        this.pl.kits++;
        this.floatText(u.x, u.y - 10, '+MEDKIT', '#5ee49b');
      }
      sound.play('pick');
      this.pickups.splice(k, 1);
    }

    // Populations & Police / Military escalation
    let civCars = 0;
    let copCars = 0;
    let ambPeds = 0;
    let officers = 0;
    for (const c of this.cars) {
      if (c.drv === 'ai') {
        if (c.kind === 'cop' || c.kind === 'mil') copCars++;
        else civCars++;
      }
    }
    for (const p of this.peds) {
      if (p.st === 'officer' && p.life < 500) officers++;
      else if (p.st === 'walk' || p.st === 'flee') ambPeds++;
    }

    const w = this.wanted();
    const wantCops = w < 1 ? 0 : Math.min(8, Math.ceil(w) + 1);
    if (civCars < 13) this.spawnAmbientVehicle('civ', this.pl.x, this.pl.y);
    // Keep fewer ambient NPCs walking on streets/sidewalks (reduced from 44 -> 22)
    if (ambPeds < 22) this.spawnSidewalkPed();
    if (copCars < wantCops) this.spawnAmbientVehicle(w >= 4 ? 'mil' : 'cop', this.pl.x, this.pl.y);

    for (let i = this.cars.length - 1; i >= 0; i--) {
      const c = this.cars[i];
      if (c.drv !== 'ai' || c.uid === this.taxiDispatch?.carUid) continue;
      const d = dist2(c, this.pl);
      if (d > 1750 || ((c.kind === 'cop' || c.kind === 'mil') && w === 0 && d > 680)) this.cars.splice(i, 1);
    }

    // Update Witness 5s Phone Calls -> 5s Police Arrival, Brawler Pull-Out Confrontation, Overhead Speech Bubbles, 0.5★ Investigation & Ambulance Hospital AI!
    this.updateOverhaulSystems(dt, playing, false);

    // Secret Airport Tarmac / Hangar 7 Breach Check
    this.airportTrespassCd = Math.max(0, this.airportTrespassCd - dt);
    if (playing && isInsideSecretAirportZone(this.world, this.pl.x, this.pl.y) && this.airportTrespassCd <= 0) {
      this.airportTrespassCd = 12;
      this.startWitnessCall(this.pl.x, this.pl.y, false, 1, 'airport_breach');
      this.toast('RESTRICTED AIRFIELD: Airport security alerted to perimeter breach!', 3.6);
    }

    // Military Camp restricted zone trespass check
    this.militaryTrespassCd = Math.max(0, this.militaryTrespassCd - dt);
    const mb = this.world.militaryBounds;
    if (
      playing &&
      this.pl.x > mb.x &&
      this.pl.x < mb.x + mb.w &&
      this.pl.y > mb.y &&
      this.pl.y < mb.y + mb.h &&
      this.militaryTrespassCd <= 0
    ) {
      this.militaryTrespassCd = 14;
      if (this.wanted() < 3) {
        this.setMinHeatStars(3);
        sound.play('alert');
        this.toast('RESTRICTED ZONE: Fort Morrow 5-Layer Superbase! Armored response scrambled!', 4.2);
      }
    }

    // Wanted Police Escalation:
    // 1) If Arin is in a vehicle, police try to STOP/PIN the vehicle first.
    // 2) Once stopped with an officer/cruiser close, they PULL ARIN OUT onto the street.
    // 3) Once on foot in arrest range, a 3.0-second BUSTED countdown runs (Punch [F] or sprint out to break free!).
    let copNear = false;
    let officerCloseToVehicle = false;
    let officerInArrestRange = false;
    for (const c of this.cars) {
      if ((c.kind === 'cop' || c.kind === 'mil') && c.drv === 'ai') {
        const d = dist2(c, this.pl);
        if (d < 520) copNear = true;
        if (w > 0 && playing && d < 250 && Math.abs(c.v) < 95 && officers < w * 2 + 1 && Math.random() < dt * 1.15) {
          const o = this.spawnPed(c.x + Math.cos(c.a + 1.57) * 26, c.y + Math.sin(c.a + 1.57) * 26, w >= 4 ? 'soldier' : 'officer');
          o.life = 32;
          o.hp = o.maxhp = w >= 4 ? 80 : 60;
          officers++;
        }
        if (w > 0 && this.pl.car && d < 82) officerCloseToVehicle = true;
        if (w > 0 && !this.pl.car && d < 46 && Math.abs(c.v) < 55) officerInArrestRange = true;
      }
    }
    for (const p of this.peds) {
      if ((p.st === 'officer' || p.st === 'soldier') && p.koT <= 0 && (p.stunT || 0) <= 0) {
        const d = dist2(p, this.pl);
        if (d < 460 && w > 0) copNear = true;
        if (w > 0 && this.pl.car && d < 48) officerCloseToVehicle = true;
        if (w > 0 && !this.pl.car && d < 36) officerInArrestRange = true;
      }
    }

    if (w >= 1 && playing) {
      if (!copNear) {
        this.cheatTimer += dt;
        const tintBonus = this.pl.car ? 1 + (this.pl.car.mods.tint || 0) * 0.25 : 1;
        if (this.cheatTimer > 4.5) {
          const dec = decayWantedHeat(this.pl.heatPts, false, dt * tintBonus);
          this.pl.heatPts = dec.heatPts;
          this.pl.heat = dec.stars;
        }
      } else {
        this.cheatTimer = 0;
      }

      const arrestRes = stepWantedArrestState(
        { pullOutT: this.pl.pullOutT, bustT: this.pl.bust },
        {
          wanted: w,
          inVehicle: !!this.pl.car,
          vehicleSpeed: this.pl.car ? this.pl.car.v : 0,
          officerCloseToVehicle,
          officerInArrestRange,
          dt
        }
      );
      this.pl.pullOutT = arrestRes.next.pullOutT;
      this.pl.bust = arrestRes.next.bustT;

      if (arrestRes.action === 'pull_out' && this.pl.car) {
        const stoppedCar = this.pl.car;
        stoppedCar.drv = 'none';
        stoppedCar.v *= 0.15;
        this.pl.car = null;
        this.pl.x = stoppedCar.x + Math.cos(stoppedCar.a + Math.PI / 2) * 32;
        this.pl.y = stoppedCar.y + Math.sin(stoppedCar.a + Math.PI / 2) * 32;
        worldCollide(this.world, this.pl, 8);
        // Spawn arresting officer right beside the opened door!
        const arrester = this.spawnPed(
          this.pl.x + Math.cos(stoppedCar.a + Math.PI / 2) * 20,
          this.pl.y + Math.sin(stoppedCar.a + Math.PI / 2) * 20,
          w >= 4 ? 'soldier' : 'officer'
        );
        arrester.life = 34;
        arrester.hp = arrester.maxhp = w >= 4 ? 80 : 60;
        sound.play('police_chirp');
        this.addTrauma(0.28);
        this.toast('PULLED OUT OF VEHICLE! Punch [F] or sprint away before 3.0s!', 3.6);
        this.pl.policeInterceptMsg = 'PULLED OUT — PUNCH [F] OR RUN!';
      } else if (arrestRes.action === 'busted') {
        this.pl.policeInterceptMsg = '';
        this.triggerDown('busted');
      } else if (this.pl.car) {
        if (this.pl.pullOutT > 0.05) {
          this.pl.policeInterceptMsg = 'POLICE PULLING YOU OUT! FLOOR IT!';
        } else if (copNear) {
          this.pl.policeInterceptMsg = 'POLICE TRYING TO STOP YOUR VEHICLE!';
        } else {
          this.pl.policeInterceptMsg = '';
        }
      } else if (this.pl.bust > 0.05) {
        this.pl.policeInterceptMsg = `BUSTED IN ${(BUST_HOLD_SECONDS - this.pl.bust).toFixed(1)}s — PUNCH [F] OR RUN!`;
      } else {
        this.pl.policeInterceptMsg = '';
      }
    } else {
      this.pl.bust = 0;
      if (!this.brawlerPullOut) this.pl.pullOutT = 0;
      this.pl.policeInterceptMsg = '';
      if (!copNear && this.pl.heatPts > 0) {
        const dec = decayWantedHeat(this.pl.heatPts, false, dt);
        this.pl.heatPts = dec.heatPts;
        this.pl.heat = dec.stars;
      }
    }

    // Health, Hunger, Respawn
    if (playing && this.pl.hp <= 0) this.triggerDown('wasted');
    if (this.pl.st !== 'play') {
      this.pl.stT -= dt;
      if (this.pl.stT <= 0) this.finishRespawn();
    }
    if (playing) {
      this.pl.hunger = Math.max(0, this.pl.hunger - 0.09 * dt);
      if (this.pl.hunger <= 0) {
        this.pl.starveT += dt;
        if (this.pl.hp > 8) this.pl.hp -= 1.4 * dt;
        if (this.pl.starveT > 6) {
          this.pl.starveT = 0;
          this.toast('Starving! Grab a meal at any Diner (orange F).');
        }
      } else if (this.pl.hp < 100 && !copNear && this.pl.hunger > 30) {
        this.pl.hp = Math.min(100, this.pl.hp + 0.45 * dt);
      }
    }

    // Random street robber events when roaming freely
    if (playing && !this.chase && !this.race && !this.range && w === 0) {
      this.robTimer -= dt;
      if (this.robTimer <= 0) {
        this.robTimer = rnd(85, 145);
        this.spawnStreetRobber();
      }
    }

    // Hidden checkpoint discovery check (exterior)
    this.checkHiddenCheckpointDiscovery();

    // Update Chase, Race, Range, Mission & Side Mission
    if (this.chase) this.updateChase(dt);
    if (this.race) this.updateRace(dt);
    if (this.range) this.updateRange(dt);
    this.updateMission(dt);

    if (playing && this.activeSideMission) {
      const sm = this.activeSideMission;
      if (sm.def.kind === 'boat_chase' && this.pl.car && VEHICLE_MODELS[this.pl.car.m]?.isBoat) {
        const marina = this.world.locPos.marina;
        if (marina && Math.abs(this.pl.car.v) > 85 && dist2(this.pl, marina) > 420) {
          this.advanceSideMissionProgress('boat_cruise');
        }
      } else if (sm.def.kind === 'bridge_escape') {
        if (sm.progress === 0 && isBridgePoint(this.world, this.pl.x, this.pl.y, 24)) {
          sm.progress = 1;
          sm.stepText = 'Bridge crossed! Shake your Wanted stars to finish!';
          this.toast('Bridge crossed! Now lose your Wanted stars!', 3.2);
          sound.play('cp');
        } else if (sm.progress >= 1 && this.wanted() === 0) {
          this.advanceSideMissionProgress('bridge_escaped');
        }
      } else if (sm.def.kind === 'apex_time_trial' && this.pl.car) {
        const track = this.world.locPos.racetrack;
        const kmh = Math.round(Math.abs(this.pl.car.v) * 0.42);
        if (track && dist2(this.pl, track) < 720 && kmh >= 145) {
          this.advanceSideMissionProgress('apex_speed', 1);
        }
      } else if (sm.def.kind === 'observatory_signal') {
        const obs = this.world.locPos.observatory;
        if (obs && dist2(this.pl, obs) < 260) {
          this.advanceSideMissionProgress('obs_calibrate', 1);
        }
      }
    }

    // Live continuous engine & emergency siren audio loops
    if (playing && this.pl.car) {
      const car = this.pl.car;
      const spec = VEHICLE_MODELS[car.m];
      const maxSpd = Math.max(120, spec?.top || 335);
      const speedNorm = Math.abs(car.v) / maxSpd;
      const throttle = this.inp.up() || this.inp.down();
      sound.updateEngineLoop(
        car.fuel > 0.05,
        getVehicleEngineProfile(spec),
        speedNorm,
        !!car.nitroActive,
        throttle
      );
    } else {
      sound.updateEngineLoop(false, 'hatch', 0, false, false);
    }

    let sirenMode: 'none' | 'police' | 'ambulance' = 'none';
    let sirenIntensity = 0;
    if (playing) {
      if (this.pl.car) {
        const plSpec = VEHICLE_MODELS[this.pl.car.m];
        if (plSpec?.police && Math.abs(this.pl.car.v) > 40) {
          sirenMode = 'police';
          sirenIntensity = 0.58;
        } else if (plSpec?.shape === 'ambulance' && Math.abs(this.pl.car.v) > 40) {
          sirenMode = 'ambulance';
          sirenIntensity = 0.52;
        }
      }
      if (w >= 1) {
        for (const c of this.cars) {
          if ((c.kind === 'cop' || c.kind === 'mil') && c.drv === 'ai') {
            const d = dist2(c, this.pl);
            if (d < 820) {
              const prox = clamp(1 - d / 820, 0.12, 1);
              if (prox > sirenIntensity) {
                sirenMode = 'police';
                sirenIntensity = prox;
              }
            }
          }
        }
      }
      if (sirenMode === 'none' && this.ambulanceJobs.length > 0) {
        for (const job of this.ambulanceJobs) {
          if (job.phase !== 'to_patient' && job.phase !== 'to_hospital') continue;
          const amb = this.cars.find((c) => c.uid === job.carUid);
          if (!amb) continue;
          const d = dist2(amb, this.pl);
          if (d < 780) {
            const prox = clamp(1 - d / 780, 0.14, 0.85);
            if (prox > sirenIntensity) {
              sirenMode = 'ambulance';
              sirenIntensity = prox;
            }
          }
        }
      }
    }
    sound.updateSirenLoop(sirenMode, sirenIntensity);

    // Recompute road-following GPS path every 0.45s so cyan route stays locked to streets & bridges
    this.gpsRecalcT -= dt;
    if (this.gpsRecalcT <= 0) {
      this.gpsRecalcT = 0.45;
      this.recomputeGpsRoute();
    }

    // Smooth 2.5D camera with subtle look-ahead when driving + gentle post-talk scene beat
    const movingInput = this.inp.up() || this.inp.down() || this.inp.left() || this.inp.right();
    if (this.cinematicFocus) {
      this.cinematicFocus.t -= dt;
      if (movingInput || this.cinematicFocus.t <= 0 || this.cinematicFocus.indoor) {
        this.cinematicFocus = null;
      }
    }
    const barTarget = this.cinematicFocus ? 0.85 : 0;
    this.cinematicBar += (barTarget - this.cinematicBar) * Math.min(1, dt * 5);

    const lead = this.pl.car ? 0.28 : 0.05;
    let tx = this.pl.x + (this.pl.car ? Math.cos(this.pl.car.a) * this.pl.car.v * lead : Math.cos(this.pl.a) * 24);
    let ty = this.pl.y + (this.pl.car ? Math.sin(this.pl.car.a) * this.pl.car.v * lead : Math.sin(this.pl.a) * 24);
    if (this.cinematicFocus && !this.cinematicFocus.indoor) {
      tx = tx * 0.62 + this.cinematicFocus.x * 0.38;
      ty = ty * 0.62 + this.cinematicFocus.y * 0.38;
    }
    const smooth = 1 - Math.pow(0.001, dt);
    this.cam.x += (tx - this.cam.x) * smooth;
    this.cam.y += (ty - this.cam.y) * smooth;
  }

  public recomputeGpsRoute() {
    if (!this.world || this.activeInterior) {
      this.gpsRoute = [];
      this.gpsDistMeters = 0;
      return;
    }
    const primaryTarget =
      this.wp ||
      (this.race && this.race.cps[this.race.i]) ||
      this.getStepTarget() ||
      (this.activeSideMission?.targetX !== undefined && this.activeSideMission?.targetY !== undefined
        ? { x: this.activeSideMission.targetX, y: this.activeSideMission.targetY }
        : null);

    if (!primaryTarget) {
      this.gpsRoute = [];
      this.gpsDistMeters = 0;
      return;
    }
    const route = computeRoadGpsRoute(this.world, this.pl.x, this.pl.y, primaryTarget.x, primaryTarget.y);
    this.gpsRoute = route;
    let pxLen = 0;
    for (let i = 1; i < route.length; i++) {
      pxLen += Math.hypot(route[i].x - route[i - 1].x, route[i].y - route[i - 1].y);
    }
    this.gpsDistMeters = Math.round(pxLen / 3);
  }

  private updateInterior(dt: number, playing: boolean) {
    sound.stopContinuousLoops();
    const intr = this.activeInterior!;

    // Automated Metro Train In & Out Animation!
    if (this.metroAnim?.active) {
      const ma = this.metroAnim;
      ma.t += dt;
      if (ma.phase === 'arrive') {
        const p = clamp(ma.t / 1.35, 0, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        ma.trainX = -480 + (160 - -480) * ease;
        ma.doorsOpen = p > 0.85 ? (p - 0.85) / 0.15 : 0;
        if (p >= 1) {
          ma.phase = 'board';
          ma.t = 0;
          ma.doorsOpen = 1;
        }
      } else if (ma.phase === 'board') {
        // Arin auto-walks straight onto the boarding doors of the train!
        const tx = 440;
        const ty = 134;
        const dx = tx - this.pl.x;
        const dy = ty - this.pl.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          this.pl.a = Math.atan2(dy, dx);
          this.pl.x += (dx / d) * 145 * dt;
          this.pl.y += (dy / d) * 145 * dt;
          this.pl.stride += 145 * dt * 0.085;
        } else {
          ma.phase = 'ride';
          ma.t = 0;
          sound.play('engine');
        }
      } else if (ma.phase === 'ride') {
        ma.doorsOpen = clamp(1 - ma.t * 3, 0, 1);
        const p = clamp(ma.t / 1.4, 0, 1);
        ma.trainX = 160 + p * p * 980;
        if (p >= 1) {
          // Teleport station anchor to destination Metro Station!
          const destPoi = this.world.pois.find((q) => q.id === ma.toStationId);
          const destPos = this.world.locPos[ma.toStationId];
          if (destPos) {
            this.pl.outX = destPos.x;
            this.pl.outY = destPos.y + 34;
          }
          if (destPoi) {
            this.activeInteriorPoi = destPoi;
            this.activeInterior = getInteriorForPoi(destPoi.id, destPoi.type, destPoi.name);
          }
          ma.trainX = -480;
          ma.phase = 'exit';
          ma.t = 0;
        }
      } else if (ma.phase === 'exit') {
        if (ma.t < 1.1) {
          const p = clamp(ma.t / 1.1, 0, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          ma.trainX = -480 + (160 - -480) * ease;
          ma.doorsOpen = p > 0.8 ? (p - 0.8) / 0.2 : 0;
          this.pl.x = 440;
          this.pl.y = 136;
        } else {
          // Arin auto-walks out onto the destination platform!
          ma.doorsOpen = 1;
          const tx = 440;
          const ty = 265;
          const dx = tx - this.pl.x;
          const dy = ty - this.pl.y;
          const d = Math.hypot(dx, dy);
          if (d > 8) {
            this.pl.a = Math.atan2(dy, dx);
            this.pl.x += (dx / d) * 145 * dt;
            this.pl.y += (dy / d) * 145 * dt;
            this.pl.stride += 145 * dt * 0.085;
          } else {
            const arrName = ma.toStationName;
            this.metroAnim = null;
            sound.play('cp');
            this.toast(`Arrived at ${arrName} Platform! Walk down to exit to street.`, 3.4);
            this.emitHud(true);
          }
        }
      }
      this.cam.x += (this.pl.x - this.cam.x) * (1 - Math.pow(0.001, dt));
      this.cam.y += (this.pl.y - this.cam.y) * (1 - Math.pow(0.001, dt));
      return;
    }

    if (playing) {
      let mx = (this.inp.right() ? 1 : 0) - (this.inp.left() ? 1 : 0);
      let my = (this.inp.down() ? 1 : 0) - (this.inp.up() ? 1 : 0);
      const len = Math.hypot(mx, my);
      if (len > 0) {
        mx /= len;
        my /= len;
        this.pl.a = turnTo(this.pl.a, Math.atan2(my, mx), 18 * dt);
        const sprinting = this.inp.sprint() && this.pl.stamina > 4;
        if (sprinting) this.pl.stamina = Math.max(0, this.pl.stamina - 22 * dt);
        else this.pl.stamina = Math.min(100, this.pl.stamina + 14 * dt);
        const sp = sprinting ? 185 : 128;
        this.pl.x += mx * sp * dt;
        this.pl.y += my * sp * dt;
        this.pl.stride += sp * dt * 0.085;
        if (this.pl.stepSoundT <= 0) {
          sound.play('step');
          this.pl.stepSoundT = sprinting ? 0.24 : 0.34;
        }
      } else {
        this.pl.stamina = Math.min(100, this.pl.stamina + 18 * dt);
      }

      // Clamp to room bounds & solid props/walls
      this.pl.x = clamp(this.pl.x, 12, intr.w - 12);
      this.pl.y = clamp(this.pl.y, 12, intr.h - 12);
      for (const w of intr.walls) pushOutRect(this.pl, 8, w);
      for (const pr of intr.props) {
        if (pr.solid) pushOutRect(this.pl, 8, pr);
      }

      if (this.inp.fire()) this.shoot();
    }

    // Update interior NPCs, security guards & Alien Citadel / Tunnel Aliens!
    for (let k = this.interiorPeds.length - 1; k >= 0; k--) {
      const p = this.interiorPeds[k];
      p.hitFlash = Math.max(0, p.hitFlash - dt);
      p.stunT = Math.max(0, (p.stunT || 0) - dt);
      if (p.koT > 0) {
        p.koT += dt;
        p.x += p.koVx * dt;
        p.y += p.koVy * dt;
        p.koVx *= 0.85;
        p.koVy *= 0.85;
        if (p.koT >= 0.48) this.interiorPeds.splice(k, 1);
        continue;
      }

      if (p.st === 'storyExit' && p.storyScene) {
        const sc = p.storyScene;
        const ch = CHAR_BY_ID[p.charId || ''];
        const bubbleCol = ch?.color || '#fbbf24';
        if (sc.phase === 'pause') {
          p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 6 * dt);
          sc.timer -= dt;
          if (sc.timer <= 0) {
            sc.phase = sc.kind === 'linger_work' ? 'linger' : 'to_exit';
          }
        } else if (sc.phase === 'to_drop' || sc.phase === 'to_exit' || sc.phase === 'linger') {
          const wp = sc.waypoints[0];
          if (wp) {
            const dx = wp.x - p.x;
            const dy = wp.y - p.y;
            const d = Math.hypot(dx, dy);
            if (d > 14) {
              const ang = Math.atan2(dy, dx);
              p.a = turnTo(p.a, ang, 8 * dt);
              p.x += Math.cos(ang) * sc.speed * dt;
              p.y += Math.sin(ang) * sc.speed * dt;
              p.stride += sc.speed * dt * 0.09;
              p.x = clamp(p.x, 14, intr.w - 14);
              p.y = clamp(p.y, 14, intr.h - 14);
              for (const w of intr.walls) pushOutRect(p, 7, w);
              for (const pr of intr.props) if (pr.solid) pushOutRect(p, 7, pr);
            } else {
              sc.waypoints.shift();
              if (sc.phase === 'to_drop') {
                if (!sc.dropSparksDone) {
                  sc.dropSparksDone = true;
                  const sx = this.activePaperNode ? this.activePaperNode.x : p.x + 16;
                  const sy = this.activePaperNode ? this.activePaperNode.y : p.y;
                  this.burst(sx, sy, 12, ['#fbbf24', '#fde68a', '#ffffff'], 90, 0.55, 3.2);
                  sound.play('pick');
                }
                if (!sc.spokeParting) {
                  sc.spokeParting = true;
                  this.pushSpeechBubble(p.x, p.y, p.displayName || 'Contact', sc.partingLine, bubbleCol, 4.4, p.uid, false);
                }
                sc.phase = 'pause';
                sc.timer = 0.85;
              } else if (sc.phase === 'to_exit') {
                // Reached actual exit doorway: step out cleanly with door audio & subtle puff!
                this.burst(intr.exitX, intr.exitY, 6, ['#94a3b8', '#e2e8f0'], 55, 0.35, 2.4);
                sound.play('door');
                this.interiorPeds.splice(k, 1);
                continue;
              } else if (sc.phase === 'linger') {
                // Arrived at workstation: stay permanently in room & check phone/look toward Arin
                p.npcActivity = 'phone';
                p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 5 * dt);
              }
            }
          } else if (sc.phase === 'linger') {
            p.npcActivity = 'phone';
            if (dist2(p, this.pl) < 160) {
              p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 5 * dt);
            }
          }
        }
      } else if (p.st === 'storyNpc' || p.st === 'walk' || p.st === 'guard') {
        if (dist2(p, this.pl) < 180) {
          p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 6 * dt);
        }
      } else if ((p.st === 'officer' || p.st === 'alien') && playing && (p.stunT || 0) <= 0) {
        const isAlien = p.st === 'alien';
        const dpl = dist2(p, this.pl);
        const toPl = Math.atan2(this.pl.y - p.y, this.pl.x - p.x);
        p.a = turnTo(p.a, toPl, 8 * dt);
        p.cd = Math.max(0, p.cd - dt);
        if (dpl > (isAlien ? 115 : 92)) {
          const sp = isAlien ? (p.boss ? 84 : 92) : 78;
          p.x += Math.cos(toPl) * sp * dt;
          p.y += Math.sin(toPl) * sp * dt;
          p.stride += sp * dt * 0.085;
          p.x = clamp(p.x, 14, intr.w - 14);
          p.y = clamp(p.y, 14, intr.h - 14);
          for (const w of intr.walls) pushOutRect(p, 7, w);
          for (const pr of intr.props) if (pr.solid) pushOutRect(p, 7, pr);
        }
        // Multi-Phase Alien Boss overdrive transition inside Citadel
        if (p.alienBossId && p.alienBossPhase === 1 && p.hp <= p.maxhp * 0.5) {
          p.alienBossPhase = 2;
          this.burst(p.x, p.y - 10, 18, ['#f43f5e', '#22d3ee', '#ffffff'], 190, 0.45, 4);
          this.toast(`${p.displayName} entered PHASE 2 OVERDRIVE! Take cover behind solid walls!`, 3.5);
          sound.play('boss_overdrive');
        }
        if (dpl < (isAlien ? 460 : 340)) {
          if (p.windup > 0) {
            p.windup -= dt;
            if (p.windup <= 0) {
              const isBossP2 = !!p.alienBossId && p.alienBossPhase === 2;
              const spreadAngles = isBossP2 ? [-0.22, 0, 0.22] : p.alienBossId ? [-0.1, 0.1] : [0];
              for (const offA of spreadAngles) {
                const shotA = toPl + offA;
                const tx = p.x + Math.cos(shotA) * 520;
                const ty = p.y + Math.sin(shotA) * 520;
                const ray = raycastInteriorWalls(intr, p.x, p.y, tx, ty);
                const hitX = ray.hit ? ray.x : tx;
                const hitY = ray.hit ? ray.y : ty;
                const wallDist = Math.hypot(hitX - p.x, hitY - p.y);
                const plDist = Math.hypot(this.pl.x - p.x, this.pl.y - p.y);
                const endX = !ray.hit || plDist < wallDist ? (offA === 0 ? this.pl.x + rnd(-8, 8) : hitX) : hitX;
                const endY = !ray.hit || plDist < wallDist ? (offA === 0 ? this.pl.y + rnd(-8, 8) : hitY) : hitY;
                this.tracers.push({
                  x1: p.x + Math.cos(shotA) * 10,
                  y1: p.y + Math.sin(shotA) * 10,
                  x2: endX,
                  y2: endY,
                  life: isAlien ? 0.14 : 0.09,
                  col: isBossP2 ? '#f43f5e' : isAlien ? '#22d3ee' : '#93c5fd',
                  w: isAlien ? (p.boss ? 4.2 : 2.6) : 1.8,
                  laser: isAlien
                });
                const perpDist = Math.abs(-(this.pl.x - p.x) * Math.sin(shotA) + (this.pl.y - p.y) * Math.cos(shotA));
                const blockedByWall = ray.hit && wallDist < plDist - 4;
                if (blockedByWall) {
                  this.burst(ray.x, ray.y, 4, [isBossP2 ? '#f43f5e' : isAlien ? '#22d3ee' : '#cbd5e1', '#fbbf24'], 95, 0.22, 2.6);
                } else if (perpDist < (p.boss ? 22 : 16) && Math.random() < (isAlien ? 0.46 : 0.44)) {
                  this.hurtPlayer(isAlien ? (p.boss ? (isBossP2 ? 16 : 13) : 10) : 7);
                }
              }
              sound.play(getEnemyShotSfxKind(p));
              p.cd = isAlien ? (p.boss ? (p.alienBossPhase === 2 ? 0.72 : 0.92) : 1.25) : 1.15;
            }
          } else if (p.cd <= 0) {
            p.windupMax = isAlien ? (p.alienBossPhase === 2 ? 0.34 : 0.42) : 0.34;
            p.windup = p.windupMax;
          }
        }
      }
    }

    // Check Alien Citadel Floor Wave Clear!
    if (this.alienFloor > 0 && !this.alienWaveCleared.has(this.alienFloor)) {
      const left = this.interiorPeds.filter((p) => p.st === 'alien' && p.koT <= 0).length;
      if (left === 0) {
        this.alienWaveCleared.add(this.alienFloor);
        sound.play('win');
        this.showBanner(
          `FLOOR ${this.alienFloor} WAVE CLEARED!`,
          this.alienFloor < 5
            ? 'Claim the Glowing Relic Pedestal, then take the East Stairs UP!'
            : 'FLOOR 5 CLEARED! Claim the X-99 HYPERION LASER CANNON!',
          'passed',
          4.2
        );
        this.emitHud(true);
      }
    }

    if (playing && this.pl.hp <= 0) this.triggerDown('wasted');
    if (this.pl.st !== 'play') {
      this.pl.stT -= dt;
      if (this.pl.stT <= 0) this.finishRespawn();
    }

    this.checkHiddenCheckpointDiscovery();

    // Update indoor security cameras, indoor 5s witness calls & SPACE overhead speech interactions!
    this.updateOverhaulSystems(dt, playing, true);
    if (playing && intr.cameras?.length) {
      this.cameraAlertCd = Math.max(0, this.cameraAlertCd - dt);
      for (const cam of intr.cameras) {
        if (cam.disabled) continue;
        const ang = cam.baseAngle + Math.sin(this.time * cam.speed) * cam.sweep;
        const dx = this.pl.x - cam.x;
        const dy = this.pl.y - cam.y;
        const dist = Math.hypot(dx, dy);
        if (dist < cam.range && Math.abs(angDiff(ang, Math.atan2(dy, dx))) < 0.34 && this.cameraAlertCd <= 0) {
          const holdingGun = !this.curWeapon().melee;
          const inRestrictedWing = (intr.id === 'airport' || intr.id === 'airport_f2') && this.pl.x > 995;
          if (holdingGun || inRestrictedWing || this.wanted() >= 1) {
            this.cameraAlertCd = 8.5;
            this.startWitnessCall(cam.x, cam.y, true, 1, 'indoor_camera');
            this.toast('Spotted by security camera! Disable breaker or clear out in 5s!', 3.2);
          }
        }
      }
    }

    // Smooth camera inside interior + subtle post-talk scene beat
    const movingInput = this.inp.up() || this.inp.down() || this.inp.left() || this.inp.right();
    if (this.cinematicFocus) {
      this.cinematicFocus.t -= dt;
      if (movingInput || this.cinematicFocus.t <= 0 || !this.cinematicFocus.indoor) {
        this.cinematicFocus = null;
      }
    }
    const barTarget = this.cinematicFocus ? 0.85 : 0;
    this.cinematicBar += (barTarget - this.cinematicBar) * Math.min(1, dt * 5);

    let tx = this.pl.x;
    let ty = this.pl.y;
    if (this.cinematicFocus && this.cinematicFocus.indoor) {
      tx = this.pl.x * 0.58 + this.cinematicFocus.x * 0.42;
      ty = this.pl.y * 0.58 + this.cinematicFocus.y * 0.42;
    }
    const smooth = 1 - Math.pow(0.001, dt);
    this.cam.x += (tx - this.cam.x) * smooth;
    this.cam.y += (ty - this.cam.y) * smooth;
  }

  private dispatchAmbulanceTo(px: number, py: number) {
    if (this.ambulanceJobs.length >= 2) return;
    const hosp = this.world.locPos.clinic || this.world.startPos;
    const z = this.baseZoom * this.settings.zoomPref;
    // Spawn ambulance strictly outside player's visible viewport
    let sx = px + 880;
    let sy = py;
    for (let tries = 0; tries < 18; tries++) {
      const ang = rnd(0, TAU);
      const tx = clamp(px + Math.cos(ang) * rnd(760, 1080), 160, WORLD_W - 160);
      const ty = clamp(py + Math.sin(ang) * rnd(760, 1080), 160, WORLD_H - 160);
      if (isSolidPoint(this.world, tx, ty) || isWaterPoint(this.world, tx, ty)) continue;
      if (!isOutsideVisibleViewport(tx, ty, this.cam.x, this.cam.y, this.vw, this.vh, z, 170)) continue;
      sx = tx;
      sy = ty;
      break;
    }
    const amb = this.makeVehicle(sx, sy, 0, 'civ', 'ai', '#f8fafc', 'ambulance');
    amb.v = 135;
    this.cars.push(amb);
    const patient = this.spawnPed(px, py, 'walk');
    patient.isPatient = true;
    patient.displayName = 'Patient';
    patient.life = 140;
    this.ambulanceJobs.push({
      id: `amb_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      carUid: amb.uid,
      patientUid: patient.uid,
      phase: 'to_patient',
      patientX: px,
      patientY: py,
      hospitalX: hosp.x,
      hospitalY: hosp.y + 42,
      timer: 0
    });
    sound.play('ambulance_chirp');
  }

  private updateOverhaulSystems(dt: number, playing: boolean, indoor: boolean) {
    // 1. Decay & track overhead speech bubbles
    for (let i = this.speechBubbles.length - 1; i >= 0; i--) {
      const b = this.speechBubbles[i];
      if (!b.awaitSpace) b.ttl -= dt;
      if (b.entityUid === -999) {
        b.x = this.pl.x;
        b.y = this.pl.y;
      } else if (b.entityUid !== undefined) {
        const list = indoor ? this.interiorPeds : this.peds;
        const ent = list.find((p) => p.uid === b.entityUid);
        if (ent) {
          b.x = ent.x;
          b.y = ent.y;
        }
      }
      if (b.ttl <= 0) this.speechBubbles.splice(i, 1);
    }

    // 2. Witness 5s Phone Call -> 5s Police Arrival Timer
    for (let i = this.witnessCalls.length - 1; i >= 0; i--) {
      const wc = this.witnessCalls[i];
      const list = wc.indoor ? this.interiorPeds : this.peds;
      const wit = wc.witnessUid >= 0 ? list.find((p) => p.uid === wc.witnessUid) : null;
      if (wc.phase === 'calling') {
        if (wc.witnessUid >= 0 && (!wit || wit.koT > 0)) {
          this.witnessCalls.splice(i, 1);
          continue;
        }
        if (wit) {
          wc.x = wit.x;
          wc.y = wit.y;
        }
        wc.timer -= dt;
        if (wc.timer <= 0) {
          wc.phase = 'police_enroute';
          wc.timer = POLICE_REACH_SECONDS;
          if (wit) wit.witnessCalling = false;
          this.toast(
            wc.targetStars === 0.5
              ? 'Witness reported the fight! VPD responding in 5s...'
              : 'Witness reached dispatch! Police arriving in 5s...',
            3.2
          );
          sound.play('police_chirp');
        }
      } else {
        wc.timer -= dt;
        if (wc.timer <= 0) {
          this.witnessCalls.splice(i, 1);
          const crimeType = wc.crimeType ?? (wc.indoor ? 'indoor' : wc.targetStars === 0.5 ? 'fight' : 'other');
          if (wc.indoor && this.activeInterior) {
            this.applyHiddenCrime({ kind: 'indoor_crime_witnessed' });
            for (let k = 0; k < 2; k++) {
              const off = this.spawnPed(this.activeInterior.exitX + (k === 0 ? -24 : 24), this.activeInterior.exitY - 36, 'officer');
              off.hp = off.maxhp = 65;
              off.interiorOnly = true;
              off.displayName = k === 0 ? 'VPD Breach 1' : 'VPD Breach 2';
              this.interiorPeds.push(off);
              this.peds.pop();
            }
          } else {
            // Street fight reported -> 0.5★ direct while officers investigate who started it!
            if (crimeType === 'fight') {
              this.applyHiddenCrime({ kind: 'fight_witnessed' });
            }
            const officerUids = this.spawnInvestigatingOfficersNear(wc.x, wc.y);
            this.activeInvestigations.push({
              id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
              x: wc.x,
              y: wc.y,
              timer: 6.2,
              duration: 6.2,
              crimeType,
              aggressor: wc.aggressor ?? 'player',
              aggressorUid: wc.aggressorUid,
              crimeCarUid: wc.crimeCarUid,
              officerUids,
              stepSpoken: 0,
              indoor: false
            });
            sound.play('police_radio');
            this.toast('VPD officers arrived on scene — investigating who is at fault...', 3.2);
          }
        }
      }
    }

    // 3. Active Police Investigations (Call -> Police -> Investigate -> Confirm whose mistake -> Take action!)
    if (!indoor && this.activeInvestigations.length > 0) {
      for (let i = this.activeInvestigations.length - 1; i >= 0; i--) {
        const inv = this.activeInvestigations[i];
        const invCops = this.peds.filter((p) => inv.officerUids.includes(p.uid) && p.koT <= 0);
        // Move investigating officers toward the scene & hold position while questioning
        for (const cop of invCops) {
          const dScene = Math.hypot(inv.x - cop.x, inv.y - cop.y);
          if (dScene > 68) {
            const toSc = Math.atan2(inv.y - cop.y, inv.x - cop.x);
            cop.a = turnTo(cop.a, toSc, 7 * dt);
            cop.x += Math.cos(toSc) * 112 * dt;
            cop.y += Math.sin(toSc) * 112 * dt;
            cop.stride += 112 * dt * 0.085;
            worldCollide(this.world, cop, 6.5);
          }
        }

        // Investigation dialogue beats overhead
        if (inv.stepSpoken === 0 && inv.timer < inv.duration - 0.8 && invCops[0]) {
          inv.stepSpoken = 1;
          this.pushSpeechBubble(
            invCops[0].x,
            invCops[0].y,
            invCops[0].displayName || 'VPD Officer',
            'Hold right there! Checking witness statements to see who caused this.',
            '#93c5fd',
            3.2,
            invCops[0].uid,
            false
          );
          sound.play('police_radio');
        } else if (inv.stepSpoken === 1 && inv.timer < inv.duration * 0.45 && invCops[invCops.length - 1]) {
          inv.stepSpoken = 2;
          const c2 = invCops[invCops.length - 1];
          this.pushSpeechBubble(
            c2.x,
            c2.y,
            c2.displayName || 'VPD Officer',
            inv.crimeType === 'same_car_kill'
              ? 'Matching plates and vehicle damage against the witness report...'
              : 'Verifying who threw the first strike. Stay put.',
            '#93c5fd',
            3.0,
            c2.uid,
            false
          );
        }

        // Check if player flees away from active police investigation -> immediate 2★ escalation!
        const playerDist = Math.hypot(this.pl.x - inv.x, this.pl.y - inv.y);
        const playerFled = playing && playerDist > 360;
        inv.timer -= dt;

        if (playerFled || inv.timer <= 0) {
          this.activeInvestigations.splice(i, 1);
          const inSameCrimeCar = Boolean(inv.crimeCarUid && this.pl.car && this.pl.car.uid === inv.crimeCarUid);
          const verdict = resolvePoliceInvestigationVerdict({
            playerFled,
            crimeType: inv.crimeType,
            aggressor: inv.aggressor,
            playerInSameCrimeCar: inSameCrimeCar
          });

          if (verdict === 'fled_to_2_stars') {
            this.applyHiddenCrime({ kind: 'fled_investigation' });
            if (invCops[0]) {
              this.pushSpeechBubble(
                invCops[0].x,
                invCops[0].y,
                invCops[0].displayName || 'VPD Officer',
                'Suspect bolted during investigation! Escalating pursuit!',
                '#f87171',
                3.6,
                invCops[0].uid,
                false
              );
            }
            this.toast('You fled from police investigation!', 3.2);
          } else if (verdict === 'arrest_npc') {
            // Confirm NPC was at fault -> arrest the NPC and clear player!
            this.halfStarWanted = false;
            this.halfStarTimer = 0;
            const offender = this.peds.find(
              (p) => (inv.aggressorUid !== undefined && p.uid === inv.aggressorUid) || (p.startedFight && dist2(p, inv) < 280)
            );
            if (offender && offender.koT <= 0) {
              offender.arrested = true;
              offender.st = 'walk';
              offender.isBrawler = false;
              offender.life = 14;
              if (invCops[0]) {
                offender.arrestedByUid = invCops[0].uid;
                this.pushSpeechBubble(
                  invCops[0].x,
                  invCops[0].y,
                  invCops[0].displayName || 'VPD Officer',
                  'Witnesses confirmed you started this—hands behind your back!',
                  '#34d399',
                  4.0,
                  invCops[0].uid,
                  false
                );
              }
              this.pushSpeechBubble(offender.x, offender.y, offender.displayName || 'Driver', 'Hey! Let go of me!', '#fde047', 3.2, offender.uid, false);
              this.floatText(offender.x, offender.y - 26, 'NPC ARRESTED', '#34d399');
            }
            this.toast('Investigation confirmed the other person started it — VPD arrested them!', 3.6);
            this.emitHud(true);
          } else if (verdict === 'confirm_player_1_star') {
            this.applyHiddenCrime({
              kind: inv.crimeType === 'same_car_kill' ? 'same_car_kill' : 'murder_confirmed'
            });
            if (invCops[0]) {
              this.pushSpeechBubble(
                invCops[0].x,
                invCops[0].y,
                invCops[0].displayName || 'VPD Officer',
                inv.crimeType === 'same_car_kill'
                  ? 'That is the exact vehicle from the hit! Move in!'
                  : 'Confirmed suspect on scene! Take them down!',
                '#f87171',
                3.6,
                invCops[0].uid,
                false
              );
            }
            this.toast('Police confirmed you as the suspect!', 3.2);
          } else {
            this.halfStarWanted = false;
            this.halfStarTimer = 0;
            if (invCops[0]) {
              this.pushSpeechBubble(
                invCops[0].x,
                invCops[0].y,
                invCops[0].displayName || 'VPD Officer',
                'No match confirmed here. Move along, citizen.',
                '#93c5fd',
                3.2,
                invCops[0].uid,
                false
              );
            }
            this.toast('Officers wrapped up the investigation — you are clear.', 2.8);
            this.emitHud(true);
          }
        }
      }
    } else if (!indoor && this.halfStarWanted && this.wanted() === 0.5) {
      this.halfStarTimer -= dt;
      this.policeChatCd -= dt;
      if (this.policeChatCd <= 0) {
        this.policeChatCd = 4.6;
        const cops = this.peds.filter((p) => p.st === 'officer' && p.koT <= 0 && dist2(p, this.pl) < 420);
        if (cops.length >= 1) {
          const lines = [
            'Witness reported a street fight here. Stay calm.',
            'Copy that—taking statements, no weapons drawn.',
            'Keep it moving, folks. Nothing to escalate here.',
            'Dispatch, scene looks quiet. Holding watch.'
          ];
          const c0 = cops[Math.floor(this.time) % cops.length];
          const line = lines[Math.floor(this.time * 0.5) % lines.length];
          this.pushSpeechBubble(c0.x, c0.y, c0.displayName || 'VPD Officer', line, '#93c5fd', 3.6, c0.uid, false);
          sound.play('police_radio');
        }
      }
      if (this.halfStarTimer <= 0) {
        this.halfStarWanted = false;
        this.toast('Officers wrapped up the investigation — you are clear.', 2.6);
        this.emitHud(true);
      }
    }

    // 4. Driver Vehicle Pull-Out Confrontation!
    if (!indoor && this.brawlerPullOut) {
      const bp = this.brawlerPullOut;
      bp.timer -= dt;
      this.pl.pullOutT = clamp((1 - bp.timer / 0.9) * PULL_OUT_SECONDS, 0, PULL_OUT_SECONDS);
      this.pl.policeInterceptMsg = 'DRIVER PULLING YOU OUT OF THE VEHICLE!';
      bp.brawler.x = bp.car.x + Math.cos(bp.car.a + 1.57) * 22;
      bp.brawler.y = bp.car.y + Math.sin(bp.car.a + 1.57) * 22;
      if (bp.timer <= 0) {
        const car = bp.car;
        const brawler = bp.brawler;
        this.brawlerPullOut = null;
        this.pl.pullOutT = 0;
        this.pl.policeInterceptMsg = '';
        if (this.pl.car === car) {
          car.drv = 'none';
          car.v = 0;
          this.pl.car = null;
          this.pl.x = car.x + Math.cos(car.a + 1.57) * 34;
          this.pl.y = car.y + Math.sin(car.a + 1.57) * 34;
          worldCollide(this.world, this.pl, 8);
          brawler.st = 'brawler';
          brawler.isBrawler = true;
          brawler.startedFight = true;
          this.addTrauma(0.32);
          sound.play('punch_hit');
          this.pushSpeechBubble(brawler.x, brawler.y, 'Driver', 'Nobody blocks or takes my ride! Put em up!', '#fb923c', 3.4, brawler.uid, false);
          this.toast('Pulled out! Fight off the driver [F]!', 3.4);
          this.startWitnessCall(this.pl.x, this.pl.y, false, 0.5, 'carjack_fight', {
            crimeType: 'fight',
            aggressor: 'npc',
            aggressorUid: brawler.uid
          });
          this.emitHud(true);
        }
      }
    }

    // 5. SPACE-Based Overhead Interaction Box Detection (Main, Side, Chase, Important NPCs)
    if (playing && !this.pl.car) {
      let found: typeof this.activeSpaceTarget = null;
      const list = indoor ? this.interiorPeds : this.peds;
      if (this.activeStoryNpc && list.includes(this.activeStoryNpc) && dist2(this.pl, this.activeStoryNpc) < 76) {
        const ch = CHAR_BY_ID[this.activeStoryNpc.charId || 'mira'];
        found = {
          id: `story_${this.activeStoryNpc.uid}`,
          x: this.activeStoryNpc.x,
          y: this.activeStoryNpc.y,
          speaker: ch?.name || 'Mission Contact',
          tag: 'MAIN MISSION',
          line: `${ch?.shortName || 'Contact'}: Glad you made it, Arin. Ready to go over the lead?`,
          arinReply: 'Give me the details — I am ready.',
          color: '#fbbf24',
          stage: 'prompt',
          indoor,
          onAfter: () => this.triggerStoryTalk()
        };
      } else if (!indoor && this.chase?.active && this.chase.ped && dist2(this.pl, this.chase.ped) < 74) {
        const tgt = this.chase.ped;
        found = {
          id: `chase_${tgt.uid}`,
          x: tgt.x,
          y: tgt.y,
          speaker: this.chase.targetName,
          tag: 'PURSUIT TARGET',
          line: 'Stay back, Vale! You will never take me alive!',
          arinReply: 'Nowhere left to run — drop it and talk!',
          color: '#f43f5e',
          stage: 'prompt',
          indoor: false,
          onAfter: () => {
            tgt.stunT = 1.6;
          }
        };
      } else {
        for (const npc of list) {
          if (npc.koT > 0 || npc.st === 'officer' || npc.st === 'thug' || npc.st === 'alien' || npc.st === 'brawler') continue;
          if (dist2(this.pl, npc) > 68) continue;
          if (npc.st === 'storyExit' && npc.storyScene && npc.displayName) {
            const ch = CHAR_BY_ID[npc.charId || ''];
            found = {
              id: `sexit_${npc.uid}`,
              x: npc.x,
              y: npc.y,
              speaker: npc.displayName,
              tag: 'ALLY',
              line: npc.storyScene.followUpLine,
              arinReply: 'Got it. Catch you on the next signal.',
              color: ch?.color || '#fbbf24',
              stage: 'prompt',
              indoor
            };
            break;
          }
          if (indoor && npc.displayName) {
            const amb = this.activeInterior?.ambientNpcs?.find((a) => a.name === npc.displayName);
            found = {
              id: `inpc_${npc.uid}`,
              x: npc.x,
              y: npc.y,
              speaker: npc.displayName,
              tag: this.activeInterior?.shopType ? 'SERVICE' : 'LOCAL',
              line: amb?.line || 'Welcome in. Need anything while you are here?',
              arinReply: 'Just looking around — appreciate the tip.',
              color: '#38bdf8',
              stage: 'prompt',
              indoor: true
            };
            break;
          }
        }
      }

      if (found) {
        if (!this.activeSpaceTarget || this.activeSpaceTarget.id !== found.id) {
          this.activeSpaceTarget = found;
        } else {
          this.activeSpaceTarget.x = found.x;
          this.activeSpaceTarget.y = found.y;
        }
      } else if (this.activeSpaceTarget && this.activeSpaceTarget.stage === 'prompt') {
        this.activeSpaceTarget = null;
      }
    } else if (this.activeSpaceTarget?.stage === 'prompt') {
      this.activeSpaceTarget = null;
    }

    // 6. Active Ambulance-to-Hospital Delivery AI!
    if (!indoor) {
      this.ambulanceAmbientCd -= dt;
      if (this.ambulanceAmbientCd <= 0 && this.ambulanceJobs.length === 0) {
        this.ambulanceAmbientCd = rnd(42, 68);
        const hosp = this.world.locPos.clinic;
        if (hosp && dist2(this.pl, hosp) < 1600) {
          this.dispatchAmbulanceTo(this.pl.x + rnd(-260, 260), this.pl.y + rnd(-260, 260));
        }
      }
      for (let i = this.ambulanceJobs.length - 1; i >= 0; i--) {
        const job = this.ambulanceJobs[i];
        const amb = this.cars.find((c) => c.uid === job.carUid);
        if (!amb) {
          this.ambulanceJobs.splice(i, 1);
          continue;
        }
        job.timer += dt;
        const steerToward = (tx: number, ty: number, spd: number) => {
          const ang = Math.atan2(ty - amb.y, tx - amb.x);
          amb.a = turnTo(amb.a, ang, 4.5 * dt);
          amb.v = clamp(amb.v + (spd - amb.v) * Math.min(1, 3 * dt), 0, spd);
        };
        if (job.phase === 'to_patient') {
          const d = Math.hypot(job.patientX - amb.x, job.patientY - amb.y);
          if (d < 86 || job.timer > 16) {
            job.phase = 'loading';
            job.timer = 0;
            amb.v = 0;
            this.pushSpeechBubble(amb.x, amb.y, 'Paramedic', 'Patient stabilized — loading onto stretcher!', '#34d399', 3.4, undefined, false);
          } else {
            steerToward(job.patientX, job.patientY, 155);
          }
        } else if (job.phase === 'loading') {
          amb.v = 0;
          if (job.timer >= 3.2) {
            // Remove outdoor patient ped as they are now inside the ambulance!
            const pi = this.peds.findIndex((p) => p.uid === job.patientUid);
            if (pi >= 0) this.peds.splice(pi, 1);
            job.phase = 'to_hospital';
            job.timer = 0;
          }
        } else if (job.phase === 'to_hospital') {
          const d = Math.hypot(job.hospitalX - amb.x, job.hospitalY - amb.y);
          if (d < 96 || job.timer > 26) {
            job.phase = 'unloading_hospital';
            job.timer = 0;
            amb.v = 0;
            // Hospital staff take patient out of ambulance into ER!
            const medic = this.spawnPed(amb.x + 22, amb.y + 12, 'walk');
            medic.isParamedic = true;
            medic.col = '#f8fafc';
            medic.displayName = 'ER Medic';
            medic.life = 10;
            this.pushSpeechBubble(medic.x, medic.y, 'ER Medic', 'Taking patient out of ambulance into Veyra ER!', '#38bdf8', 3.8, medic.uid, false);
          } else {
            steerToward(job.hospitalX, job.hospitalY, 150);
          }
        } else if (job.phase === 'unloading_hospital') {
          amb.v = 0;
          if (job.timer >= 4.0) {
            job.phase = 'returning';
            job.timer = 0;
          }
        } else {
          // Return to city service
          if (job.timer >= 8.0) {
            this.ambulanceJobs.splice(i, 1);
          }
        }
      }
    }
  }

  private checkHiddenCheckpointDiscovery() {
    if (!this.activeHiddenCp || !this.activeMission) return;
    const hc = this.activeHiddenCp;
    const inMatchingSpace = hc.interiorId
      ? this.activeInterior?.id === hc.interiorId
      : !this.activeInterior;
    if (!inMatchingSpace) return;

    if (Math.hypot(this.pl.x - hc.x, this.pl.y - hc.y) < 34) {
      const def = this.activeMission.def.hiddenCheckpoint;
      if (!this.story.foundCheckpoints.includes(def.id)) {
        this.story.foundCheckpoints.push(def.id);
        this.pl.cash += def.rewardCash;
        this.story.ev += def.bonusEv;
        this.activeHiddenCp = null;
        sound.play('hidden');
        this.showBanner('HIDDEN CHECKPOINT FOUND', `${def.title} (+$${def.rewardCash}, +${def.bonusEv} Evidence)`, 'checkpoint', 3.8);
        this.pushPhoneMessage('arin', 'Case Notes (Hidden Intel)', `${def.title}: ${def.detail}`, true, this.activeMission.def.id);
        this.saveGame();
        this.emitHud(true);
      }
    }
  }

  private updateChase(dt: number) {
    const ch = this.chase;
    if (!ch || !ch.active) return;

    const targetPos = ch.veh ? { x: ch.veh.x, y: ch.veh.y } : ch.ped ? { x: ch.ped.x, y: ch.ped.y } : null;
    if (!targetPos) {
      this.completeChaseSuccess(this.pl.x, this.pl.y);
      return;
    }

    ch.dist = dist2(this.pl, targetPos);
    if (ch.dist > ch.maxDist) {
      this.failActiveMission(`${ch.targetName} escaped out of pursuit range.`);
      return;
    }

    // Contacting / touching chase target opens overhead confrontation speech box (SPACE to reply!)
    if (ch.dist < 56) {
      const tx = targetPos.x;
      const ty = targetPos.y;
      if (!this.speechBubbles.some((b) => b.speaker === ch.targetName)) {
        this.pushSpeechBubble(
          tx,
          ty,
          ch.targetName,
          'Get off my tail, Vale! You are not stopping me!',
          '#f43f5e',
          999,
          ch.ped?.uid,
          true
        );
      }
    }

    // Intercept by pulling close & blocking / ramming
    if (ch.veh && ch.dist < 38 && Math.abs(ch.veh.v) < 60 && this.pl.car) {
      ch.veh.hp -= 28 * dt;
      ch.hp = Math.max(0, ch.veh.hp);
      if (ch.veh.hp <= 0) {
        this.completeChaseSuccess(ch.veh.x, ch.veh.y);
      }
    }
  }

  private updateMission(dt: number) {
    const m = this.activeMission;
    if (!m) return;
    const st = this.getCurrentStep();
    if (!st) return;

    if (st.time) {
      m.timeLeft -= dt;
      if (m.timeLeft <= 0) {
        this.failActiveMission('Time expired before reaching the target.');
        return;
      }
    }

    if (this.missionCar && (st.t === 'car' || st.t === 'drive') && !this.cars.includes(this.missionCar)) {
      this.failActiveMission('The mission vehicle was destroyed.');
      return;
    }

    if (this.pl.st !== 'play') return;

    if (st.t === 'goto') {
      const pos = this.world.locPos[st.locId || 'mira'];
      if (pos && (!st.needCar || this.pl.car) && dist2(this.pl, pos) < (st.r || 68)) {
        sound.play('cp');
        this.advanceMissionStep();
      }
    } else if (st.t === 'car') {
      if (this.pl.car === this.missionCar) {
        this.toast('Vehicle secured! Drive to the drop point.');
        sound.play('cp');
        this.advanceMissionStep();
      }
    } else if (st.t === 'drive') {
      const pos = this.world.locPos[st.locId || 'seafront'];
      if (pos && this.missionCar && this.pl.car === this.missionCar && dist2(this.missionCar, pos) < (st.r || 95)) {
        sound.play('cp');
        this.toast('Delivery complete!');
        this.advanceMissionStep();
      }
    } else if (st.t === 'escape') {
      if (this.wanted() === 0) {
        sound.play('cp');
        this.toast('Pursuit shaken!');
        this.advanceMissionStep();
      }
    }
  }

  /* ---------- Vehicle AI & Physics (Variable Roads + Bikes) ---------- */
  private laneKeep(c: Vehicle, dt: number) {
    const ix = Math.round(c.x / P);
    const iy = Math.round(c.y / P);
    const lane = laneOffsetForDir(this.world, ix, iy, c.dir);
    if (c.dir % 2 === 0) {
      const t = iy * P + (c.dir === 0 ? lane : -lane);
      c.y += (t - c.y) * Math.min(1, 4.2 * dt);
    } else {
      const t = ix * P + (c.dir === 1 ? -lane : lane);
      c.x += (t - c.x) * Math.min(1, 4.2 * dt);
    }
  }

  private atIntersection(c: Vehicle): boolean {
    const pos = c.dir % 2 === 0 ? c.x : c.y;
    const idx = Math.round(pos / P);
    const key = `${c.dir % 2}:${idx}`;
    if (Math.abs(pos - idx * P) < 14 && c.last !== key) {
      c.last = key;
      return true;
    }
    return false;
  }

  private chooseVehicleDir(c: Vehicle, mode: 'random' | 'chasePlayer' | 'fleePlayer'): number {
    const ix = Math.round(c.x / P);
    const iy = Math.round(c.y / P);
    const opts = [c.dir, (c.dir + 1) % 4, (c.dir + 3) % 4].filter((d) => edgeOpenDir(this.world, ix, iy, d));
    if (!opts.length) return (c.dir + 2) % 4;
    if (mode === 'chasePlayer' && Math.random() > 0.1) {
      let best = opts[0];
      let bd = 1e9;
      for (const d of opts) {
        const dd = Math.hypot((ix + DX[d]) * P - this.pl.x, (iy + DY[d]) * P - this.pl.y);
        if (dd < bd) {
          bd = dd;
          best = d;
        }
      }
      return best;
    }
    if (mode === 'fleePlayer') {
      let best = opts[0];
      let bd = -1;
      for (const d of opts) {
        const dd = Math.hypot((ix + DX[d]) * P - this.pl.x, (iy + DY[d]) * P - this.pl.y);
        if (dd > bd) {
          bd = dd;
          best = d;
        }
      }
      return best;
    }
    if (opts.includes(c.dir) && Math.random() < 0.64) return c.dir;
    const others = opts.filter((d) => d !== c.dir);
    return others.length ? others[Math.floor(Math.random() * others.length)] : c.dir;
  }

  private vehicleBlockedAhead(c: Vehicle, act: Vehicle[]): boolean {
    const ca = Math.cos(c.a);
    const sa = Math.sin(c.a);
    for (const o of act) {
      if (o === c) continue;
      const dx = o.x - c.x;
      const dy = o.y - c.y;
      const f = dx * ca + dy * sa;
      if (f < 0 || f > 76) continue;
      if (Math.abs(-dx * sa + dy * ca) < 22) return true;
    }
    if (!this.pl.car) {
      const dx = this.pl.x - c.x;
      const dy = this.pl.y - c.y;
      const f = dx * ca + dy * sa;
      if (f > 0 && f < 66 && Math.abs(-dx * sa + dy * ca) < 18) return true;
    }
    return false;
  }

  private updateVehicle(c: Vehicle, dt: number, act: Vehicle[]) {
    c.t += dt;
    c.hitFlash = Math.max(0, c.hitFlash - dt);
    const M = VEHICLE_MODELS[c.m] || VEHICLE_MODELS.mako;
    const isBoat = !!M.isBoat;

    // Airborne Bike Wipeout Flight Physics (launched from high-speed car collision!)
    if ((c.flyZ ?? 0) > 0 || Math.hypot(c.flyVx ?? 0, c.flyVy ?? 0) > 10) {
      c.x += (c.flyVx ?? 0) * dt;
      c.y += (c.flyVy ?? 0) * dt;
      c.flyZ = (c.flyZ ?? 0) + (c.flyVz ?? 0) * dt;
      c.flyVz = (c.flyVz ?? 0) - 520 * dt;
      c.a += (c.flySpin ?? 0) * dt;
      c.v *= 0.94;
      worldCollide(this.world, c, c.r);
      if (c.flyZ <= 0) {
        c.flyZ = 0;
        if ((c.flyVz ?? 0) < -115) {
          c.flyVz = -(c.flyVz ?? 0) * 0.34;
          c.flyVx = (c.flyVx ?? 0) * 0.55;
          c.flyVy = (c.flyVy ?? 0) * 0.55;
          c.flySpin = (c.flySpin ?? 0) * 0.5;
          sound.play('hit');
          this.burst(c.x, c.y, 8, ['#fbbf24', '#94a3b8', '#e2e8f0'], 125, 0.35, 3.6);
        } else {
          c.flyVz = 0;
          c.flyVx = (c.flyVx ?? 0) * Math.pow(0.05, dt);
          c.flyVy = (c.flyVy ?? 0) * Math.pow(0.05, dt);
          c.flySpin = 0;
          if (Math.hypot(c.flyVx ?? 0, c.flyVy ?? 0) <= 10) {
            c.flyVx = 0;
            c.flyVy = 0;
          }
        }
      }
      return;
    }

    // 7-Star Battle Tank One-Shot 120mm Cannon Assault!
    if (c.m === 'tank' && c.kind === 'mil' && c.drv === 'ai' && this.wanted() >= 7 && this.pl.st === 'play') {
      c.cannonCd = Math.max(0, (c.cannonCd ?? 2.2) - dt);
      const dPl = dist2(c, this.pl);
      if (dPl < 540 && c.cannonCd <= 0) {
        const wallRay = raycastWalls(this.world, c.x, c.y, this.pl.x, this.pl.y);
        if (!wallRay.hit) {
          c.cannonCd = 2.8;
          const aimA = Math.atan2(this.pl.y - c.y, this.pl.x - c.x);
          const startX = c.x + Math.cos(aimA) * 34;
          const startY = c.y + Math.sin(aimA) * 34;
          const hitX = this.pl.x + rnd(-10, 10);
          const hitY = this.pl.y + rnd(-10, 10);
          this.tracers.push({ x1: startX, y1: startY, x2: hitX, y2: hitY, life: 0.2, col: '#fb923c', w: 6.5, laser: true });
          this.burst(hitX, hitY, 36, ['#fbbf24', '#f97316', '#ef4444', '#ffffff'], 290, 0.85, 11);
          sound.play('tank_cannon');
          this.addTrauma(0.95);
          if (Math.hypot(this.pl.x - hitX, this.pl.y - hitY) < 52) {
            if (this.pl.car) {
              const doomedCar = this.pl.car;
              doomedCar.hp = 0;
              this.explodeCar(doomedCar);
            }
            this.pl.hp = 0;
            this.floatText(this.pl.x, this.pl.y - 28, '120MM DIRECT HIT!', '#ef4444');
          }
        }
      }
    }

    if (c.drv === 'player') {
      const up = this.inp.up();
      const dn = this.inp.down();
      const hb = this.inp.fire();
      const st = (this.inp.right() ? 1 : 0) - (this.inp.left() ? 1 : 0);
      const nitroLvl = c.mods.nitro || 0;
      const spoilerLvl = c.mods.spoiler || 0;
      const suspLvl = c.mods.susp || 0;
      const exhaustLvl = c.mods.exhaust || 0;
      const wantsNitro = !isBoat && nitroLvl > 0 && this.inp.sprint() && up && (c.nitro ?? 100) > 2 && c.fuel > 0.05;
      c.nitroActive = wantsNitro;
      if (wantsNitro) {
        c.nitro = Math.max(0, (c.nitro ?? 100) - (28 - nitroLvl * 3.5) * dt);
      } else {
        c.nitro = Math.min(100, (c.nitro ?? 100) + (9 + exhaustLvl * 3.5) * dt);
      }
      const boostTop = wantsNitro ? 1.28 + nitroLvl * 0.05 : 1;
      const boostAcc = wantsNitro ? 1.55 + nitroLvl * 0.1 : 1;
      const maxv = M.top * (1 + 0.065 * (c.mods.eng || 0) + 0.025 * spoilerLvl + 0.02 * exhaustLvl) * boostTop;
      const accM = M.acc * (1 + 0.075 * (c.mods.eng || 0) + 0.03 * exhaustLvl) * boostAcc;
      const stM = M.steer * (1 + 0.065 * (c.mods.tire || 0) + 0.05 * suspLvl + 0.035 * spoilerLvl);
      const brM = 1 + 0.13 * (c.mods.brk || 0) + 0.04 * suspLvl;

      // Fuel tank consumption while piloting
      if (this.pl.st === 'play' && this.mode === 'play') {
        c.fuel = consumeVehicleFuel(c.fuel, M.fuelBurn, up || dn ? 1 : 0, Math.abs(c.v) / Math.max(1, maxv), dt);
        const hasFuel = c.fuel > 0.05;
        if (!hasFuel && (up || dn) && this.pl.fuelWarnT <= 0) {
          this.pl.fuelWarnT = 4.2;
          this.toast(
            this.pl.jerrycans > 0
              ? 'Fuel tank empty! Press G to pour a Jerrycan!'
              : 'Fuel tank empty! Walk to a Fuel Station or Marina Fuel Dock!',
            3.6
          );
          sound.play('bad');
        } else if (hasFuel && c.fuel < 15 && this.pl.fuelWarnT <= 0) {
          this.pl.fuelWarnT = 9.0;
          this.toast('Low fuel! Stop at a Fuel Station or press G with a Jerrycan.', 3.2);
        }

        if (up && hasFuel) c.v += (c.v < 0 ? 720 : 320 * accM) * dt;
        if (dn) {
          if (c.v > 8) c.v -= 720 * brM * dt;
          else if (hasFuel) c.v -= 210 * dt;
        }
        if (hb) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 540 * brM * dt);
        if (!up && !dn) c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (isBoat ? 165 : 120) * dt);
        const turnScale = isBoat ? 2.15 : 2.9;
        const speedTurnFactor = isBoat ? clamp((Math.abs(c.v) + 45) / 140, 0.35, 1) * Math.sign(c.v || 1) : clamp(c.v / 120, -1, 1);
        c.a += st * dt * turnScale * stM * speedTurnFactor * (hb && !isBoat ? 1.48 : 1) * (1 - Math.min(0.28, Math.abs(c.v) / 1450));
        c.lean += (st * clamp(Math.abs(c.v) / 220, 0, 1) * 0.45 - c.lean) * Math.min(1, 10 * dt);
      } else {
        c.nitroActive = false;
        c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), 320 * dt);
      }
      c.v -= c.v * (isBoat ? 0.62 : 0.34) * dt;
      c.v = clamp(c.v, isBoat ? -95 : -145, maxv);
    } else if (c.drv === 'ai' || c.drv === 'suspect') {
      c.nitroActive = false;
      if (isBoat) {
        // Ambient bay boats patrol open channels smoothly
        const target = 72;
        c.v += clamp(target - c.v, -120 * dt, 90 * dt);
        c.a += Math.sin(c.t * 0.35 + c.uid) * 0.25 * dt;
      } else {
        const isSuspect = c.drv === 'suspect';
        const isChaseCop = (c.kind === 'cop' || c.kind === 'mil') && this.wanted() > 0;
        const chasePlayerCarDirect = isChaseCop && !!this.pl.car && dist2(c, this.pl) < 290;

        if (chasePlayerCarDirect) {
          // Police Stop-Vehicle-First maneuver: veer directly to box-in and halt Arin's vehicle!
          const toPl = Math.atan2(this.pl.y - c.y, this.pl.x - c.x);
          c.a = turnTo(c.a, toPl, 5.2 * dt);
          const dpl = dist2(c, this.pl);
          const target = dpl < 58 && Math.abs(this.pl.car!.v) < VEHICLE_STOP_SPEED_THRESHOLD ? 20 : c.kind === 'mil' ? 245 : 275;
          c.v += clamp(target - c.v, -460 * dt, 240 * dt);
          c.stoppedByLight = false;
        } else {
          const desiredAngle = DIRA[c.dir];
          const dAng = angDiff(c.a, desiredAngle);
          c.a = turnTo(c.a, desiredAngle, 6.5 * dt);
          c.lean += (clamp(dAng * 1.4, -0.4, 0.4) - c.lean) * Math.min(1, 8 * dt);
          this.laneKeep(c, dt);
          if (this.atIntersection(c)) {
            c.dir = this.chooseVehicleDir(c, isSuspect ? 'fleePlayer' : isChaseCop ? 'chasePlayer' : 'random');
            const ax = c.dir % 2;
            c.last = `${ax}:${Math.round((ax === 0 ? c.x : c.y) / P)}`;
          }
          let target = isSuspect ? 255 : isChaseCop ? (c.kind === 'mil' ? 235 : 260) : 108;

          // Obey 3-color Traffic Lights for civilian AI traffic!
          c.stoppedByLight = false;
          if (!isChaseCop && !isSuspect) {
            const ca0 = Math.cos(c.a);
            const sa0 = Math.sin(c.a);
            for (const tl of this.world.trafficLights) {
              const dx = tl.x - c.x;
              const dy = tl.y - c.y;
              if (Math.abs(dx) > 130 || Math.abs(dy) > 130) continue;
              const fwd = dx * ca0 + dy * sa0;
              const lat = Math.abs(-dx * sa0 + dy * ca0);
              const stopNear = (c.dir % 2 === 0 ? tl.roadWX : tl.roadWY) * 0.5 + 16;
              if (fwd > stopNear && fwd < stopNear + 64 && lat < 56) {
                const sig = getTrafficLightState(tl, this.time);
                const mySig = c.dir % 2 === 0 ? sig.ew : sig.ns;
                if (mySig === 'red' || mySig === 'amber') {
                  target = 0;
                  c.stoppedByLight = true;
                  break;
                }
              }
            }
            if (!c.stoppedByLight && this.vehicleBlockedAhead(c, act)) target = 0;
          }

          c.v += clamp(target - c.v, -420 * dt, 185 * dt);
          if (Math.abs(c.v) < 14 && target > 0) {
            c.stuck += dt;
            if (c.stuck > 1.3) {
              c.dir = (c.dir + 2) % 4;
              c.stuck = 0;
              c.last = '';
              c.v = 40;
            }
          } else {
            c.stuck = 0;
          }
        }
      }
    } else {
      c.v -= Math.sign(c.v) * Math.min(Math.abs(c.v), (isBoat ? 140 : 280) * dt);
      c.lean *= 0.88;
    }

    const ca = Math.cos(c.a);
    const sa = Math.sin(c.a);
    c.x += ca * c.v * dt;
    c.y += sa * c.v * dt;

    if (isBoat) {
      // Boats ALWAYS stay at water level (elevated = false) so they sail cleanly UNDERNEATH bridges!
      c.elevated = false;
      if (Math.abs(c.v) > 45 && Math.random() < dt * 22) {
        const side = Math.random() < 0.5 ? 1 : -1;
        this.burst(
          c.x - ca * (M.L * 0.45) - sa * side * (M.Wd * 0.35),
          c.y - sa * (M.L * 0.45) + ca * side * (M.Wd * 0.35),
          2,
          ['#bae6fd', '#e0f2fe', '#7dd3fc', '#ffffff'],
          56,
          0.42,
          3.8
        );
      }
      const bHit = boatCollide(this.world, c, c.r);
      if (bHit) {
        c.v *= 0.35;
        if (c.drv === 'ai') c.a += 1.45;
      }
    } else {
      // 2-Way Ramp-Only Bridge & Flyover Elevation + Solid Mid-Span Guardrails (cannot enter from side!)
      const elevRes = stepBridgeAndFlyoverElevation(this.world, c, c.r, false);
      if (elevRes.hitRail) {
        c.v *= 0.88;
      }

      const hit = worldCollide(this.world, c, c.r);
      if (hit) {
        const dot = ca * hit.nx + sa * hit.ny;
        const into = -dot * c.v;
        if (dot * c.v < 0) {
          c.v *= 1 - 0.68 * Math.abs(dot);
          if (into > 135) this.hurtCar(c, into * 0.048);
        }
        if (c.drv === 'ai' || c.drv === 'suspect') c.stuck += dt;
      }

      // Solid Tree Collision — trees firmly stop ground cars (elevated cars pass overhead)
      if (!c.elevated) {
        const treeHit = collideVehicleTrees(this.world, c, c.r);
        if (treeHit) {
          const dot = ca * treeHit.nx + sa * treeHit.ny;
          const into = Math.abs(c.v);
          if (dot * c.v <= 0 || into > 30) {
            c.v *= 0.16;
            this.burst(treeHit.treeX, treeHit.treeY, 7, ['#22c55e', '#15803d', '#78350f'], 110, 0.42, 4);
            if (into > 85) {
              this.hurtCar(c, into * 0.065);
              sound.play('hit');
              if (c.drv === 'player') this.addTrauma(0.24);
            }
          }
          if (c.drv === 'ai' || c.drv === 'suspect') c.stuck += dt * 1.5;
        }
      }
    }

    if (c.hp < c.maxhp * 0.35 && Math.random() < dt * 13) {
      this.burst(c.x - ca * 14, c.y - sa * 14, 1, [c.hp < c.maxhp * 0.18 ? '#334155' : '#94a3b8'], 32, 0.75, 6);
    }

    // Animal Collision — cars & bikes knock animals down instead of passing through them!
    if (!isBoat && !c.elevated && Math.abs(c.v) > 22) {
      for (const an of this.animals) {
        if (an.species === 'bird' || an.state === 'down' || (an.koT ?? 0) > 0) continue;
        if (Math.abs(an.x - c.x) > c.r + 16 || Math.abs(an.y - c.y) > c.r + 16) continue;
        if (dist2(an, c) < c.r + 11) {
          an.state = 'down';
          an.hostile = false;
          an.koT = 0.01;
          const knockSpd = clamp(Math.abs(c.v) * 0.95, 90, 260);
          an.koVx = ca * knockSpd + rnd(-25, 25);
          an.koVy = sa * knockSpd + rnd(-25, 25);
          an.hitFlash = 0.22;
          sound.play(getAnimalHurtSfxKind(an.species));
          this.burst(an.x, an.y - 4, 8, ['#ef4444', '#fca5a5', an.col], 115, 0.35, 3.4);
          c.v *= 0.9;
          if (c.drv === 'player') this.addTrauma(0.16);
        }
      }
    }

    // Pedestrian impact (vehicles elevated on bridges/flyovers pass safely overhead)
    if (!isBoat && !c.elevated && Math.abs(c.v) > 65) {
      for (const p of this.peds) {
        if (p.koT > 0 || p.st === 'storyNpc') continue;
        if (Math.abs(p.x - c.x) > 26 || Math.abs(p.y - c.y) > 26) continue;
        if (dist2(p, c) < c.r + 6) {
          this.knockOutPed(p, c.drv === 'player', ca, sa);
          if (c.drv === 'player') {
            this.addTrauma(0.18);
            c.v *= 0.96;
          }
        }
      }
    }
  }

  private resolveCarCollisions(act: Vehicle[]) {
    for (let i = 0; i < act.length; i++) {
      for (let j = i + 1; j < act.length; j++) {
        const a = act[i];
        const b = act[j];
        if (Boolean(a.elevated) !== Boolean(b.elevated)) continue;
        if ((a.flyZ ?? 0) > 16 || (b.flyZ ?? 0) > 16) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rr = a.r + b.r;
        if (Math.abs(dx) > rr || Math.abs(dy) > rr) continue;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        const d = Math.sqrt(d2) || 0.01;
        const pen = rr - d;
        const nx = dx / d;
        const ny = dy / d;

        const sa = a.drv === 'none' && Math.abs(a.v) < 5;
        const sb = b.drv === 'none' && Math.abs(b.v) < 5;
        if (sa && !sb) {
          b.x += nx * pen;
          b.y += ny * pen;
        } else if (sb && !sa) {
          a.x -= nx * pen;
          a.y -= ny * pen;
        } else {
          a.x -= (nx * pen) / 2;
          a.y -= (ny * pen) / 2;
          b.x += (nx * pen) / 2;
          b.y += (ny * pen) / 2;
        }

        // Bike-vs-Car Collision -> Bike launches flying away based on impact speed!
        const specA = VEHICLE_MODELS[a.m];
        const specB = VEHICLE_MODELS[b.m];
        const aIsBike = !!specA?.isBike && !specA?.isBoat;
        const bIsBike = !!specB?.isBike && !specB?.isBoat;
        if (aIsBike !== bIsBike) {
          const bike = aIsBike ? a : b;
          const car = aIsBike ? b : a;
          const awayNx = aIsBike ? -nx : nx;
          const awayNy = aIsBike ? -ny : ny;
          const launch = computeBikeCrashLaunch(bike.v, car.v, awayNx, awayNy);
          if (launch.shouldLaunch) {
            bike.flyVx = launch.vx;
            bike.flyVy = launch.vy;
            bike.flyZ = 2;
            bike.flyVz = launch.vz;
            bike.flySpin = launch.spin;
            bike.v *= 0.2;
            car.v *= 0.84;
            this.hurtCar(bike, launch.damage);
            this.hurtCar(car, Math.round(launch.damage * 0.35));
            this.burst((a.x + b.x) / 2, (a.y + b.y) / 2, 12, ['#fbbf24', '#f97316', '#fef3c7'], 190, 0.4, 4);
            sound.play('hit');
            if (bike === this.pl.car) {
              this.addTrauma(0.68);
              this.pl.hp = Math.max(10, this.pl.hp - Math.min(24, Math.round(launch.damage * 0.45)));
              this.floatText(bike.x, bike.y - 28, 'BIKE LAUNCH!', '#fb923c');
            }
            continue;
          }
        }

        const rel = Math.abs(a.v) + Math.abs(b.v);
        if (rel > 95) {
          const dmg = (rel - 95) * 0.055;
          // Player ramming chase suspect deals extra takedown damage!
          const aDmg = a.drv === 'suspect' && b === this.pl.car ? dmg * 2.2 : dmg;
          const bDmg = b.drv === 'suspect' && a === this.pl.car ? dmg * 2.2 : dmg;
          this.hurtCar(a, aDmg);
          this.hurtCar(b, bDmg);
          this.burst((a.x + b.x) / 2, (a.y + b.y) / 2, 5, ['#fbbf24', '#fef3c7'], 130, 0.25, 3);
          a.v *= 0.56;
          b.v *= 0.56;
        }
      }
    }
  }

  /* ---------- Smart Sidewalk Pedestrians & Offscreen-Only Dynamic Spawning ---------- */
  private spawnSidewalkPed() {
    const z = this.baseZoom * this.settings.zoomPref;
    for (let tries = 0; tries < 14; tries++) {
      const px = this.pl.x + rnd(-1150, 1150);
      const py = this.pl.y + rnd(-1150, 1150);
      if (px < 100 || py < 100 || px > WORLD_W - 100 || py > WORLD_H - 100) continue;
      if (!isOutsideVisibleViewport(px, py, this.cam.x, this.cam.y, this.vw, this.vh, z, 175)) continue;
      const bi = clamp(Math.floor(px / P), 0, NX - 1);
      const bj = clamp(Math.floor(py / P), 0, NY - 1);
      if (!isLandCell(this.world, bi, bj)) continue;
      const bl = this.world.blocks[bi * NY + bj];
      // Strictly forbid ambient civilian NPC spawns inside restricted zones, forests, haunted woods, or airport tarmac!
      if (
        bl.water ||
        bl.forest ||
        bl.alienIsland ||
        bl.compound === 'military' ||
        bl.compound === 'police' ||
        bl.compound === 'prison' ||
        bl.compound === 'haunted' ||
        bl.compound === 'airport'
      ) {
        continue;
      }

      // Place cleanly on one of the 4 sidewalk edges around this block!
      const edge = ri(0, 3);
      let sx = bl.x + 8;
      let sy = bl.y + 8;
      let axis = 0;
      if (edge === 0) {
        sx = bl.x + rnd(16, Math.max(20, bl.w - 16));
        sy = bl.y + 8;
        axis = 0;
      } else if (edge === 1) {
        sx = bl.x + bl.w - 8;
        sy = bl.y + rnd(16, Math.max(20, bl.h - 16));
        axis = 1;
      } else if (edge === 2) {
        sx = bl.x + rnd(16, Math.max(20, bl.w - 16));
        sy = bl.y + bl.h - 8;
        axis = 0;
      } else {
        sx = bl.x + 8;
        sy = bl.y + rnd(16, Math.max(20, bl.h - 16));
        axis = 1;
      }
      if (!isOutsideVisibleViewport(sx, sy, this.cam.x, this.cam.y, this.vw, this.vh, z, 160)) continue;
      if (isSolidPoint(this.world, sx, sy)) continue;
      if (isRestrictedZone(this.world, sx, sy, 160).restricted) continue;
      const p = this.spawnPed(sx, sy, 'walk', axis);
      p.a = axis === 0 ? (p.dir > 0 ? 0 : Math.PI) : p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      p.npcActivity = this.weather === 'Rain' || this.weather === 'Storm' ? 'umbrella' : Math.random() < 0.2 ? 'phone' : 'walk';
      p.npcActivityT = rnd(4, 11);
      return;
    }
  }

  private spawnAmbientVehicle(kind: 'civ' | 'cop' | 'mil', cx: number, cy: number) {
    const z = this.baseZoom * this.settings.zoomPref;
    for (let tries = 0; tries < 14; tries++) {
      const px = cx + rnd(-1350, 1350);
      const py = cy + rnd(-1350, 1350);
      if (px < 80 || py < 80 || px > WORLD_W - 80 || py > WORLD_H - 80) continue;
      const d = Math.hypot(px - cx, py - cy);
      if (d < 780 || d > 1520) continue;
      const horiz = Math.random() < 0.5;
      const along = horiz ? px : py;
      if (Math.abs(along - Math.round(along / P) * P) < 95) continue;
      const road = clamp(Math.round((horiz ? py : px) / P), 0, horiz ? NY : NX);
      const cellIdx = horiz ? Math.floor(px / P) : Math.floor(py / P);
      if (horiz ? !edgeH(this.world, cellIdx, road) : !edgeV(this.world, road, cellIdx)) continue;
      // Reduce cars & bikes on short/narrow roads by a bit for cleaner, calmer side streets!
      if (kind === 'civ') {
        const rw = horiz ? this.world.roadWY[road] : this.world.roadWX[road];
        const continuesPrev = horiz ? edgeH(this.world, cellIdx - 1, road) : edgeV(this.world, road, cellIdx - 1);
        const continuesNext = horiz ? edgeH(this.world, cellIdx + 1, road) : edgeV(this.world, road, cellIdx + 1);
        if ((rw < 98 || !continuesPrev || !continuesNext) && Math.random() < 0.65) continue;
      }
      const dir = horiz
        ? kind !== 'civ'
          ? cx > px
            ? 0
            : 2
          : Math.random() < 0.5
            ? 0
            : 2
        : kind !== 'civ'
          ? cy > py
            ? 1
            : 3
          : Math.random() < 0.5
            ? 1
            : 3;
      const lane = laneOffsetForDir(this.world, Math.floor(px / P), road, dir);
      const x = horiz ? px : road * P + (dir === 1 ? -lane : lane);
      const y = horiz ? road * P + (dir === 0 ? lane : -lane) : py;
      if (!isOutsideVisibleViewport(x, y, this.cam.x, this.cam.y, this.vw, this.vh, z, 190)) continue;
      if (kind === 'civ' && isRestrictedZone(this.world, x, y, 160).restricted) continue;
      if (this.cars.some((o) => Math.abs(o.x - x) < 58 && Math.abs(o.y - y) < 58)) continue;
      const wNow = this.wanted();
      const model =
        kind === 'mil'
          ? wNow >= 7
            ? Math.random() < 0.72
              ? 'tank'
              : 'apc'
            : Math.random() < 0.4
              ? 'apc'
              : 'miljeep'
          : kind === 'cop'
            ? wNow >= 3 && Math.random() < 0.35
              ? 'swat'
              : Math.random() < 0.25
                ? 'motocop'
                : 'cop'
            : undefined;
      const v = this.makeVehicle(x, y, dir, kind, 'ai', undefined, model);
      v.v = kind === 'civ' ? 98 : model === 'tank' ? 128 : 175;
      this.cars.push(v);
      return;
    }
  }

  private spawnStreetRobber() {
    const z = this.baseZoom * this.settings.zoomPref;
    for (let t = 0; t < 12; t++) {
      const a = rnd(0, TAU);
      const d = rnd(680, 960);
      const x = clamp(this.pl.x + Math.cos(a) * d, 120, WORLD_W - 120);
      const y = clamp(this.pl.y + Math.sin(a) * d, 120, WORLD_H - 120);
      if (!isOutsideVisibleViewport(x, y, this.cam.x, this.cam.y, this.vw, this.vh, z, 160)) continue;
      if (isSolidPoint(this.world, x, y)) continue;
      const p = this.spawnPed(x, y, 'robber');
      p.mode = 'flee';
      p.hp = p.maxhp = 42;
      p.life = 55;
      p.loot = ri(10, 28) * 10;
      p.col = '#ff9f1c';
      this.say('Dispatch', 'Street robbery reported nearby! Suspect fleeing on foot (orange dot).', 4);
      sound.play('alert');
      return;
    }
  }

  private updatePed(p: Ped, idx: number, dt: number, attackTokens: number): number {
    p.hitFlash = Math.max(0, p.hitFlash - dt);
    p.stunT = Math.max(0, (p.stunT || 0) - dt);

    // KO topple transition before removal
    if (p.koT > 0) {
      p.koT += dt;
      p.x += p.koVx * dt;
      p.y += p.koVy * dt;
      p.koVx *= 0.86;
      p.koVy *= 0.86;
      if (p.koT >= 0.48) this.peds.splice(idx, 1);
      return attackTokens;
    }

    // Staggered by a melee punch
    if ((p.stunT || 0) > 0) {
      worldCollide(this.world, p, 6.5);
      return attackTokens;
    }

    const dpl = dist2(p, this.pl);
    if (dpl > 1650 && p.st !== 'thug' && p.st !== 'robber' && p.st !== 'storyNpc' && p.st !== 'suspect' && p.life < 500) {
      this.peds.splice(idx, 1);
      return attackTokens;
    }

    if (p.st === 'storyNpc') {
      if (dpl < 180) p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 6 * dt);
      return attackTokens;
    }

    if (p.st === 'storyExit' && p.storyScene) {
      const sc = p.storyScene;
      if (sc.phase === 'pause') {
        p.a = turnTo(p.a, Math.atan2(this.pl.y - p.y, this.pl.x - p.x), 6 * dt);
        sc.timer -= dt;
        if (sc.timer <= 0) sc.phase = 'depart';
        return attackTokens;
      }
      // Walk steadily down the street away from Arin; NEVER vanish on screen!
      const wp = sc.waypoints[0];
      if (wp) {
        const ang = Math.atan2(wp.y - p.y, wp.x - p.x);
        p.a = turnTo(p.a, ang, 5 * dt);
      }
      p.x += Math.cos(p.a) * sc.speed * dt;
      p.y += Math.sin(p.a) * sc.speed * dt;
      p.stride += sc.speed * dt * 0.09;
      if (worldCollide(this.world, p, 6.5) || isWaterPoint(this.world, p.x, p.y)) {
        p.a += 0.95;
      }
      const z = this.baseZoom * this.settings.zoomPref;
      if (isOutsideVisibleViewport(p.x, p.y, this.cam.x, this.cam.y, this.vw, this.vh, z, 110)) {
        this.peds.splice(idx, 1);
      }
      return attackTokens;
    }

    if (p.st === 'suspect' || p.st === 'robber') {
      p.life -= dt;
      if (p.st === 'robber' && p.life <= 0) {
        this.peds.splice(idx, 1);
        return attackTokens;
      }
      p.t -= dt;
      if (p.t <= 0) {
        p.t = rnd(0.7, 1.4);
        p.a = Math.atan2(p.y - this.pl.y, p.x - this.pl.x) + rnd(-0.6, 0.6);
      }
      const sp = p.st === 'suspect' ? 142 : 124;
      p.x += Math.cos(p.a) * sp * dt;
      p.y += Math.sin(p.a) * sp * dt;
      p.stride += sp * dt * 0.085;
      if (worldCollide(this.world, p, 6.5)) {
        p.a += Math.random() < 0.5 ? 1.3 : -1.3;
        p.t = 0.4;
      }
      return attackTokens;
    }

    // Arrested NPCs stay cuffed in place until escorted out of scene
    if (p.arrested) {
      p.life -= dt;
      if (p.life <= 0) {
        this.peds.splice(idx, 1);
      }
      return attackTokens;
    }

    // Fighting Street NPCs (fight back when punched, carjacked, or when road is blocked!)
    if (p.st === 'brawler') {
      p.life -= dt;
      p.cd = Math.max(0, p.cd - dt);
      p.punchT = Math.max(0, (p.punchT || 0) - dt);
      if (p.life <= 0 || dpl > 520 || this.pl.st !== 'play') {
        p.st = 'walk';
        return attackTokens;
      }
      const toPl = Math.atan2(this.pl.y - p.y, this.pl.x - p.x);
      p.a = turnTo(p.a, toPl, 9 * dt);
      if (dpl > 28) {
        const sp = 114;
        p.x += Math.cos(toPl) * sp * dt;
        p.y += Math.sin(toPl) * sp * dt;
        p.stride += sp * dt * 0.09;
      }
      // If Arin is sitting stopped in a car, the angry local reaches the door and yanks him out to fight!
      if (dpl <= 42 && this.pl.car && !this.brawlerPullOut && Math.abs(this.pl.car.v) < 28) {
        this.brawlerPullOut = { car: this.pl.car, brawler: p, timer: 0.9 };
      } else if (dpl <= 38 && p.cd <= 0 && !this.pl.car) {
        p.cd = 0.78;
        p.punchT = 0.24;
        p.punchCombo = ((p.punchCombo || 0) + 1) % 2;
        this.hurtPlayer(7);
        sound.play('punch_hit');
        this.burst(this.pl.x, this.pl.y - 10, 5, ['#fbbf24', '#ef4444'], 95, 0.22, 3);
        this.floatText(this.pl.x, this.pl.y - 24, '-7 POW', '#fb923c');
        if (p.startedFight) {
          this.startWitnessCall(p.x, p.y, false, 0.5, 'road_rage_fight', {
            crimeType: 'fight',
            aggressor: 'npc',
            aggressorUid: p.uid
          });
        }
      }
      worldCollide(this.world, p, 6.5);
      return attackTokens;
    }

    // Combat AI: Police Officers (0.5★ investigate peacefully without attacking!), Military Soldiers, Gang/Helix Thugs & Sector-0 Aliens!
    if (p.st === 'officer' || p.st === 'soldier' || p.st === 'thug' || p.st === 'alien') {
      const isAlien = p.st === 'alien';
      const wNow = this.wanted();
      const isInvestigating = p.st === 'officer' && this.activeInvestigations.some((inv) => inv.officerUids.includes(p.uid));
      if (p.st === 'officer' && (wNow === 0.5 || isInvestigating)) {
        // Peaceful investigation: patrol near scene & check witnesses without opening fire until verdict!
        if (!isInvestigating && dpl > 92 && dpl < 600) {
          const toPl = Math.atan2(this.pl.y - p.y, this.pl.x - p.x);
          p.a = turnTo(p.a, toPl, 6 * dt);
          p.x += Math.cos(toPl) * 78 * dt;
          p.y += Math.sin(toPl) * 78 * dt;
          p.stride += 78 * dt * 0.08;
        }
        worldCollide(this.world, p, 6.5);
        return attackTokens;
      }
      const isHostile = p.st === 'thug' || isAlien || wNow >= 1;
      if (p.st === 'officer' && p.life < 500) {
        p.life -= dt;
        if (p.life <= 0 || (wNow === 0 && !isInvestigating && !this.peds.some((o) => o.arrestedByUid === p.uid))) {
          this.peds.splice(idx, 1);
          return attackTokens;
        }
      }
      if (!isHostile || this.pl.st !== 'play' || dpl > (isAlien ? 620 : 520)) return attackTokens;

      const toPl = Math.atan2(this.pl.y - p.y, this.pl.x - p.x);
      p.a = turnTo(p.a, toPl, 8 * dt);
      p.cd = Math.max(0, p.cd - dt);

      const policy: EnemyPolicy = p.policy || (p.st === 'soldier' || isAlien ? 'kiter' : 'flanker');
      let moveSp = 0;
      let moveAng = toPl;
      if (p.st === 'officer' && !this.pl.car && dpl > 24 && dpl < 180) {
        moveSp = 108;
        moveAng = toPl;
      } else if (policy === 'charger') {
        if (dpl > 75) {
          moveSp = p.boss ? 86 : 112;
          moveAng = toPl;
        }
      } else if (policy === 'kiter') {
        if (dpl < 165) {
          moveSp = 84;
          moveAng = toPl + Math.PI;
        } else if (dpl > 250) {
          moveSp = 84;
          moveAng = toPl;
        } else {
          moveSp = 65;
          moveAng = toPl + (p.uid % 2 === 0 ? Math.PI / 2 : -Math.PI / 2);
        }
      } else if (policy === 'sniper') {
        if (dpl < 220) {
          moveSp = 62;
          moveAng = toPl + Math.PI;
        }
      } else {
        if (dpl > 110) {
          moveSp = 92;
          moveAng = toPl + (p.uid % 2 === 0 ? 0.55 : -0.55);
        }
      }

      if (moveSp > 0) {
        p.x += Math.cos(moveAng) * moveSp * dt;
        p.y += Math.sin(moveAng) * moveSp * dt;
        p.stride += moveSp * dt * 0.085;
      }

      // Outdoor Alien Boss Phase 2 Overdrive transition!
      if (p.alienBossId && p.alienBossPhase === 1 && p.hp <= p.maxhp * 0.5) {
        p.alienBossPhase = 2;
        this.burst(p.x, p.y - 10, 18, ['#f43f5e', '#22d3ee', '#ffffff'], 200, 0.45, 4);
        this.toast(`${p.displayName} entered PHASE 2 OVERDRIVE! Use walls for cover!`, 3.5);
        sound.play('boss_overdrive');
      }

      const attackRange = policy === 'sniper' ? 430 : p.alienBossId ? 460 : isAlien ? 380 : 280;
      if (dpl < attackRange) {
        if (p.windup > 0) {
          p.windup -= dt;
          if (p.windup <= 0) {
            const heavy = policy === 'sniper' || p.boss || isAlien;
            const isBossP2 = !!p.alienBossId && p.alienBossPhase === 2;
            const spread = isBossP2 ? [-0.22, 0, 0.22] : p.alienBossId ? [-0.1, 0.1] : [0];
            for (const offA of spread) {
              const shotA = toPl + offA;
              const tx = offA === 0 ? this.pl.x : p.x + Math.cos(shotA) * attackRange;
              const ty = offA === 0 ? this.pl.y : p.y + Math.sin(shotA) * attackRange;
              const wallBlk = raycastWalls(this.world, p.x, p.y, tx, ty);
              this.tracers.push({
                x1: p.x + Math.cos(shotA) * 10,
                y1: p.y + Math.sin(shotA) * 10,
                x2: wallBlk.hit ? wallBlk.x : tx + rnd(-8, 8),
                y2: wallBlk.hit ? wallBlk.y : ty + rnd(-8, 8),
                life: isAlien ? 0.14 : 0.09,
                col: isBossP2 ? '#f43f5e' : isAlien ? '#22d3ee' : p.st === 'officer' ? '#93c5fd' : heavy ? '#fb923c' : '#fca5a5',
                w: p.alienBossId ? 3.8 : heavy ? 2.5 : 1.6,
                laser: isAlien
              });
              if (wallBlk.hit) {
                this.burst(wallBlk.x, wallBlk.y, 4, [isBossP2 ? '#f43f5e' : isAlien ? '#22d3ee' : '#cbd5e1', '#fbbf24'], 95, 0.22, 2.5);
              } else if (offA === 0 && Math.random() < (policy === 'sniper' ? 0.55 : 0.42)) {
                this.hurtPlayer(p.alienBossId ? (isBossP2 ? 15 : 12) : isAlien ? 11 : policy === 'sniper' ? 14 : p.boss ? 11 : p.st === 'soldier' ? 9 : 6);
              }
            }
            sound.play(getEnemyShotSfxKind(p));
            p.cd = policy === 'sniper' ? 1.85 : p.alienBossId ? (isBossP2 ? 0.72 : 0.95) : p.boss ? 0.65 : isAlien ? 1.15 : 1.05;
          }
        } else if (p.cd <= 0 && attackTokens > 0) {
          attackTokens--;
          p.windupMax = policy === 'sniper' ? 0.62 : p.boss ? 0.42 : 0.34;
          p.windup = p.windupMax;
        }
      }
      // Tactical combat stance: crouch into cover while reloading under fire
      if (!isAlien && p.cd > 0.35 && dpl < 280) {
        p.npcActivity = 'cover';
      } else {
        p.npcActivity = 'walk';
      }
      worldCollide(this.world, p, p.boss ? 9.5 : 6.5);
      return attackTokens;
    }

    // Advanced Civilian NPC Activities (umbrellas in Rain/Storm, checking phone, face-to-face sidewalk chat!)
    if (p.st === 'walk') {
      p.npcActivityT = (p.npcActivityT ?? 5) - dt;
      if (this.weather === 'Rain' || this.weather === 'Storm') {
        p.npcActivity = 'umbrella';
      } else if (p.npcActivity === 'umbrella' || p.npcActivityT <= 0) {
        p.npcActivityT = rnd(5, 12);
        // Check if another idle civilian is nearby on the sidewalk to start a brief face-to-face chat
        let partner: Ped | null = null;
        if (Math.random() < 0.32) {
          for (const other of this.peds) {
            if (other === p || other.st !== 'walk' || other.koT > 0) continue;
            if (dist2(p, other) < 46) {
              partner = other;
              break;
            }
          }
        }
        if (partner) {
          p.npcActivity = 'chat';
          p.npcActivityT = rnd(4, 7.5);
          p.a = Math.atan2(partner.y - p.y, partner.x - p.x);
          partner.npcActivity = 'chat';
          partner.npcActivityT = p.npcActivityT;
          partner.a = Math.atan2(p.y - partner.y, p.x - partner.x);
        } else {
          p.npcActivity = Math.random() < 0.24 ? 'phone' : 'walk';
        }
      }
    }

    // Improved Civilian Sidewalk Pathing — keep NPCs on block sidewalks and OFF roads!
    const threat = (this.pl.lastShot < 2.2 && dpl < 290) || (this.pl.car && Math.abs(this.pl.car.v) > 130 && dpl < 150);
    if (threat && p.st === 'walk') {
      p.st = 'flee';
      p.flee = 4.2;
      p.a = Math.atan2(p.y - this.pl.y, p.x - this.pl.x);
    }

    if (p.st === 'flee') {
      p.flee -= dt;
      const sp = 112;
      p.x += Math.cos(p.a) * sp * dt;
      p.y += Math.sin(p.a) * sp * dt;
      p.stride += sp * dt * 0.085;
      if (p.flee <= 0) {
        p.st = 'walk';
        p.t = 1;
      }
      worldCollide(this.world, p, 6);
      return attackTokens;
    }

    // Sidewalk perimeter hugging: ~88% of the time turn around the sidewalk corner rather than stepping into streets!
    const bi = clamp(Math.floor(p.x / P), 0, NX - 1);
    const bj = clamp(Math.floor(p.y / P), 0, NY - 1);
    const bl = this.world.blocks[bi * NY + bj];
    // Keep civilian humans OUT of wilderness forests, haunted woods & airport tarmac!
    if (bl && (bl.forest || bl.compound === 'haunted' || bl.compound === 'airport')) {
      this.peds.splice(idx, 1);
      return attackTokens;
    }

    const nearestRoadX = Math.round(p.x / P) * P;
    const nearestRoadY = Math.round(p.y / P) * P;
    const nearCorner = Math.abs(p.x - nearestRoadX) < 92 && Math.abs(p.y - nearestRoadY) < 92;
    let carTooClose = false;
    if (nearCorner) {
      for (const c of this.cars) {
        if (dist2(c, p) < 220) {
          carTooClose = true;
          break;
        }
      }
    }

    if (bl && !bl.water) {
      const margin = 10;
      const minX = bl.x + margin;
      const maxX = bl.x + bl.w - margin;
      const minY = bl.y + margin;
      const maxY = bl.y + bl.h - margin;

      // Approaching a block corner -> hug sidewalk perimeter 88% of the time (or 100% if any car is within 220px!)
      const hittingEdgeX = p.axis === 0 && ((p.dir > 0 && p.x >= maxX - 4) || (p.dir < 0 && p.x <= minX + 4));
      const hittingEdgeY = p.axis === 1 && ((p.dir > 0 && p.y >= maxY - 4) || (p.dir < 0 && p.y <= minY + 4));
      if (hittingEdgeX || hittingEdgeY) {
        if (carTooClose || Math.random() < 0.88) {
          if (hittingEdgeX) {
            p.x = clamp(p.x, minX, maxX);
            p.axis = 1;
            p.dir = p.y - minY < maxY - p.y ? 1 : -1;
          } else {
            p.y = clamp(p.y, minY, maxY);
            p.axis = 0;
            p.dir = p.x - minX < maxX - p.x ? 1 : -1;
          }
          p.a = p.axis === 0 ? (p.dir > 0 ? 0 : Math.PI) : p.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
          p.t = rnd(2.8, 6.0);
        }
      }

      const sp = p.npcActivity === 'chat' ? 0 : p.npcActivity === 'phone' ? 24 : 40;
      if (sp > 0) {
        p.x += Math.cos(p.a) * sp * dt;
        p.y += Math.sin(p.a) * sp * dt;
        p.stride += sp * dt * 0.085;
      }

      // Magnetize smoothly onto the sidewalk strip inside the block curb (stay off road asphalt!)
      if (!nearCorner) {
        if (p.axis === 0) {
          const targetY = Math.abs(p.y - minY) < Math.abs(p.y - maxY) ? minY : maxY;
          p.y += clamp(targetY - p.y, -34 * dt, 34 * dt);
        } else {
          const targetX = Math.abs(p.x - minX) < Math.abs(p.x - maxX) ? minX : maxX;
          p.x += clamp(targetX - p.x, -34 * dt, 34 * dt);
        }
      }
    } else {
      const sp = 40;
      p.x += Math.cos(p.a) * sp * dt;
      p.y += Math.sin(p.a) * sp * dt;
      p.stride += sp * dt * 0.085;
    }

    if (worldCollide(this.world, p, 6)) {
      p.dir = -p.dir;
      p.a += Math.PI;
      p.t = 1.2;
    }

    return attackTokens;
  }

  private updateRace(dt: number) {
    const r = this.race;
    if (!r) return;
    if (this.pl.st !== 'play') {
      this.race = null;
      return;
    }
    r.t += dt;
    if (!this.pl.car) {
      r.off += dt;
      if (r.off > 10) {
        this.race = null;
        this.toast('Left vehicle too long — race disqualified.');
        sound.play('bad');
        return;
      }
    } else {
      r.off = Math.max(0, r.off - dt);
    }
    const c = r.cps[r.i];
    if (dist2(this.pl, c) < 78) {
      r.i++;
      sound.play('cp');
      this.floatText(this.pl.x, this.pl.y - 18, `CP ${r.i}/${r.cps.length}`, '#c77dff');
      if (r.i >= r.cps.length) {
        let pos = 1;
        for (const rv of r.rivals) if (r.total / rv.spd < r.t) pos++;
        const pay = [0, 420, 240, 100, 0][pos] || 0;
        this.pl.cash += pay;
        if (pos === 1) this.stats.races++;
        this.race = null;
        this.showBanner(pos === 1 ? 'RACE WINNER' : `FINISHED #${pos}`, pay ? `+$${pay} · ${r.t.toFixed(1)}s` : `${r.t.toFixed(1)}s`, 'passed', 3);
        sound.play(pos <= 3 ? 'win' : 'bad');
        this.saveGame();
      }
    }
  }

  private updateRange(dt: number) {
    const g = this.range;
    if (!g) return;
    if (this.pl.car || this.pl.st !== 'play' || Math.hypot(this.pl.x - g.ox, this.pl.y - g.oy) > 650) {
      this.range = null;
      this.toast('Shooting range session cancelled.');
      return;
    }
    g.t -= dt;
    g.spawnT -= dt;
    for (let k = g.targets.length - 1; k >= 0; k--) {
      g.targets[k].life -= dt;
      if (g.targets[k].life <= 0) g.targets.splice(k, 1);
    }
    if (g.spawnT <= 0 && g.targets.length < 5) {
      g.spawnT = 0.68;
      for (let n = 0; n < 8; n++) {
        const a = rnd(0, TAU);
        const d = rnd(85, 250);
        const pt = { x: this.pl.x + Math.cos(a) * d, y: this.pl.y + Math.sin(a) * d };
        if (!isSolidPoint(this.world, pt.x, pt.y)) {
          g.targets.push({ x: pt.x, y: pt.y, life: rnd(2.4, 3.6), gold: Math.random() < 0.18 });
          break;
        }
      }
    }
    if (g.t <= 0) {
      const sc = g.score;
      this.stats.rangeBest = Math.max(this.stats.rangeBest, sc);
      const pay = sc >= 160 ? 400 : sc >= 110 ? 220 : sc >= 60 ? 90 : 0;
      this.pl.cash += pay;
      this.range = null;
      this.showBanner(`RANGE SCORE ${sc}`, pay ? `+$${pay} · ${g.hits} hits` : `${g.hits} hits`, 'passed', 3);
      sound.play(pay ? 'win' : 'bad');
      this.saveGame();
    }
  }

  /* ---------- Targets & Prompts ---------- */
  public nearPoi(r = 44): Poi | null {
    let best: Poi | null = null;
    let bd = r;
    for (const q of this.world.pois) {
      const d = Math.hypot(q.x - this.pl.x, q.y - this.pl.y);
      if (d < bd) {
        bd = d;
        best = q;
      }
    }
    return best;
  }

  public getStepTarget(): RenderTarget | null {
    const st = this.getCurrentStep();
    if (!st) return null;

    // Inside interior?
    if (this.activeInterior) {
      if (st.t === 'paper' && this.activePaperNode && this.activePaperNode.interiorId === this.activeInterior.id) {
        return { x: this.activePaperNode.x, y: this.activePaperNode.y, col: '#fbbf24', sym: 'DOC', r: 26 };
      }
      if (st.t === 'talk' && this.activeStoryNpc && this.interiorPeds.includes(this.activeStoryNpc)) {
        return { x: this.activeStoryNpc.x, y: this.activeStoryNpc.y, col: '#fbbf24', sym: 'TALK', r: 24 };
      }
      // Objective is outside — point to exit mat!
      return { x: this.activeInterior.exitX, y: this.activeInterior.exitY, col: '#5ee49b', sym: 'EXIT', r: 28 };
    }

    // Outdoors
    if (st.t === 'chase' && this.chase) {
      const tp = this.chase.veh || this.chase.ped;
      if (tp) return { x: tp.x, y: tp.y, col: '#ef4444', sym: '!', r: 34, label: this.chase.targetName };
    }
    if (st.t === 'car' && this.missionCar) {
      return { x: this.missionCar.x, y: this.missionCar.y, col: '#38bdf8', sym: 'V', r: 32 };
    }
    if (st.t === 'drive') {
      if (this.pl.car !== this.missionCar && this.missionCar) {
        return { x: this.missionCar.x, y: this.missionCar.y, col: '#38bdf8', sym: 'V', r: 32 };
      }
      const p = this.world.locPos[st.locId || 'seafront'];
      if (p) return { x: p.x, y: p.y, col: '#38bdf8', sym: '!', r: 68 };
    }
    if (st.t === 'kill') {
      let nearest: Ped | null = null;
      let bd = 420;
      for (const p of this.peds) {
        if (p.st === 'thug' && p.koT <= 0) {
          const d = dist2(p, this.pl);
          if (d < bd) {
            bd = d;
            nearest = p;
          }
        }
      }
      if (nearest) return { x: nearest.x, y: nearest.y, col: '#ef4444', sym: '×', r: 20 };
      const cell = this.world.locCell[st.locId || 'ashline'];
      if (cell) return { x: cell.i * P, y: cell.j * P, col: '#ef4444', sym: '!', r: 64 };
    }
    if (st.t === 'enter' || st.t === 'talk' || st.t === 'paper' || st.t === 'goto') {
      if (st.t === 'talk' && this.activeStoryNpc && !this.activeStoryNpc.interiorOnly) {
        return { x: this.activeStoryNpc.x, y: this.activeStoryNpc.y, col: '#fbbf24', sym: '!', r: 28 };
      }
      if (st.t === 'paper' && this.activePaperNode && !this.activePaperNode.interiorId) {
        return { x: this.activePaperNode.x, y: this.activePaperNode.y, col: '#fbbf24', sym: '?', r: 28 };
      }
      const p = this.world.locPos[st.locId || st.interiorId || 'northgate'];
      if (p) return { x: p.x, y: p.y, col: '#fbbf24', sym: st.t === 'enter' ? 'IN' : '!', r: 44 };
    }
    return null;
  }

  private getAllTargets(): RenderTarget[] {
    const list: RenderTarget[] = [];
    const st = this.getStepTarget();
    if (st) list.push(st);
    if (!this.activeInterior) {
      if (this.race && this.race.cps[this.race.i]) {
        const c = this.race.cps[this.race.i];
        list.push({ x: c.x, y: c.y, col: '#c77dff', sym: String(this.race.i + 1), r: 66 });
      }
      if (this.wp) {
        if (dist2(this.wp, this.pl) < 75) this.wp = null;
        else list.push({ x: this.wp.x, y: this.wp.y, col: '#ffffff', sym: 'WP', r: 30 });
      }
    }
    return list;
  }

  private computePrompt(): string {
    if (this.mode !== 'play' || this.pl.st !== 'play') return '';
    if (this.activeInterior) {
      if (Math.hypot(this.pl.x - this.activeInterior.exitX, this.pl.y - this.activeInterior.exitY) < 48) {
        return 'E · Exit to Street';
      }
      if (
        this.activePaperNode &&
        this.activePaperNode.interiorId === this.activeInterior.id &&
        Math.hypot(this.pl.x - this.activePaperNode.x, this.pl.y - this.activePaperNode.y) < 46
      ) {
        return `E · Inspect ${this.activePaperNode.title}`;
      }
      if (this.activeStoryNpc && this.interiorPeds.includes(this.activeStoryNpc) && dist2(this.pl, this.activeStoryNpc) < 58) {
        return `E · Talk to ${CHAR_BY_ID[this.activeStoryNpc.charId || '']?.name || 'Contact'}`;
      }
      const nearProp = this.findNearestInteractiveProp(38);
      if (nearProp) {
        return `E · ${nearProp.label || 'Interact'}`;
      }
      if (this.activeInterior.shopType) {
        for (const pr of this.activeInterior.props) {
          if (pr.kind === 'counter' || pr.kind === 'bar' || pr.kind === 'sofa') {
            if (Math.hypot(this.pl.x - (pr.x + pr.w / 2), this.pl.y - (pr.y + pr.h / 2)) < Math.max(pr.w, pr.h) * 0.6 + 34) {
              return `E · Use ${pr.label || 'Counter'}`;
            }
          }
        }
      }
      for (const npc of this.interiorPeds) {
        if (npc.koT <= 0 && dist2(this.pl, npc) < 60 && npc.displayName) return `E · Speak with ${npc.displayName}`;
      }
      return '';
    }

    if (!this.pl.car && this.activePaperNode && !this.activePaperNode.interiorId && dist2(this.pl, this.activePaperNode) < 48) {
      return `E · Inspect ${this.activePaperNode.title}`;
    }
    if (!this.pl.car && this.activeStoryNpc && !this.activeStoryNpc.interiorOnly && dist2(this.pl, this.activeStoryNpc) < 58) {
      return `E · Talk to ${CHAR_BY_ID[this.activeStoryNpc.charId || '']?.name || 'Contact'}`;
    }
    if (!this.pl.car) {
      for (const cr of this.world.militaryCrates) {
        if (!this.lootedCrates.has(cr.id) && dist2(this.pl, cr) < 54) {
          return `E · Loot ${cr.label}`;
        }
      }
      for (const sc of this.world.supplyCrates) {
        if (!this.lootedSupplies.has(sc.id) && dist2(this.pl, sc) < 52) {
          return `E · Supply: ${sc.label}`;
        }
      }
      if (this.taxiDispatch?.active && this.taxiDispatch.phase === 'selecting_map') {
        const cab = this.cars.find((c) => c.uid === this.taxiDispatch?.carUid);
        if (cab && dist2(cab, this.pl) < 96) {
          return 'E · Pick Taxi Destination on Map';
        }
      }
    }
    const q = this.pl.car ? this.nearPoi(102) : this.nearPoi(52);
    if (q) {
      if (this.pl.car && (q.type === 'race' || q.type === 'garage' || q.type === 'garage_home' || q.type === 'dealer' || q.type === 'fuel' || q.type === 'marina')) {
        return `E · ${q.name}`;
      }
      if (!this.pl.car) {
        return q.interiorId || q.type === 'metro' || q.type === 'tunnel' || q.type === 'garage_home' || q.type === 'alien_citadel'
          ? `E · Enter ${q.name}`
          : `E · ${q.name}`;
      }
    }
    if (!this.pl.car) {
      for (const c of this.cars) {
        const spec = VEHICLE_MODELS[c.m];
        const maxDist = spec?.isBoat ? 135 : 54;
        if (c.drv !== 'suspect' && dist2(this.pl, c) < maxDist) {
          return `E · ${spec?.isBoat ? 'Board' : spec?.isBike ? 'Ride' : 'Drive'} ${spec?.name || 'Vehicle'}`;
        }
      }
    }
    return '';
  }

  /* ---------- Rendering ---------- */
  private render() {
    const ctx = this.ctx;
    const speedZoomOut = this.pl.car ? Math.min(0.2, Math.abs(this.pl.car.v) / 2200) : 0;
    const z = this.activeInterior
      ? clamp(this.vw / 940, 0.9, 1.32) * this.settings.zoomPref
      : this.baseZoom * this.settings.zoomPref * (1 - speedZoomOut);

    const shk = this.settings.shake ? this.trauma * this.trauma * 15 : 0;
    const sx = shk ? rnd(-shk, shk) : 0;
    const sy = shk ? rnd(-shk, shk) : 0;

    const pitchY = this.activeInterior ? 1.0 : CAM_PITCH_Y;
    ctx.setTransform(
      this.dpr * z,
      0,
      0,
      this.dpr * z * pitchY,
      this.dpr * (this.vw / 2 - (this.cam.x + sx) * z),
      this.dpr * (this.vh / 2 - (this.cam.y + sy) * z * pitchY)
    );

    const targets = this.getAllTargets();

    if (this.activeInterior) {
      const paper =
        this.activePaperNode && this.activePaperNode.interiorId === this.activeInterior.id ? this.activePaperNode : null;
      const hc =
        this.activeHiddenCp && this.activeHiddenCp.interiorId === this.activeInterior.id ? this.activeHiddenCp : null;
      const cw = this.curWeapon();
      const heldGunId = canDisplayHeldWeapon(cw, this.pl.guns) ? cw.id : null;
      drawInterior25D(
        ctx,
        this.activeInterior,
        this.time,
        {
          x: this.pl.x,
          y: this.pl.y,
          a: this.pl.a,
          stride: this.pl.stride,
          weaponId: heldGunId,
          hitFlash: this.pl.hitFlash,
          punchT: this.pl.punchT,
          punchCombo: this.pl.punchCombo,
          hidden: this.metroAnim?.active && this.metroAnim.phase === 'ride'
        },
        this.interiorPeds,
        paper,
        hc,
        targets,
        this.usedInteriorProps,
        { metroAnim: this.metroAnim, storedVehicles: this.storedVehicles }
      );
      this.drawCombatEffects(ctx);
      const indoorBubbles: SpeechBubble[] = this.mode === 'play' ? [...this.speechBubbles] : [];
      drawSpeechBubbles25D(ctx, indoorBubbles, this.time);
      drawWitnessCallIndicators25D(ctx, this.witnessCalls, true, this.time);
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.drawCinematicSceneBars(ctx);
      return;
    }

    const x0 = this.cam.x - this.vw / (2 * z) - 90;
    const x1 = this.cam.x + this.vw / (2 * z) + 90;
    const halfWorldH = this.vh / (2 * z * pitchY);
    const y0 = this.cam.y - halfWorldH - 120;
    const y1 = this.cam.y + halfWorldH + 240;

    const dn = getDayNightVisuals(this.worldMinutes);
    drawCityGround(ctx, this.world, this.time, x0, y0, x1, y1, dn.phase);
    drawPonds25D(ctx, this.world.ponds, this.time, x0, y0, x1, y1, dn.phase);

    // Fading dark wet footprints left on dry land after wading in a pond!
    if (this.wetPrints.length > 0) {
      for (const wp of this.wetPrints) {
        if (wp.x < x0 - 20 || wp.x > x1 + 20 || wp.y < y0 - 20 || wp.y > y1 + 20) continue;
        const alpha = clamp(wp.life / wp.max, 0, 1);
        ctx.save();
        ctx.translate(wp.x, wp.y);
        ctx.rotate(wp.a);
        ctx.fillStyle = `rgba(10, 32, 46, ${(0.44 * alpha).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0, -2.5, 4.2, 2.0, 0, 0, TAU);
        ctx.ellipse(-2.6, 2.5, 4.2, 2.0, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = `rgba(125, 211, 252, ${(0.22 * alpha).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(0.6, -2.5, 2.0, 0.9, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
    }

    drawWaterfrontPaths25D(ctx, this.world, x0, y0, x1, y1);
    drawWaterFeatures25D(ctx, this.world.waterFeatures, this.time, x0, y0, x1, y1);
    drawForestCamps25D(ctx, this.world.forestCamps, this.time, x0, y0, x1, y1, dn.phase);
    drawHauntedHouseEffects25D(ctx, this.world.hauntedHouse, this.time, x0, y0, x1, y1);
    drawFortMorrowWalls25D(ctx, this.world, this.time, x0, y0, x1, y1);
    drawAlienIsland25D(ctx, this.world, this.time, x0, y0, x1, y1);
    drawTunnels25D(ctx, this.world.tunnels, this.time, x0, y0, x1, y1);
    drawSupplyCrates25D(ctx, this.world.supplyCrates, this.lootedSupplies, this.time, x0, y0, x1, y1);
    // UNDER PASS: Water shadows & concrete piers drawn BEFORE boats & ground cars!
    drawBridges25D(ctx, this.world, this.time, x0, y0, x1, y1, 'under');
    drawFlyovers25D(ctx, this.world, this.time, x0, y0, x1, y1, 'under');
    drawMilitaryCrates25D(ctx, this.world.militaryCrates, this.lootedCrates, this.time, x0, y0, x1, y1);
    drawPoisPass(ctx, this.world.pois, x0, y0, x1, y1, this.time, 0);

    // Objective rings
    for (const tg of targets) {
      const pu = 1 + Math.sin(this.time * 5) * 0.08;
      const R = tg.r * pu;
      ctx.strokeStyle = tg.col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, R, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = tg.col;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(tg.x, tg.y, R, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    if (this.activeHiddenCp && !this.activeHiddenCp.interiorId) {
      drawHiddenCheckpointGlint(ctx, this.activeHiddenCp, this.time);
    }
    if (this.activePaperNode && !this.activePaperNode.interiorId) {
      drawPaperPickup25D(ctx, this.activePaperNode, this.time);
    }

    for (const u of this.pickups) {
      if (u.x < x0 || u.x > x1 || u.y < y0 || u.y > y1) continue;
      const col = u.t === 'cash' ? '#166534' : u.t === 'ammo' ? '#854d0e' : u.t === 'food' ? '#9a3412' : '#991b1b';
      const ic = u.t === 'cash' ? '#86efac' : u.t === 'ammo' ? '#fef08a' : u.t === 'food' ? '#fed7aa' : '#ffffff';
      const sym = u.t === 'cash' ? '$' : u.t === 'ammo' ? 'A' : u.t === 'food' ? 'F' : '+';
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(u.x, u.y, 9, 0, TAU);
      ctx.fill();
      ctx.fillStyle = ic;
      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sym, u.x, u.y + 0.5);
    }

    if (this.range) {
      for (const rt of this.range.targets) {
        ctx.globalAlpha = clamp(rt.life / 0.5, 0.3, 1);
        ctx.fillStyle = rt.gold ? '#fbbf24' : '#ef4444';
        ctx.beginPath();
        ctx.arc(rt.x, rt.y, 13, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(rt.x, rt.y, 8, 0, TAU);
        ctx.fill();
        ctx.fillStyle = rt.gold ? '#fbbf24' : '#ef4444';
        ctx.beginPath();
        ctx.arc(rt.x, rt.y, 3.5, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // UNIFIED 50° 2.5D Y-DEPTH PAINTER'S PASS: sort ALL ground-level upright entities
    // (tall trees, animals, pedestrians/women, player, ground vehicles) by footprint Y so entities
    // realistically walk BEHIND canopies & IN FRONT of trees further north!
    const i0 = clamp(Math.floor(x0 / P), 0, NX - 1);
    const i1 = clamp(Math.floor(x1 / P), 0, NX - 1);
    const j0 = clamp(Math.floor(y0 / P), 0, NY - 1);
    const j1 = clamp(Math.floor(y1 / P), 0, NY - 1);
    const groundQueue: { y: number; draw: () => void }[] = [];

    for (const an of this.animals) {
      if (an.species === 'bird') continue;
      if (an.x < x0 - 45 || an.x > x1 + 45 || an.y < y0 - 45 || an.y > y1 + 45) continue;
      groundQueue.push({ y: an.y, draw: () => drawAnimal25D(ctx, an, this.time) });
    }

    for (const p of this.peds) {
      if (p.x < x0 - 30 || p.x > x1 + 30 || p.y < y0 - 30 || p.y > y1 + 30) continue;
      groundQueue.push({
        y: p.y,
        draw: () => {
          const isAlien = p.st === 'alien';
          const armed = p.st === 'thug' || p.st === 'officer' || p.st === 'soldier' || isAlien;
          drawHuman25D(ctx, {
            x: p.x,
            y: p.y,
            a: p.a,
            jacketCol: p.col,
            hairCol: p.hairCol,
            pantsCol: p.pantsCol,
            hat: p.hat,
            stride: p.stride,
            scale: p.boss ? 1.28 : isAlien ? 1.12 : 1.0,
            weaponId: armed ? (isAlien ? 'alien_laser' : p.policy === 'sniper' ? 'sniper' : p.st === 'soldier' ? 'mil_carbine' : 'pistol') : null,
            hitFlash: p.hitFlash,
            koT: p.koT,
            windupPct: p.windupMax > 0 && p.windup > 0 ? 1 - p.windup / p.windupMax : 0,
            hpPct: p.hp / Math.max(1, p.maxhp),
            showHpBar: isAlien || p.st === 'thug' || p.st === 'suspect' || p.st === 'soldier' || p.st === 'brawler',
            label: p.displayName || (p.arrested ? 'ARRESTED' : undefined),
            labelCol: isAlien ? '#22d3ee' : p.st === 'storyNpc' ? '#fbbf24' : p.st === 'suspect' ? '#ef4444' : p.arrested ? '#34d399' : '#f8fafc',
            hasLoot: p.st === 'robber' && !!p.loot,
            punchT: p.punchT,
            punchCombo: p.punchCombo,
            isAlien,
            alienBossId: p.alienBossId,
            alienBossPhase: p.alienBossPhase,
            npcActivity: p.npcActivity,
            gender: p.gender,
            hairStyle: p.hairStyle,
            skirt: p.skirt,
            hasPurse: p.hasPurse,
            pitchComp: 1.24,
            time: this.time
          });
        }
      });
    }

    for (const c of this.cars) {
      if (c.elevated) continue;
      if (c.x < x0 - 60 || c.x > x1 + 60 || c.y < y0 - 60 || c.y > y1 + 60) continue;
      groundQueue.push({ y: c.y, draw: () => drawVehicle25D(ctx, c, this.time, c === this.pl.car) });
    }

    if (!this.pl.car && !this.pl.elevated && this.pl.st === 'play' && this.mode !== 'title') {
      const cw = this.curWeapon();
      const heldGunId = canDisplayHeldWeapon(cw, this.pl.guns) ? cw.id : null;
      const wetPct = clamp(this.pl.wet / 16, 0, 1);
      groundQueue.push({
        y: this.pl.y,
        draw: () =>
          drawHuman25D(ctx, {
            x: this.pl.x,
            y: this.pl.y,
            a: this.pl.a,
            jacketCol: '#2d3748',
            hairCol: '#18181f',
            pantsCol: '#1e293b',
            hat: 'none',
            stride: this.pl.stride,
            scale: 1.06,
            weaponId: heldGunId,
            isPlayer: true,
            hitFlash: this.pl.hitFlash,
            punchT: this.pl.punchT,
            punchCombo: this.pl.punchCombo,
            inPond: this.pl.inPond,
            wetPct,
            pitchComp: 1.24,
            time: this.time
          })
      });
    }

    const showWorldLabels = this.mode !== 'title';
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const bl = this.world.blocks[i * NY + j];
        if (bl.water) continue;
        for (const t of bl.trees) {
          if (t.x < x0 - 90 || t.x > x1 + 90 || t.y < y0 - 40 || t.y > y1 + 160) continue;
          groundQueue.push({ y: t.y, draw: () => drawTree25D(ctx, t, this.time) });
        }
        // UNIFIED 2.5D DEPTH SORT: Push EACH individual building part sorted by its own southern ground baseline (p.y + p.h)
        // so pedestrians & player south of ANY recessed L/T/U building wing NEVER get head-clipped!
        for (const b of bl.bs) {
          if (b.water) continue;
          if (b.x + b.w < x0 - 160 || b.x > x1 + 160 || b.y + b.h < y0 - 260 || b.y > y1 + 120) continue;
          for (let pi = 0; pi < b.parts.length; pi++) {
            const part = b.parts[pi];
            groundQueue.push({
              y: part.y + part.h,
              draw: () => drawBuilding25D(ctx, b, this.cam.x, this.cam.y, x0, y0, x1, y1, this.time, showWorldLabels, pi)
            });
          }
        }
      }
    }

    groundQueue.sort((a, b) => a.y - b.y);
    for (const item of groundQueue) item.draw();

    // ELEVATED DECK PASS: Bridges & Highway Flyover Decks drawn AFTER boats & ground traffic!
    drawBridges25D(ctx, this.world, this.time, x0, y0, x1, y1, 'deck');
    drawFlyovers25D(ctx, this.world, this.time, x0, y0, x1, y1, 'deck');

    // Elevated Vehicles & Player cruising ON TOP of Bridges and Flyovers!
    for (const c of this.cars) {
      if (!c.elevated) continue;
      if (c.x < x0 - 60 || c.x > x1 + 60 || c.y < y0 - 60 || c.y > y1 + 60) continue;
      const onFo = !!getFlyoverAt(this.world, c.x, c.y);
      const onBr = getBridgeAt(this.world, c.x, c.y);
      const liftY = onFo ? -12 : onBr?.axis === 'h' ? -9 : 0;
      const liftX = onBr?.axis === 'v' ? -5 : 0;
      ctx.save();
      ctx.translate(liftX, liftY);
      drawVehicle25D(ctx, c, this.time, c === this.pl.car);
      ctx.restore();
    }
    if (!this.pl.car && this.pl.elevated && this.pl.st === 'play' && this.mode !== 'title') {
      const cw = this.curWeapon();
      const heldGunId = canDisplayHeldWeapon(cw, this.pl.guns) ? cw.id : null;
      const onBr = getBridgeAt(this.world, this.pl.x, this.pl.y);
      ctx.save();
      ctx.translate(onBr?.axis === 'v' ? -5 : 0, onBr?.axis === 'v' ? 0 : -10);
      drawHuman25D(ctx, {
        x: this.pl.x,
        y: this.pl.y,
        a: this.pl.a,
        jacketCol: '#2d3748',
        hairCol: '#18181f',
        pantsCol: '#1e293b',
        hat: 'none',
        stride: this.pl.stride,
        scale: 1.06,
        weaponId: heldGunId,
        isPlayer: true,
        hitFlash: this.pl.hitFlash,
        punchT: this.pl.punchT,
        punchCombo: this.pl.punchCombo,
        wetPct: clamp(this.pl.wet / 16, 0, 1),
        pitchComp: 1.24,
        time: this.time
      });
      ctx.restore();
    }

    // Overhead Soaring Birds (drawn AFTER rooftops so they fly cleanly over the skyline & forest!)
    for (const an of this.animals) {
      if (an.species !== 'bird') continue;
      if (an.x < x0 - 100 || an.x > x1 + 100 || an.y < y0 - 100 || an.y > y1 + 150) continue;
      drawAnimal25D(ctx, an, this.time);
    }

    // 2.5D 3-Color Traffic Light Signal Gantries
    drawTrafficLights25D(ctx, this.world, this.time, x0, y0, x1, y1);

    if (showWorldLabels) drawPoisPass(ctx, this.world.pois, x0, y0, x1, y1, this.time, 1);
    this.drawCombatEffects(ctx);
    const outBubbles: SpeechBubble[] = this.mode === 'play' ? [...this.speechBubbles] : [];
    drawSpeechBubbles25D(ctx, outBubbles, this.time);
    drawWitnessCallIndicators25D(ctx, this.witnessCalls, false, this.time);

    // Screen-space Day-Night Atmosphere + Dynamic Weather Overlay + Offscreen objective arrows
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    drawDayNightOverlay(ctx, this.vw, this.vh, dn.darknessAlpha, dn.tintColor);
    if (this.settings.weather) drawWeatherOverlay(ctx, this.vw, this.vh, this.time, this.weather, this.lightningFlash);

    if (this.mode === 'play' && this.pl.st === 'play') {
      for (const tga of targets) {
        const sx2 = (tga.x - this.cam.x) * z + this.vw / 2;
        const sy2 = (tga.y - this.cam.y) * z * pitchY + this.vh / 2;
        const m = 48;
        if (sx2 < m || sx2 > this.vw - m || sy2 < m + 65 || sy2 > this.vh - m) {
          const ang = Math.atan2(sy2 - this.vh / 2, sx2 - this.vw / 2);
          const ex = clamp(sx2, m, this.vw - m);
          const ey = clamp(sy2, m + 70, this.vh - m - 50);
          ctx.save();
          ctx.translate(ex, ey);
          ctx.rotate(ang);
          ctx.fillStyle = tga.col;
          ctx.beginPath();
          ctx.moveTo(15, 0);
          ctx.lineTo(-9, -10);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-9, 10);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      if (this.pl.hp < 32) {
        const alpha = (1 - this.pl.hp / 32) * 0.35;
        const vg = ctx.createRadialGradient(this.vw / 2, this.vh / 2, this.vh * 0.3, this.vw / 2, this.vh / 2, this.vw * 0.65);
        vg.addColorStop(0, 'rgba(220, 38, 38, 0)');
        vg.addColorStop(1, `rgba(220, 38, 38, ${alpha})`);
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, this.vw, this.vh);
      }
    }
    this.drawCinematicSceneBars(ctx);
  }

  private drawCinematicSceneBars(ctx: CanvasRenderingContext2D) {
    if (this.cinematicBar <= 0.02) return;
    const barH = Math.round(30 * clamp(this.cinematicBar, 0, 1));
    ctx.save();
    ctx.fillStyle = `rgba(3, 6, 13, ${(0.88 * clamp(this.cinematicBar, 0, 1)).toFixed(2)})`;
    ctx.fillRect(0, 0, this.vw, barH);
    ctx.fillRect(0, this.vh - barH, this.vw, barH);
    ctx.restore();
  }

  private drawCombatEffects(ctx: CanvasRenderingContext2D) {
    for (const t of this.tracers) {
      ctx.globalAlpha = clamp(t.life / (t.laser ? 0.14 : 0.08), 0, 1);
      if (t.laser) {
        ctx.strokeStyle = t.col;
        ctx.lineWidth = t.w * 2.4;
        ctx.globalAlpha *= 0.35;
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();
        ctx.globalAlpha = clamp(t.life / 0.14, 0, 1);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.8, t.w * 0.55);
        ctx.beginPath();
        ctx.moveTo(t.x1, t.y1);
        ctx.lineTo(t.x2, t.y2);
        ctx.stroke();
      }
      ctx.strokeStyle = t.col;
      ctx.lineWidth = t.w;
      ctx.beginPath();
      ctx.moveTo(t.x1, t.y1);
      ctx.lineTo(t.x2, t.y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const q of this.particles) {
      if (!q.active) continue;
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
      ctx.fillStyle = q.col;
      ctx.beginPath();
      ctx.arc(q.x, q.y, q.size * (0.45 + (0.55 * q.life) / q.max), 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.font = '700 13px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.floats) {
      ctx.globalAlpha = clamp(f.life, 0, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillText(f.txt, f.x + 1, f.y + 1);
      ctx.fillStyle = f.col;
      ctx.fillText(f.txt, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  private renderMinimap() {
    if (!this.mm || !this.mctx || !this.settings.mini || this.mode === 'title') return;
    const s = this.mm.width;
    const R = s / 2;
    const mctx = this.mctx;
    mctx.setTransform(1, 0, 0, 1, 0, 0);
    mctx.clearRect(0, 0, s, s);
    mctx.save();
    mctx.beginPath();
    mctx.arc(R, R, R - 2, 0, TAU);
    mctx.clip();

    if (this.activeInterior) {
      // Interior floorplan radar
      mctx.fillStyle = '#0f131b';
      mctx.fillRect(0, 0, s, s);
      const sc = (s * 0.72) / Math.max(this.activeInterior.w, this.activeInterior.h);
      const ox = R - (this.activeInterior.w * sc) / 2;
      const oy = R - (this.activeInterior.h * sc) / 2;
      mctx.fillStyle = '#252b38';
      mctx.fillRect(ox, oy, this.activeInterior.w * sc, this.activeInterior.h * sc);
      mctx.fillStyle = '#5ee49b';
      mctx.fillRect(ox + this.activeInterior.exitX * sc - 4, oy + this.activeInterior.exitY * sc - 3, 8, 6);
      if (this.activePaperNode && this.activePaperNode.interiorId === this.activeInterior.id) {
        mctx.fillStyle = '#fbbf24';
        mctx.beginPath();
        mctx.arc(ox + this.activePaperNode.x * sc, oy + this.activePaperNode.y * sc, 4 * this.dpr, 0, TAU);
        mctx.fill();
      }
      mctx.fillStyle = '#ff3d81';
      mctx.beginPath();
      mctx.arc(ox + this.pl.x * sc, oy + this.pl.y * sc, 4 * this.dpr, 0, TAU);
      mctx.fill();
      mctx.restore();
      return;
    }

    const sc = R / 950;
    const X = (x: number) => R + (x - this.pl.x) * sc;
    const Y = (y: number) => R + (y - this.pl.y) * sc;

    mctx.fillStyle = '#0d2233';
    mctx.fillRect(0, 0, s, s);

    const ci0 = clamp(Math.floor((this.pl.x - 1050) / P), 0, NX - 1);
    const ci1 = clamp(Math.floor((this.pl.x + 1050) / P), 0, NX - 1);
    const cj0 = clamp(Math.floor((this.pl.y - 1050) / P), 0, NY - 1);
    const cj1 = clamp(Math.floor((this.pl.y + 1050) / P), 0, NY - 1);

    // Seamless land & forest tiles first (ZERO checkerboard grid clutter!)
    for (let i = ci0; i <= ci1; i++) {
      for (let j = cj0; j <= cj1; j++) {
        const b = this.world.blocks[i * NY + j];
        if (b.water) {
          if (b.river) {
            mctx.fillStyle = '#156078';
            mctx.fillRect(X(i * P), Y(j * P), P * sc + 0.8, P * sc + 0.8);
          }
          continue;
        }
        mctx.fillStyle =
          b.compound === 'police'
            ? '#1e3a8a'
            : b.compound === 'military'
              ? '#365314'
              : b.forest || b.compound === 'haunted'
                ? '#1f4d2e'
                : b.park
                  ? '#275237'
                  : '#1b202b';
        mctx.fillRect(X(i * P), Y(j * P), P * sc + 0.8, P * sc + 0.8);
      }
    }

    // Clean major paved avenues ONLY along edgeV / edgeH
    mctx.fillStyle = '#475063';
    for (let c = ci0; c <= ci1 + 1; c++) {
      if (c <= 0 || c >= NX) continue;
      const hx = roadHalfX(this.world, c);
      for (let r = cj0; r <= cj1; r++) {
        if (!edgeV(this.world, c, r) || r < 0 || r >= NY) continue;
        mctx.fillRect(X(c * P - hx), Y(r * P), Math.max(1.5, hx * 2 * sc), P * sc + 0.6);
      }
    }
    for (let r = cj0; r <= cj1 + 1; r++) {
      if (r <= 0 || r >= NY) continue;
      const hy = roadHalfY(this.world, r);
      for (let c = ci0; c <= ci1; c++) {
        if (!edgeH(this.world, c, r) || c < 0 || c >= NX) continue;
        mctx.fillRect(X(c * P), Y(r * P - hy), P * sc + 0.6, Math.max(1.5, hy * 2 * sc));
      }
    }

    // Freshwater ponds on minimap
    mctx.fillStyle = '#228fa6';
    for (const pn of this.world.ponds) {
      if (Math.abs(pn.x - this.pl.x) > 1200 || Math.abs(pn.y - this.pl.y) > 1200) continue;
      mctx.beginPath();
      mctx.ellipse(X(pn.x), Y(pn.y), Math.max(3, pn.rx * sc), Math.max(2.5, pn.ry * sc), 0, 0, TAU);
      mctx.fill();
    }

    // Waterfront boardwalks & Bridges on minimap
    mctx.fillStyle = '#8b7355';
    for (const wp of this.world.promenades) {
      if (Math.abs(wp.x - this.pl.x) > 1300 || Math.abs(wp.y - this.pl.y) > 1300) continue;
      mctx.fillRect(X(wp.x), Y(wp.y), Math.max(1.5, wp.w * sc), Math.max(1.5, wp.h * sc));
    }
    mctx.fillStyle = '#94a3b8';
    for (const br of this.world.bridges) {
      mctx.fillRect(X(br.x), Y(br.y), Math.max(2, br.w * sc), Math.max(2, br.h * sc));
    }
    // Elevated Highway Flyovers on minimap
    mctx.fillStyle = '#facc15';
    for (const fo of this.world.flyovers) {
      mctx.fillRect(X(fo.x), Y(fo.y), Math.max(2, fo.w * sc), Math.max(2, fo.h * sc));
    }

    // Road-following cyan GPS route on Minimap!
    if (this.gpsRoute.length >= 2) {
      mctx.strokeStyle = '#38bdf8';
      mctx.lineWidth = 3 * this.dpr;
      mctx.lineJoin = 'round';
      mctx.lineCap = 'round';
      mctx.beginPath();
      mctx.moveTo(X(this.gpsRoute[0].x), Y(this.gpsRoute[0].y));
      for (let i = 1; i < this.gpsRoute.length; i++) {
        mctx.lineTo(X(this.gpsRoute[i].x), Y(this.gpsRoute[i].y));
      }
      mctx.stroke();
    }

    for (const q of this.world.pois) {
      if (q.hidden) continue;
      const dx = X(q.x) - R;
      const dy = Y(q.y) - R;
      if (dx * dx + dy * dy > (R - 5 * this.dpr) ** 2) continue;
      mctx.fillStyle = POI_COL[q.type];
      mctx.fillRect(X(q.x) - 2 * this.dpr, Y(q.y) - 2 * this.dpr, 4 * this.dpr, 4 * this.dpr);
    }

    for (const p of this.peds) {
      if (p.koT > 0 || (p.st !== 'thug' && p.st !== 'robber' && p.st !== 'suspect')) continue;
      const dx = X(p.x) - R;
      const dy = Y(p.y) - R;
      if (dx * dx + dy * dy > (R - 5 * this.dpr) ** 2) continue;
      mctx.fillStyle = p.st === 'robber' ? '#ff9f1c' : '#ef4444';
      mctx.beginPath();
      mctx.arc(X(p.x), Y(p.y), (p.boss ? 4 : 2.6) * this.dpr, 0, TAU);
      mctx.fill();
    }

    for (const tgm of this.getAllTargets()) {
      let tx = X(tgm.x);
      let ty = Y(tgm.y);
      const dx = tx - R;
      const dy = ty - R;
      const d = Math.hypot(dx, dy);
      const lim = R - 9 * this.dpr;
      if (d > lim) {
        tx = R + (dx / d) * lim;
        ty = R + (dy / d) * lim;
      }
      mctx.fillStyle = tgm.col;
      mctx.beginPath();
      mctx.arc(tx, ty, 4.8 * this.dpr, 0, TAU);
      mctx.fill();
    }

    mctx.translate(R, R);
    mctx.rotate(this.pl.a);
    mctx.fillStyle = '#ff3d81';
    mctx.beginPath();
    mctx.moveTo(6.5 * this.dpr, 0);
    mctx.lineTo(-4.5 * this.dpr, -4.5 * this.dpr);
    mctx.lineTo(-4.5 * this.dpr, 4.5 * this.dpr);
    mctx.closePath();
    mctx.fill();
    mctx.restore();
  }

  public matchesMapFilter(q: Poi, filter: MapFilterCategory): boolean {
    if (q.hidden) return false;
    if (filter === 'all') return true;
    if (filter === 'missions') return q.type === 'loc' || q.type === 'hide' || q.type === 'police' || q.type === 'observatory' || q.type === 'quarry';
    if (filter === 'fort') return q.type === 'military' || q.type === 'police' || q.type === 'prison';
    if (filter === 'alien') return q.type === 'alien_citadel' || q.type === 'tunnel' || q.type === 'marina' || q.type === 'observatory' || q.type === 'haunted';
    if (filter === 'shops') {
      return (
        q.type === 'gun' ||
        q.type === 'food' ||
        q.type === 'clinic' ||
        q.type === 'store' ||
        q.type === 'dealer' ||
        q.type === 'fuel' ||
        q.type === 'garage' ||
        q.type === 'garage_home'
      );
    }
    if (filter === 'crime')
      return q.type === 'bank' || q.type === 'pawn' || q.type === 'race' || q.type === 'racetrack' || q.type === 'casino' || q.type === 'nightclub' || q.type === 'range' || q.type === 'arcade';
    if (filter === 'transit') return q.type === 'metro' || q.type === 'marina' || q.type === 'airport' || q.type === 'tunnel' || q.type === 'fuel';
    return true;
  }

  private ensureMapCache(): HTMLCanvasElement {
    if (this.mapCacheCanvas && this.mapCacheSeed === this.world.seed) {
      return this.mapCacheCanvas;
    }
    const size = 2048;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const bctx = off.getContext('2d')!;
    const sx = size / WORLD_W;
    const sy = size / WORLD_H;

    bctx.fillStyle = '#061524';
    bctx.fillRect(0, 0, size, size);
    bctx.save();
    bctx.scale(sx, sy);

    // 0. Organic shallow turquoise coastal bathymetry shelf
    bctx.fillStyle = 'rgba(14, 116, 144, 0.24)';
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NY; j++) {
        if (!isLandCell(this.world, i, j)) continue;
        bctx.fillRect((i - 0.35) * P, (j - 0.35) * P, P * 1.7, P * 1.7);
      }
    }

    // 1. Sculpted organic island terrain silhouette (forests deep pine green, city slate-green)
    for (let i = 0; i < NX; i++) {
      for (let j = 0; j < NY; j++) {
        const bl = this.world.blocks[i * NY + j];
        if (bl.water) continue;
        bctx.fillStyle = bl.alienIsland
          ? '#152436'
          : bl.compound === 'military'
            ? '#2c3a29'
            : bl.compound === 'prison'
              ? '#333a45'
              : bl.forest || bl.compound === 'haunted'
                ? '#1d4a2b'
                : '#3a4d3a';
        bctx.fillRect(i * P - 18, j * P - 18, P + 36, P + 36);
      }
    }

    // 2. Winding Silverbrook Freshwater River (distinct turquoise-teal ribbon carving through land!)
    bctx.fillStyle = '#146982';
    for (const b of this.world.blocks) {
      if (b.river) {
        bctx.fillRect(b.i * P - 14, b.j * P - 14, P + 28, P + 28);
      }
    }

    // 3. Seamless land, district & forest fill across full P×P tiles (ZERO noisy checkerboard grid lines!)
    for (const b of this.world.blocks) {
      if (b.water) continue;
      bctx.fillStyle = b.alienIsland
        ? '#0f1c2e'
        : b.compound === 'police'
          ? '#1e3a8a'
          : b.compound === 'military'
            ? '#365314'
            : b.compound === 'prison'
              ? '#451a1a'
              : b.compound === 'haunted'
                ? this.world.hauntedHouse.discovered
                  ? '#4c1d95'
                  : '#1d4a2b'
                : b.forest
                  ? '#1e522f'
                  : b.park
                    ? '#275237'
                    : b.d.mc;
      bctx.fillRect(b.i * P, b.j * P, P + 2, P + 2);
    }

    // 4. Subtle, realistic irregular arterial highways (breaks zoomed-out graph-paper grid illusion!)
    bctx.fillStyle = '#384154';
    for (let c = 1; c < NX; c++) {
      const hx = roadHalfX(this.world, c) * 0.85;
      for (let r = 0; r < NY; r++) {
        if (!edgeV(this.world, c, r)) continue;
        const coastN = !isLandCell(this.world, c - 1, r - 1) || !isLandCell(this.world, c, r - 1);
        const coastS = !isLandCell(this.world, c - 1, r + 1) || !isLandCell(this.world, c, r + 1);
        const ry0 = coastN ? r * P + COAST_BUFFER : r * P - roadHalfY(this.world, r);
        const ry1 = coastS ? (r + 1) * P - COAST_BUFFER : (r + 1) * P + roadHalfY(this.world, r + 1);
        if (ry1 > ry0) bctx.fillRect(c * P - hx, ry0, hx * 2, ry1 - ry0);
      }
    }
    for (let r = 1; r < NY; r++) {
      const hy = roadHalfY(this.world, r) * 0.85;
      for (let c = 0; c < NX; c++) {
        if (!edgeH(this.world, c, r)) continue;
        const coastW = !isLandCell(this.world, c - 1, r - 1) || !isLandCell(this.world, c - 1, r);
        const coastE = !isLandCell(this.world, c + 1, r - 1) || !isLandCell(this.world, c + 1, r);
        const rx0 = coastW ? c * P + COAST_BUFFER : c * P - roadHalfX(this.world, c);
        const rx1 = coastE ? (c + 1) * P - COAST_BUFFER : (c + 1) * P + roadHalfX(this.world, c + 1);
        if (rx1 > rx0) bctx.fillRect(rx0, r * P - hy, rx1 - rx0, hy * 2);
      }
    }

    // 5. Golden Sand Beaches wrapping every coastline
    for (const bz of this.world.beaches) {
      bctx.fillStyle = bz.alien ? '#4b5e73' : '#d6b779';
      bctx.fillRect(bz.x, bz.y, bz.w, bz.h);
    }

    // 6. Freshwater Ponds across forests & valley
    for (const pn of this.world.ponds) {
      bctx.fillStyle = '#22a2bd';
      bctx.beginPath();
      bctx.ellipse(pn.x, pn.y, pn.rx * 1.35, pn.ry * 1.35, 0, 0, TAU);
      bctx.fill();
    }

    // Veyra International Airport Full Concrete Tarmac, Taxiway & Runway 07L / 25R + Prison
    if (this.world.airportBounds && this.world.airportBounds.w > 0) {
      const ab = this.world.airportBounds;
      bctx.fillStyle = '#334155';
      bctx.fillRect(ab.x, ab.y, ab.w, ab.h);
      bctx.strokeStyle = '#64748b';
      bctx.lineWidth = 42;
      bctx.strokeRect(ab.x, ab.y, ab.w, ab.h);
      // Yellow Taxiway Alpha line
      bctx.strokeStyle = '#eab308';
      bctx.lineWidth = 36;
      bctx.beginPath();
      bctx.moveTo(ab.x + 260, ab.y + ab.h * 0.44);
      bctx.lineTo(ab.x + ab.w - 260, ab.y + ab.h * 0.44);
      bctx.stroke();
    }
    if (this.world.airportRunway.w > 0) {
      const ar = this.world.airportRunway;
      bctx.fillStyle = '#0f172a';
      bctx.fillRect(ar.x, ar.y, ar.w, ar.h);
      bctx.strokeStyle = '#94a3b8';
      bctx.lineWidth = 36;
      bctx.strokeRect(ar.x, ar.y, ar.w, ar.h);
      // Bright white dashed runway centerline
      bctx.strokeStyle = '#f8fafc';
      bctx.lineWidth = 44;
      bctx.setLineDash([220, 180]);
      bctx.beginPath();
      bctx.moveTo(ar.x + 180, ar.y + ar.h * 0.5);
      bctx.lineTo(ar.x + ar.w - 180, ar.y + ar.h * 0.5);
      bctx.stroke();
      bctx.setLineDash([]);
    }
    if (this.world.prisonBounds.w > 0) {
      const pb = this.world.prisonBounds;
      bctx.strokeStyle = '#ef4444';
      bctx.lineWidth = 48;
      bctx.strokeRect(pb.x, pb.y, pb.w, pb.h);
    }

    // Waterfront boardwalks, Bridges (Ocean & Silverbrook River) & Highway Flyovers
    bctx.fillStyle = '#8b7355';
    for (const wp of this.world.promenades) bctx.fillRect(wp.x, wp.y, wp.w, wp.h);
    for (const br of this.world.bridges) {
      bctx.fillStyle = '#64748b';
      bctx.fillRect(br.x, br.y, br.w, br.h);
      bctx.fillStyle = '#cbd5e1';
      bctx.fillRect(br.x + 12, br.y + 12, Math.max(6, br.w - 24), Math.max(6, br.h - 24));
    }
    for (const fo of this.world.flyovers) {
      bctx.fillStyle = '#b45309';
      bctx.fillRect(fo.x, fo.y, fo.w, fo.h);
      bctx.fillStyle = '#facc15';
      bctx.fillRect(fo.x + 14, fo.y + 14, Math.max(6, fo.w - 28), Math.max(6, fo.h - 28));
    }

    // Fort Morrow 5-Layer walls & Sector-0 obsidian perimeter
    const fl = this.world.fortLayout;
    if (fl.bounds.w > 0) {
      bctx.fillStyle = '#a3e635';
      for (const pw of fl.perimeterWalls) bctx.fillRect(pw.x, pw.y, pw.w, pw.h);
      bctx.fillStyle = '#facc15';
      for (const dw of fl.dividerWalls) bctx.fillRect(dw.x, dw.y, dw.w, dw.h);
    }
    const ai = this.world.alienIsland;
    bctx.fillStyle = '#22d3ee';
    for (const pw of ai.perimeterWalls) bctx.fillRect(pw.x, pw.y, pw.w, pw.h);
    bctx.fillStyle = '#06b6d4';
    for (const mw of ai.mazeWalls) bctx.fillRect(mw.x, mw.y, mw.w, mw.h);

    bctx.restore();
    this.mapCacheCanvas = off;
    this.mapCacheSeed = this.world.seed;
    return off;
  }

  public drawFullCityMap(canvas: HTMLCanvasElement, selPoi: Poi | null, filter: MapFilterCategory = 'all') {
    const bctx = canvas.getContext('2d');
    if (!bctx) return;
    const rect = canvas.getBoundingClientRect();
    const dp = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(200, rect.width);
    const h = Math.max(200, rect.height);
    if (canvas.width !== Math.round(w * dp) || canvas.height !== Math.round(h * dp)) {
      canvas.width = Math.round(w * dp);
      canvas.height = Math.round(h * dp);
    }

    const base = Math.min(w / WORLD_W, h / WORLD_H);
    const s = base * this.mapView.zoom;
    const w2x = (x: number) => w / 2 + (x - this.mapView.cx) * s;
    const w2y = (y: number) => h / 2 + (y - this.mapView.cy) * s;

    bctx.setTransform(dp, 0, 0, dp, 0, 0);
    bctx.fillStyle = '#061524';
    bctx.fillRect(0, 0, w, h);

    const cache = this.ensureMapCache();
    bctx.save();
    bctx.translate(w / 2 - this.mapView.cx * s, h / 2 - this.mapView.cy * s);
    bctx.scale(s, s);
    bctx.drawImage(cache, 0, 0, WORLD_W, WORLD_H);

    // Filter-aware Supply Crates & Fort Surprise Crates
    if (filter === 'all' || filter === 'fort') {
      for (const cr of this.world.militaryCrates) {
        if (this.lootedCrates.has(cr.id)) continue;
        bctx.fillStyle = cr.weaponId ? '#a3e635' : '#facc15';
        bctx.fillRect(cr.x - 65, cr.y - 65, 130, 130);
      }
    }
    if (filter === 'all' || filter === 'alien') {
      for (const sc of this.world.supplyCrates) {
        if (this.lootedSupplies.has(sc.id)) continue;
        bctx.fillStyle = '#38bdf8';
        bctx.fillRect(sc.x - 48, sc.y - 48, 96, 96);
      }
    }
    bctx.restore();

    // Road-following cyan GPS route on Full City Map
    if (this.gpsRoute.length >= 2) {
      bctx.save();
      bctx.strokeStyle = 'rgba(14, 165, 233, 0.35)';
      bctx.lineWidth = 7;
      bctx.lineJoin = 'round';
      bctx.lineCap = 'round';
      bctx.beginPath();
      bctx.moveTo(w2x(this.gpsRoute[0].x), w2y(this.gpsRoute[0].y));
      for (let i = 1; i < this.gpsRoute.length; i++) bctx.lineTo(w2x(this.gpsRoute[i].x), w2y(this.gpsRoute[i].y));
      bctx.stroke();
      bctx.strokeStyle = '#38bdf8';
      bctx.lineWidth = 3;
      bctx.beginPath();
      bctx.moveTo(w2x(this.gpsRoute[0].x), w2y(this.gpsRoute[0].y));
      for (let i = 1; i < this.gpsRoute.length; i++) bctx.lineTo(w2x(this.gpsRoute[i].x), w2y(this.gpsRoute[i].y));
      bctx.stroke();
      bctx.restore();
    }

    // District names
    if (this.mapView.zoom < 4.5) {
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      bctx.font = '700 10px "Space Mono", monospace';
      for (const d of this.world.districts) {
        if (d.id === 'core' || !d.n) continue;
        const lx = w2x(d.cx);
        const ly = w2y(d.cy);
        if (lx < 0 || ly < 0 || lx > w || ly > h) continue;
        const isRestr = d.id === 'morrow' || d.id === 'sector0';
        const label = d.id === 'sector0' ? 'SECTOR-0 (BOAT ONLY · RESTRICTED)' : d.id === 'morrow' ? 'FORT MORROW (5 LAYERS · 1 GATE)' : d.name.toUpperCase();
        const tw = bctx.measureText(label).width + 10;
        bctx.fillStyle = isRestr ? 'rgba(69, 10, 10, 0.85)' : 'rgba(10, 12, 18, 0.68)';
        bctx.fillRect(lx - tw / 2, ly - 8, tw, 16);
        bctx.fillStyle = d.id === 'sector0' ? '#22d3ee' : d.id === 'morrow' ? '#bef264' : 'rgba(232, 236, 244, 0.88)';
        bctx.fillText(label, lx, ly);
      }
    }

    // Bridge labels (only when zoomed in enough to read cleanly)
    if (this.mapView.zoom >= 1.35) {
      bctx.font = '700 8px "Space Mono", monospace';
      bctx.textAlign = 'center';
      bctx.textBaseline = 'middle';
      for (const br of this.world.bridges) {
        const bx = w2x(br.x + br.w / 2);
        const by = w2y(br.y + br.h / 2);
        if (bx < 0 || by < 0 || bx > w || by > h) continue;
        const tw = bctx.measureText(br.name).width + 6;
        bctx.fillStyle = 'rgba(12, 22, 38, 0.82)';
        bctx.fillRect(bx - tw / 2, by - 6, tw, 12);
        bctx.fillStyle = '#7dd3fc';
        bctx.fillText(br.name, bx, by);
      }
    }

    // Filtered POIs (clean zoom-aware markers & zero overlapping label clutter!)
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    const zoomScale = this.mapView.zoom < 1.25 ? 0.65 : this.mapView.zoom < 2.0 ? 0.85 : 1.0;
    for (const q of this.world.pois) {
      if (!this.matchesMapFilter(q, filter)) continue;
      const x = w2x(q.x);
      const y = w2y(q.y);
      if (x < -16 || y < -16 || x > w + 16 || y > h + 16) continue;
      const isSpecial =
        q.type === 'police' ||
        q.type === 'military' ||
        q.type === 'hide' ||
        q.type === 'dealer' ||
        q.type === 'bank' ||
        q.type === 'marina' ||
        q.type === 'garage_home' ||
        q.type === 'alien_citadel' ||
        q.type === 'tunnel';
      const r = (isSpecial ? 8.5 : 6.2) * zoomScale;
      bctx.fillStyle = POI_COL[q.type];
      bctx.beginPath();
      bctx.arc(x, y, r, 0, TAU);
      bctx.fill();
      if (selPoi === q) {
        bctx.strokeStyle = '#ffffff';
        bctx.lineWidth = 2;
        bctx.beginPath();
        bctx.arc(x, y, r + 3, 0, TAU);
        bctx.stroke();
      }
      if (r >= 5.2) {
        bctx.fillStyle = '#0f131a';
        bctx.font = `700 ${Math.round(9 * zoomScale)}px "Space Mono", monospace`;
        bctx.fillText(POI_SYM[q.type], x, y + 0.5);
      }
      if (selPoi === q || filter !== 'all' || this.mapView.zoom >= 1.9) {
        bctx.font = '700 9px "Space Mono", monospace';
        const tw = bctx.measureText(q.name).width + 8;
        bctx.fillStyle = 'rgba(10,12,18,0.88)';
        bctx.fillRect(x - tw / 2, y - r - 15, tw, 13);
        bctx.fillStyle = POI_COL[q.type];
        bctx.fillText(q.name, x, y - r - 8.5);
      }
    }

    // Objective & Waypoint
    for (const tg of this.getAllTargets()) {
      const x = w2x(tg.x);
      const y = w2y(tg.y);
      bctx.strokeStyle = tg.col;
      bctx.lineWidth = 3;
      bctx.beginPath();
      bctx.arc(x, y, 12, 0, TAU);
      bctx.stroke();
    }

    // Player arrow
    const px = w2x(this.pl.x);
    const py = w2y(this.pl.y);
    bctx.save();
    bctx.translate(px, py);
    bctx.rotate(this.pl.a);
    bctx.fillStyle = '#ff3d81';
    bctx.strokeStyle = '#fff';
    bctx.lineWidth = 1.5;
    bctx.beginPath();
    bctx.moveTo(10, 0);
    bctx.lineTo(-7, -7);
    bctx.lineTo(-4, 0);
    bctx.lineTo(-7, 7);
    bctx.closePath();
    bctx.fill();
    bctx.stroke();
    bctx.restore();
  }

  public getProgressSummary() {
    const ownedCount = Object.keys(this.pl.fleet).length;
    return {
      overallPct: computeOverallProgressPct(this.story, ownedCount),
      missionsCompleted: this.story.completedMissions.length,
      missionsTotal: MISSIONS.length,
      sideMissionsCompleted: this.story.completedSideMissions.length,
      sideMissionsTotal: SIDE_MISSIONS.length,
      hiddenFound: this.story.foundCheckpoints.length,
      hiddenTotal: MISSIONS.length,
      revealedCount: this.story.revealedChars.length,
      totalCast: CHARACTERS.length,
      visibleCharacters: getVisibleCharacters(this.story),
      evidenceCount: this.story.ev,
      papersCount: this.collectedPapers.length,
      civSafety: this.story.civ,
      rep: this.story.rep,
      stats: this.stats,
      ownedFleet: Object.keys(this.pl.fleet),
      poiLabels: POI_LABEL
    };
  }

  public emitHud(force: boolean) {
    if (!force && this.mode === 'title') return;
    const cw = this.curWeapon();
    const st = this.getCurrentStep();
    const tg = this.getStepTarget();
    const carSpec = this.pl.car ? VEHICLE_MODELS[this.pl.car.m] : null;
    const dist = distAtCell(
      this.world,
      clamp(Math.floor(this.pl.x / P), 0, NX - 1),
      clamp(Math.floor(this.pl.y / P), 0, NY - 1)
    );
    const unread = this.messages.filter((m) => !m.read && m.incoming).length;

    const sm = this.activeSideMission;
    const smDist =
      sm && sm.targetX !== undefined && sm.targetY !== undefined
        ? Math.round(Math.hypot(sm.targetX - this.pl.x, sm.targetY - this.pl.y) / 3)
        : 0;

    const clk = this.getClockInfo();
    const stars = this.wanted();
    const curThresh = WANTED_THRESHOLDS[stars] ?? 0;
    const nextThresh = WANTED_THRESHOLDS[Math.min(5, stars + 1)] ?? 1020;
    const heatPct = stars >= 5 ? 100 : Math.round(clamp(((this.pl.heatPts - curThresh) / Math.max(1, nextThresh - curThresh)) * 100, 0, 100));

    const alienFloorRewards = ['', 'Exo-Weave Nano-Armor (150 Max)', 'Bio-Stim (+5 Kits)', 'Quantum Core (+$4,500)', 'Xeno-Phase Shield (180 Max)', 'X-99 HYPERION LASER CANNON'];
    const alienWaveLeft = this.alienFloor > 0 ? this.interiorPeds.filter((p) => p.st === 'alien' && p.koT <= 0).length : 0;

    const bossList = this.activeInterior ? this.interiorPeds : this.peds;
    let nearestBoss: Ped | null = null;
    let bestBossD = this.activeInterior ? 9999 : 760;
    for (const p of bossList) {
      if (!p.alienBossId || p.koT > 0) continue;
      const d = dist2(p, this.pl);
      if (d < bestBossD) {
        bestBossD = d;
        nearestBoss = p;
      }
    }

    const snap: HudSnapshot = {
      mode: this.mode,
      playerState: this.pl.st,
      playerAge: this.story.playerAge,
      dayNumber: clk.dayNumber,
      timeFormatted: clk.timeFormatted,
      dayPhase: clk.dayPhase,
      weather: this.weather,
      wantedHeatPct: heatPct,
      maxArmor: this.pl.maxArmor,
      activeBoss: nearestBoss
        ? {
            name: nearestBoss.displayName || 'ALIEN BOSS',
            title: nearestBoss.alienBossTitle || 'Sector-0 Sovereign',
            hpPct: Math.round(clamp((nearestBoss.hp / Math.max(1, nearestBoss.maxhp)) * 100, 0, 100)),
            phase: nearestBoss.alienBossPhase || 1
          }
        : null,
      nitroPct: this.pl.car ? Math.round(clamp(this.pl.car.nitro ?? 100, 0, 100)) : 0,
      taxiStatus: this.taxiDispatch?.active
        ? this.taxiDispatch.phase === 'approaching'
          ? 'YELLOW CAB #42 APPROACHING CURB...'
          : this.taxiDispatch.phase === 'selecting_map'
            ? 'YELLOW CAB WAITING · PICK MAP DESTINATION'
            : `TAXI EN ROUTE TO ${this.taxiDispatch.destName.toUpperCase()}...`
        : null,
      taxiMapSelect: !!(this.taxiDispatch?.active && this.taxiDispatch.phase === 'selecting_map'),
      taxiLoading:
        this.taxiDispatch?.active && this.taxiDispatch.phase === 'transit'
          ? {
              destName: this.taxiDispatch.destName,
              fare: this.taxiDispatch.fare,
              pct: Math.round(clamp((this.taxiDispatch.timer / Math.max(0.1, this.taxiDispatch.duration)) * 100, 0, 100))
            }
          : null,
      metroRideStatus: this.metroAnim?.active
        ? this.metroAnim.phase === 'arrive'
          ? `METRO EXPRESS ARRIVING (${this.metroAnim.toStationName.toUpperCase()})...`
          : this.metroAnim.phase === 'board'
            ? 'BOARDING METRO CAR...'
            : this.metroAnim.phase === 'ride'
              ? `TRANSIT TO ${this.metroAnim.toStationName.toUpperCase()}...`
              : `DISEMBARKING AT ${this.metroAnim.toStationName.toUpperCase()}...`
        : null,
      alienFloorInfo:
        this.alienFloor > 0
          ? {
              floor: this.alienFloor,
              totalFloors: 5,
              waveRemaining: alienWaveLeft,
              rewardClaimed: this.alienPedestalsClaimed.has(this.alienFloor),
              rewardName: alienFloorRewards[this.alienFloor] || ''
            }
          : null,
      hiddenPlacesFound: this.discoveredPlaces.size,
      hiddenPlacesTotal: this.world.hiddenPlaces.length,
      hasGpsRoute: this.gpsRoute.length >= 2,
      gpsDistMeters: this.gpsDistMeters,
      cash: Math.round(this.pl.cash),
      hp: Math.round(clamp(this.pl.hp, 0, 100)),
      stamina: Math.round(clamp(this.pl.stamina, 0, 100)),
      armor: Math.round(clamp(this.pl.armor, 0, this.pl.maxArmor)),
      hunger: Math.round(clamp(this.pl.hunger, 0, 100)),
      wanted: stars,
      activeBubblePrompt: this.speechBubbles.some((b) => b.awaitSpace)
        ? 'SPACE · Reply'
        : this.activeSpaceTarget
          ? `SPACE · Talk to ${this.activeSpaceTarget.speaker}`
          : null,
      bustPct: Math.round(clamp((this.pl.bust / BUST_HOLD_SECONDS) * 100, 0, 100)),
      bustSecsLeft: this.pl.bust > 0.05 ? Math.max(0, Math.round((BUST_HOLD_SECONDS - this.pl.bust) * 10) / 10) : 0,
      pullOutPct: Math.round(clamp((this.pl.pullOutT / PULL_OUT_SECONDS) * 100, 0, 100)),
      policeInterceptMsg: this.pl.policeInterceptMsg,
      weaponName: cw.name,
      weaponRole: cw.role,
      weaponIsMelee: !!cw.melee,
      ammo: this.pl.ammo[cw.id] || 0,
      kits: this.pl.kits,
      jerrycans: this.pl.jerrycans,
      inCar: !!this.pl.car,
      carName: carSpec?.name || '',
      carHpPct: this.pl.car ? Math.round(clamp((this.pl.car.hp / Math.max(1, this.pl.car.maxhp)) * 100, 0, 100)) : 0,
      carFuelPct: this.pl.car ? Math.round(clamp((this.pl.car.fuel / Math.max(1, this.pl.car.maxFuel)) * 100, 0, 100)) : 0,
      isBike: !!carSpec?.isBike,
      isBoat: !!carSpec?.isBoat,
      speedKmh: this.pl.car ? Math.round(Math.abs(this.pl.car.v) * (carSpec?.isBoat ? 0.24 : 0.42)) : 0,
      inInterior: !!this.activeInterior,
      interiorName: this.activeInterior?.name || '',
      districtName: this.activeInterior ? this.activeInterior.subtitle : dist.name,
      missionTitle: this.activeMission?.def.title || null,
      missionNum: this.activeMission?.def.num || Math.min(MISSIONS.length, this.story.ch + 1),
      missionTotal: MISSIONS.length,
      missionChapter: this.activeMission ? CHAPTER_NAMES[this.activeMission.def.chap] : '',
      missionStepText:
        st?.text ||
        (this.freeRoam
          ? 'Free Roam — Explore Veyra at your own pace'
          : this.story.done
            ? 'Free roam Veyra — Replay any mission from Menu'
            : 'Open Menu → Missions to pick a lead'),
      missionStepIndex: this.activeMission ? this.activeMission.stepIndex + 1 : 0,
      missionStepTotal: this.activeMission ? this.activeMission.def.steps.length : 0,
      missionTimeLeft: this.activeMission && st?.time ? Math.max(0, Math.ceil(this.activeMission.timeLeft)) : 0,
      missionDist: tg ? Math.round(dist2(tg, this.pl) / 3) : 0,
      missionKillsLeft: st?.t === 'kill' && this.activeMission ? Math.max(0, this.activeMission.needKills - this.activeMission.kills) : 0,
      sideMission: sm
        ? {
            id: sm.def.id,
            title: sm.def.title,
            text: sm.stepText,
            dist: smDist,
            reward: sm.def.reward
          }
        : null,
      chase: this.chase?.active
        ? {
            active: true,
            targetName: this.chase.targetName,
            dist: Math.round(this.chase.dist),
            maxDist: this.chase.maxDist,
            hpPct: Math.round(clamp((this.chase.hp / Math.max(1, this.chase.maxHp)) * 100, 0, 100)),
            mode: this.chase.mode
          }
        : null,
      race: this.race
        ? {
            cp: Math.min(this.race.i + 1, this.race.cps.length),
            total: this.race.cps.length,
            pos: 1,
            time: Math.round(this.race.t * 10) / 10,
            offCar: !this.pl.car
          }
        : null,
      range: this.range ? { score: this.range.score, time: Math.max(0, Math.ceil(this.range.t)) } : null,
      prompt: this.computePrompt(),
      toast: this.toastT > 0 ? this.toastMsg : '',
      banner: this.banner.t > 0 ? { title: this.banner.title, subtitle: this.banner.subtitle, tone: this.banner.tone } : { title: '', subtitle: '', tone: '' },
      caption: this.capCur ? { who: this.capCur.who, color: this.capCur.color, text: this.capCur.text } : null,
      unreadMessages: unread,
      phoneNeedsReport: !!this.pendingPhoneStep,
      phoneReportTarget: this.pendingPhoneStep?.reportTo || null,
      hiddenCheckpointsFound: this.story.foundCheckpoints.length,
      hiddenCheckpointsTotal: MISSIONS.length,
      evidenceFound: this.collectedPapers.length,
      missionsCompleted: this.story.completedMissions.length,
      sideMissionsCompleted: this.story.completedSideMissions.length,
      storyDone: this.story.done,
      endingKey: this.story.endKey,
      hasSave: !!this.peekSave(),
      freeRoam: this.freeRoam,
      policeDisabled: this.policeDisabled,
      myCarName:
        this.carRental?.name ||
        (this.myCarUid ? VEHICLE_MODELS[this.cars.find((c) => c.uid === this.myCarUid)?.m || '']?.name : undefined) ||
        VEHICLE_MODELS[Object.keys(this.pl.fleet).find((k) => !VEHICLE_MODELS[k]?.isBoat) || 'mako']?.name ||
        'Mako GT',
      myBoatName:
        this.boatRental?.name ||
        (this.myBoatUid ? VEHICLE_MODELS[this.cars.find((c) => c.uid === this.myBoatUid)?.m || '']?.name : undefined) ||
        (this.ownedBoats[0] ? VEHICLE_MODELS[this.ownedBoats[0]]?.name : undefined) ||
        'Harbor Skiff',
      carRentalLabel: this.carRental
        ? `${this.carRental.name} (${Math.max(1, Math.round(this.carRental.expiresAtMin - this.worldMinutes))}m)`
        : null,
      boatRentalLabel: this.boatRental
        ? `${this.boatRental.name} (${Math.max(1, Math.round(this.boatRental.expiresAtMin - this.worldMinutes))}m)`
        : null
    };
    this.onHudUpdate(snap);
  }
}
