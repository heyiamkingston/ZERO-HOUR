export type GameMode =
  | 'title'
  | 'play'
  | 'menu'
  | 'map'
  | 'phone'
  | 'paper'
  | 'dlg'
  | 'shop'
  | 'choice'
  | 'ending';

export type BuildingShape = 'rect' | 'L' | 'T' | 'U' | 'chamfer' | 'compound';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RoofProp {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'hvac' | 'skylight' | 'penthouse' | 'helipad' | 'antenna' | 'crate' | 'tank';
}

export interface Building {
  x: number;
  y: number;
  w: number;
  h: number;
  shape: BuildingShape;
  parts: Rect[];
  col: string;
  wallSouth: string;
  wallEast: string;
  accent?: string;
  hgt: number;
  props: RoofProp[];
  name: string | null;
  water?: boolean;
  windows: boolean;
  special?: 'police' | 'military' | 'armory' | 'landmark' | 'safehouse' | 'garage' | 'bank' | 'dealer' | 'fuel' | 'alien_citadel' | 'casino' | 'airport' | 'racetrack' | 'quarry' | 'observatory' | 'prison' | 'nightclub' | 'hospital' | 'haunted';
  door?: { x: number; y: number; side: 's' | 'w' | 'e' | 'n' };
  interiorId?: string;
}

export interface Tree {
  x: number;
  y: number;
  r: number;
  tone: number;
  kind?: 'oak' | 'pine' | 'dead';
}

export interface PondZone {
  id: string;
  name: string;
  x: number;
  y: number;
  rx: number;
  ry: number;
  haunted?: boolean;
}

export interface HauntedHouseLayout {
  bounds: Rect;
  manorRect: Rect;
  door: { x: number; y: number };
  pondPos: { x: number; y: number };
  discovered: boolean;
}

export type AnimalSpecies = 'deer' | 'fox' | 'wolf' | 'rabbit' | 'duck' | 'dog' | 'bird';

export interface Animal {
  uid: number;
  species: AnimalSpecies;
  x: number;
  y: number;
  a: number;
  speed: number;
  baseSpeed: number;
  state: 'graze' | 'walk' | 'flee' | 'swim' | 'fly' | 'chase' | 'down';
  timer: number;
  stride: number;
  col: string;
  accentCol: string;
  scale: number;
  altitude: number; // > 0 for soaring birds
  homeX: number;
  homeY: number;
  homeR: number;
  hp?: number;
  maxhp?: number;
  hitFlash?: number;
  koT?: number;
  koVx?: number;
  koVy?: number;
  hostile?: boolean;
  biteCd?: number;
}

export interface Bridge {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  axis: 'h' | 'v'; // 'h' = spans horizontally (east-west), 'v' = spans vertically (north-south)
}

export interface Flyover {
  id: string;
  name: string;
  axis: 'h' | 'v';
  x: number;
  y: number;
  w: number;
  h: number;
  rampLen: number;
}

export interface CurvedRoadSegment {
  id: string;
  name: string;
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  width: number;
}

export interface SpeechBubble {
  id: string;
  speaker: string;
  text: string;
  color: string;
  x: number;
  y: number;
  entityUid?: number;
  ttl: number; // remaining seconds (or large if awaiting Space)
  awaitSpace?: boolean;
}

export interface WalkPath {
  id: string;
  name: string;
  style: 'forest' | 'park' | 'boardwalk' | 'coastal';
  points: { x: number; y: number }[];
  width: number;
}

export interface ForestCamp {
  id: string;
  name: string;
  x: number;
  y: number;
  tentAngle: number;
  hasCrate?: boolean;
  crateLooted?: boolean;
}

export interface WaterFeature {
  id: string;
  kind: 'buoy' | 'salvage' | 'lighthouse' | 'islet' | 'fish_ring';
  x: number;
  y: number;
  r: number;
  label?: string;
  rewardCash?: number;
  collected?: boolean;
}

