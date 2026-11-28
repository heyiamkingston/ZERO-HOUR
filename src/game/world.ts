import type {
  AlienIslandLayout,
  BeachZone,
  Block,
  Bridge,
  Building,
  BuildingShape,
  CurvedRoadSegment,
  District,
  Flyover,
  ForestCamp,
  FortLayerDef,
  FortLayout,
  HauntedHouseLayout,
  HiddenPlace,
  InteriorDef,
  MilitaryCrate,
  Poi,
  PoiType,
  PondZone,
  Rect,
  RoofProp,
  SupplyCrate,
  TrafficLight,
  TunnelEntrance,
  WalkPath,
  WaterFeature,
  WaterfrontPath
} from './types';

export const P = 500;
export const NX = 138;
export const NY = 144;
export const WORLD_W = P * NX;
export const WORLD_H = P * NY;
export const COAST_BEACH_W = 68;
export const COAST_LAND_PAD = 28;
export const COAST_BUFFER = COAST_BEACH_W + COAST_LAND_PAD; // 96px land + golden beach before water!

export const DIRA = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
export const DX = [1, 0, -1, 0];
export const DY = [0, 1, 0, -1];

export function mulberry32(seed: number): () => number {
  let a = seed | 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

export function shadeHex(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const r = clamp(Math.round(((n >> 16) & 255) * f), 0, 255);
  const g = clamp(Math.round(((n >> 8) & 255) * f), 0, 255);
  const b = clamp(Math.round((n & 255) * f), 0, 255);
  return `rgb(${r},${g},${b})`;
}

const ROOF_COLS = [
  '#b84c3d',
  '#c9963b',
  '#427996',
  '#6a5c94',
  '#4d8a6e',
  '#9e988a',
  '#c96a52',
  '#5a6875',
  '#8c994e',
  '#b56a82',
  '#396c84'
];

const SHOP_SIGNS = [
  "DAVE'S PAWN",
  'CHEAP TIRES',
  'GAS N SIP',
  'TACO HOVEL',
  'MOTEL 5-ISH',
  'NIGHT LIQUOR',
  'VIDEO RENTAL',
  'BAIL BONDS',
  '24H LAUNDRY',
  'FRIED STUFF',
  'USED PHONES',
  'NO NAME BAR',
  'KEBAB PALACE',
  'BAY WATCH'
];

export const POI_COL: Record<PoiType, string> = {
  gun: '#ff5a4d',
  food: '#ff9f43',
  clinic: '#5ee49b',
  store: '#29d3e8',
  hide: '#ff3d81',
  race: '#c77dff',
  range: '#ffd166',
  arcade: '#ff7bd5',
  loc: '#e8ebf1',
  metro: '#4fc3f7',
  garage: '#ffa94d',
  garage_home: '#34d399',
  police: '#3b82f6',
  military: '#84cc16',
  dealer: '#f59e0b',
  fuel: '#38bdf8',
  bank: '#eab308',
  pawn: '#f472b6',
  marina: '#06b6d4',
  tunnel: '#f59e0b',
  alien_citadel: '#22d3ee',
  casino: '#eab308',
  airport: '#06b6d4',
  racetrack: '#ec4899',
  quarry: '#d97706',
  observatory: '#38bdf8',
  prison: '#94a3b8',
  nightclub: '#f43f5e',
  haunted: '#a855f7'
};

export const POI_SYM: Record<PoiType, string> = {
  gun: 'G',
  food: 'F',
  clinic: '+',
  store: 'S',
  hide: 'H',
  race: 'R',
  range: 'T',
  arcade: 'A',
  loc: '*',
  metro: 'M',
  garage: 'W',
  garage_home: 'B',
  police: 'P',
  military: '★',
  dealer: 'D',
  fuel: '⛽',
  bank: '$',
  pawn: '♦',
  marina: '⚓',
  tunnel: 'U',
  alien_citadel: 'Ω',
  casino: '♠',
  airport: '✈',
  racetrack: '⚑',
  quarry: '▲',
  observatory: '◎',
  prison: '✖',
  nightclub: '♪',
  haunted: '☠'
};

export const POI_LABEL: Record<PoiType, string> = {
  gun: 'Gun Shop',
  food: 'Diner',
  clinic: 'Clinic',
  store: 'Corner Store',
  hide: 'Safehouse',
  race: 'Street Race',
  range: 'Shooting Range',
  arcade: 'Arcade',
  loc: 'Landmark',
  metro: 'Metro Station',
  garage: 'Customs Garage',
  garage_home: 'Personal 6-Bay Garage',
  police: 'Police HQ',
  military: 'Fort Morrow Superbase',
  dealer: 'Auto Exchange (Buy/Sell)',
  fuel: 'Fuel Station',
  bank: 'Credit Bank (Robbable)',
  pawn: 'Pawn & Jewelry (Robbable)',
  marina: 'Marina Boat Pier',
  tunnel: 'Underground Tunnel Hatch',
  alien_citadel: 'Sector-0 Alien Citadel (5 Floors)',
  casino: 'Grand Veyra Casino',
  airport: 'Veyra Intl Airport',
  racetrack: 'Apex Motorsport Circuit',
  quarry: 'Obsidian Quarry',
  observatory: 'Solaris Observatory',
  prison: 'Blackwater Prison (Restricted)',
  nightclub: 'Crimson Nightclub',
  haunted: 'Hidden Haunted Manor'
};

function makeDistricts(): District[] {
  return [
    { id: 'core', name: 'Central Veyra', f: [0, 1, 0, 1], side: '#5b616e', mc: '#222630', cols: ROOF_COLS, cx: 0, cy: 0, n: 0 },
    { id: 'north', name: 'Northgate', f: [0.22, 0.54, 0.02, 0.16], side: '#5a606e', mc: '#242936', cols: ['#6e7482', '#826755', '#50647d', '#948d80', '#5c6b7a'], cx: 0, cy: 0, n: 0 },
    { id: 'quarry_d', name: 'Obsidian Quarry', f: [0.16, 0.30, 0.02, 0.16], side: '#6e5842', mc: '#2e241b', cols: ['#785a3c', '#8c6d46', '#61554a', '#a17c4c'], cx: 0, cy: 0, n: 0 },
    { id: 'civic', name: 'Civic Quarter', f: [0.24, 0.54, 0.16, 0.30], side: '#666b78', mc: '#292c36', cols: ['#a8a294', '#8b94a3', '#b8b1a0', '#798494'], cx: 0, cy: 0, n: 0 },
    { id: 'glass', name: 'Glassbank', f: [0.36, 0.54, 0.24, 0.44], side: '#5b6878', mc: '#1e2a38', cols: ['#376e87', '#457f9e', '#5e6d7d', '#4c6d9c', '#334f6e'], tall: true, cx: 0, cy: 0, n: 0 },
    { id: 'oldq', name: 'Old Quarter', f: [0.20, 0.36, 0.28, 0.56], side: '#69605a', mc: '#2d2622', cols: ['#b84c3d', '#c9963b', '#cf6e54', '#b86c86', '#9e7a5c'], cx: 0, cy: 0, n: 0 },
    { id: 'ashline', name: 'Ashline Market', f: [0.32, 0.48, 0.42, 0.60], side: '#685e50', mc: '#2e2a21', cols: ['#c9963b', '#8e9e4e', '#cf6e54', '#b84c3d', '#a3947a'], cx: 0, cy: 0, n: 0 },
    { id: 'airport_d', name: 'Veyra Intl Airport', f: [0.10, 0.21, 0.56, 0.64], side: '#4f5d6b', mc: '#1e252e', cols: ['#64748b', '#475569', '#0284c7', '#94a3b8'], cx: 0, cy: 0, n: 0 },
    { id: 'harbour', name: 'Harbour & Kestrel Port', f: [0.58, 0.88, 0.36, 0.52], side: '#515a63', mc: '#1e2a30', cols: ['#5e6b78', '#706556', '#4a5663', '#7b808a'], cx: 0, cy: 0, n: 0 },
    { id: 'eastbank', name: 'Eastbank & Apex Circuit', f: [0.58, 0.88, 0.22, 0.36], side: '#615d5e', mc: '#2a2628', cols: ['#948d80', '#a8a294', '#8c807c', '#7c889c'], cx: 0, cy: 0, n: 0 },
    { id: 'solaris_d', name: 'Solaris Headland', f: [0.80, 0.96, 0.24, 0.42], side: '#4c5f78', mc: '#1b2738', cols: ['#3b82f6', '#64748b', '#94a3b8'], cx: 0, cy: 0, n: 0 },
    { id: 'morrow', name: 'Fort Morrow Superbase', f: [0.64, 0.90, 0.02, 0.22], side: '#4b5b49', mc: '#1d291f', cols: ['#55634f', '#65735e', '#758074'], cx: 0, cy: 0, n: 0 },
    { id: 'westmoor', name: 'Westmoor & Ironwood', f: [0.02, 0.19, 0.03, 0.34], side: '#4a6b52', mc: '#1f2e20', cols: ['#84a98c', '#94a352', '#c4b891', '#52796f'], cx: 0, cy: 0, n: 0 },
    { id: 'redhook', name: 'Redhook & Crimson Row', f: [0.02, 0.18, 0.36, 0.62], side: '#5e5a52', mc: '#292723', cols: ['#615950', '#7a6f63', '#50555c', '#705141'], cx: 0, cy: 0, n: 0 },
    { id: 'prison_d', name: 'Blackwater Penitentiary', f: [0.02, 0.15, 0.64, 0.76], side: '#475569', mc: '#1b2029', cols: ['#475569', '#64748b', '#334155'], cx: 0, cy: 0, n: 0 },
    { id: 'atoll', name: "Smuggler's Atoll", f: [0.03, 0.18, 0.78, 0.94], side: '#80745c', mc: '#302c22', cols: ['#8a795d', '#6e634c', '#a89674'], cx: 0, cy: 0, n: 0 },
    { id: 'south', name: 'Southpoint Coast', f: [0.30, 0.56, 0.62, 0.80], side: '#5c6269', mc: '#232830', cols: ['#606d7a', '#706556', '#7b808a', '#4f5761'], cx: 0, cy: 0, n: 0 },
    { id: 'kestrel', name: 'Kestrel Lighthouse Cay', f: [0.24, 0.42, 0.82, 0.96], side: '#706b5c', mc: '#282d2a', cols: ['#94a3b8', '#c9963b', '#4d8a6e'], cx: 0, cy: 0, n: 0 },
    { id: 'seafront', name: 'Seafront & Grand Casino', f: [0.56, 0.84, 0.54, 0.69], side: '#5b646e', mc: '#1f2c2d', cols: ['#4e8f70', '#447e9e', '#c9963b', '#a8a294'], cx: 0, cy: 0, n: 0 },
    { id: 'whispering_forest', name: 'Whispering Pines Forest', f: [0.20, 0.56, 0.02, 0.14], side: '#3d5e40', mc: '#1b3320', cols: ['#4a6b48', '#5c7c52', '#705c44'], cx: 0, cy: 0, n: 0 },
    { id: 'river_valley', name: 'Silverbrook River Valley', f: [0.21, 0.30, 0.16, 0.66], side: '#46694a', mc: '#1f3626', cols: ['#4d7c58', '#6a8254', '#7a6c52'], cx: 0, cy: 0, n: 0 },
    { id: 'misty_hollow', name: 'Misty Hollow Woods', f: [0.04, 0.18, 0.04, 0.22], side: '#2f4539', mc: '#14241e', cols: ['#3a4f44', '#4d4659', '#384a3d'], cx: 0, cy: 0, n: 0 },
    { id: 'sector0', name: 'SECTOR-0 (ISOLATED ALIEN ISLAND)', f: [0.68, 0.96, 0.71, 0.96], side: '#1f2b3a', mc: '#101824', cols: ['#1e293b', '#0f172a', '#164e63'], cx: 0, cy: 0, n: 0 }
  ];
}

/** Winding Silverbrook River centerline column for a given grid row j */
export function riverCenterCol(j: number): number {
  return Math.round(33 + Math.sin(j * 0.085) * 4.5 + Math.cos(j * 0.042) * 2.5);
}

/** True if cell (i, j) belongs to the natural winding Silverbrook River channel */
export function isRiverCell(i: number, j: number): boolean {
  if (j < 12 || j > 110) return false;
  const rc = riverCenterCol(j);
  const widen = j > 88 ? 2 : 1; // Widens into a river delta mouth near the southern bay!
  return i >= rc && i <= rc + widen;
}

/** True if cell (i, j) sits in one of Veyra's expansive natural forest regions */
export function isForestRegion(i: number, j: number): boolean {
  const u = i / NX;
  const v = j / NY;
  // 1. Misty Hollow Deep Forest (NW wilderness hiding the Haunted House!)
  if (u >= 0.04 && u <= 0.18 && v >= 0.04 && v <= 0.23) return true;
  // 2. Whispering Pines Northern Highland Forest
  if (u >= 0.18 && u <= 0.56 && v >= 0.02 && v <= 0.13) return true;
  // 3. Silverbrook River Woodland Corridor (lush forests framing both banks of the river!)
  if (j >= 14 && j <= 106) {
    const rc = riverCenterCol(j);
    if (Math.abs(i - rc) >= 2 && Math.abs(i - rc) <= 5) return true;
  }
  // 4. Southern Emerald Timberland & Westmoor Pine Ridge
  if (u >= 0.03 && u <= 0.17 && v >= 0.23 && v <= 0.35) return true;
  if (u >= 0.38 && u <= 0.56 && v >= 0.72 && v <= 0.84) return true;
  return false;
}

/** Organic natural 5x archipelago island generator (curved bays, peninsulas, capes & headlands — NOT boxy squares!) */
function isInOrganicIsland(i: number, j: number): boolean {
  // Map 138x144 grid into canonical 62x64 archipelago shape space so all islands scale cleanly x5 in area!
  const gi = (i * 62) / NX;
  const gj = (j * 64) / NY;
  const lobe = (cx: number, cy: number, rx: number, ry: number, wob = 0.14, phase = 0): boolean => {
    const dx = (gi - cx) / rx;
    const dy = (gj - cy) / ry;
    const ang = Math.atan2(dy, dx);
    const wave =
      1 +
      wob * Math.sin(ang * 3 + phase) +
      wob * 0.55 * Math.cos(ang * 5 - phase * 1.4) +
      wob * 0.35 * Math.sin(ang * 2 + phase * 0.7);
    return dx * dx + dy * dy <= wave * wave;
  };

  // 1. Central Veyra Mainland + Northern Whispering Pines Highlands + River Valley
  const inMainland =
    lobe(23, 18, 10.2, 14.0, 0.15, 0.4) || // Northgate, Civic & Downtown core
    lobe(24, 5.2, 11.2, 4.4, 0.17, 1.1) || // Whispering Pines Northern Forest Highlands!
    lobe(16.5, 8.5, 5.4, 4.8, 0.18, 1.3) || // Obsidian Quarry NW canyon ridge
    lobe(21, 33, 9.8, 10.8, 0.16, 2.2) || // Old Quarter, Ashline & Glassbank
    lobe(17.5, 43, 6.8, 5.4, 0.12, 0.8) || // Veyra Intl Airport SW peninsula
    lobe(26.5, 45.5, 6.8, 6.4, 0.17, 3.1); // Southpoint coastal cape & Emerald Woods

  const inScenicCove =
    lobe(11.4, 27.5, 2.3, 3.0, 0.12, 0.5) || // Western bay cove
    lobe(33.0, 29.5, 2.6, 2.8, 0.15, 1.9); // Eastern harbour inlet

  if (inMainland && !inScenicCove) return true;

  // 2. Eastbank, Apex Speedway, Harbourfront, Kestrel Port & Solaris Cliff Headland
  if (
    lobe(43.5, 22.5, 7.8, 6.4, 0.18, 1.1) ||
    lobe(44.5, 29.5, 7.4, 5.4, 0.16, 2.6) ||
    lobe(52.8, 22.5, 4.4, 4.6, 0.17, 0.3)
  ) {
    return true;
  }

  // 3. Seafront Key, Grand Casino & Siren Bay Beach Club (crescent resort island)
  if (lobe(41.5, 38.5, 8.0, 4.1, 0.16, 1.7) || lobe(48.5, 38.8, 4.0, 3.2, 0.15, 0.9)) {
    return true;
  }

  // 4. Misty Hollow Deep Forest & Westmoor Heights (expanded NW wilderness hiding the Haunted House!)
  if (lobe(7.2, 10.5, 5.2, 8.0, 0.19, 2.1) || lobe(7.6, 18.2, 4.0, 4.6, 0.15, 0.7)) {
    return true;
  }

  // 5. Redhook Industrial & Crimson Nightclub Island
  if (lobe(6.5, 30.5, 3.9, 6.9, 0.16, 1.4)) {
    return true;
  }

  // 6. Blackwater Penitentiary Island (isolated rugged western prison rock — restricted!)
  if (lobe(4.8, 44.5, 3.0, 2.9, 0.14, 0.6)) {
    return true;
  }

  // 7. Smuggler's Atoll (curved SW sandy crescent)
  if (lobe(7.2, 54.0, 3.8, 3.4, 0.2, 2.8)) {
    return true;
  }

  // 8. Kestrel Lighthouse Cay (south rocky cay)
  if (lobe(19.5, 56.5, 4.2, 3.1, 0.19, 1.2)) {
    return true;
  }

  return false;
}

export const LOC_DEFS: [string, string, number, number, PoiType, string][] = [
  ['mira', 'VALE REPAIRS', 0.34, 0.50, 'hide', "Mira's repair shop and your upstairs safehouse."],
  ['player_garage', "ARIN'S 6-BAY GARAGE", 0.32, 0.52, 'garage_home', 'Personal 6-bay garage — store, repair, refuel, repaint & retrieve your vehicles!'],
  ['dealer', 'VEYRA AUTO EXCHANGE', 0.40, 0.52, 'dealer', 'Buy hypercars, bikes & yachts — or sell any ride you drive onto the lot!'],
  ['fuel_hq', 'ASHLINE FUEL DEPOT', 0.36, 0.45, 'fuel', '24h Veyra Gas Station. Refuel tanks and stock portable jerrycans.'],
  ['bank', 'VEYRA CREDIT BANK', 0.45, 0.34, 'bank', 'High-security vault & teller hall. Hack CCTV and rob the main vault!'],
  ['pawn', 'GOLDEN CROWN PAWN', 0.28, 0.42, 'pawn', 'Jewelry cases, back-room safe, and high-value pawn registers.'],
  ['marina', 'HARBOUR MARINA PIER', 0.49, 0.48, 'marina', 'Waterfront boat docks & sandy beach pier. Board skiffs, speedboats, or yachts!'],
  ['marina_w', 'REDHOOK BOAT DOCK', 0.13, 0.50, 'marina', 'West Channel boat slips — quick ocean launch to Blackwater Island & Smuggler Atoll.'],
  ['marina_s', 'SEAFRONT YACHT PIER', 0.72, 0.63, 'marina', 'Seafront Key deep-ocean launch pier — closest boat jump to Sector-0 Island!'],
  ['northgate', 'NORTHGATE STATION', 0.38, 0.09, 'loc', 'Major passenger terminal and the railway spine of Veyra.'],
  ['police', 'VPD CENTRAL HQ', 0.42, 0.19, 'police', 'Veyra Central Police Station. Patrol yard, holding cells, and evidence room.'],
  ['military', 'FORT MORROW HQ', 0.80, 0.06, 'military', 'Fort Morrow Superbase Command Bunker — XM-9 Spec-Ops Armory & Radar Relay.'],
  ['military_armory', 'FORT MORROW ARMORY', 0.70, 0.06, 'military', 'Heavy Military Weapons Depot — M249 SAW LMG & M82 .50 Cal Vault.'],
  ['archive', 'MUNICIPAL ARCHIVE', 0.30, 0.18, 'loc', 'Paper deeds and original ink records Helix cannot erase.'],
  ['civic', 'CIVIC SQUARE', 0.38, 0.26, 'loc', 'Public plaza for rallies, protests, and press briefings.'],
  ['meridian', 'MERIDIAN HALL', 0.46, 0.22, 'loc', 'City council chambers and Mayor Voss’s administration.'],
  ['broadcast', 'BROADCAST HILL', 0.48, 0.09, 'loc', 'Radio uplink towers and television broadcast studios.'],
  ['morrow', 'MORROW DAM', 0.65, 0.26, 'loc', 'Hydroelectric dam and Eastbank approach road to Fort Morrow.'],
  ['westmoor', 'WESTMOOR HEIGHTS', 0.11, 0.22, 'loc', 'Affluent hillside villas and Mayor Voss’s private estate.'],
  ['oldq', 'OLD QUARTER', 0.27, 0.34, 'loc', 'Narrow historic lanes, theatres, and Free Veyra strongholds.'],
  ['ashline', 'ASHLINE MARKET', 0.38, 0.40, 'loc', 'Neon street-food strip and Red Knives turf.'],
  ['lantern', 'THE LANTERN BAR', 0.25, 0.38, 'loc', 'Back-alley watering hole where informants trade paper leads.'],
  ['mack', "MACK'S CLUB", 0.42, 0.45, 'loc', 'Red Knives lounge behind Ashline Market.'],
  ['clinic', 'IQBAL CLINIC', 0.31, 0.46, 'clinic', 'Dr. Sana Iqbal’s community clinic.'],
  ['eastbank', 'EASTBANK HOUSING', 0.70, 0.34, 'loc', 'Working-class towers across the East Harbour bridge.'],
  ['harbour', 'HARBOURFRONT', 0.72, 0.45, 'loc', 'Container berths and Omar Quill’s union hall.'],
  ['helix', 'HELIX FREIGHT YARD', 0.77, 0.48, 'loc', 'Private logistics depot for Veyra’s surveillance grid.'],
  ['dc', 'DATA CENTER', 0.46, 0.38, 'loc', 'Windowless Helix server block in Glassbank.'],
  ['redhook', 'REDHOOK INDUSTRIAL', 0.11, 0.49, 'loc', 'Shipyards, scrap yards, and black-market chop bays.'],
  ['southpoint', 'SOUTHPOINT', 0.42, 0.70, 'loc', 'Working-class docks and coastal rail siding.'],
  ['seafront', 'SEAFRONT KEY', 0.65, 0.60, 'loc', 'Bayfront resort island facing the deep south-east ocean.'],
  // ---- 12 BRAND-NEW LOCATIONS ----
  ['airport', 'VEYRA INTL AIRPORT', 0.28, 0.68, 'airport', 'Coastal airport runway, charter hangars & Capt. Nadia Korr’s freight terminal.'],
  ['casino', 'GRAND VEYRA CASINO', 0.71, 0.59, 'casino', 'High-roller marble casino, VIP vaults & Sloane Mercer’s syndicate floor.'],
  ['racetrack', 'APEX MOTORSPORT CIRCUIT', 0.74, 0.31, 'racetrack', 'High-speed drift speedway, pit lane & Rico Vega’s tuning paddock.'],
  ['quarry', 'OBSIDIAN QUARRY', 0.26, 0.13, 'quarry', 'Deep terraced limestone & basalt quarry with sealed Helix anomaly shaft.'],
  ['beachclub', 'SIREN BAY BEACH CLUB', 0.78, 0.61, 'food', 'Oceanfront boardwalk club, JetSki docks & Viktor Krol’s yacht charters.'],
  ['observatory', 'SOLARIS OBSERVATORY', 0.85, 0.35, 'observatory', 'Cliffside radio telescope monitoring Sector-0 deep-space & seabed anomalies.'],
  ['container_port', 'KESTREL CONTAINER PORT', 0.78, 0.43, 'loc', 'Crane yard & sealed customs warehouses run by Kira Vance.'],
  ['ironwood', 'IRONWOOD RANGER OUTPOST', 0.11, 0.11, 'loc', 'Pine forest firewatch ridge & Tessa Lin’s northern beacon station.'],
  ['hospital_coast', 'ST. JUDE COASTAL HOSPITAL', 0.47, 0.68, 'clinic', 'Dr. Maya Chen’s coastal trauma wing treating deep-sea plasma injuries.'],
  ['prison', 'BLACKWATER PENITENTIARY', 0.08, 0.70, 'prison', 'Maximum-security western island prison commanded by Warden Garrick (Restricted!).'],
  ['nightclub', 'CRIMSON NIGHTCLUB', 0.10, 0.43, 'nightclub', 'Dante Cross’s velvet-lit syndicate nightclub & VIP backroom vault.'],
  ['customs_east', 'MIDNIGHT CUSTOMS LAB', 0.67, 0.32, 'garage', 'Rico Vega’s tuning lab — Nitrous Oxide, Carbon Aero Wings, Underglow & Coilovers!'],
  // ---- METRO & UNDERGROUND TUNNELS ----
  ['sub1', 'NORTHGATE METRO', 0.38, 0.14, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['sub2', 'CIVIC METRO', 0.38, 0.29, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['sub3', 'ASHLINE METRO', 0.40, 0.43, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['sub4', 'HARBOUR METRO', 0.68, 0.44, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['sub5', 'REDHOOK METRO', 0.12, 0.46, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['sub6', 'SOUTHPOINT METRO', 0.39, 0.66, 'metro', 'Enter station platform to catch the automated metro train ($15).'],
  ['juno', "JUNO'S GARAGE", 0.25, 0.56, 'garage', 'Custom shop — tune cars & motorcycles, Nitrous, Wings, Neon & fresh plates.'],
  ['tun_oldq', 'OLD QUARTER TUNNEL HATCH', 0.26, 0.46, 'tunnel', 'Hidden underground service tunnel hatch linking 4 Veyra districts!'],
  ['tun_fort', 'FORT MORROW DRAIN HATCH', 0.66, 0.21, 'tunnel', 'Covert storm-drain tunnel hatch near Fort Morrow Superbase.'],
  ['tun_atoll', "SMUGGLER'S ATOLL HATCH", 0.11, 0.85, 'tunnel', 'Secret coastal tunnel exit beneath Smuggler’s Atoll.'],
  ['tun_south', 'SOUTHPOINT SEWER HATCH', 0.37, 0.73, 'tunnel', 'Underground rail conduit hatch beneath Southpoint Docks.']
];

const GUN_NAMES = ['REDHOOK ARMORY', 'ASHLINE IRON', 'SOUTHPOINT ARMS', 'HARBOUR TACTICAL', 'BAYVIEW GUNS'];
const FOOD_NAMES = ['ASHLINE NOODLES', 'HARBOUR GRILL', 'NORTHGATE DINER', 'BAYVIEW TACOS', 'SOUTHPOINT CAFÉ', 'NIGHT OWL DELI'];
const FUEL_NAMES = ['VEYRA FUEL MART', 'HARBOUR PETROL', 'BRIDGEHEAD GAS', 'SOUTHPOINT SHELL', 'WESTMOOR PUMP'];
const PAWN_NAMES = ['DIAMOND ROW JEWELERS', 'BAYSIDE PAWN', 'OLD QUARTER GOLD'];
const GAME_NAMES: Record<string, string[]> = {
  race: ['HARBOUR CIRCUIT', 'BRIDGE SPRINT', 'APEX STREET DRIFT'],
  range: ['REDHOOK RANGE', 'NORTHGATE RANGE', 'HARBOUR TARGETS'],
  arcade: ['NEON PALACE', 'ASHLINE ARCADE', 'SEAFRONT SLOTS']
};

export interface CityWorld {
  seed: number;
  districts: District[];
  land: Uint8Array;
  landCount: number;
  roadWX: number[];
  roadWY: number[];
  blocks: Block[];
  bridges: Bridge[];
  flyovers: Flyover[];
  ponds: PondZone[];
  hauntedHouse: HauntedHouseLayout;
  riverCount: number;
  forestCount: number;
  militaryCrates: MilitaryCrate[];
  supplyCrates: SupplyCrate[];
  beaches: BeachZone[];
  tunnels: TunnelEntrance[];
  hiddenPlaces: HiddenPlace[];
  alienIsland: AlienIslandLayout;
  fortLayout: FortLayout;
  promenades: WaterfrontPath[];
  trafficLights: TrafficLight[];
  pois: Poi[];
  locCell: Record<string, { i: number; j: number }>;
  locPos: Record<string, { x: number; y: number }>;
  locName: Record<string, string>;
  startPos: { x: number; y: number };
  policeBounds: Rect;
  prisonBounds: Rect;
  militaryBounds: Rect;
  militaryRunway: Rect;
  airportBounds: Rect;
  airportRunway: Rect;
  airportFenceWalls: Rect[];
  airportWatchtowers: { x: number; y: number }[];
  roadEdgeV: Uint8Array;
  roadEdgeH: Uint8Array;
  roadGraphReady: boolean;
  curvedRoads: CurvedRoadSegment[];
  walkPaths: WalkPath[];
  forestCamps: ForestCamp[];
  waterFeatures: WaterFeature[];
  denseZones: { id: string; name: string; i0: number; j0: number; cols: number; rows: number }[];
}

export function isLandCell(w: CityWorld, i: number, j: number): boolean {
  return i >= 0 && j >= 0 && i < NX && j < NY && w.land[i * NY + j] === 1;
}

export function roadHalfX(w: CityWorld, c: number): number {
  return (w.roadWX[clamp(c, 0, NX)] ?? 116) / 2;
}

export function roadHalfY(w: CityWorld, r: number): number {
  return (w.roadWY[clamp(r, 0, NY)] ?? 116) / 2;
}

function isWildBlock(w: CityWorld, i: number, j: number): boolean {
  if (i < 0 || i >= NX || j < 0 || j >= NY) return false;
  const bl = w.blocks[i * NY + j];
  return !!(bl && (bl.forest || bl.compound === 'haunted'));
}

// Truly organic, sparse irregular arterial avenues (wide 7-11 block gaps -> ~45% fewer roads & zero zoomed-out grid look!)
const ARTERIAL_V = new Set([9, 17, 26, 36, 46, 55, 66, 77, 88, 94, 105, 115]);
const ARTERIAL_H = new Set([9, 18, 26, 36, 48, 60, 70, 82, 92, 104, 115]);

function isInsideAirportTarmac(w: CityWorld, x: number, y: number): boolean {
  const ab = w.airportBounds;
  if (!ab || ab.w <= 0) return false;
  // Keep north perimeter boulevard open, but zero streets slicing across the tarmac, apron, or runway!
  return x > ab.x + 24 && x < ab.x + ab.w - 24 && y > ab.y + P * 0.85 && y < ab.y + ab.h - 24;
}

export function isInsideSecretAirportZone(w: CityWorld, x: number, y: number): boolean {
  const ab = w.airportBounds;
  if (!ab || ab.w <= 0) return false;
  // South of the public terminal concourse (tarmac, runway, hangars & Hangar 7) is classified high-security airspace!
  return x > ab.x + 24 && x < ab.x + ab.w - 24 && y > ab.y + P * 0.92 && y < ab.y + ab.h - 24;
}

function rawEdgeV(w: CityWorld, c: number, r: number): boolean {
  if (r < 0 || r >= NY || c < 0 || c > NX) return false;
  const x = c * P;
  const y = (r + 0.5) * P;
  if (isBridgePoint(w, x, y)) return true;
  if (isInsideAirportTarmac(w, x, y)) return false;
  if (!isLandCell(w, c - 1, r) || !isLandCell(w, c, r)) return false;
  if (isWildBlock(w, c - 1, r) && isWildBlock(w, c, r)) return false;
  if (ARTERIAL_V.has(c)) {
    if (c !== 94 && c !== 46 && c !== 66 && ((c * 13 + Math.floor(r / 5) * 7) % 7 === 0)) return false;
    return true;
  }
  const seg = Math.floor(r / 3);
  if ((c * 17 + seg * 31) % 31 === 0) return true;
  for (const br of w.bridges) {
    if (br.axis === 'v' && Math.abs(x - (br.x + br.w * 0.5)) < P * 0.8 && Math.abs(y - (br.y + br.h * 0.5)) < br.h * 0.65 + P * 2) {
      return true;
    }
  }
  return false;
}

function rawEdgeH(w: CityWorld, c: number, r: number): boolean {
  if (c < 0 || c >= NX || r < 0 || r > NY) return false;
  const x = (c + 0.5) * P;
  const y = r * P;
  if (isBridgePoint(w, x, y)) return true;
  if (isInsideAirportTarmac(w, x, y)) return false;
  if (!isLandCell(w, c, r - 1) || !isLandCell(w, c, r)) return false;
  const bothWild = isWildBlock(w, c, r - 1) && isWildBlock(w, c, r);
  if (bothWild) {
    for (const br of w.bridges) {
      if (br.axis === 'h' && Math.abs(y - (br.y + br.h * 0.5)) < P * 0.8 && Math.abs(x - (br.x + br.w * 0.5)) < br.w * 0.65 + P * 3) {
        return true;
      }
    }
    return false;
  }
  if (ARTERIAL_H.has(r)) {
    if (r !== 26 && r !== 48 && r !== 70 && r !== 82 && r !== 92 && ((r * 11 + Math.floor(c / 5) * 5) % 7 === 0)) {
      return false;
    }
    return true;
  }
  const seg = Math.floor(c / 3);
  if ((r * 19 + seg * 29) % 31 === 0) return true;
  for (const br of w.bridges) {
    if (br.axis === 'h' && Math.abs(y - (br.y + br.h * 0.5)) < P * 0.8 && Math.abs(x - (br.x + br.w * 0.5)) < br.w * 0.65 + P * 2) {
      return true;
    }
  }
  return false;
}

export function edgeV(w: CityWorld, c: number, r: number): boolean {
  if (r < 0 || r >= NY || c < 0 || c > NX) return false;
  if (w.roadGraphReady) return w.roadEdgeV[c * NY + r] === 1;
  return rawEdgeV(w, c, r);
}

export function edgeH(w: CityWorld, c: number, r: number): boolean {
  if (c < 0 || c >= NX || r < 0 || r > NY) return false;
  if (w.roadGraphReady) return w.roadEdgeH[c * (NY + 1) + r] === 1;
  return rawEdgeH(w, c, r);
}

export function countDeadEndRoadNodes(w: CityWorld): number {
  let deadEnds = 0;
  for (let c = 0; c <= NX; c++) {
    for (let r = 0; r <= NY; r++) {
      let deg = 0;
      if (edgeV(w, c, r - 1)) deg++;
      if (edgeV(w, c, r)) deg++;
      if (edgeH(w, c - 1, r)) deg++;
      if (edgeH(w, c, r)) deg++;
      if (deg === 1) deadEnds++;
    }
  }
  return deadEnds;
}

function finalizeRoadNetworkNoDeadEnds(w: CityWorld) {
  const eV = w.roadEdgeV;
  const eH = w.roadEdgeH;
  eV.fill(0);
  eH.fill(0);

  for (let c = 0; c <= NX; c++) {
    for (let r = 0; r < NY; r++) {
      if (rawEdgeV(w, c, r)) eV[c * NY + r] = 1;
    }
  }
  for (let c = 0; c < NX; c++) {
    for (let r = 0; r <= NY; r++) {
      if (rawEdgeH(w, c, r)) eH[c * (NY + 1) + r] = 1;
    }
  }

  const getV = (c: number, r: number) => (c >= 0 && c <= NX && r >= 0 && r < NY ? eV[c * NY + r] === 1 : false);
  const getH = (c: number, r: number) => (c >= 0 && c < NX && r >= 0 && r <= NY ? eH[c * (NY + 1) + r] === 1 : false);

  // Step 1: Close coastal/staggered arterial ends by connecting to an adjacent inland loop where possible
  const canLandV = (c: number, r: number) =>
    c >= 0 && c <= NX && r >= 0 && r < NY && isLandCell(w, c - 1, r) && isLandCell(w, c, r) && !isInsideAirportTarmac(w, c * P, (r + 0.5) * P);
  const canLandH = (c: number, r: number) =>
    c >= 0 && c < NX && r >= 0 && r <= NY && isLandCell(w, c, r - 1) && isLandCell(w, c, r) && !isInsideAirportTarmac(w, (c + 0.5) * P, r * P);

  // Connect bridge endpoints cleanly onto cross-roads so bridge spans never become dead ends
  for (const br of w.bridges) {
    if (br.axis === 'h') {
      const r = Math.round((br.y + br.h * 0.5) / P);
      const cStart = Math.max(1, Math.floor(br.x / P) - 2);
      const cEnd = Math.min(NX - 1, Math.ceil((br.x + br.w) / P) + 2);
      for (let c = cStart; c <= cEnd; c++) {
        if (canLandH(c, r) || isBridgePoint(w, (c + 0.5) * P, r * P)) eH[c * (NY + 1) + r] = 1;
      }
      // Tie both bridge ends into vertical connectors so degree >= 2
      for (const endC of [cStart, cEnd + 1]) {
        for (let dr = -4; dr <= 4; dr++) {
          if (canLandV(endC, r + dr)) eV[endC * NY + (r + dr)] = 1;
        }
      }
    } else {
      const c = Math.round((br.x + br.w * 0.5) / P);
      const rStart = Math.max(1, Math.floor(br.y / P) - 2);
      const rEnd = Math.min(NY - 1, Math.ceil((br.y + br.h) / P) + 2);
      for (let r = rStart; r <= rEnd; r++) {
        if (canLandV(c, r) || isBridgePoint(w, c * P, (r + 0.5) * P)) eV[c * NY + r] = 1;
      }
      for (const endR of [rStart, rEnd + 1]) {
        for (let dc = -4; dc <= 4; dc++) {
          if (canLandH(c + dc, endR)) eH[(c + dc) * (NY + 1) + endR] = 1;
        }
      }
    }
  }

  // Step 2: Iteratively prune ALL degree-1 dead-end stubs until ZERO dead ends remain anywhere in the city!
  for (let pass = 0; pass < 90; pass++) {
    let changed = false;
    for (let c = 0; c <= NX; c++) {
      for (let r = 0; r <= NY; r++) {
        const hasN = getV(c, r - 1);
        const hasS = getV(c, r);
        const hasW = getH(c - 1, r);
        const hasE = getH(c, r);
        const deg = (hasN ? 1 : 0) + (hasS ? 1 : 0) + (hasW ? 1 : 0) + (hasE ? 1 : 0);
        if (deg === 1) {
          if (hasN) eV[c * NY + (r - 1)] = 0;
          else if (hasS) eV[c * NY + r] = 0;
          else if (hasW) eH[(c - 1) * (NY + 1) + r] = 0;
          else if (hasE) eH[c * (NY + 1) + r] = 0;
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  w.roadGraphReady = true;

  // Step 3: Add smooth sweeping curved scenic boulevards linking arterial loops & bends
  w.curvedRoads = [
    {
      id: 'curve_coastal_crescent',
      name: 'Coastal Crescent Parkway',
      x1: 26 * P,
      y1: 26 * P,
      cx: 17 * P - 160,
      cy: 36 * P,
      x2: 26 * P,
      y2: 48 * P,
      width: 112
    },
    {
      id: 'curve_harbour_bend',
      name: 'Harbour Bend Boulevard',
      x1: 66 * P,
      y1: 48 * P,
      cx: 77 * P + 140,
      cy: 60 * P - 80,
      x2: 66 * P,
      y2: 70 * P,
      width: 118
    },
    {
      id: 'curve_midtown_arc',
      name: 'Veyra Grand Crescent',
      x1: 46 * P,
      y1: 36 * P,
      cx: 55 * P + 130,
      cy: 42 * P,
      x2: 66 * P,
      y2: 48 * P,
      width: 120
    },
    {
      id: 'curve_airport_ring',
      name: 'Airport Perimeter Approach',
      x1: 17 * P,
      y1: 70 * P,
      cx: 26 * P,
      cy: 66 * P - 120,
      x2: 36 * P,
      y2: 70 * P,
      width: 116
    },
    {
      id: 'curve_southpoint_loop',
      name: 'Southpoint Bay Sweep',
      x1: 55 * P,
      y1: 92 * P,
      cx: 66 * P + 120,
      cy: 98 * P + 100,
      x2: 77 * P,
      y2: 92 * P,
      width: 114
    },
    {
      id: 'curve_north_ridge',
      name: 'Northgate Ridge Curve',
      x1: 46 * P,
      y1: 18 * P,
      cx: 60 * P,
      cy: 12 * P - 90,
      x2: 77 * P,
      y2: 18 * P,
      width: 112
    },
    {
      id: 'curve_ironwood_pass',
      name: 'Ironwood Timber Bend',
      x1: 17 * P,
      y1: 18 * P,
      cx: 12 * P - 110,
      cy: 26 * P,
      x2: 17 * P,
      y2: 36 * P,
      width: 102
    },
    {
      id: 'curve_silverbrook_bend',
      name: 'Silverbrook Riverway',
      x1: 36 * P,
      y1: 48 * P,
      cx: 41 * P + 130,
      cy: 55 * P,
      x2: 36 * P,
      y2: 60 * P,
      width: 108
    },
    {
      id: 'curve_eastbank_crescent',
      name: 'Eastbank Marina Curve',
      x1: 88 * P,
      y1: 36 * P,
      cx: 95 * P + 120,
      cy: 48 * P,
      x2: 88 * P,
      y2: 60 * P,
      width: 110
    },
    {
      id: 'curve_westmoor_hill',
      name: 'Westmoor Scenic Hairpin',
      x1: 26 * P,
      y1: 48 * P,
      cx: 21 * P - 110,
      cy: 55 * P,
      x2: 26 * P,
      y2: 60 * P,
      width: 106
    },
    {
      id: 'curve_casino_promenade',
      name: 'Grand Casino Sweep',
      x1: 77 * P,
      y1: 60 * P,
      cx: 85 * P + 90,
      cy: 70 * P,
      x2: 77 * P,
      y2: 82 * P,
      width: 114
    },
    {
      id: 'curve_siren_coast',
      name: 'Siren Bay Coastal Curve',
      x1: 36 * P,
      y1: 82 * P,
      cx: 46 * P,
      cy: 90 * P + 110,
      x2: 55 * P,
      y2: 82 * P,
      width: 108
    }
  ];

  // Step 4: Pedestrian Walk Paths (forest hiking trails, park walkways, river boardwalks, coastal footpaths!)
  w.walkPaths = [];
  const addWalkPath = (id: string, name: string, style: WalkPath['style'], pts: [number, number][], width: number) => {
    w.walkPaths.push({
      id,
      name,
      style,
      points: pts.map(([x, y]) => ({ x, y })),
      width
    });
  };
  // City park & downtown pedestrian promenades near starting area & waterfront
  addWalkPath('wp_mira_park', 'Vale Repairs Park Walk', 'park', [
    [53 * P + 120, 44 * P + 110],
    [54 * P + 210, 44 * P + 240],
    [55 * P - 80, 45 * P + 180],
    [56 * P + 150, 46 * P + 120],
    [57 * P + 220, 47 * P + 200]
  ], 22);
  addWalkPath('wp_midtown_stroll', 'Meridian Cobble Walk', 'park', [
    [47 * P + 160, 38 * P + 140],
    [49 * P + 180, 39 * P + 260],
    [51 * P + 220, 40 * P + 180],
    [53 * P + 140, 42 * P + 210]
  ], 20);
  addWalkPath('wp_silverbrook_boardwalk', 'Silverbrook River Boardwalk', 'boardwalk', [
    [34 * P + 180, 26 * P + 100],
    [35 * P + 240, 34 * P + 160],
    [37 * P + 120, 44 * P + 220],
    [38 * P + 220, 54 * P + 160],
    [39 * P + 140, 64 * P + 180]
  ], 20);
  addWalkPath('wp_siren_beachwalk', 'Siren Bay Coastal Walk', 'coastal', [
    [42 * P + 120, 86 * P + 160],
    [46 * P + 220, 88 * P + 140],
    [51 * P + 160, 89 * P + 190],
    [56 * P + 180, 88 * P + 140],
    [62 * P + 120, 86 * P + 180]
  ], 22);
  addWalkPath('wp_harbour_boardwalk', 'Harbourside Timber Walk', 'boardwalk', [
    [68 * P + 120, 52 * P + 100],
    [71 * P + 180, 56 * P + 200],
    [73 * P + 140, 62 * P + 160],
    [74 * P + 180, 68 * P + 140]
  ], 20);

  // Winding Forest Hiking Trails through forest blocks!
  const forestBlocks = w.blocks.filter((bl) => bl.forest && !bl.water && !bl.compound);
  const campPickStep = Math.max(1, Math.floor(forestBlocks.length / 10));
  w.forestCamps = [];
  for (let idx = 0; idx < forestBlocks.length && w.forestCamps.length < 10; idx += campPickStep) {
    const fb = forestBlocks[idx];
    const cx = fb.x + fb.w * 0.52;
    const cy = fb.y + fb.h * 0.54;
    w.forestCamps.push({
      id: `camp_${w.forestCamps.length + 1}`,
      name: ['Pinecrest Camp', 'Silverbrook Hollow', 'Mossy Trailhead', 'Cedar Overlook', 'Birch Glade', 'Deer Run Camp', 'Whispering Pines', 'Lantern Clearing', 'Old Ranger Post', 'Fern Creek Camp'][w.forestCamps.length] || 'Woodland Camp',
      x: cx,
      y: cy,
      tentAngle: (w.forestCamps.length % 4) * 0.8 - 0.9,
      hasCrate: true,
      crateLooted: false
    });
    // Add a winding dirt footpath branching from each camp!
    addWalkPath(`wp_forest_${w.forestCamps.length}`, `Forest Trail #${w.forestCamps.length}`, 'forest', [
      [cx - 210, cy - 110],
      [cx - 80, cy - 30],
      [cx, cy + 22],
      [cx + 120, cy + 65],
      [cx + 240, cy - 45]
    ], 18);
  }

  // Step 5: Water Travel Landmarks (blinking channel buoys, collectible floating salvage crates, lighthouses, rocky islets, jumping fish rings!)
  w.waterFeatures = [];
  const waterBlocks = w.blocks.filter((bl) => bl.water && !bl.river && bl.i > 4 && bl.i < NX - 5 && bl.j > 4 && bl.j < NY - 5);
  const waterStep = Math.max(1, Math.floor(waterBlocks.length / 42));
  let wfIdx = 0;
  for (let idx = 0; idx < waterBlocks.length && w.waterFeatures.length < 42; idx += waterStep) {
    const wb = waterBlocks[idx];
    const wx = wb.x + wb.w * 0.5;
    const wy = wb.y + wb.h * 0.5;
    // Skip right under bridges
    if (w.bridges.some((br) => wx > br.x - 40 && wx < br.x + br.w + 40 && wy > br.y - 40 && wy < br.y + br.h + 40)) {
      continue;
    }
    const mod = wfIdx % 5;
    if (mod === 0) {
      w.waterFeatures.push({
        id: `wf_buoy_${wfIdx}`,
        kind: 'buoy',
        x: wx,
        y: wy,
        r: 14,
        label: 'Channel Buoy'
      });
    } else if (mod === 1) {
      w.waterFeatures.push({
        id: `wf_salvage_${wfIdx}`,
        kind: 'salvage',
        x: wx,
        y: wy,
        r: 22,
        label: 'Floating Salvage',
        rewardCash: 180 + (wfIdx % 4) * 65,
        collected: false
      });
    } else if (mod === 2) {
      w.waterFeatures.push({
        id: `wf_fish_${wfIdx}`,
        kind: 'fish_ring',
        x: wx,
        y: wy,
        r: 24
      });
    } else if (mod === 3) {
      w.waterFeatures.push({
        id: `wf_islet_${wfIdx}`,
        kind: 'islet',
        x: wx,
        y: wy,
        r: 32
      });
    } else {
      w.waterFeatures.push({
        id: `wf_light_${wfIdx}`,
        kind: 'lighthouse',
        x: wx,
        y: wy,
        r: 30,
        label: 'Harbour Beacon'
      });
    }
    wfIdx++;
  }
}

export function nodeOpen(w: CityWorld, c: number, r: number): boolean {
  return edgeV(w, c, r - 1) || edgeV(w, c, r) || edgeH(w, c - 1, r) || edgeH(w, c, r);
}

export function edgeOpenDir(w: CityWorld, c: number, r: number, dir: number): boolean {
  if (dir === 0) return edgeH(w, c, r);
  if (dir === 2) return edgeH(w, c - 1, r);
  if (dir === 1) return edgeV(w, c, r);
  return edgeV(w, c, r - 1);
}

export function laneOffsetForDir(w: CityWorld, c: number, r: number, dir: number): number {
  const rw = dir === 0 || dir === 2 ? w.roadWY[clamp(r, 0, NY)] ?? 116 : w.roadWX[clamp(c, 0, NX)] ?? 116;
  return clamp(rw * 0.23, 18, 42);
}

export function distAtCell(w: CityWorld, i: number, j: number): District {
  const fx = (i + 0.5) / NX;
  const fy = (j + 0.5) / NY;
  for (let k = w.districts.length - 1; k > 0; k--) {
    const f = w.districts[k].f;
    if (fx >= f[0] && fx <= f[1] && fy >= f[2] && fy <= f[3]) return w.districts[k];
  }
  return w.districts[0];
}

export function getBridgeAt(w: CityWorld, x: number, y: number, pad = 0): Bridge | null {
  for (const br of w.bridges) {
    if (x >= br.x - pad && x <= br.x + br.w + pad && y >= br.y - pad && y <= br.y + br.h + pad) return br;
  }
  return null;
}

export function isBridgePoint(w: CityWorld, x: number, y: number, pad = 0): boolean {
  return getBridgeAt(w, x, y, pad) !== null;
}

export function isOnBridgeApproach(br: Bridge, x: number, y: number, rampLen = 180): boolean {
  if (br.axis === 'h') {
    return x < br.x + rampLen || x > br.x + br.w - rampLen;
  }
  return y < br.y + rampLen || y > br.y + br.h - rampLen;
}

export function getFlyoverAt(w: CityWorld, x: number, y: number, pad = 0): Flyover | null {
  for (const fl of w.flyovers) {
    if (x >= fl.x - pad && x <= fl.x + fl.w + pad && y >= fl.y - pad && y <= fl.y + fl.h + pad) return fl;
  }
  return null;
}

export function isOnFlyoverRamp(fl: Flyover, x: number, y: number): boolean {
  if (fl.axis === 'v') {
    return y < fl.y + fl.rampLen || y > fl.y + fl.h - fl.rampLen;
  }
  return x < fl.x + fl.rampLen || x > fl.x + fl.w - fl.rampLen;
}

/**
 * 2-Way Ramp-Only Elevation & Side-Guardrail Enforcement for Flyovers & Bridges:
 * - Boats ALWAYS stay at water level (elevated = false) and pass UNDERNEATH bridges.
 * - Ground cars/peds can ONLY enter a flyover or bridge via its two start/end ramps;
 *   approaching from the side keeps them UNDERNEATH (elevated = false).
 * - While elevated on a flyover or bridge deck, side guardrails prevent sideways exit mid-span.
 */
export function stepBridgeAndFlyoverElevation(
  w: CityWorld,
  e: { x: number; y: number; elevated?: boolean },
  r: number,
  isBoat: boolean
): { onBridge: Bridge | null; onFlyover: Flyover | null; hitRail: { nx: number; ny: number } | null } {
  if (isBoat) {
    e.elevated = false;
    return { onBridge: null, onFlyover: null, hitRail: null };
  }

  let hitRail: { nx: number; ny: number } | null = null;
  const fo = getFlyoverAt(w, e.x, e.y, r * 0.4);
  const br = getBridgeAt(w, e.x, e.y, r * 0.4);

  if (fo) {
    if (!e.elevated) {
      // Can ONLY climb onto the flyover at its start or end ramp — approaching from the side passes UNDER!
      if (isOnFlyoverRamp(fo, e.x, e.y)) {
        // Ensure entity is inside the ramp mouth (not clipping side barrier)
        const inMouth =
          fo.axis === 'v'
            ? e.x >= fo.x + r && e.x <= fo.x + fo.w - r
            : e.y >= fo.y + r && e.y <= fo.y + fo.h - r;
        if (inMouth) e.elevated = true;
      }
    }
    if (e.elevated) {
      // Solid 2-way side guardrails keep elevated vehicles/peds inside the deck mid-span!
      if (fo.axis === 'v') {
        const minX = fo.x + r + 5;
        const maxX = fo.x + fo.w - r - 5;
        if (e.x < minX) {
          e.x = minX;
          hitRail = { nx: 1, ny: 0 };
        } else if (e.x > maxX) {
          e.x = maxX;
          hitRail = { nx: -1, ny: 0 };
        }
      } else {
        const minY = fo.y + r + 5;
        const maxY = fo.y + fo.h - r - 5;
        if (e.y < minY) {
          e.y = minY;
          hitRail = { nx: 0, ny: 1 };
        } else if (e.y > maxY) {
          e.y = maxY;
          hitRail = { nx: 0, ny: -1 };
        }
      }
      return { onBridge: null, onFlyover: fo, hitRail };
    }
    return { onBridge: null, onFlyover: null, hitRail: null };
  }

  if (br) {
    if (!e.elevated) {
      // Can ONLY enter a bridge from its two land start/end approaches!
      if (isOnBridgeApproach(br, e.x, e.y, 240)) {
        const inMouth =
          br.axis === 'h'
            ? e.y >= br.y + r && e.y <= br.y + br.h - r
            : e.x >= br.x + r && e.x <= br.x + br.w - r;
        if (inMouth) e.elevated = true;
      }
    }
    if (e.elevated) {
      // Solid bridge side guardrails keep 2-way traffic safely on the deck over water!
      if (br.axis === 'h') {
        const minY = br.y + r + 5;
        const maxY = br.y + br.h - r - 5;
        if (e.y < minY) {
          e.y = minY;
          hitRail = { nx: 0, ny: 1 };
        } else if (e.y > maxY) {
          e.y = maxY;
          hitRail = { nx: 0, ny: -1 };
        }
      } else {
        const minX = br.x + r + 5;
        const maxX = br.x + br.w - r - 5;
        if (e.x < minX) {
          e.x = minX;
          hitRail = { nx: 1, ny: 0 };
        } else if (e.x > maxX) {
          e.x = maxX;
          hitRail = { nx: -1, ny: 0 };
        }
      }
      return { onBridge: br, onFlyover: null, hitRail };
    }
    return { onBridge: null, onFlyover: null, hitRail: null };
  }

  // Left both flyover & bridge spans cleanly via an end ramp -> back on ground level!
  e.elevated = false;
  return { onBridge: null, onFlyover: null, hitRail: null };
}

export function isWaterPoint(w: CityWorld, x: number, y: number): boolean {
  const i = Math.floor(x / P);
  const j = Math.floor(y / P);
  if (i < 0 || j < 0 || i >= NX || j >= NY) return true;
  return !isLandCell(w, i, j);
}

export function getTrafficLightState(
  light: TrafficLight,
  time: number
): { ns: 'green' | 'amber' | 'red'; ew: 'green' | 'amber' | 'red' } {
  const cycle = 14.0;
  const t = ((time + light.phaseOffset) % cycle + cycle) % cycle;
  if (t < 5.5) return { ns: 'green', ew: 'red' };
  if (t < 7.0) return { ns: 'amber', ew: 'red' };
  if (t < 12.5) return { ns: 'red', ew: 'green' };
  return { ns: 'red', ew: 'amber' };
}

/** Generate non-rectangular composite footprints (L, T, U, chamfer, or rect) */
function makeNonRectParts(x: number, y: number, w: number, h: number, shape: BuildingShape, rng: () => number): Rect[] {
  if (shape === 'rect' || w < 80 || h < 80) return [{ x, y, w, h }];

  if (shape === 'L') {
    const legW = Math.max(40, w * (0.44 + rng() * 0.14));
    const legH = Math.max(40, h * (0.44 + rng() * 0.14));
    const flipX = rng() < 0.5;
    const flipY = rng() < 0.5;
    if (!flipX && !flipY) {
      return [
        { x, y, w, h: legH },
        { x, y: y + legH - 2, w: legW, h: h - legH + 2 }
      ];
    }
    if (flipX && !flipY) {
      return [
        { x, y, w, h: legH },
        { x: x + w - legW, y: y + legH - 2, w: legW, h: h - legH + 2 }
      ];
    }
    if (!flipX && flipY) {
      return [
        { x, y: y + h - legH, w, h: legH },
        { x, y, w: legW, h: h - legH + 2 }
      ];
    }
    return [
      { x, y: y + h - legH, w, h: legH },
      { x: x + w - legW, y, w: legW, h: h - legH + 2 }
    ];
  }

  if (shape === 'T') {
    const horizontal = rng() < 0.55;
    if (horizontal) {
      const barH = Math.max(42, h * 0.42);
      const stemW = Math.max(48, w * 0.44);
      return [
        { x, y, w, h: barH },
        { x: x + (w - stemW) / 2, y: y + barH - 2, w: stemW, h: h - barH + 2 }
      ];
    }
    const barW = Math.max(42, w * 0.42);
    const stemH = Math.max(48, h * 0.44);
    return [
      { x, y, w: barW, h },
      { x: x + barW - 2, y: y + (h - stemH) / 2, w: w - barW + 2, h: stemH }
    ];
  }

  if (shape === 'U') {
    const wingW = Math.max(36, w * 0.31);
    const spineH = Math.max(40, h * 0.36);
    if (rng() < 0.5) {
      return [
        { x, y, w, h: spineH },
        { x, y: y + spineH - 2, w: wingW, h: h - spineH + 2 },
        { x: x + w - wingW, y: y + spineH - 2, w: wingW, h: h - spineH + 2 }
      ];
    }
    return [
      { x, y: y + h - spineH, w, h: spineH },
      { x, y, w: wingW, h: h - spineH + 2 },
      { x: x + w - wingW, y, w: wingW, h: h - spineH + 2 }
    ];
  }

  if (shape === 'chamfer') {
    const cutX = Math.min(24, w * 0.18);
    const cutY = Math.min(24, h * 0.18);
    return [
      { x: x + cutX, y, w: w - cutX * 2, h },
      { x, y: y + cutY, w, h: h - cutY * 2 }
    ];
  }

  return [{ x, y, w, h }];
}

function makeBuilding(
  x: number,
  y: number,
  w: number,
  h: number,
  d: District,
  rng: () => number,
  forcedShape?: BuildingShape,
  special?: Building['special']
): Building {
  const cols = d.cols.length ? d.cols : ROOF_COLS;
  let col = cols[Math.floor(rng() * cols.length)];
  if (special === 'police') col = '#2a3d66';
  else if (special === 'military' || special === 'armory') col = special === 'armory' ? '#3d4c34' : '#4a5741';
  else if (special === 'bank') col = '#9a8c6c';
  else if (special === 'dealer') col = '#b45309';
  else if (special === 'fuel') col = '#0369a1';

  const canBeComplex = w >= 115 && h >= 115;
  let shape: BuildingShape = forcedShape ?? 'rect';
  if (!forcedShape && canBeComplex) {
    const roll = rng();
    if (roll < 0.34) shape = 'L';
    else if (roll < 0.54) shape = 'U';
    else if (roll < 0.72) shape = 'T';
    else if (roll < 0.86) shape = 'chamfer';
    else shape = 'rect';
  } else if (!forcedShape && w >= 88 && h >= 88 && rng() < 0.45) {
    shape = rng() < 0.65 ? 'L' : 'chamfer';
  }

  const parts = makeNonRectParts(x, y, w, h, shape, rng);
  const hgt =
    special === 'police'
      ? 72
      : special === 'military'
        ? 56
        : special === 'bank'
          ? 86
          : d.tall
            ? 85 + rng() * 115
            : 36 + rng() * 68;

  const props: RoofProp[] = [];
  const mainPart = parts[0];
  if (special === 'police') {
    props.push({
      x: mainPart.x + mainPart.w * 0.25,
      y: mainPart.y + mainPart.h * 0.2,
      w: Math.min(72, mainPart.w * 0.48),
      h: Math.min(72, mainPart.h * 0.55),
      kind: 'helipad'
    });
    props.push({ x: mainPart.x + 14, y: mainPart.y + 14, w: 18, h: 18, kind: 'antenna' });
  } else if (special === 'military') {
    props.push({ x: mainPart.x + 16, y: mainPart.y + 16, w: 28, h: 28, kind: 'antenna' });
    props.push({ x: mainPart.x + mainPart.w - 48, y: mainPart.y + 16, w: 32, h: 22, kind: 'tank' });
  } else {
    const numProps = 2 + Math.floor(rng() * 3);
    for (let k = 0; k < numProps; k++) {
      const p = parts[k % parts.length];
      if (p.w < 46 || p.h < 46) continue;
      const pw = Math.min(p.w - 20, 14 + rng() * 24);
      const ph = Math.min(p.h - 20, 14 + rng() * 22);
      const kindPool: RoofProp['kind'][] = d.tall
        ? ['penthouse', 'skylight', 'hvac', 'antenna']
        : ['hvac', 'skylight', 'tank', 'crate'];
      props.push({
        x: p.x + 10 + rng() * Math.max(1, p.w - pw - 20),
        y: p.y + 10 + rng() * Math.max(1, p.h - ph - 20),
        w: pw,
        h: ph,
        kind: kindPool[Math.floor(rng() * kindPool.length)]
      });
    }
  }

  return {
    x,
    y,
    w,
    h,
    shape,
    parts,
    col,
    wallSouth: shadeHex(col, 0.54),
    wallEast: shadeHex(col, 0.42),
    accent:
      special === 'police'
        ? '#3b82f6'
        : special === 'military' || special === 'armory'
          ? '#84cc16'
          : special === 'bank'
            ? '#eab308'
            : special === 'dealer'
              ? '#f59e0b'
              : special === 'fuel'
                ? '#38bdf8'
                : undefined,
    hgt,
    props,
    name: rng() < 0.14 ? SHOP_SIGNS[Math.floor(rng() * SHOP_SIGNS.length)] : null,
    windows: hgt > 38,
    special
  };
}

export function generateCityWorld(seed: number): CityWorld {
  const s = seed >>> 0;
  const rng = mulberry32(s);
  const rLand = mulberry32((s ^ 0x9e3779b9) >>> 0);
  const rPoi = mulberry32((s ^ 0x85ebca6b) >>> 0);
  const rRoad = mulberry32((s ^ 0xc2b2ae35) >>> 0);
  const parkP = 0.08 + rng() * 0.04;
  const districts = makeDistricts();

  // Randomized Road Widths per Avenue & Street!
  const roadWX: number[] = [];
  const roadWY: number[] = [];
  for (let c = 0; c <= NX; c++) {
    const roll = rRoad();
    if (c === Math.floor(NX * 0.5) || roll < 0.22) roadWX.push(Math.round(150 + rRoad() * 26));
    else if (roll < 0.54) roadWX.push(Math.round(80 + rRoad() * 14));
    else roadWX.push(Math.round(112 + rRoad() * 16));
  }
  for (let r = 0; r <= NY; r++) {
    const roll = rRoad();
    if (r === Math.floor(NY * 0.26) || r === Math.floor(NY * 0.52) || roll < 0.22) {
      roadWY.push(Math.round(150 + rRoad() * 26));
    } else if (roll < 0.54) {
      roadWY.push(Math.round(80 + rRoad() * 14));
    } else {
      roadWY.push(Math.round(112 + rRoad() * 16));
    }
  }

  // Build organic non-square 5x multi-island coastal land mask with winding Silverbrook River!
  const land = new Uint8Array(NX * NY);
  const riverMask = new Uint8Array(NX * NY);
  let riverCount = 0;
  for (let i = 1; i < NX - 1; i++) {
    for (let j = 1; j < NY - 1; j++) {
      if (isInOrganicIsland(i, j)) {
        if (isRiverCell(i, j)) {
          land[i * NY + j] = 0;
          riverMask[i * NY + j] = 1;
          riverCount++;
        } else {
          land[i * NY + j] = 1;
        }
      }
    }
  }

  // Protect bridgehead rows & columns + landmark cells (ZERO bridges to Sector-0 Alien Island or Blackwater Prison!)
  // Includes 7 ocean bridges + 4 scenic River Bridges crossing Silverbrook River!
  const rc26 = riverCenterCol(26);
  const rc48 = riverCenterCol(48);
  const rc72 = riverCenterCol(72);
  const rc92 = riverCenterCol(92);

  const bridgeSpecs: { id: string; name: string; axis: 'h' | 'v'; c0: number; c1: number; r0: number; r1: number }[] = [
    { id: 'br_morrow', name: 'Morrow Fortress Bridge', axis: 'h', c0: 68, c1: 92, r0: 27, r1: 27 },
    { id: 'br_harbour', name: 'Harbourfront Suspension Bridge', axis: 'h', c0: 68, c1: 84, r0: 54, r1: 54 },
    { id: 'br_seafront', name: 'Seafront Casino Causeway', axis: 'h', c0: 66, c1: 81, r0: 86, r1: 86 },
    { id: 'br_westmoor', name: 'Westmoor Arch Bridge', axis: 'h', c0: 21, c1: 31, r0: 32, r1: 32 },
    { id: 'br_redhook', name: 'Redhook Steel Bridge', axis: 'h', c0: 20, c1: 31, r0: 70, r1: 70 },
    { id: 'br_east_north', name: 'Morrow Dam Viaduct', axis: 'v', c0: 94, c1: 94, r0: 15, r1: 40 },
    { id: 'br_key', name: 'Eastbank–Casino Span', axis: 'v', c0: 94, c1: 94, r0: 72, r1: 82 },
    // 4 Scenic Silverbrook River Bridges!
    { id: 'br_river_north', name: 'Timber Valley River Bridge', axis: 'h', c0: rc26 - 1, c1: rc26 + 3, r0: 26, r1: 26 },
    { id: 'br_river_mid', name: 'Silverbrook Stone Bridge', axis: 'h', c0: rc48 - 1, c1: rc48 + 3, r0: 48, r1: 48 },
    { id: 'br_river_valley', name: 'Emerald Gorge Bridge', axis: 'h', c0: rc72 - 1, c1: rc72 + 3, r0: 72, r1: 72 },
    { id: 'br_river_south', name: 'Delta Crossing Bridge', axis: 'h', c0: rc92 - 1, c1: rc92 + 4, r0: 92, r1: 92 }
  ];

  // Ensure bridgeheads are solid land on both ends!
  for (const bs of bridgeSpecs) {
    if (bs.axis === 'h') {
      land[clamp(bs.c0, 1, NX - 2) * NY + bs.r0] = 1;
      land[clamp(bs.c0, 1, NX - 2) * NY + clamp(bs.r0 - 1, 1, NY - 2)] = 1;
      land[clamp(bs.c1, 1, NX - 2) * NY + bs.r0] = 1;
      land[clamp(bs.c1, 1, NX - 2) * NY + clamp(bs.r0 - 1, 1, NY - 2)] = 1;
    } else {
      land[bs.c0 * NY + clamp(bs.r0, 1, NY - 2)] = 1;
      land[clamp(bs.c0 - 1, 1, NX - 2) * NY + clamp(bs.r0, 1, NY - 2)] = 1;
      land[bs.c0 * NY + clamp(bs.r1, 1, NY - 2)] = 1;
      land[clamp(bs.c0 - 1, 1, NX - 2) * NY + clamp(bs.r1, 1, NY - 2)] = 1;
    }
  }

  const protectedCells = new Set<string>();
  for (const d of LOC_DEFS) {
    const ti = Math.floor(d[2] * NX);
    const tj = Math.floor(d[3] * NY);
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) protectedCells.add(`${ti + a}:${tj + b}`);
    }
  }
  for (const bs of bridgeSpecs) {
    for (let c = bs.c0 - 1; c <= bs.c1 + 1; c++) {
      for (let r = bs.r0 - 1; r <= bs.r1 + 1; r++) protectedCells.add(`${c}:${r}`);
    }
  }

  // Dense Building-Only City Quarters (10x10 Downtown Core + 5x5 Old Quarter + 5x5 Redhook Industrial)
  const denseZones = [
    { id: 'downtown_10x10', name: 'Downtown High-Rise Core (10x10)', i0: 44, j0: 34, cols: 10, rows: 10 },
    { id: 'oldq_5x5', name: 'Old Quarter Dense Blocks (5x5)', i0: 39, j0: 54, cols: 5, rows: 5 },
    { id: 'redhook_5x5', name: 'Redhook Industrial Grid (5x5)', i0: 10, j0: 64, cols: 5, rows: 5 }
  ];

  // COLOSSAL 13x10 Fort Morrow 5-Layer Military Superbase (130 full blocks + South Approach Apron!)
  const MIL_I0 = 92;
  const MIL_I1 = 104;
  const MIL_J0 = 5;
  const MIL_J1 = 14;

  // HUGE ISOLATED BOAT-ONLY SECTOR-0 ALIEN ISLAND (10x10 full blocks in deep SE ocean — ZERO bridges!)
  const ALIEN_I0 = 102;
  const ALIEN_I1 = 111;
  const ALIEN_J0 = 106;
  const ALIEN_J1 = 115;

  // EXPANDED 13x7 VEYRA INTERNATIONAL AIRPORT COMPOUND (SW Coastal Peninsula — Clear of Silverbrook River!)
  const AIRPORT_I0 = 15;
  const AIRPORT_I1 = 27;
  const AIRPORT_J0 = 82;
  const AIRPORT_J1 = 88;

  // HIDDEN HAUNTED HOUSE ESTATE deep inside Misty Hollow Woods (NW wilderness!)
  const HAUNTED_I = 14;
  const HAUNTED_J = 16;
  for (let di = -2; di <= 2; di++) {
    for (let dj = -2; dj <= 2; dj++) {
      land[(HAUNTED_I + di) * NY + (HAUNTED_J + dj)] = 1;
      protectedCells.add(`${HAUNTED_I + di}:${HAUNTED_J + dj}`);
    }
  }

  // Guarantee solid land for Airport Peninsula & north approach avenue
  for (let i = AIRPORT_I0 - 1; i <= AIRPORT_I1 + 1; i++) {
    for (let j = AIRPORT_J0 - 1; j <= AIRPORT_J1; j++) {
      if (i >= 1 && i < NX - 1 && j >= 1 && j < NY - 1) {
        land[i * NY + j] = 1;
        riverMask[i * NY + j] = 0;
        protectedCells.add(`${i}:${j}`);
      }
    }
  }

  // Guarantee solid dry land around EVERY freshwater pond so ZERO ponds overlap bay/river water cells (fixes pond push-back bug!)
  const pondSeedCells: [number, number][] = [
    [52, 12],
    [riverCenterCol(40) + 5, 40],
    [18, 26],
    [HAUNTED_I + 1, HAUNTED_J + 1],
    [45, 69],
    [64, 108]
  ];
  for (const [pi, pj] of pondSeedCells) {
    for (let di = -1; di <= 1; di++) {
      for (let dj = -1; dj <= 1; dj++) {
        const ci = clamp(pi + di, 2, NX - 3);
        const cj = clamp(pj + dj, 2, NY - 3);
        land[ci * NY + cj] = 1;
        riverMask[ci * NY + cj] = 0;
        protectedCells.add(`${ci}:${cj}`);
      }
    }
  }

  // Guarantee solid land for dense quarters, Fort Morrow Superbase + South Gate approach row, and Sector-0
  for (const dz of denseZones) {
    for (let i = dz.i0; i < dz.i0 + dz.cols; i++) {
      for (let j = dz.j0; j < dz.j0 + dz.rows; j++) {
        land[i * NY + j] = 1;
        riverMask[i * NY + j] = 0;
        protectedCells.add(`${i}:${j}`);
      }
    }
  }
  for (let i = MIL_I0; i <= MIL_I1; i++) {
    for (let j = MIL_J0; j <= MIL_J1 + 1; j++) {
      land[i * NY + j] = 1;
      protectedCells.add(`${i}:${j}`);
    }
  }
  // Carve wide deep-sea moat around Sector-0 so it is 100% isolated (boat-only!)
  for (let i = ALIEN_I0 - 4; i <= Math.min(NX - 1, ALIEN_I1 + 4); i++) {
    for (let j = ALIEN_J0 - 4; j <= Math.min(NY - 1, ALIEN_J1 + 4); j++) {
      if (i >= 0 && j >= 0 && i < NX && j < NY) {
        land[i * NY + j] = 0;
        protectedCells.add(`${i}:${j}`);
      }
    }
  }
  for (let i = ALIEN_I0; i <= ALIEN_I1; i++) {
    for (let j = ALIEN_J0; j <= ALIEN_J1; j++) {
      land[i * NY + j] = 1;
      protectedCells.add(`${i}:${j}`);
    }
  }

  // Gentle organic coastal erosion on unprotected outer shoreline cells for even more natural coastlines
  for (let i = 2; i < NX - 2; i++) {
    for (let j = 2; j < NY - 2; j++) {
      if (land[i * NY + j] !== 1 || protectedCells.has(`${i}:${j}`)) continue;
      const isEdge =
        !land[(i - 1) * NY + j] || !land[(i + 1) * NY + j] || !land[i * NY + (j - 1)] || !land[i * NY + (j + 1)];
      if (isEdge && rLand() < 0.14) land[i * NY + j] = 0;
    }
  }

  let landCount = 0;
  for (let k = 0; k < land.length; k++) landCount += land[k];

  // Build geometric 2.5D Bridges across navigable ocean channels AND Silverbrook River
  const bridges: Bridge[] = bridgeSpecs.map((bs) => {
    if (bs.axis === 'h') {
      const rw = Math.max(118, roadWY[bs.r0] ?? 120);
      const xStart = bs.c0 * P;
      const xEnd = (bs.c1 + 1) * P;
      return {
        id: bs.id,
        name: bs.name,
        axis: 'h',
        x: xStart,
        y: bs.r0 * P - rw / 2,
        w: xEnd - xStart,
        h: rw
      };
    }
    const rw = Math.max(118, roadWX[bs.c0] ?? 120);
    const yStart = bs.r0 * P;
    const yEnd = (bs.r1 + 1) * P;
    return {
      id: bs.id,
      name: bs.name,
      axis: 'v',
      x: bs.c0 * P - rw / 2,
      y: yStart,
      w: rw,
      h: yEnd - yStart
    };
  });

  // Build 2.5D Elevated Highway Flyovers spanning over major avenues
  const flyovers: Flyover[] = [
    {
      id: 'fl_downtown_ns',
      name: 'Downtown Express Flyover',
      axis: 'v',
      x: 50 * P - 46,
      y: 32 * P + 60,
      w: 92,
      h: 12 * P - 120,
      rampLen: 190
    },
    {
      id: 'fl_crosstown_ew',
      name: 'Crosstown Skyway Flyover',
      axis: 'h',
      x: 42 * P + 60,
      y: 44 * P - 44,
      w: 14 * P - 120,
      h: 88,
      rampLen: 190
    },
    {
      id: 'fl_southpoint_ns',
      name: 'Airport–Southpoint Viaduct',
      axis: 'v',
      x: 52 * P - 44,
      y: 66 * P + 60,
      w: 88,
      h: 12 * P - 120,
      rampLen: 190
    }
  ];

  // Construct Sector-0 Isolated Alien Island Physical Gauntlet & Crystal Maze!
  const ax0 = ALIEN_I0 * P;
  const ay0 = ALIEN_J0 * P;
  const ax1 = (ALIEN_I1 + 1) * P;
  const ay1 = (ALIEN_J1 + 1) * P;
  const aw = ax1 - ax0; // 5000px wide!
  const ah = ay1 - ay0; // 5000px tall!
  const wallT = 64;
  const coveGapY = ay0 + ah * 0.52;
  const coveGapHalf = 145;

  // Perimeter obsidian cliffs completely surround Sector-0 with ONLY ONE OPENING on the West beach!
  const alienPerimeterWalls: Rect[] = [
    { x: ax0 + 72, y: ay0 + 72, w: aw - 144, h: wallT }, // North cliff
    { x: ax0 + 72, y: ay1 - 72 - wallT, w: aw - 144, h: wallT }, // South cliff
    { x: ax1 - 72 - wallT, y: ay0 + 72, w: wallT, h: ah - 144 }, // East cliff
    // West cliff split cleanly leaving ONLY ONE 290px entry opening!
    { x: ax0 + 72, y: ay0 + 72, w: wallT, h: coveGapY - coveGapHalf - (ay0 + 72) },
    { x: ax0 + 72, y: coveGapY + coveGapHalf, w: wallT, h: ay1 - 72 - (coveGapY + coveGapHalf) }
  ];

  // Physical 2.5D Alien Crystal Maze (spans middle belt of Sector-0 between Outer Army & Inner Army)
  const mazeX = ax0 + 1750;
  const mazeY = ay0 + 360;
  const mazeW = 1480;
  const mazeH = ah - 720;
  const alienMazeWalls: Rect[] = [
    { x: mazeX, y: ay0 + 136, w: 54, h: 1120 },
    { x: mazeX, y: ay0 + 1580, w: 54, h: ay1 - 136 - (ay0 + 1580) },
    { x: mazeX + mazeW - 54, y: ay0 + 136, w: 54, h: 3100 },
    { x: mazeX + mazeW - 54, y: ay0 + 3560, w: 54, h: ay1 - 136 - (ay0 + 3560) },
    { x: mazeX + 260, y: mazeY + 280, w: 46, h: 1850 },
    { x: mazeX + 260, y: mazeY + 2420, w: 46, h: 1550 },
    { x: mazeX + 260, y: mazeY + 950, w: 520, h: 46 },
    { x: mazeX + 540, y: mazeY, w: 46, h: 720 },
    { x: mazeX + 540, y: mazeY + 1320, w: 46, h: 1520 },
    { x: mazeX + 540, y: mazeY + 2840, w: 620, h: 46 },
    { x: mazeX + 860, y: mazeY + 420, w: 46, h: 1980 },
    { x: mazeX + 860, y: mazeY + 420, w: 380, h: 46 },
    { x: mazeX + 860, y: mazeY + 2000, w: 560, h: 46 },
    { x: mazeX + 1140, y: mazeY + 860, w: 46, h: 860 },
    { x: mazeX + 1140, y: mazeY + 3220, w: 46, h: 980 },
    { x: mazeX + 260, y: mazeY + 3560, w: 640, h: 46 }
  ];

  const alienIsland: AlienIslandLayout = {
    bounds: { x: ax0, y: ay0, w: aw, h: ah },
    coveEntry: { x: ax0 + 48, y: coveGapY },
    gateGuardCenter: { x: ax0 + 460, y: coveGapY },
    outerArmyCenter: { x: ax0 + 1180, y: ay0 + ah * 0.44 },
    mazeBounds: { x: mazeX, y: mazeY, w: mazeW, h: mazeH },
    mazeWalls: alienMazeWalls,
    innerArmyCenter: { x: ax0 + 3650, y: ay0 + ah * 0.56 },
    citadelDoor: { x: ax0 + 4250, y: ay0 + ah * 0.36 + 210 },
    perimeterWalls: alienPerimeterWalls
  };

  // Construct Fort Morrow 5-Layer Walled Fortress with ONLY ONE South Main Gate & One-Way Security Progression!
  const fx0 = MIL_I0 * P;
  const fy0 = MIL_J0 * P;
  const fx1 = (MIL_I1 + 1) * P;
  const fy1 = (MIL_J1 + 1) * P;
  const fw = fx1 - fx0; // 6500px wide (13 blocks)
  const fh = fy1 - fy0; // 5000px tall (10 blocks)
  const fortWallT = 36;
  const mainGateX = (MIL_I0 + 2) * P; // Aligns cleanly with Morrow Dam Viaduct (c=42)!
  const gateHalf = 112;

  // Outer perimeter reinforced concrete blast walls — ONLY ONE OPENING (South Main Gate)!
  const fortPerimeterWalls: Rect[] = [
    { x: fx0 + 68, y: fy0 + 68, w: fw - 136, h: fortWallT },
    { x: fx0 + 68, y: fy0 + 68, w: fortWallT, h: fh - 136 },
    { x: fx1 - 68 - fortWallT, y: fy0 + 68, w: fortWallT, h: fh - 136 },
    { x: fx0 + 68, y: fy1 - fortWallT, w: Math.max(40, mainGateX - gateHalf - (fx0 + 68)), h: fortWallT },
    { x: mainGateX + gateHalf, y: fy1 - fortWallT, w: Math.max(40, fx1 - 68 - (mainGateX + gateHalf)), h: fortWallT }
  ];

  const makeDividerWithOneGate = (yLine: number, gapCenterX: number): Rect[] => {
    const lx = fx0 + 68 + fortWallT;
    const rx = fx1 - 68 - fortWallT;
    const gh = 110;
    return [
      { x: lx, y: yLine - fortWallT / 2, w: Math.max(40, gapCenterX - gh - lx), h: fortWallT },
      { x: gapCenterX + gh, y: yLine - fortWallT / 2, w: Math.max(40, rx - (gapCenterX + gh)), h: fortWallT }
    ];
  };

  const g12x = (MIL_I0 + 10) * P;
  const g23x = (MIL_I0 + 2) * P;
  const g34x = (MIL_I0 + 10) * P;
  const g45x = (MIL_I0 + 4) * P;

  const fortDividerWalls: Rect[] = [
    ...makeDividerWithOneGate((MIL_J0 + 8) * P, g12x),
    ...makeDividerWithOneGate((MIL_J0 + 6) * P, g23x),
    ...makeDividerWithOneGate((MIL_J0 + 4) * P, g34x),
    ...makeDividerWithOneGate((MIL_J0 + 2) * P, g45x)
  ];

  const fortLayers: FortLayerDef[] = [
    { layer: 1, name: 'LAYER 1 · MAIN GATE & TANKER YARD', bounds: { x: fx0, y: (MIL_J0 + 8) * P, w: fw, h: 2 * P }, gatePos: { x: mainGateX, y: fy1 - 18 } },
    { layer: 2, name: 'LAYER 2 · HEAVY TANK & APC MOTOR POOL', bounds: { x: fx0, y: (MIL_J0 + 6) * P, w: fw, h: 2 * P }, gatePos: { x: g12x, y: (MIL_J0 + 8) * P } },
    { layer: 3, name: 'LAYER 3 · JET RUNWAY & HELIPAD APRON', bounds: { x: fx0, y: (MIL_J0 + 4) * P, w: fw, h: 2 * P }, gatePos: { x: g23x, y: (MIL_J0 + 6) * P } },
    { layer: 4, name: 'LAYER 4 · MISSILE SILOS & GARRISON', bounds: { x: fx0, y: (MIL_J0 + 2) * P, w: fw, h: 2 * P }, gatePos: { x: g34x, y: (MIL_J0 + 4) * P } },
    { layer: 5, name: 'LAYER 5 · COMMAND CORE & BLACK-OPS VAULT', bounds: { x: fx0, y: MIL_J0 * P, w: fw, h: 2 * P }, gatePos: { x: g45x, y: (MIL_J0 + 2) * P } }
  ];

  const fortLayout: FortLayout = {
    bounds: { x: fx0, y: fy0, w: fw, h: fh },
    mainGate: { x: mainGateX, y: fy1 - 18, w: gateHalf * 2 },
    perimeterWalls: fortPerimeterWalls,
    dividerWalls: fortDividerWalls,
    layers: fortLayers,
    tankSpawns: [
      { x: (MIL_I0 + 4) * P + 160, y: (MIL_J0 + 9) * P, a: 0, model: 'tanker' },
      { x: (MIL_I0 + 7) * P + 160, y: (MIL_J0 + 9) * P, a: Math.PI, model: 'tanker' },
      { x: (MIL_I0 + 3) * P, y: (MIL_J0 + 9) * P + 120, a: Math.PI / 2, model: 'miljeep' },
      { x: (MIL_I0 + 3) * P + 140, y: (MIL_J0 + 7) * P, a: 0, model: 'tank' },
      { x: (MIL_I0 + 6) * P + 140, y: (MIL_J0 + 7) * P, a: 0, model: 'tank' },
      { x: (MIL_I0 + 9) * P + 120, y: (MIL_J0 + 7) * P, a: Math.PI, model: 'apc' },
      { x: (MIL_I0 + 5) * P, y: (MIL_J0 + 7) * P + 180, a: 0, model: 'apc' },
      { x: (MIL_I0 + 4) * P, y: (MIL_J0 + 5) * P + 210, a: 0, model: 'tanker' },
      { x: (MIL_I0 + 8) * P, y: (MIL_J0 + 5) * P + 210, a: Math.PI, model: 'tanker' },
      { x: (MIL_I0 + 6) * P, y: (MIL_J0 + 5) * P, a: 0, model: 'miljeep' },
      { x: (MIL_I0 + 7) * P, y: (MIL_J0 + 3) * P, a: Math.PI, model: 'tank' },
      { x: (MIL_I0 + 6) * P, y: (MIL_J0 + 1) * P + 160, a: Math.PI / 2, model: 'tank' }
    ]
  };

  const locCell: Record<string, { i: number; j: number }> = {};
  const locPos: Record<string, { x: number; y: number }> = {};
  const locName: Record<string, string> = {};
  const taken = new Set<string>();

  for (const d of LOC_DEFS) {
    if (d[0] === 'military') {
      locCell[d[0]] = { i: MIL_I0 + 9, j: MIL_J0 + 1 };
      locName[d[0]] = d[1];
      taken.add(`${MIL_I0 + 9}:${MIL_J0 + 1}`);
      continue;
    }
    if (d[0] === 'military_armory') {
      locCell[d[0]] = { i: MIL_I0 + 3, j: MIL_J0 + 1 };
      locName[d[0]] = d[1];
      taken.add(`${MIL_I0 + 3}:${MIL_J0 + 1}`);
      continue;
    }
    if (d[0] === 'airport') {
      locCell[d[0]] = { i: AIRPORT_I0 + 5, j: AIRPORT_J0 };
      locName[d[0]] = d[1];
      taken.add(`${AIRPORT_I0 + 5}:${AIRPORT_J0}`);
      continue;
    }
    if (d[0] === 'player_garage') {
      const mi = Math.floor(0.34 * NX);
      const mj = Math.floor(0.50 * NY);
      locCell[d[0]] = { i: mi - 1, j: mj };
      locName[d[0]] = d[1];
      taken.add(`${mi - 1}:${mj}`);
      continue;
    }
    const ti = Math.floor(d[2] * NX);
    const tj = Math.floor(d[3] * NY);
    let found: { i: number; j: number } | null = null;
    for (let rad = 0; rad < 14 && !found; rad++) {
      for (let di = -rad; di <= rad && !found; di++) {
        for (let dj = -rad; dj <= rad; dj++) {
          if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
          const i = ti + di;
          const j = tj + dj;
          const inMilBase = i >= MIL_I0 && i <= MIL_I1 && j >= MIL_J0 && j <= MIL_J1;
          const inAlien = i >= ALIEN_I0 && i <= ALIEN_I1 && j >= ALIEN_J0 && j <= ALIEN_J1;
          const inAir = i >= AIRPORT_I0 && i <= AIRPORT_I1 && j >= AIRPORT_J0 && j <= AIRPORT_J1;
          if (i >= 0 && j >= 0 && i < NX && j < NY && land[i * NY + j] === 1 && !taken.has(`${i}:${j}`) && !inMilBase && !inAlien && !inAir) {
            found = { i, j };
            break;
          }
        }
      }
    }
    if (!found) found = { i: clamp(ti, 1, NX - 2), j: clamp(tj, 1, NY - 2) };
    taken.add(`${found.i}:${found.j}`);
    locCell[d[0]] = found;
    locName[d[0]] = d[1];
  }

  // Layer 3 Airfield Jet Runway spanning 11 full blocks cleanly inside Layer 3!
  const militaryRunway: Rect = {
    x: (MIL_I0 + 1) * P + 30,
    y: (MIL_J0 + 4) * P + 46,
    w: 11 * P - 60,
    h: P - 92
  };

  // MASSIVE, BUG-FREE Veyra International Airport Compound & Runway (11x6 full blocks!)
  const airportBounds: Rect = {
    x: AIRPORT_I0 * P,
    y: AIRPORT_J0 * P,
    w: (AIRPORT_I1 - AIRPORT_I0 + 1) * P,
    h: (AIRPORT_J1 - AIRPORT_J0 + 1) * P
  };
  const airportRunway: Rect = {
    x: AIRPORT_I0 * P + 130,
    y: (AIRPORT_J0 + 3) * P + 34,
    w: (AIRPORT_I1 - AIRPORT_I0 + 1) * P - 260,
    h: Math.round(P * 1.18)
  };

  // Blackwater Penitentiary Island Restricted Bounds
  const prisonCell = locCell.prison;
  const prisonBounds: Rect = {
    x: (prisonCell.i - 2) * P,
    y: (prisonCell.j - 2) * P,
    w: 5 * P,
    h: 5 * P
  };

  // 6 Scenic Freshwater Ponds nestled cleanly in centered dry-land clearings (ZERO overlap with buildings or bay water!)
  const hauntedCenterX = (HAUNTED_I + 0.5) * P;
  const hauntedCenterY = (HAUNTED_J + 0.5) * P;
  const ponds: PondZone[] = [
    { id: 'pond_emerald', name: 'Emerald Pines Pond', x: 52 * P + 240, y: 12 * P + 240, rx: 145, ry: 105 },
    { id: 'pond_willow', name: 'Willow River Pond', x: (riverCenterCol(40) + 5) * P + 240, y: 40 * P + 240, rx: 135, ry: 95 },
    { id: 'pond_ironwood', name: 'Ironwood Mirror Pond', x: 18 * P + 240, y: 26 * P + 240, rx: 140, ry: 98 },
    { id: 'pond_haunted', name: 'Misty Hollow Pond', x: (HAUNTED_I + 1) * P + 240, y: (HAUNTED_J + 1) * P + 240, rx: 128, ry: 92, haunted: true },
    { id: 'pond_ashline', name: 'Ashline Swan Pond', x: 45 * P + 240, y: 69 * P + 240, rx: 120, ry: 88 },
    { id: 'pond_south', name: 'Southpoint Reed Pond', x: 64 * P + 240, y: 108 * P + 240, rx: 138, ry: 96 }
  ];

  const hauntedHouse: HauntedHouseLayout = {
    bounds: { x: (HAUNTED_I - 1) * P, y: (HAUNTED_J - 1) * P, w: 3 * P, h: 3 * P },
    manorRect: { x: HAUNTED_I * P + 80, y: HAUNTED_J * P + 70, w: 340, h: 250 },
    door: { x: HAUNTED_I * P + 250, y: HAUNTED_J * P + 332 },
    pondPos: { x: (HAUNTED_I + 1) * P + 240, y: (HAUNTED_J + 1) * P + 240 },
    discovered: false
  };

  const world: CityWorld = {
    seed: s,
    districts,
    land,
    landCount,
    roadWX,
    roadWY,
    blocks: new Array(NX * NY),
    bridges,
    flyovers,
    ponds,
    hauntedHouse,
    riverCount,
    forestCount: 0,
    militaryCrates: [],
    supplyCrates: [],
    beaches: [],
    tunnels: [],
    hiddenPlaces: [],
    alienIsland,
    fortLayout,
    promenades: [],
    trafficLights: [],
    pois: [],
    locCell,
    locPos,
    locName,
    startPos: { x: 0, y: 0 },
    policeBounds: { x: 0, y: 0, w: 0, h: 0 },
    prisonBounds,
    militaryBounds: {
      x: MIL_I0 * P - 18,
      y: MIL_J0 * P - 18,
      w: (MIL_I1 - MIL_I0 + 1) * P + 36,
      h: (MIL_J1 - MIL_J0 + 1) * P + 36
    },
    militaryRunway,
    airportBounds,
    airportRunway,
    airportFenceWalls: [
      // High-security perimeter around tarmac & runway with guarded North checkpoint opening at terminal!
      { x: airportBounds.x + 8, y: airportBounds.y + P * 0.88, w: airportBounds.w * 0.42, h: 14 },
      { x: airportBounds.x + airportBounds.w * 0.56, y: airportBounds.y + P * 0.88, w: airportBounds.w * 0.44 - 8, h: 14 },
      { x: airportBounds.x + 8, y: airportBounds.y + P * 0.88, w: 14, h: airportBounds.h - P * 0.88 - 8 },
      { x: airportBounds.x + airportBounds.w - 22, y: airportBounds.y + P * 0.88, w: 14, h: airportBounds.h - P * 0.88 - 8 },
      { x: airportBounds.x + 8, y: airportBounds.y + airportBounds.h - 22, w: airportBounds.w - 16, h: 14 }
    ],
    airportWatchtowers: [
      { x: airportBounds.x + 58, y: airportBounds.y + P * 1.05 },
      { x: airportBounds.x + airportBounds.w - 58, y: airportBounds.y + P * 1.05 },
      { x: airportBounds.x + 58, y: airportBounds.y + airportBounds.h - 58 },
      { x: airportBounds.x + airportBounds.w - 58, y: airportBounds.y + airportBounds.h - 58 }
    ],
    roadEdgeV: new Uint8Array((NX + 1) * NY),
    roadEdgeH: new Uint8Array(NX * (NY + 1)),
    roadGraphReady: false,
    curvedRoads: [],
    walkPaths: [],
    forestCamps: [],
    waterFeatures: [],
    denseZones
  };

  const nopark = new Set<string>();
  const denseBuildingCells = new Set<string>();
  for (const dz of denseZones) {
    for (let i = dz.i0; i < dz.i0 + dz.cols; i++) {
      for (let j = dz.j0; j < dz.j0 + dz.rows; j++) {
        nopark.add(`${i}:${j}`);
        denseBuildingCells.add(`${i}:${j}`);
      }
    }
  }
  for (let i = MIL_I0; i <= MIL_I1; i++) {
    for (let j = MIL_J0; j <= MIL_J1; j++) nopark.add(`${i}:${j}`);
  }
  for (let i = ALIEN_I0; i <= ALIEN_I1; i++) {
    for (let j = ALIEN_J0; j <= ALIEN_J1; j++) nopark.add(`${i}:${j}`);
  }
  for (const k in locCell) {
    for (let a = -1; a <= 1; a++) {
      for (let b = -1; b <= 1; b++) nopark.add(`${locCell[k].i + a}:${locCell[k].j + b}`);
    }
  }

  const policeKey = `${locCell.police.i}:${locCell.police.j}`;
  const militaryHqKey = `${locCell.military.i}:${locCell.military.j}`;
  const militaryArmoryKey = `${locCell.military_armory.i}:${locCell.military_armory.j}`;
  const prisonKey = `${locCell.prison.i}:${locCell.prison.j}`;

  for (let i = 0; i < NX; i++) {
    for (let j = 0; j < NY; j++) {
      const hasLandW = isLandCell(world, i - 1, j);
      const hasLandE = isLandCell(world, i + 1, j);
      const hasLandN = isLandCell(world, i, j - 1);
      const hasLandS = isLandCell(world, i, j + 1);

      // IMPORTANT: Roads ONLY exist between two land blocks — coastal edges stop at the beach, NEVER touching water!
      const x0 = i * P + (hasLandW ? roadWX[i] / 2 : 0);
      const x1 = (i + 1) * P - (hasLandE ? roadWX[i + 1] / 2 : 0);
      const y0 = j * P + (hasLandN ? roadWY[j] / 2 : 0);
      const y1 = (j + 1) * P - (hasLandS ? roadWY[j + 1] / 2 : 0);
      const bw = x1 - x0;
      const bh = y1 - y0;
      const d = distAtCell(world, i, j);

      const isAlienCell = i >= ALIEN_I0 && i <= ALIEN_I1 && j >= ALIEN_J0 && j <= ALIEN_J1;

      const bl: Block = {
        i,
        j,
        x: x0,
        y: y0,
        w: bw,
        h: bh,
        park: false,
        water: false,
        bs: [],
        trees: [],
        d,
        alienIsland: isAlienCell
      };

      if (!isLandCell(world, i, j)) {
        bl.water = true;
        bl.river = riverMask[i * NY + j] === 1;
        bl.bs.push({
          x: i * P,
          y: j * P,
          w: P,
          h: P,
          shape: 'rect',
          parts: [{ x: i * P, y: j * P, w: P, h: P }],
          col: bl.river ? '#145870' : '#123852',
          wallSouth: bl.river ? '#145870' : '#123852',
          wallEast: bl.river ? '#145870' : '#123852',
          hgt: 0,
          props: [],
          name: null,
          water: true,
          windows: false
        });
        world.blocks[i * NY + j] = bl;
        continue;
      }

      // Continuous Land Buffer + Golden Sand Beaches BEFORE water on EVERY shoreline edge!
      // Beach strips span the FULL cell width (i*P .. (i+1)*P) so inland roads NEVER touch water anywhere!
      const beachW = COAST_BEACH_W;
      const landPad = COAST_LAND_PAD;
      const padN = !hasLandN ? COAST_BUFFER : 0;
      const padS = !hasLandS ? COAST_BUFFER : 0;
      const padW = !hasLandW ? COAST_BUFFER : 0;
      const padE = !hasLandE ? COAST_BUFFER : 0;

      const cellX0 = i * P;
      const cellY0 = j * P;
      if (padN) {
        world.beaches.push({ x: cellX0, y: cellY0, w: P, h: beachW, side: 'n', alien: isAlienCell });
        if (!isAlienCell) world.promenades.push({ x: cellX0, y: cellY0 + beachW, w: P, h: landPad, side: 'n' });
      }
      if (padS) {
        world.beaches.push({ x: cellX0, y: cellY0 + P - beachW, w: P, h: beachW, side: 's', alien: isAlienCell });
        if (!isAlienCell) world.promenades.push({ x: cellX0, y: cellY0 + P - COAST_BUFFER, w: P, h: landPad, side: 's' });
      }
      if (padW) {
        world.beaches.push({ x: cellX0, y: cellY0, w: beachW, h: P, side: 'w', alien: isAlienCell });
        if (!isAlienCell) world.promenades.push({ x: cellX0 + beachW, y: cellY0, w: landPad, h: P, side: 'w' });
      }
      if (padE) {
        world.beaches.push({ x: cellX0 + P - beachW, y: cellY0, w: beachW, h: P, side: 'e', alien: isAlienCell });
        if (!isAlienCell) world.promenades.push({ x: cellX0 + P - COAST_BUFFER, y: cellY0, w: landPad, h: P, side: 'e' });
      }

      d.cx += x0 + bw / 2;
      d.cy += y0 + bh / 2;
      d.n++;

      const key = `${i}:${j}`;
      const isInMilBase = i >= MIL_I0 && i <= MIL_I1 && j >= MIL_J0 && j <= MIL_J1;
      const isInAirport = i >= AIRPORT_I0 && i <= AIRPORT_I1 && j >= AIRPORT_J0 && j <= AIRPORT_J1;
      const isDenseZone = denseBuildingCells.has(key);

      if (isAlienCell) {
        bl.compound = 'alien';
        // Place the imposing 5-Floor Alien Citadel House in the NE sanctuary of Sector-0!
        if (i === ALIEN_I0 + 8 && j === ALIEN_J0 + 3) {
          const cb = makeBuilding(ax0 + 4060, ay0 + ah * 0.36 - 160, 380, 350, d, rng, 'chamfer', 'alien_citadel');
          cb.col = '#162538';
          cb.wallSouth = '#0c1829';
          cb.wallEast = '#091220';
          cb.accent = '#22d3ee';
          cb.hgt = 220;
          cb.windows = true;
          cb.name = 'ALIEN CITADEL (5 FLOORS)';
          cb.interiorId = 'alien_citadel_f1';
          cb.door = { x: alienIsland.citadelDoor.x, y: alienIsland.citadelDoor.y - 20, side: 's' };
          bl.bs.push(cb);
        }
      } else if (isInAirport) {
        // VEYRA INTERNATIONAL AIRPORT — 100% open tarmac, taxiway, apron & huge runway (ZERO stray buildings or trees!)
        bl.compound = 'airport';
        const ai = i - AIRPORT_I0;
        const aj = j - AIRPORT_J0;
        if (aj === 0) {
          if (ai === 2) {
            const h1 = makeBuilding(x0 + 20, y0 + 26, Math.max(120, bw - 40), Math.max(90, bh * 0.56), d, rng, 'rect', 'airport');
            h1.col = '#475569';
            h1.wallSouth = '#293548';
            h1.wallEast = '#1e293b';
            h1.accent = '#38bdf8';
            h1.hgt = 66;
            h1.name = 'CARGO HANGAR WEST';
            bl.bs.push(h1);
          } else if (ai === 3) {
            const atc = makeBuilding(x0 + bw * 0.32, y0 + 24, 118, 118, d, rng, 'chamfer', 'airport');
            atc.col = '#334155';
            atc.wallSouth = '#1e293b';
            atc.wallEast = '#0f172a';
            atc.accent = '#06b6d4';
            atc.hgt = 148;
            atc.windows = true;
            atc.name = 'VEYRA ATC TOWER';
            bl.bs.push(atc);
          } else if (ai === 8) {
            const h2 = makeBuilding(x0 + 20, y0 + 26, Math.max(120, bw - 40), Math.max(90, bh * 0.56), d, rng, 'rect', 'airport');
            h2.col = '#334155';
            h2.wallSouth = '#1e293b';
            h2.wallEast = '#0f172a';
            h2.accent = '#f43f5e';
            h2.hgt = 74;
            h2.name = 'HANGAR 7 · CLASSIFIED';
            bl.bs.push(h2);
          }
        }
      } else if (key === policeKey) {
        bl.compound = 'police';
        const ins = 20;
        const b = makeBuilding(x0 + ins + padW, y0 + ins + padN, Math.max(80, bw - ins * 2 - padW - padE), Math.max(80, (bh - padN - padS) * 0.62), d, rng, 'U', 'police');
        b.name = 'VPD CENTRAL HQ';
        b.interiorId = 'police';
        b.door = { x: b.x + b.w * 0.5, y: b.y + b.h, side: 's' };
        bl.bs.push(b);
        world.policeBounds = { x: x0 - 30, y: y0 - 30, w: bw + 60, h: bh + 60 };
      } else if (key === prisonKey) {
        bl.compound = 'prison';
        const ins = 18;
        const b = makeBuilding(x0 + ins + padW, y0 + ins + padN, Math.max(80, bw - ins * 2 - padW - padE), Math.max(80, (bh - padN - padS) * 0.66), d, rng, 'U', 'prison');
        b.col = '#3f4959';
        b.wallSouth = '#252c36';
        b.wallEast = '#1b2029';
        b.accent = '#94a3b8';
        b.name = 'BLACKWATER PENITENTIARY';
        b.interiorId = 'prison';
        b.door = { x: b.x + b.w * 0.5, y: b.y + b.h, side: 's' };
        bl.bs.push(b);
      } else if (isInMilBase) {
        bl.compound = 'military';
        const ins = 22;
        const innerX = x0 + ins + padW;
        const innerY = y0 + ins + padN;
        const innerW = Math.max(70, bw - ins * 2 - padW - padE);
        const innerH = Math.max(70, bh - ins * 2 - padN - padS);
        const ri = i - MIL_I0;
        const rj = j - MIL_J0;

        if (key === militaryHqKey) {
          const hq = makeBuilding(innerX, innerY, innerW, innerH * 0.64, d, rng, 'T', 'military');
          hq.name = 'FORT MORROW HQ (L5)';
          hq.hgt = 92;
          hq.interiorId = 'military';
          hq.door = { x: hq.x + hq.w * 0.5, y: hq.y + hq.h, side: 's' };
          bl.bs.push(hq);
        } else if (key === militaryArmoryKey) {
          const arm = makeBuilding(innerX, innerY, innerW, innerH * 0.64, d, rng, 'U', 'armory');
          arm.name = 'BLACK-OPS VAULT (L5)';
          arm.hgt = 78;
          arm.interiorId = 'military_armory';
          arm.door = { x: arm.x + arm.w * 0.5, y: arm.y + arm.h, side: 's' };
          bl.bs.push(arm);
        } else if (rj === 4 && ri >= 1 && ri <= 11) {
          // Layer 3 Open 11-block Airfield Jet Runway strip — ZERO buildings blocking runway!
        } else if ((ri === 5 || ri === 6) && rj === 5) {
          if (ri === 5) {
            const tower = makeBuilding(innerX + innerW - 84, innerY, 74, 74, d, rng, 'chamfer', 'military');
            tower.name = 'AIRFIELD ATC';
            tower.hgt = 115;
            bl.bs.push(tower);
          }
        } else if (rj === 8 && (ri === 1 || ri === 2 || ri === 9 || ri === 10)) {
          // Keep Layer 1 Main Gate & Layer 1->2 choke wide open!
        } else if (rj === 6 && (ri === 1 || ri === 2 || ri === 9 || ri === 10)) {
          // Keep Layer 2 Tank Yard & Layer 2->3 choke wide open!
        } else if (rj === 2 && (ri === 3 || ri === 4 || ri === 9 || ri === 10)) {
          // Keep Layer 4->5 Command Gate wide open!
        } else if (rj === 5 && (ri === 2 || ri === 3 || ri === 8 || ri === 9)) {
          const hang = makeBuilding(innerX, innerY + innerH * 0.25, innerW, innerH * 0.56, d, rng, 'rect', 'military');
          hang.name = ri === 3 ? 'JET HANGAR 1' : ri === 8 ? 'JET HANGAR 2' : null;
          hang.hgt = 58;
          bl.bs.push(hang);
        } else if (rj === 3 && (ri === 5 || ri === 7 || ri === 9)) {
          const dep = makeBuilding(innerX + innerW * 0.14, innerY, innerW * 0.72, innerH * 0.58, d, rng, 'L', 'armory');
          dep.name = ri === 5 ? 'ORDNANCE YARD' : ri === 7 ? 'MISSILE SILO A' : 'RADAR BUNKER';
          dep.hgt = 68;
          bl.bs.push(dep);
        } else if (rj === 7 && (ri === 4 || ri === 7)) {
          const mp = makeBuilding(innerX, innerY, innerW * 0.76, innerH * 0.46, d, rng, 'rect', 'military');
          mp.name = ri === 4 ? 'TANK MOTOR POOL' : 'APC DEPOT';
          mp.hgt = 54;
          bl.bs.push(mp);
        } else if (rj === 9 && ri === 3) {
          const gh = makeBuilding(innerX, innerY, innerW * 0.68, innerH * 0.5, d, rng, 'chamfer', 'military');
          gh.name = 'SOUTH GATE CHECKPOINT';
          gh.hgt = 62;
          bl.bs.push(gh);
        } else if (rj === 9 && ri === 8) {
          const tf = makeBuilding(innerX, innerY, innerW * 0.72, innerH * 0.5, d, rng, 'rect', 'military');
          tf.name = 'JP-8 TANKER FARM';
          tf.hgt = 52;
          bl.bs.push(tf);
        } else if ((i + j) % 3 === 0 && i > MIL_I0 && i < MIL_I1 && j > MIL_J0 && j < MIL_J1) {
          const sup = makeBuilding(innerX, innerY, innerW * 0.56, innerH * 0.46, d, rng, 'chamfer', 'military');
          sup.hgt = 54;
          bl.bs.push(sup);
        }
      } else if (i === HAUNTED_I && j === HAUNTED_J) {
        // HIDDEN HAUNTED HOUSE ESTATE — Gothic Victorian Blackwood Hollow Manor surrounded by dead gnarly trees!
        bl.compound = 'haunted';
        bl.forest = true;
        world.forestCount++;
        const mr = hauntedHouse.manorRect;
        const manor = makeBuilding(mr.x, mr.y, mr.w, mr.h, d, rng, 'U', 'haunted');
        manor.col = '#2a2433';
        manor.wallSouth = '#1b1624';
        manor.wallEast = '#14101c';
        manor.accent = '#a855f7';
        manor.hgt = 112;
        manor.windows = true;
        manor.name = null; // Stays spooky & unlabeled on rooftops until approached!
        manor.interiorId = 'haunted_house';
        manor.door = { x: hauntedHouse.door.x, y: mr.y + mr.h, side: 's' };
        bl.bs.push(manor);
        // Gnarled dead trees framing the haunted yard
        bl.trees.push(
          { x: x0 + 42, y: y0 + 52, r: 19, tone: 0.2, kind: 'dead' },
          { x: x1 - 44, y: y0 + 58, r: 21, tone: 0.8, kind: 'dead' },
          { x: x0 + 48, y: y1 - 54, r: 18, tone: 0.4, kind: 'dead' },
          { x: x1 - 50, y: y1 - 48, r: 20, tone: 0.6, kind: 'dead' }
        );
      } else if (
        Math.abs(i - HAUNTED_I) <= 1 &&
        Math.abs(j - HAUNTED_J) <= 1
      ) {
        // Misty Hollow surrounding haunted woods (dense pines & dead trees, zero modern buildings!)
        bl.forest = true;
        bl.park = true;
        world.forestCount++;
        const nearPond = ponds.some((pd) => Math.hypot(pd.x - (x0 + bw / 2), pd.y - (y0 + bh / 2)) < 260);
        const tCount = nearPond ? 7 : 12;
        for (let t = 0; t < tCount; t++) {
          const tx = x0 + padW + 30 + rng() * Math.max(20, bw - padW - padE - 60);
          const ty = y0 + padN + 30 + rng() * Math.max(20, bh - padN - padS - 60);
          if (ponds.some((pd) => ((tx - pd.x) / (pd.rx + 28)) ** 2 + ((ty - pd.y) / (pd.ry + 28)) ** 2 < 1)) continue;
          bl.trees.push({ x: tx, y: ty, r: 15 + rng() * 11, tone: rng(), kind: rng() < 0.42 ? 'dead' : 'pine' });
        }
      } else if (
        (isForestRegion(i, j) && !nopark.has(key)) ||
        ponds.some((pd) => pd.x >= i * P && pd.x < (i + 1) * P && pd.y >= j * P && pd.y < (j + 1) * P)
      ) {
        // Lush 2.5D Pine & Oak Forest / Scenic Pond Clearing!
        bl.forest = true;
        bl.park = true;
        world.forestCount++;
        const hasPond = ponds.some((pd) => Math.hypot(pd.x - (x0 + bw / 2), pd.y - (y0 + bh / 2)) < 260);
        const tCount = hasPond ? 6 : 10 + Math.floor(rng() * 6);
        for (let t = 0; t < tCount; t++) {
          const tx = x0 + padW + 26 + rng() * Math.max(20, bw - padW - padE - 52);
          const ty = y0 + padN + 26 + rng() * Math.max(20, bh - padN - padS - 52);
          if (ponds.some((pd) => ((tx - pd.x) / (pd.rx + 26)) ** 2 + ((ty - pd.y) / (pd.ry + 26)) ** 2 < 1)) continue;
          bl.trees.push({
            x: tx,
            y: ty,
            r: 15 + rng() * 12,
            tone: rng(),
            kind: rng() < 0.68 ? 'pine' : 'oak'
          });
        }
      } else if (rng() < parkP && !nopark.has(key)) {
        bl.park = true;
        const tCount = 7 + Math.floor(rng() * 5);
        for (let t = 0; t < tCount; t++) {
          bl.trees.push({
            x: x0 + padW + 34 + rng() * Math.max(20, bw - padW - padE - 68),
            y: y0 + padN + 34 + rng() * Math.max(20, bh - padN - padS - 68),
            r: 14 + rng() * 10,
            tone: rng(),
            kind: rng() < 0.35 ? 'pine' : 'oak'
          });
        }
      } else {
        const insW = (isDenseZone ? 10 : 16) + padW;
        const insE = (isDenseZone ? 10 : 16) + padE;
        const insN = (isDenseZone ? 10 : 16) + padN;
        const insS = (isDenseZone ? 10 : 16) + padS;
        const ax = x0 + insW;
        const ay = y0 + insN;
        const aw2 = Math.max(58, bw - insW - insE);
        const ah2 = Math.max(58, bh - insN - insS);
        const gap = isDenseZone ? 10 : 14;
        const layout = rng();

        const pushDenseAware = (bx: number, by: number, w2: number, h2: number) => {
          // Never place a building overlapping any pond ellipse (+ safety margin)
          const bcx = bx + w2 * 0.5;
          const bcy = by + h2 * 0.5;
          if (ponds.some((pd) => ((bcx - pd.x) / (pd.rx + w2 * 0.5 + 48)) ** 2 + ((bcy - pd.y) / (pd.ry + h2 * 0.5 + 48)) ** 2 < 1)) {
            return;
          }
          const bld = makeBuilding(bx, by, w2, h2, d, rng);
          if (i >= 13 && i <= 22 && j >= 12 && j <= 21) {
            bld.hgt = Math.max(bld.hgt, 78 + rng() * 98);
            bld.windows = true;
          }
          bl.bs.push(bld);
        };

        if (isDenseZone && layout >= 0.62) {
          const qw = (aw2 - gap) / 2;
          const qh = (ah2 - gap) / 2;
          pushDenseAware(ax, ay, qw, qh);
          pushDenseAware(ax + qw + gap, ay, qw, qh);
          pushDenseAware(ax, ay + qh + gap, qw, qh);
          pushDenseAware(ax + qw + gap, ay + qh + gap, qw, qh);
        } else if (layout < 0.32) {
          pushDenseAware(ax, ay, aw2, ah2);
        } else if (layout < 0.58) {
          const w1 = (aw2 - gap) * (0.45 + rng() * 0.14);
          const w2 = aw2 - gap - w1;
          pushDenseAware(ax, ay, w1, ah2);
          pushDenseAware(ax + w1 + gap, ay, w2, ah2);
        } else if (layout < 0.82) {
          const h1 = (ah2 - gap) * (0.45 + rng() * 0.14);
          const h2 = ah2 - gap - h1;
          pushDenseAware(ax, ay, aw2, h1);
          pushDenseAware(ax, ay + h1 + gap, aw2, h2);
        } else {
          const qw = (aw2 - gap) / 2;
          const qh = (ah2 - gap) / 2;
          pushDenseAware(ax, ay, qw, qh);
          pushDenseAware(ax + qw + gap, ay, qw, qh);
          pushDenseAware(ax, ay + qh + gap, qw, qh);
          if (!isDenseZone && rng() < 0.55) {
            bl.trees.push({
              x: ax + qw + gap + qw * 0.5,
              y: ay + qh + gap + qh * 0.5,
              r: 17,
              tone: rng()
            });
          } else {
            pushDenseAware(ax + qw + gap, ay + qh + gap, qw, qh);
          }
        }
        if (!isDenseZone && !padW && rng() < 0.24) {
          bl.trees.push({ x: x0 + 9, y: y0 + bh * 0.25, r: 10, tone: rng() });
        }
        if (!isDenseZone && !padE && rng() < 0.24) {
          bl.trees.push({ x: x1 - 9, y: y0 + bh * 0.75, r: 10, tone: rng() });
        }
      }

      world.blocks[i * NY + j] = bl;
    }
  }

  for (const d of districts) {
    if (d.n) {
      d.cx /= d.n;
      d.cy /= d.n;
    }
  }

  // Place Traffic Lights ONLY at major paved urban 4-way avenue intersections (never inside forests or woods!)
  for (let c = 1; c < NX; c++) {
    for (let r = 1; r < NY; r++) {
      const has4Way =
        edgeV(world, c, r - 1) && edgeV(world, c, r) && edgeH(world, c - 1, r) && edgeH(world, c, r);
      const anyWild =
        isWildBlock(world, c - 1, r - 1) ||
        isWildBlock(world, c, r - 1) ||
        isWildBlock(world, c - 1, r) ||
        isWildBlock(world, c, r);
      if (has4Way && !anyWild) {
        world.trafficLights.push({
          x: c * P,
          y: r * P,
          roadWX: roadWX[c] ?? 116,
          roadWY: roadWY[r] ?? 116,
          phaseOffset: ((c * 3 + r * 5) % 7) * 2.0
        });
      }
    }
  }

  // Place core landmarks & POIs with enterable doorways
  const usedPoiBlocks = new Set<string>();
  for (const def of LOC_DEFS) {
    const [id, name, , , type, desc] = def;
    const cell = locCell[id];
    const bl = world.blocks[cell.i * NY + cell.j];
    usedPoiBlocks.add(`${cell.i}:${cell.j}`);

    let px = bl.x + 10;
    let py = bl.y + bl.h * 0.5;
    if (id === 'police' || id === 'military' || id === 'military_armory' || id === 'prison') {
      const mainB = bl.bs[0];
      px = mainB?.door ? mainB.door.x : bl.x + bl.w * 0.5;
      py = mainB?.door ? mainB.door.y + 14 : bl.y + bl.h * 0.72;
    } else if (type === 'marina') {
      const waterEast = !isLandCell(world, cell.i + 1, cell.j);
      const waterWest = !isLandCell(world, cell.i - 1, cell.j);
      px = waterEast ? bl.x + bl.w - 14 : waterWest ? bl.x + 14 : bl.x + bl.w * 0.5;
      py = bl.y + bl.h * 0.5;
    } else if (
      type === 'loc' ||
      type === 'hide' ||
      type === 'garage' ||
      type === 'garage_home' ||
      type === 'clinic' ||
      type === 'gun' ||
      type === 'food' ||
      type === 'store' ||
      type === 'arcade' ||
      type === 'dealer' ||
      type === 'fuel' ||
      type === 'bank' ||
      type === 'pawn' ||
      type === 'casino' ||
      type === 'airport' ||
      type === 'racetrack' ||
      type === 'quarry' ||
      type === 'observatory' ||
      type === 'nightclub'
    ) {
      if (!bl.park) {
        const ins = 22;
        const aw = Math.max(80, bl.w - ins * 2);
        const ah = Math.max(80, bl.h - ins * 2);
        const landmarkShape: BuildingShape =
          id === 'northgate' || type === 'airport'
            ? 'T'
            : id === 'meridian' || type === 'bank' || type === 'casino'
              ? 'U'
              : id === 'helix' || id === 'dc' || type === 'dealer' || type === 'garage_home' || type === 'observatory' || type === 'racetrack'
                ? 'chamfer'
                : 'L';
        const special: Building['special'] =
          type === 'bank'
            ? 'bank'
            : type === 'dealer'
              ? 'dealer'
              : type === 'fuel'
                ? 'fuel'
                : type === 'garage_home'
                  ? 'garage'
                  : type === 'casino'
                    ? 'casino'
                    : type === 'airport'
                      ? 'airport'
                      : type === 'racetrack'
                        ? 'racetrack'
                        : type === 'quarry'
                          ? 'quarry'
                          : type === 'observatory'
                            ? 'observatory'
                            : type === 'nightclub'
                              ? 'nightclub'
                              : undefined;
        const b = makeBuilding(bl.x + ins, bl.y + ins, aw, ah, bl.d, rng, landmarkShape, special);
        b.name = name;
        b.hgt = Math.max(b.hgt, type === 'casino' || type === 'observatory' ? 96 : 64);
        b.interiorId = id;
        b.door = { x: bl.x + ins, y: bl.y + bl.h * 0.5, side: 'w' };
        bl.bs = [b];
        bl.trees = [];
      }
      px = bl.x + 8;
      py = bl.y + bl.h * 0.5;
    }

    const poi: Poi = {
      id,
      type,
      name,
      x: px,
      y: py,
      robT: 0,
      desc,
      interiorId: type !== 'race' && type !== 'range' && type !== 'marina' ? id : undefined,
      restricted: id === 'military' || id === 'military_armory' || id === 'prison'
    };
    world.pois.push(poi);
    locPos[id] = { x: px, y: py };
  }

  // Register Veyra UnderCity subterranean surface hatches cleanly (matching 2200x1500 UnderCity sectors!)
  const tunnelMappings: [string, number, number][] = [
    ['tun_oldq', 260, 1310],
    ['tun_fort', 260, 210],
    ['tun_atoll', 1940, 210],
    ['tun_south', 1940, 1310]
  ];
  for (const [tid, ix, iy] of tunnelMappings) {
    const p = locPos[tid];
    if (p) {
      world.tunnels.push({ id: tid, name: locName[tid] || tid, x: p.x, y: p.y, ix, iy });
    }
  }
  locPos.south = locPos.southpoint;
  locPos.tunnel = locPos.tun_oldq;
  locPos.alien_cove = { x: alienIsland.coveEntry.x, y: alienIsland.coveEntry.y };
  locPos.alien_citadel = { x: alienIsland.citadelDoor.x, y: alienIsland.citadelDoor.y };
  locName.alien_cove = 'Sector-0 West Beach Opening';
  locName.alien_citadel = 'Sector-0 Alien Citadel (5 Floors)';

  // Add Sector-0 Alien Citadel Enterable POI
  world.pois.push({
    id: 'alien_citadel',
    type: 'alien_citadel',
    name: 'SECTOR-0 ALIEN CITADEL',
    x: alienIsland.citadelDoor.x,
    y: alienIsland.citadelDoor.y,
    robT: 0,
    desc: '5-Floor Obsidian Citadel — defeat 1 alien wave per floor for unique items & the X-99 Hyperion Laser on Floor 5!',
    interiorId: 'alien_citadel_f1',
    restricted: true
  });

  // Add HIDDEN Haunted House POI (hidden: true keeps it completely off the map until discovered in Misty Hollow Woods!)
  world.pois.push({
    id: 'haunted_house',
    type: 'haunted',
    name: 'BLACKWOOD HOLLOW MANOR',
    x: hauntedHouse.door.x,
    y: hauntedHouse.door.y,
    robT: 0,
    desc: 'A forgotten Victorian manor hidden deep in Misty Hollow Woods. Step inside if you dare.',
    interiorId: 'haunted_house',
    hidden: true
  });
  locPos.haunted_house = { x: hauntedHouse.door.x, y: hauntedHouse.door.y };
  locName.haunted_house = 'BLACKWOOD HOLLOW MANOR';

  // 12 SURPRISING FORT MORROW LOOT CRATES across all 5 fortified layers!
  world.militaryCrates.push(
    { id: 'fort_l1_carbine', x: (MIL_I0 + 5) * P + 120, y: (MIL_J0 + 9) * P - 110, layer: 1, weaponId: 'mil_carbine', label: 'L1 · XM-9 SPEC-OPS CRATE', ammoGrant: 120 },
    { id: 'fort_l1_fuel', x: (MIL_I0 + 9) * P + 120, y: (MIL_J0 + 9) * P + 80, layer: 1, surpriseKind: 'tanker_fuel', surpriseAmount: 1800, label: 'L1 · TANKER RESERVE (+3 CANS +$1.8K)', ammoGrant: 0 },
    { id: 'fort_l2_lmg', x: (MIL_I0 + 4) * P + 180, y: (MIL_J0 + 7) * P + 120, layer: 2, weaponId: 'mil_lmg', label: 'L2 · M249 SAW LMG CRATE', ammoGrant: 200 },
    { id: 'fort_l2_armor', x: (MIL_I0 + 8) * P + 160, y: (MIL_J0 + 7) * P - 90, layer: 2, surpriseKind: 'exo_armor', surpriseAmount: 160, label: 'L2 · TITANIUM EXO-PLATE (+160 ARMOR)', ammoGrant: 0 },
    { id: 'fort_l3_med', x: (MIL_I0 + 3) * P + 140, y: (MIL_J0 + 5) * P + 140, layer: 3, surpriseKind: 'med_case', surpriseAmount: 5, label: 'L3 · TRAUMA DROP (+5 KITS & FULL HP)', ammoGrant: 0 },
    { id: 'fort_l3_gold', x: (MIL_I0 + 9) * P + 120, y: (MIL_J0 + 5) * P + 130, layer: 3, surpriseKind: 'gold', surpriseAmount: 4200, label: 'L3 · AIRFREIGHT GOLD CRATE (+$4,200)', ammoGrant: 0 },
    { id: 'fort_l4_amr', x: (MIL_I0 + 6) * P + 120, y: (MIL_J0 + 3) * P + 160, layer: 4, weaponId: 'mil_amr', label: 'L4 · M82 .50 ANTI-MATERIEL', ammoGrant: 16 },
    { id: 'fort_l4_intel', x: (MIL_I0 + 10) * P + 80, y: (MIL_J0 + 3) * P + 120, layer: 4, surpriseKind: 'sat_intel', surpriseAmount: 4000, label: 'L4 · BLACK-OPS SAT DRIVE (+3 EV +$4K)', ammoGrant: 0 },
    { id: 'fort_l5_rail', x: (MIL_I0 + 6) * P + 180, y: (MIL_J0 + 1) * P + 90, layer: 5, weaponId: 'mil_rail', label: 'L5 · X-7 PROTOTYPE RAILGUN!', ammoGrant: 40 },
    { id: 'fort_l5_bullion', x: (MIL_I0 + 8) * P + 180, y: (MIL_J0 + 1) * P - 120, layer: 5, surpriseKind: 'gold', surpriseAmount: 7500, label: 'L5 · CLASSIFIED BULLION VAULT (+$7,500)', ammoGrant: 0 },
    { id: 'fort_l5_exo', x: (MIL_I0 + 4) * P + 120, y: (MIL_J0 + 1) * P - 110, layer: 5, surpriseKind: 'exo_armor', surpriseAmount: 180, label: 'L5 · COMMAND EXO-SUIT (180 ARMOR)', ammoGrant: 0 },
    { id: 'fort_l5_carbine2', x: (MIL_I0 + 10) * P + 120, y: (MIL_J0 + 1) * P + 150, layer: 5, weaponId: 'mil_carbine', label: 'L5 · SPEC-OPS AMMO RESERVE', ammoGrant: 240 }
  );

  // Populate Field Supply Crates across Veyra, Forests, Riverbanks, Beaches, Islands, Fort Morrow & Sector-0!
  const supplyKinds: ('med' | 'ammo' | 'cash' | 'fuel' | 'armor' | 'alien_relic')[] = [
    'med',
    'ammo',
    'cash',
    'fuel',
    'armor'
  ];
  const fixedSupplies: SupplyCrate[] = [
    { id: 'sup_atoll_1', x: 16 * P + 210, y: 122 * P + 180, kind: 'armor', label: "Smuggler's Kevlar Cache", amount: 75 },
    { id: 'sup_atoll_2', x: 18 * P + 180, y: 124 * P + 180, kind: 'cash', label: "Smuggler's Gold Stash", amount: 650 },
    { id: 'sup_kestrel_1', x: 43 * P + 240, y: 127 * P + 180, kind: 'alien_relic', label: 'Crashed UFO Energy Shard', amount: 1100 },
    { id: 'sup_kestrel_2', x: 46 * P + 180, y: 127 * P + 220, kind: 'med', label: 'Lighthouse Medical Kit', amount: 3 },
    { id: 'sup_maze_1', x: alienIsland.mazeBounds.x + 690, y: alienIsland.mazeBounds.y + 1600, kind: 'armor', label: 'Alien Maze Bio-Armor Pod', amount: 100 },
    { id: 'sup_maze_2', x: alienIsland.mazeBounds.x + 1020, y: alienIsland.mazeBounds.y + 2400, kind: 'med', label: 'Alien Maze Med-Core (+3 Kits)', amount: 3 },
    { id: 'sup_cove_1', x: alienIsland.coveEntry.x + 180, y: alienIsland.coveEntry.y + 90, kind: 'ammo', label: 'Beachhead Supply Drop', amount: 1 }
  ];
  world.supplyCrates.push(...fixedSupplies);

  for (let k = 0; k < 22; k++) {
    const si = 2 + Math.floor(rPoi() * (NX - 4));
    const sj = 2 + Math.floor(rPoi() * (NY - 4));
    if (!isLandCell(world, si, sj)) continue;
    if (si >= ALIEN_I0 && si <= ALIEN_I1 && sj >= ALIEN_J0 && sj <= ALIEN_J1) continue;
    const kind = supplyKinds[k % supplyKinds.length];
    world.supplyCrates.push({
      id: `sup_city_${k}`,
      x: si * P + 38,
      y: sj * P + 38,
      kind,
      label:
        kind === 'med'
          ? 'Field Medkit Crate'
          : kind === 'ammo'
            ? 'Tactical Ammo Drop'
            : kind === 'fuel'
              ? 'Emergency Fuel Pack'
              : kind === 'armor'
                ? 'Kevlar Plate Crate'
                : 'Hidden Street Stash',
      amount: kind === 'cash' ? 350 : kind === 'armor' ? 60 : kind === 'med' ? 2 : 2
    });
  }

  // Register Hidden Places & Secret Sightings across the 5x organic archipelago!
  world.hiddenPlaces.push(
    {
      id: 'hp_haunted_house',
      name: 'Blackwood Hollow Haunted Manor',
      x: hauntedHouse.door.x,
      y: hauntedHouse.door.y,
      r: 340,
      desc: 'A hidden Victorian haunted manor shrouded in mist deep inside Misty Hollow Woods!',
      rewardCash: 1500
    },
    {
      id: 'hp_ufo_cove',
      name: 'Kestrel Crashed UFO Cove',
      x: 43 * P + 240,
      y: 127 * P + 180,
      r: 220,
      desc: 'A glowing alien recon pod buried in the sand on Kestrel Lighthouse Cay—guarded by a hidden alien scout!',
      rewardCash: 950,
      hasAlien: true
    },
    {
      id: 'hp_smuggler_reef',
      name: "Smuggler's Atoll Reef Vault",
      x: 7 * P + 220,
      y: 54 * P + 220,
      r: 220,
      desc: 'Hidden island smuggler camp linked directly to Veyra’s Underground Tunnels.',
      rewardCash: 750
    },
    {
      id: 'hp_fort_runway',
      name: 'Fort Morrow Secret Runway Bunker',
      x: militaryRunway.x + militaryRunway.w * 0.5,
      y: militaryRunway.y + militaryRunway.h * 0.5,
      r: 260,
      desc: 'The heart of the colossal 13x10 Fort Morrow 5-Layer Military Superbase airfield.',
      rewardCash: 800
    },
    {
      id: 'hp_sector0_cove',
      name: 'Sector-0 Secret Landing Cove',
      x: alienIsland.coveEntry.x + 80,
      y: alienIsland.coveEntry.y,
      r: 220,
      desc: 'The single narrow beach opening into the isolated Sector-0 Alien Island.',
      rewardCash: 1200
    },
    {
      id: 'hp_quarry_shaft',
      name: 'Obsidian Quarry Alloy Shaft',
      x: locPos.quarry ? locPos.quarry.x + 120 : 16 * P,
      y: locPos.quarry ? locPos.quarry.y - 90 : 8 * P,
      r: 220,
      desc: 'A sealed titanium cavern beneath Obsidian Quarry pulsing with Sector-0 resonance.',
      rewardCash: 900,
      hasAlien: true
    },
    {
      id: 'hp_ironwood_drone',
      name: 'Ironwood Crashed Recon Drone',
      x: locPos.ironwood ? locPos.ironwood.x - 90 : 7 * P,
      y: locPos.ironwood ? locPos.ironwood.y + 110 : 7 * P,
      r: 210,
      desc: 'Downed Helix stealth drone hidden among the northern pines of Ironwood Reserve.',
      rewardCash: 850
    }
  );

  // Procedural ambient shops, fuel stations, robbable pawn shops, & activities across the 5x map (capped cleanly for crisp map readability!)
  const plan: [PoiType, number][] = [
    ['fuel', 10],
    ['pawn', 5],
    ['gun', 9],
    ['food', 16],
    ['clinic', 6],
    ['store', 14],
    ['race', 4],
    ['range', 3],
    ['arcade', 4]
  ];

  for (const [type, count] of plan) {
    let placed = 0;
    for (let guard = 0; placed < count && guard < 2500; guard++) {
      const i = Math.floor(rPoi() * NX);
      const j = Math.floor(rPoi() * NY);
      const key = `${i}:${j}`;
      if (usedPoiBlocks.has(key) || !isLandCell(world, i, j)) continue;
      const bl = world.blocks[i * NY + j];
      if (bl.park || bl.compound) continue;
      usedPoiBlocks.add(key);
      const nm =
        type === 'gun'
          ? GUN_NAMES[placed % GUN_NAMES.length]
          : type === 'food'
            ? FOOD_NAMES[placed % FOOD_NAMES.length]
            : type === 'fuel'
              ? FUEL_NAMES[placed % FUEL_NAMES.length]
              : type === 'pawn'
                ? PAWN_NAMES[placed % PAWN_NAMES.length]
                : type === 'clinic'
                  ? 'NEIGHBORHOOD CLINIC'
                  : type === 'store'
                    ? 'CORNER STORE'
                    : GAME_NAMES[type][placed % GAME_NAMES[type].length];
      const pid = `${type}_${i}_${j}`;
      const py = bl.y + bl.h * (0.3 + rPoi() * 0.4);
      if (bl.bs[0]) {
        bl.bs[0].interiorId = pid;
        bl.bs[0].door = { x: bl.x + 18, y: py, side: 'w' };
        if (type === 'fuel') bl.bs[0].special = 'fuel';
      }
      world.pois.push({
        id: pid,
        type,
        name: nm,
        x: bl.x + 8,
        y: py,
        robT: 0,
        desc:
          type === 'fuel'
            ? 'Refuel vehicle tank or buy portable emergency jerrycans.'
            : type === 'pawn'
              ? 'Robbable jewelry counter & back-room safe.'
              : '',
        interiorId: type !== 'race' && type !== 'range' ? pid : undefined
      });
      placed++;
    }
  }

  // Finalize road network: eliminate 100% of dead ends & register curved scenic boulevards
  finalizeRoadNetworkNoDeadEnds(world);

  // Spawn Arin cleanly on the open avenue right beside Vale Repairs
  const miraCell = locCell.mira;
  world.startPos = {
    x: miraCell.i * P + roadWX[miraCell.i] * 0.22,
    y: (miraCell.j + 0.5) * P
  };

  return world;
}

export function pushOutRect(e: { x: number; y: number }, r: number, b: Rect): { nx: number; ny: number } | null {
  const cx = clamp(e.x, b.x, b.x + b.w);
  const cy = clamp(e.y, b.y, b.y + b.h);
  const dx = e.x - cx;
  const dy = e.y - cy;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return null;
  if (d2 > 0.0001) {
    const d = Math.sqrt(d2);
    const pen = r - d;
    e.x += (dx / d) * pen;
    e.y += (dy / d) * pen;
    return { nx: dx / d, ny: dy / d };
  }
  const l = e.x - b.x;
  const rr = b.x + b.w - e.x;
  const t = e.y - b.y;
  const bt = b.y + b.h - e.y;
  const m = Math.min(l, rr, t, bt);
  if (m === l) {
    e.x = b.x - r;
    return { nx: -1, ny: 0 };
  }
  if (m === rr) {
    e.x = b.x + b.w + r;
    return { nx: 1, ny: 0 };
  }
  if (m === t) {
    e.y = b.y - r;
    return { nx: 0, ny: -1 };
  }
  e.y = b.y + b.h + r;
  return { nx: 0, ny: 1 };
}

export function worldCollide(
  w: CityWorld,
  e: { x: number; y: number; elevated?: boolean },
  r: number
): { nx: number; ny: number } | null {
  // Check if entity is legitimately ON a bridge deck (entered via start/end approach, never from the side!)
  const brAt = getBridgeAt(w, e.x, e.y, r);
  const onBridge = brAt && (e.elevated || isOnBridgeApproach(brAt, e.x, e.y, 240)) ? brAt : undefined;

  // Check if entity is wading inside a freshwater pond -> NEVER push against water/stray blocks inside ponds!
  const insidePond = w.ponds.some(
    (pn) => ((e.x - pn.x) / (pn.rx + r + 8)) ** 2 + ((e.y - pn.y) / (pn.ry + r + 8)) ** 2 <= 1
  );

  let hit: { nx: number; ny: number } | null = null;
  const i0 = Math.floor(e.x / P);
  const j0 = Math.floor(e.y / P);
  for (let i = i0 - 1; i <= i0 + 1; i++) {
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY) continue;
      const bl = w.blocks[i * NY + j];
      for (const b of bl.bs) {
        if (b.water && (onBridge || insidePond)) continue; // Bridges & ponds never block smooth walking!
        for (const part of b.parts) {
          const n = pushOutRect(e, r, part);
          if (n) hit = n;
        }
      }
    }
  }

  // Collide cleanly against Fort Morrow 5-Layer Perimeter & Divider Blast Walls (ONE South Gate entry!)
  if (
    e.x >= w.fortLayout.bounds.x - 100 &&
    e.x <= w.fortLayout.bounds.x + w.fortLayout.bounds.w + 100 &&
    e.y >= w.fortLayout.bounds.y - 100 &&
    e.y <= w.fortLayout.bounds.y + w.fortLayout.bounds.h + 100
  ) {
    for (const wall of w.fortLayout.perimeterWalls) {
      const n = pushOutRect(e, r, wall);
      if (n) hit = n;
    }
    for (const wall of w.fortLayout.dividerWalls) {
      const n = pushOutRect(e, r, wall);
      if (n) hit = n;
    }
  }

  // Collide cleanly against Sector-0 Alien Island Obsidian Cliffs (single opening!) & Crystal Maze walls!
  if (
    e.x >= w.alienIsland.bounds.x - 100 &&
    e.x <= w.alienIsland.bounds.x + w.alienIsland.bounds.w + 100 &&
    e.y >= w.alienIsland.bounds.y - 100 &&
    e.y <= w.alienIsland.bounds.y + w.alienIsland.bounds.h + 100
  ) {
    for (const wall of w.alienIsland.perimeterWalls) {
      const n = pushOutRect(e, r, wall);
      if (n) hit = n;
    }
    for (const wall of w.alienIsland.mazeWalls) {
      const n = pushOutRect(e, r, wall);
      if (n) hit = n;
    }
  }

  // Collide cleanly against Veyra International Airport high-security perimeter fence (single north security gate!)
  if (
    w.airportBounds.w > 0 &&
    e.x >= w.airportBounds.x - 60 &&
    e.x <= w.airportBounds.x + w.airportBounds.w + 60 &&
    e.y >= w.airportBounds.y - 60 &&
    e.y <= w.airportBounds.y + w.airportBounds.h + 60
  ) {
    for (const wall of w.airportFenceWalls) {
      const n = pushOutRect(e, r, wall);
      if (n) hit = n;
    }
  }

  // Keep entities inside bridge guardrails while crossing water
  if (onBridge && isWaterPoint(w, e.x, e.y)) {
    if (onBridge.axis === 'h') {
      if (e.y < onBridge.y + r + 4) {
        e.y = onBridge.y + r + 4;
        hit = hit || { nx: 0, ny: 1 };
      } else if (e.y > onBridge.y + onBridge.h - r - 4) {
        e.y = onBridge.y + onBridge.h - r - 4;
        hit = hit || { nx: 0, ny: -1 };
      }
    } else {
      if (e.x < onBridge.x + r + 4) {
        e.x = onBridge.x + r + 4;
        hit = hit || { nx: 1, ny: 0 };
      } else if (e.x > onBridge.x + onBridge.w - r - 4) {
        e.x = onBridge.x + onBridge.w - r - 4;
        hit = hit || { nx: -1, ny: 0 };
      }
    }
  }

  if (e.x < r) {
    e.x = r;
    hit = hit || { nx: 1, ny: 0 };
  }
  if (e.y < r) {
    e.y = r;
    hit = hit || { nx: 0, ny: 1 };
  }
  if (e.x > WORLD_W - r) {
    e.x = WORLD_W - r;
    hit = hit || { nx: -1, ny: 0 };
  }
  if (e.y > WORLD_H - r) {
    e.y = WORLD_H - r;
    hit = hit || { nx: 0, ny: -1 };
  }
  return hit;
}

/** Solid Tree Collision — trees firmly stop vehicles on impact! */
export function collideVehicleTrees(
  w: CityWorld,
  e: { x: number; y: number },
  r: number
): { nx: number; ny: number; treeX: number; treeY: number } | null {
  const i0 = Math.floor(e.x / P);
  const j0 = Math.floor(e.y / P);
  for (let i = i0 - 1; i <= i0 + 1; i++) {
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY) continue;
      const bl = w.blocks[i * NY + j];
      for (const t of bl.trees) {
        const trunkR = Math.max(7, t.r * 0.56);
        const minD = r + trunkR;
        const dx = e.x - t.x;
        const dy = e.y - t.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < minD * minD) {
          const d = Math.max(0.01, Math.sqrt(d2));
          const nx = dx / d;
          const ny = dy / d;
          e.x = t.x + nx * minD;
          e.y = t.y + ny * minD;
          return { nx, ny, treeX: t.x, treeY: t.y };
        }
      }
    }
  }
  return null;
}

/** Boat Water Collision — keeps boats cleanly in navigable bay water & channels right up to the shoreline */
export function boatCollide(w: CityWorld, e: { x: number; y: number }, r: number): { nx: number; ny: number } | null {
  let hit: { nx: number; ny: number } | null = null;
  const i0 = Math.floor(e.x / P);
  const j0 = Math.floor(e.y / P);
  for (let i = i0 - 1; i <= i0 + 1; i++) {
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      if (i < 0 || j < 0 || i >= NX || j >= NY) continue;
      const bl = w.blocks[i * NY + j];
      if (!bl.water) {
        // Exact land cell shoreline boundary so boats can moor right next to walkable beaches & piers!
        const landRect: Rect = {
          x: i * P,
          y: j * P,
          w: P,
          h: P
        };
        const n = pushOutRect(e, r, landRect);
        if (n) hit = n;
      }
    }
  }
  if (e.x < r + 20) {
    e.x = r + 20;
    hit = hit || { nx: 1, ny: 0 };
  }
  if (e.y < r + 20) {
    e.y = r + 20;
    hit = hit || { nx: 0, ny: 1 };
  }
  if (e.x > WORLD_W - r - 20) {
    e.x = WORLD_W - r - 20;
    hit = hit || { nx: -1, ny: 0 };
  }
  if (e.y > WORLD_H - r - 20) {
    e.y = WORLD_H - r - 20;
    hit = hit || { nx: 0, ny: -1 };
  }
  return hit;
}

export interface ShoreMooringSpot {
  boatX: number;
  boatY: number;
  boatAngle: number;
  shoreX: number;
  shoreY: number;
}

/**
 * Finds the nearest reachable shoreline mooring spot from (cx, cy):
 * - boatX, boatY sits in navigable water ~26px off the bank (never 250px out in the center of a water cell!)
 * - shoreX, shoreY sits on walkable, non-restricted dry land ~22px from the water edge (48px total from boat!)
 */
export function findNearestShoreMooring(w: CityWorld, cx: number, cy: number): ShoreMooringSpot {
  const ci = clamp(Math.floor(cx / P), 1, NX - 2);
  const cj = clamp(Math.floor(cy / P), 1, NY - 2);
  const dirs: [number, number][] = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  let best: ShoreMooringSpot | null = null;
  let bestD = Infinity;

  for (let rad = 0; rad <= 42; rad++) {
    for (let di = -rad; di <= rad; di++) {
      for (let dj = -rad; dj <= rad; dj++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== rad) continue;
        const wi = ci + di;
        const wj = cj + dj;
        if (wi < 1 || wi >= NX - 1 || wj < 1 || wj >= NY - 1) continue;
        if (isLandCell(w, wi, wj)) continue; // Must be a water cell

        for (const [nx, ny] of dirs) {
          const li = wi + nx;
          const lj = wj + ny;
          if (!isLandCell(w, li, lj)) continue; // Must border a walkable land cell!

          // Compute shoreline point closest to player along this shared edge
          let boatX = wi * P + P * 0.5;
          let boatY = wj * P + P * 0.5;
          let shoreX = boatX;
          let shoreY = boatY;
          let boatAngle = 0;

          if (nx === -1) {
            // Land is WEST (li = wi - 1), Water is EAST (wi)
            const edgeX = wi * P;
            const alongY = clamp(cy, wj * P + 72, (wj + 1) * P - 72);
            boatX = edgeX + 28;
            boatY = alongY;
            shoreX = edgeX - 24;
            shoreY = alongY;
            boatAngle = Math.PI / 2;
          } else if (nx === 1) {
            // Land is EAST (li = wi + 1), Water is WEST (wi)
            const edgeX = (wi + 1) * P;
            const alongY = clamp(cy, wj * P + 72, (wj + 1) * P - 72);
            boatX = edgeX - 28;
            boatY = alongY;
            shoreX = edgeX + 24;
            shoreY = alongY;
            boatAngle = Math.PI / 2;
          } else if (ny === -1) {
            // Land is NORTH (lj = wj - 1), Water is SOUTH (wj)
            const edgeY = wj * P;
            const alongX = clamp(cx, wi * P + 72, (wi + 1) * P - 72);
            boatX = alongX;
            boatY = edgeY + 28;
            shoreX = alongX;
            shoreY = edgeY - 24;
            boatAngle = 0;
          } else {
            // Land is SOUTH (lj = wj + 1), Water is NORTH (wj)
            const edgeY = (wj + 1) * P;
            const alongX = clamp(cx, wi * P + 72, (wi + 1) * P - 72);
            boatX = alongX;
            boatY = edgeY - 28;
            shoreX = alongX;
            shoreY = edgeY + 24;
            boatAngle = 0;
          }

          if (isBridgePoint(w, boatX, boatY)) continue;
          if (isRestrictedZone(w, shoreX, shoreY).restricted) continue;
          if (isSolidPoint(w, shoreX, shoreY)) continue;
          if (!isWaterPoint(w, boatX, boatY)) continue;

          const d = Math.hypot(shoreX - cx, shoreY - cy);
          if (d < bestD) {
            bestD = d;
            best = { boatX, boatY, boatAngle, shoreX, shoreY };
          }
        }
      }
    }
    if (best) return best;
  }

  const marina = w.pois.find((p) => p.type === 'marina');
  return marina
    ? { boatX: marina.x + 48, boatY: marina.y + 48, boatAngle: 0, shoreX: marina.x, shoreY: marina.y }
    : { boatX: 8 * P + 28, boatY: 60 * P + 250, boatAngle: Math.PI / 2, shoreX: 8 * P - 24, shoreY: 60 * P + 250 };
}

/** Slab ray-vs-AABB intersection returning param t in [0, 1] or null */
function rayRectT(x1: number, y1: number, dx: number, dy: number, rect: Rect): number | null {
  let tmin = 0;
  let tmax = 1;
  if (Math.abs(dx) < 1e-8) {
    if (x1 < rect.x || x1 > rect.x + rect.w) return null;
  } else {
    const inv = 1 / dx;
    let t1 = (rect.x - x1) * inv;
    let t2 = (rect.x + rect.w - x1) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  if (Math.abs(dy) < 1e-8) {
    if (y1 < rect.y || y1 > rect.y + rect.h) return null;
  } else {
    const inv = 1 / dy;
    let t1 = (rect.y - y1) * inv;
    let t2 = (rect.y + rect.h - y1) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin >= 0 && tmin <= 1 ? tmin : null;
}

/** Raycast bullet segment against all exterior building walls so walls stop bullets! */
export function raycastWalls(
  w: CityWorld,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { hit: boolean; x: number; y: number; t: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let bestT = 1;
  let hit = false;

  const minI = clamp(Math.floor(Math.min(x1, x2) / P) - 1, 0, NX - 1);
  const maxI = clamp(Math.floor(Math.max(x1, x2) / P) + 1, 0, NX - 1);
  const minJ = clamp(Math.floor(Math.min(y1, y2) / P) - 1, 0, NY - 1);
  const maxJ = clamp(Math.floor(Math.max(y1, y2) / P) + 1, 0, NY - 1);

  for (let i = minI; i <= maxI; i++) {
    for (let j = minJ; j <= maxJ; j++) {
      const bl = w.blocks[i * NY + j];
      if (bl.water) continue;
      for (const b of bl.bs) {
        if (b.water) continue;
        for (const p of b.parts) {
          const t = rayRectT(x1, y1, dx, dy, p);
          if (t !== null && t < bestT) {
            bestT = t;
            hit = true;
          }
        }
      }
    }
  }
  // Also stop bullets against Fort Morrow 5-Layer Blast Walls & Sector-0 Alien Cliffs/Maze walls!
  for (const wall of [
    ...w.fortLayout.perimeterWalls,
    ...w.fortLayout.dividerWalls,
    ...w.alienIsland.perimeterWalls,
    ...w.alienIsland.mazeWalls
  ]) {
    const t = rayRectT(x1, y1, dx, dy, wall);
    if (t !== null && t < bestT) {
      bestT = t;
      hit = true;
    }
  }
  return { hit, x: x1 + dx * bestT, y: y1 + dy * bestT, t: bestT };
}

/** Unified Restricted Zone Check — blocks Taxi dropoffs & ZERO ambient civilian NPC/traffic spawns! */
export function isRestrictedZone(w: CityWorld, x: number, y: number, pad = 120): { restricted: boolean; reason: string } {
  const fb = w.fortLayout.bounds;
  if (x >= fb.x - pad && x <= fb.x + fb.w + pad && y >= fb.y - pad && y <= fb.y + fb.h + pad) {
    return { restricted: true, reason: 'Fort Morrow Military Superbase' };
  }
  const ab = w.alienIsland.bounds;
  if (x >= ab.x - pad && x <= ab.x + ab.w + pad && y >= ab.y - pad && y <= ab.y + ab.h + pad) {
    return { restricted: true, reason: 'Sector-0 Alien Island' };
  }
  const pb = w.policeBounds;
  if (pb.w > 0 && x >= pb.x - 40 && x <= pb.x + pb.w + 40 && y >= pb.y - 40 && y <= pb.y + pb.h + 40) {
    return { restricted: true, reason: 'VPD Central HQ Restricted Yard' };
  }
  const prb = w.prisonBounds;
  if (prb.w > 0 && x >= prb.x - pad && x <= prb.x + prb.w + pad && y >= prb.y - pad && y <= prb.y + prb.h + pad) {
    return { restricted: true, reason: 'Blackwater Penitentiary Island' };
  }
  return { restricted: false, reason: '' };
}

/** Raycast bullet segment against all interior walls & solid cover props so walls & cover strictly stop bullets! */
export function raycastInteriorWalls(
  interior: InteriorDef,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): { hit: boolean; x: number; y: number; t: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  let bestT = 1;
  let hit = false;

  const perimeter: Rect[] = [
    { x: -16, y: -16, w: interior.w + 32, h: 16 },
    { x: -16, y: 0, w: 16, h: interior.h + 16 },
    { x: interior.w, y: 0, w: 16, h: interior.h + 16 },
    { x: 0, y: interior.h, w: interior.w, h: 16 }
  ];

  const solidProps: Rect[] = interior.props
    .filter((p) => p.solid !== false)
    .map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h }));

  for (const wall of [...interior.walls, ...perimeter, ...solidProps]) {
    const t = rayRectT(x1, y1, dx, dy, wall);
    if (t !== null && t < bestT) {
      bestT = t;
      hit = true;
    }
  }
  return { hit, x: x1 + dx * bestT, y: y1 + dy * bestT, t: bestT };
}

export function isSolidPoint(w: CityWorld, x: number, y: number): boolean {
  if (isBridgePoint(w, x, y)) return false;
  const i = Math.floor(x / P);
  const j = Math.floor(y / P);
  if (i < 0 || j < 0 || i >= NX || j >= NY) return true;
  const bl = w.blocks[i * NY + j];
  if (bl.water) return true;
  for (const b of bl.bs) {
    for (const p of b.parts) {
      if (x > p.x - 4 && x < p.x + p.w + 4 && y > p.y - 4 && y < p.y + p.h + 4) return true;
    }
  }
  return false;
}

export function randomRoadNode(w: CityWorld): { x: number; y: number; ix: number; iy: number } {
  for (let t = 0; t < 100; t++) {
    const ix = 1 + Math.floor(Math.random() * (NX - 2));
    const iy = 1 + Math.floor(Math.random() * (NY - 2));
    const adj =
      (isLandCell(w, ix - 1, iy - 1) ? 1 : 0) +
      (isLandCell(w, ix, iy - 1) ? 1 : 0) +
      (isLandCell(w, ix - 1, iy) ? 1 : 0) +
      (isLandCell(w, ix, iy) ? 1 : 0);
    if (adj >= 3) return { x: ix * P, y: iy * P, ix, iy };
  }
  const mc = w.locCell.mira;
  return { x: mc.i * P, y: mc.j * P, ix: mc.i, iy: mc.j };
}

function nearestOpenRoadNode(w: CityWorld, x: number, y: number): { c: number; r: number } {
  const bc = clamp(Math.round(x / P), 0, NX);
  const br = clamp(Math.round(y / P), 0, NY);
  if (nodeOpen(w, bc, br)) return { c: bc, r: br };
  let bestC = bc;
  let bestR = br;
  let bestD = 1e9;
  for (let rad = 1; rad <= 5; rad++) {
    for (let dc = -rad; dc <= rad; dc++) {
      for (let dr = -rad; dr <= rad; dr++) {
        const c = bc + dc;
        const r = br + dr;
        if (c < 0 || r < 0 || c > NX || r > NY) continue;
        if (!nodeOpen(w, c, r)) continue;
        const d = Math.hypot(c * P - x, r * P - y);
        if (d < bestD) {
          bestD = d;
          bestC = c;
          bestR = r;
        }
      }
    }
    if (bestD < 1e8) break;
  }
  return { c: bestC, r: bestR };
}

/**
 * Real Road-Network A* GPS Route Pathfinder:
 * Computes an ordered polyline along Veyra's streets, avenues, and 6 steel bridges!
 */
export function computeRoadGpsRoute(
  w: CityWorld,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number
): { x: number; y: number }[] {
  const start = nearestOpenRoadNode(w, fromX, fromY);
  const goal = nearestOpenRoadNode(w, toX, toY);

  if (start.c === goal.c && start.r === goal.r) {
    return [
      { x: fromX, y: fromY },
      { x: toX, y: toY }
    ];
  }

  const cols = NX + 1;
  const total = cols * (NY + 1);
  const gScore = new Float32Array(total).fill(1e9);
  const fScore = new Float32Array(total).fill(1e9);
  const cameFrom = new Int32Array(total).fill(-1);
  const closed = new Uint8Array(total);
  const inOpen = new Uint8Array(total);

  const idOf = (c: number, r: number) => r * cols + c;
  const startId = idOf(start.c, start.r);
  const goalId = idOf(goal.c, goal.r);

  gScore[startId] = 0;
  fScore[startId] = Math.abs(start.c - goal.c) + Math.abs(start.r - goal.r);
  const open: number[] = [startId];
  inOpen[startId] = 1;

  let reached = false;
  let closestId = startId;
  let closestH = fScore[startId];

  let expanded = 0;
  while (open.length > 0 && expanded++ < 3800) {
    let bestIdx = 0;
    let bestF = fScore[open[0]];
    for (let i = 1; i < open.length; i++) {
      const f = fScore[open[i]];
      if (f < bestF) {
        bestF = f;
        bestIdx = i;
      }
    }
    const cur = open[bestIdx];
    open[bestIdx] = open[open.length - 1];
    open.pop();
    inOpen[cur] = 0;

    if (cur === goalId) {
      reached = true;
      break;
    }
    closed[cur] = 1;

    const cc = cur % cols;
    const cr = (cur - cc) / cols;
    const hCur = Math.abs(cc - goal.c) + Math.abs(cr - goal.r);
    if (hCur < closestH) {
      closestH = hCur;
      closestId = cur;
    }

    for (let dir = 0; dir < 4; dir++) {
      if (!edgeOpenDir(w, cc, cr, dir)) continue;
      const nc = cc + DX[dir];
      const nr = cr + DY[dir];
      if (nc < 0 || nr < 0 || nc > NX || nr > NY) continue;
      const nid = idOf(nc, nr);
      if (closed[nid]) continue;

      const tentativeG = gScore[cur] + 1;
      if (tentativeG < gScore[nid]) {
        cameFrom[nid] = cur;
        gScore[nid] = tentativeG;
        fScore[nid] = tentativeG + (Math.abs(nc - goal.c) + Math.abs(nr - goal.r)) * 1.25;
        if (!inOpen[nid]) {
          open.push(nid);
          inOpen[nid] = 1;
        }
      }
    }
  }

  const endNode = reached ? goalId : closestId;
  const nodes: { x: number; y: number }[] = [];
  let trace = endNode;
  let guard = 0;
  while (trace !== -1 && guard++ < 600) {
    const tc = trace % cols;
    const tr = (trace - tc) / cols;
    nodes.push({ x: tc * P, y: tr * P });
    if (trace === startId) break;
    trace = cameFrom[trace];
  }
  nodes.reverse();

  const route: { x: number; y: number }[] = [{ x: fromX, y: fromY }];
  for (const pt of nodes) {
    const prev = route[route.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) > 22) route.push(pt);
  }
  const last = route[route.length - 1];
  if (Math.hypot(toX - last.x, toY - last.y) > 12) route.push({ x: toX, y: toY });
  return route;
}