export interface WitnessCallState {
  id: string;
  witnessUid: number;
  x: number;
  y: number;
  phase: 'calling' | 'police_enroute';
  timer: number; // counts down from 5.0 -> 0 for calling, then 5.0 -> 0 for police arrival
  targetStars: 0.5 | 1;
  reason: string;
  indoor: boolean;
  crimeType?: 'fight' | 'murder' | 'same_car_kill' | 'indoor' | 'other';
  aggressor?: 'player' | 'npc';
  aggressorUid?: number;
  crimeCarUid?: number;
}

export interface PoliceInvestigation {
  id: string;
  x: number;
  y: number;
  timer: number;
  duration: number;
  crimeType: 'fight' | 'murder' | 'same_car_kill' | 'indoor' | 'other';
  aggressor: 'player' | 'npc';
  aggressorUid?: number;
  crimeCarUid?: number;
  officerUids: number[];
  stepSpoken: number;
  indoor: boolean;
}

export interface PhoneCallOutcome {
  contactId: string;
  contactName: string;
  contactColor: string;
  answered: boolean;
  statusLabel: string;
  replyText: string;
  mainMission: { id: string; title: string; detail: string; locId?: string } | null;
  sideMission: { id: string; title: string; reward: number; summary: string } | null;
}

export interface AmbulanceJob {
  id: string;
  carUid: number;
  patientUid: number;
  phase: 'to_patient' | 'loading' | 'to_hospital' | 'unloading_hospital' | 'returning';
  patientX: number;
  patientY: number;
  hospitalX: number;
  hospitalY: number;
  timer: number;
}

export interface MilitaryCrate {
  id: string;
  x: number;
  y: number;
  weaponId?: string;
  surpriseKind?: 'gold' | 'exo_armor' | 'med_case' | 'tanker_fuel' | 'sat_intel';
  surpriseAmount?: number;
  layer?: number;
  label: string;
  ammoGrant: number;
}

export interface WaterfrontPath {
  x: number;
  y: number;
  w: number;
  h: number;
  side: 'n' | 's' | 'e' | 'w';
}

export interface BeachZone {
  x: number;
  y: number;
  w: number;
  h: number;
  side: 'n' | 's' | 'e' | 'w';
  alien?: boolean;
}

export interface SupplyCrate {
  id: string;
  x: number;
  y: number;
  kind: 'med' | 'ammo' | 'cash' | 'fuel' | 'armor' | 'alien_relic';
  label: string;
  amount: number;
}

export interface TunnelEntrance {
  id: string;
  name: string;
  x: number;
  y: number;
  ix: number;
  iy: number;
}

export interface HiddenPlace {
  id: string;
  name: string;
  x: number;
  y: number;
  r: number;
  desc: string;
  rewardCash: number;
  hasAlien?: boolean;
}

export interface AlienIslandLayout {
  bounds: Rect;
  coveEntry: { x: number; y: number };
  gateGuardCenter: { x: number; y: number };
  outerArmyCenter: { x: number; y: number };
  mazeBounds: Rect;
  mazeWalls: Rect[];
  innerArmyCenter: { x: number; y: number };
  citadelDoor: { x: number; y: number };
  perimeterWalls: Rect[];
}

export interface FortLayerDef {
  layer: number; // 1 (Outer Gate) .. 5 (Command Core)
  name: string;
  bounds: Rect;
  gatePos: { x: number; y: number };
}

export interface FortLayout {
  bounds: Rect;
  mainGate: { x: number; y: number; w: number };
  perimeterWalls: Rect[];
  dividerWalls: Rect[];
  layers: FortLayerDef[];
  tankSpawns: { x: number; y: number; a: number; model: 'tank' | 'tanker' | 'apc' | 'miljeep' }[];
}

export type MapFilterCategory =
  | 'all'
  | 'missions'
  | 'fort'
  | 'alien'
  | 'shops'
  | 'crime'
  | 'transit';

export type WeatherKind = 'Clear' | 'Cloudy' | 'Rain' | 'Storm' | 'Fog';

export interface StoredVehicle {
  id: string;
  m: string;
  col: string;
  hp: number;
  maxhp: number;
  fuel: number;
  maxFuel: number;
  mods: VehicleMods;
}

export interface MetroTrainAnim {
  active: boolean;
  phase: 'arrive' | 'board' | 'ride' | 'exit';
  t: number;
  fromStationId: string;
  toStationId: string;
  toStationName: string;
  trainX: number;
  doorsOpen: number;
}

export interface TaxiDispatchState {
  active: boolean;
  phase: 'approaching' | 'selecting_map' | 'transit';
  destId: string;
  destName: string;
  destX: number;
  destY: number;
  fare: number;
  carUid: number;
  timer: number;
  duration: number;
}

export interface TrafficLight {
  x: number; // intersection center X
  y: number; // intersection center Y
  roadWX: number;
  roadWY: number;
  phaseOffset: number; // staggered green waves
}

export interface District {
  id: string;
  name: string;
  f: [number, number, number, number];
  side: string;
  mc: string;
  cols: string[];
  tall?: boolean;
  cx: number;
  cy: number;
  n: number;
}

export interface Block {
  i: number;
  j: number;
  x: number;
  y: number;
  w: number;
  h: number;
  park: boolean;
  water: boolean;
  river?: boolean;
  forest?: boolean;
  bs: Building[];
  trees: Tree[];
  d: District;
  compound?: 'police' | 'military' | 'alien' | 'prison' | 'haunted' | 'airport';
  alienIsland?: boolean;
}

export type PoiType =
  | 'gun'
  | 'food'
  | 'clinic'
  | 'store'
  | 'hide'
  | 'race'
  | 'range'
  | 'arcade'
  | 'loc'
  | 'metro'
  | 'garage'
  | 'garage_home'
  | 'police'
  | 'military'
  | 'dealer'
  | 'fuel'
  | 'bank'
  | 'pawn'
  | 'marina'
  | 'tunnel'
  | 'alien_citadel'
  | 'casino'
  | 'airport'
  | 'racetrack'
  | 'quarry'
  | 'observatory'
  | 'prison'
  | 'nightclub'
  | 'haunted';

export interface Poi {
  id: string;
  type: PoiType;
  name: string;
  x: number;
  y: number;
  robT: number;
  desc: string;
  interiorId?: string;
  restricted?: boolean;
  hidden?: boolean;
}

export interface VehicleMods {
  eng: number;
  arm: number;
  tire: number;
  brk: number;
  tint: number;
  plate: string;
  nitro?: number;
  susp?: number;
  spoiler?: number;
  neon?: number;
  exhaust?: number;
}

export type VehicleShape =
  | 'coupe'
  | 'sedan'
  | 'hatch'
  | 'suv'
  | 'van'
  | 'taxi'
  | 'truck'
  | 'util'
  | 'bike'
  | 'chopper'
  | 'sportbike'
  | 'motocop'
  | 'swat'
  | 'apc'
  | 'tank'
  | 'tanker'
  | 'miljeep'
  | 'ambulance'
  | 'skiff'
  | 'speedboat'
  | 'patrolboat'
  | 'tugboat'
  | 'hypercar'
  | 'lowrider'
  | 'buggy'
  | 'monster'
  | 'limo'
  | 'jetski'
  | 'yacht';

export interface VehicleSpec {
  key: string;
  id: string;
  name: string;
  cls: string;
  isBike: boolean;
  isBoat?: boolean;
  L: number;
  Wd: number;
  top: number;
  acc: number;
  steer: number;
  hp: number;
  fuelCap: number; // tank capacity (default 100)
  fuelBurn: number; // fuel units burned per second at full throttle
  price: number;
  col: string;
  accent?: string;
  shape: VehicleShape;
  desc: string;
  military?: boolean;
  police?: boolean;
}

export interface Vehicle {
  uid: number;
  x: number;
  y: number;
  a: number;
  v: number;
  lean: number;
  dir: number;
  kind: 'civ' | 'cop' | 'mil' | 'chase' | 'boat';
  drv: 'none' | 'player' | 'ai' | 'suspect';
  m: string;
  col: string;
  hp: number;
  maxhp: number;
  fuel: number;
  maxFuel: number;
  last: string;
  r: number;
  t: number;
  stuck: number;
  life: number;
  mods: VehicleMods;
  mission?: boolean;
  owned?: boolean;
  hitFlash: number;
  stoppedByLight?: boolean;
  elevated?: boolean;
  nitro?: number;
  nitroActive?: boolean;
  flyVx?: number;
  flyVy?: number;
  flyZ?: number;
  flyVz?: number;
  flySpin?: number;
  cannonCd?: number;
}

export type EnemyPolicy = 'flanker' | 'kiter' | 'charger' | 'sniper';

export interface Ped {
  uid: number;
  x: number;
  y: number;
  a: number;
  st: 'walk' | 'flee' | 'brawler' | 'officer' | 'soldier' | 'thug' | 'robber' | 'storyNpc' | 'storyExit' | 'suspect' | 'guard' | 'alien';
  alienTier?: 'guard' | 'trooper' | 'brute' | 'overlord';
  alienZone?: 'gate' | 'outer' | 'inner' | 'hidden' | 'floor';
  alienBossId?: 'krell' | 'vexis' | 'hyperion';
  alienBossTitle?: string;
  alienBossPhase?: 1 | 2;
  alienBossAbilityT?: number;
  npcActivity?: 'walk' | 'chat' | 'phone' | 'umbrella' | 'cover';
  npcActivityT?: number;
  canFight?: boolean;
  policy?: EnemyPolicy;
  col: string;
  hairCol: string;
  pantsCol: string;
  hat?: 'cap' | 'helmet' | 'beanie' | 'visor' | 'none';
  gender?: 'female' | 'male';
  hairStyle?: 'short' | 'long' | 'ponytail' | 'bob' | 'bun';
  skirt?: boolean;
  hasPurse?: boolean;
  t: number;
  axis: number;
  dir: number;
  cd: number;
  windup: number;
  windupMax: number;
  life: number;
  flee: number;
  hp: number;
  maxhp: number;
  stride: number;
  hitFlash: number;
  punchT?: number;
  punchCombo?: number;
  koT: number;
  koVx: number;
  koVy: number;
  boss?: boolean;
  mode?: 'mug' | 'flee';
  loot?: number;
  alert?: boolean;
  charId?: string;
  displayName?: string;
  waitingAtCrosswalk?: boolean;
  interiorOnly?: boolean;
  stunT?: number; // knocked back by punch!
  isBrawler?: boolean;
  isParamedic?: boolean;
  isPatient?: boolean;
  investigateT?: number; // 0.5-star non-hostile police investigation timer
  chatPartnerUid?: number;
  witnessCalling?: boolean;
  arrested?: boolean;
  arrestedByUid?: number;
  startedFight?: boolean;
  storyScene?: {
    kind: 'drop_and_exit' | 'linger_work' | 'walk_to_exit' | 'street_depart';
    phase: 'pause' | 'to_drop' | 'to_exit' | 'linger' | 'depart';
    timer: number;
    waypoints: { x: number; y: number }[];
    speed: number;
    partingLine: string;
    followUpLine: string;
    spokeParting?: boolean;
    dropSparksDone?: boolean;
    homeX: number;
    homeY: number;
    targetCarUid?: number;
  };
}

export interface WeaponDef {
  id: string;
  name: string;
  role: string;
  melee?: boolean;
  militaryOnly?: boolean;
  alienOnly?: boolean;
  laser?: boolean;
  cd: number;
  dmg: number;
  pellets: number;
  spread: number;
  range: number;
  col: string;
  price: number;
  pack: number;
  packPrice: number;
  max: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  shortName: string;
  role: string;
  faction: string;
  color: string;
  jacket: string;
  hair: string;
  hat?: 'cap' | 'helmet' | 'beanie' | 'visor' | 'none';
  bio: string;
  startsRevealed?: boolean;
}

export interface PaperEvidence {
  id: string;
  title: string;
  docType: string;
  stamp: string;
  foundHow: string;
  body: string[];
  clueSummary: string;
  reportTo: string;
  missionId: string;
}

export interface PhoneMessage {
  id: string;
  fromId: string;
  fromName: string;
  text: string;
  timestamp: string;
  read: boolean;
  incoming: boolean;
  missionTag?: string;
}

export interface DialogueReplyChoice {
  label: string;
  arinLine: string;
  replySpeakerId?: string;
  replySpeakerName?: string;
  replyText: string;
  repDelta?: Record<string, number>;
}

export interface DialogueLine {
  speakerId: string;
  speakerName: string;
  text: string;
  choices?: DialogueReplyChoice[];
}

export interface HiddenCheckpointDef {
  id: string;
  title: string;
  locId: string;
  inInterior?: boolean;
  ix?: number;
  iy?: number;
  wxOffset?: number;
  wyOffset?: number;
  detail: string;
  rewardCash: number;
  bonusEv: number;
}

export type MissionStepType =
  | 'enter'
  | 'talk'
  | 'paper'
  | 'phone'
  | 'chase'
  | 'goto'
  | 'kill'
  | 'car'
  | 'drive'
  | 'escape'
  | 'choice'
  | 'ending';

export interface MissionStep {
  t: MissionStepType;
  text: string;
  locId?: string;
  interiorId?: string;
  charId?: string;
  dialogue?: DialogueLine[];
  paper?: PaperEvidence;
  reportTo?: string;
  reportText?: string;
  reportReply?: string;
  chase?: {
    targetName: string;
    targetCharId?: string;
    mode: 'foot' | 'bike' | 'car' | 'boat';
    vehicleModel?: string;
    speed: number;
    hp: number;
    maxDist: number;
    startLocId: string;
    flavor: string;
  };
  n?: number;
  boss?: boolean;
  bossName?: string;
  vehicleModel?: string;
  heat?: number;
  time?: number;
  choiceKey?: string;
  revealChars?: string[];
  needCar?: boolean;
  sym?: string;
  r?: number;
}

export interface MissionDef {
  id: string;
  num: number;
  chap: number;
  title: string;
  who: string;
  mergedFrom: string;
  reward: number;
  summary: string;
  briefing: string[];
  outcomeNote: string;
  revealChars: string[];
  hiddenCheckpoint: HiddenCheckpointDef;
  steps: MissionStep[];
}

export interface SideMissionDef {
  id: string;
  title: string;
  category: 'Heist' | 'Maritime' | 'Auto Export' | 'Street Brawl' | 'Courier' | 'Pursuit' | 'Motorsport' | 'Bounty';
  giver: string;
  reward: number;
  summary: string;
  locId: string;
  targetLocId?: string;
  kind:
    | 'bank_heist'
    | 'boat_chase'
    | 'car_export'
    | 'boardwalk_brawl'
    | 'fuel_run'
    | 'bridge_escape'
    | 'bare_knuckle'
    | 'pawn_repo'
    | 'casino_vip'
    | 'apex_time_trial'
    | 'airport_contraband'
    | 'crimson_bouncer'
    | 'observatory_signal'
    | 'alien_boss_bounty';
  requiredModel?: string;
  enemiesCount?: number;
}

export interface ChoiceOption {
  label: string;
  fx: string;
  detail: string;
}

export interface ChoiceDef {
  title: string;
  text: string;
  opts: ChoiceOption[];
}

export type InteriorPropAction =
  | 'rob_register'
  | 'rob_vault'
  | 'hack_terminal'
  | 'loot_locker'
  | 'vending'
  | 'armor_bench'
  | 'rest_couch'
  | 'dealer_desk'
  | 'fuel_counter'
  | 'loot_military_crate'
  | 'metro_board'
  | 'tunnel_ladder'
  | 'garage_terminal'
  | 'alien_pedestal'
  | 'alien_stairs_up'
  | 'interior_stairs'
  | 'alarm_disable'
  | 'locked_room_door';

export interface InteriorProp {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'desk'
    | 'counter'
    | 'table'
    | 'sofa'
    | 'bed'
    | 'shelf'
    | 'locker'
    | 'server'
    | 'crate'
    | 'cell'
    | 'lift'
    | 'carbay'
    | 'bench'
    | 'terminal'
    | 'bar'
    | 'bunk'
    | 'vault'
    | 'vending'
    | 'display';
  col?: string;
  solid?: boolean;
  label?: string;
  action?: InteriorPropAction;
  lootCash?: number;
  weaponId?: string;
  targetTunnelId?: string;
  targetInteriorId?: string;
  floorNum?: number;
  uniqueRewardId?: string;
}

export type InteriorFloorStyle = 'marble' | 'wood' | 'concrete' | 'tile' | 'carpet' | 'airport' | 'metal';

export interface InteriorCamera {
  id: string;
  x: number;
  y: number;
  baseAngle: number;
  sweep: number;
  range: number;
  speed: number;
  disabled?: boolean;
}

export interface InteriorDef {
  id: string;
  name: string;
  subtitle: string;
  w: number;
  h: number;
  floorCol: string;
  floorAlt: string;
  floorStyle?: InteriorFloorStyle;
  wallCol: string;
  accentCol: string;
  exitX: number;
  exitY: number;
  spawnX: number;
  spawnY: number;
  walls: Rect[];
  props: InteriorProp[];
  cameras?: InteriorCamera[];
  shopType?: PoiType;
  securityLevel?: 0 | 1 | 2;
  ambientNpcs?: { x: number; y: number; name: string; col: string; role: string; line: string; isGuard?: boolean }[];
}

export interface Settings {
  sound: boolean;
  vol: number;
  caps: boolean;
  mini: boolean;
  shake: boolean;
  diff: 0 | 1 | 2;
  zoomPref: number;
  weather: boolean;
}

export type DayPhase = 'Dawn' | 'Day' | 'Dusk' | 'Night';

export interface HudSnapshot {
  mode: GameMode;
  playerState: 'play' | 'wasted' | 'busted' | 'mission_retry';
  playerAge: number;
  dayNumber: number;
  timeFormatted: string;
  dayPhase: DayPhase;
  weather: WeatherKind;
  wantedHeatPct: number;
  maxArmor: number;
  taxiStatus: string | null;
  taxiMapSelect: boolean;
  taxiLoading: { destName: string; fare: number; pct: number } | null;
  metroRideStatus: string | null;
  alienFloorInfo: { floor: number; totalFloors: number; waveRemaining: number; rewardClaimed: boolean; rewardName: string } | null;
  hiddenPlacesFound: number;
  hiddenPlacesTotal: number;
  hasGpsRoute: boolean;
  gpsDistMeters: number;
  cash: number;
  hp: number;
  stamina: number;
  armor: number;
  hunger: number;
  wanted: number; // supports 0..7 including half stars (0.5, 1.5, 2.5)
  activeBubblePrompt: string | null;
  bustPct: number;
  bustSecsLeft: number;
  pullOutPct: number;
  policeInterceptMsg: string;
  weaponName: string;
  weaponRole: string;
  weaponIsMelee: boolean;
  ammo: number;
  kits: number;
  jerrycans: number;
  inCar: boolean;
  carName: string;
  carHpPct: number;
  carFuelPct: number;
  isBike: boolean;
  isBoat: boolean;
  speedKmh: number;
  inInterior: boolean;
  interiorName: string;
  districtName: string;
  missionTitle: string | null;
  missionNum: number;
  missionTotal: number;
  missionChapter: string;
  missionStepText: string;
  missionStepIndex: number;
  missionStepTotal: number;
  missionTimeLeft: number;
  missionDist: number;
  missionKillsLeft: number;
  sideMission: {
    id: string;
    title: string;
    text: string;
    dist: number;
    reward: number;
  } | null;
  chase: {
    active: boolean;
    targetName: string;
    dist: number;
    maxDist: number;
    hpPct: number;
    mode: string;
  } | null;
  race: { cp: number; total: number; pos: number; time: number; offCar: boolean } | null;
  range: { score: number; time: number } | null;
  prompt: string;
  toast: string;
  banner: { title: string; subtitle: string; tone: 'passed' | 'wasted' | 'busted' | 'checkpoint' | '' };
  caption: { who: string; color: string; text: string } | null;
  unreadMessages: number;
  phoneNeedsReport: boolean;
  phoneReportTarget: string | null;
  hiddenCheckpointsFound: number;
  hiddenCheckpointsTotal: number;
  evidenceFound: number;
  missionsCompleted: number;
  sideMissionsCompleted: number;
  storyDone: boolean;
  endingKey: string | null;
  activeBoss: { name: string; title: string; hpPct: number; phase: number } | null;
  nitroPct: number;
  freeRoam: boolean;
  policeDisabled: boolean;
  myCarName: string;
  myBoatName: string | null;
  carRentalLabel: string | null;
  boatRentalLabel: string | null;
  hasSave: boolean;
}
