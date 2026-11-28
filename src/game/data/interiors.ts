import type { InteriorDef } from '../types';

export const INTERIORS: Record<string, InteriorDef> = {
  mira: {
    id: 'mira',
    name: 'Vale Repairs & Upstairs Flat',
    subtitle: 'Workshop Bay & Safehouse',
    w: 760,
    h: 520,
    floorCol: '#242730',
    floorAlt: '#2b2f3a',
    floorStyle: 'concrete',
    wallCol: '#454b5c',
    accentCol: '#f59e0b',
    exitX: 380,
    exitY: 486,
    spawnX: 380,
    spawnY: 430,
    shopType: 'hide',
    walls: [
      { x: 0, y: 240, w: 300, h: 18 },
      { x: 420, y: 240, w: 340, h: 18 }
    ],
    props: [
      { id: 'mira_couch', x: 48, y: 52, w: 120, h: 64, kind: 'sofa', solid: true, label: 'Couch (Rest)', action: 'rest_couch' },
      { id: 'mira_board', x: 210, y: 42, w: 110, h: 52, kind: 'desk', solid: true, label: 'Case Board' },
      { x: 540, y: 46, w: 160, h: 78, kind: 'bed', solid: true, label: 'Spare Bunk' },
      { x: 60, y: 310, w: 170, h: 92, kind: 'carbay', solid: true, label: 'Hydraulic Lift' },
      { id: 'mira_bench', x: 520, y: 300, w: 180, h: 46, kind: 'counter', solid: true, label: 'Armor & Tool Bench', action: 'armor_bench' },
      { id: 'mira_crate', x: 560, y: 390, w: 120, h: 42, kind: 'crate', solid: true, label: 'Supply Crate', action: 'loot_locker', lootCash: 45 }
    ],
    ambientNpcs: [
      {
        x: 610,
        y: 365,
        name: 'Mira Vale',
        col: '#f59e0b',
        role: 'Mechanic',
        line: 'Keep your phone charged, Arin. The couch upstairs is open if you take a beating.'
      }
    ]
  },

  northgate: {
    id: 'northgate',
    name: 'Northgate Station — Platform 9',
    subtitle: 'Sealed Commuter Terminal & Signal Booth',
    w: 920,
    h: 580,
    floorCol: '#1f252e',
    floorAlt: '#262e3a',
    wallCol: '#3f4959',
    accentCol: '#29d3e8',
    exitX: 460,
    exitY: 546,
    spawnX: 460,
    spawnY: 492,
    walls: [
      { x: 0, y: 170, w: 920, h: 16 },
      { x: 280, y: 340, w: 18, h: 120 },
      { x: 620, y: 340, w: 18, h: 120 }
    ],
    props: [
      { x: 40, y: 44, w: 840, h: 96, kind: 'carbay', solid: false, label: 'Track 9 Railbed' },
      { x: 74, y: 225, w: 140, h: 42, kind: 'bench', solid: true, label: 'Platform Bench' },
      { id: 'ng_vend', x: 700, y: 225, w: 140, h: 42, kind: 'vending', solid: true, label: 'Espresso Machine', action: 'vending' },
      { x: 350, y: 210, w: 220, h: 66, kind: 'counter', solid: true, label: 'Ticket & CCTV Booth' },
      { id: 'ng_lock', x: 64, y: 380, w: 150, h: 56, kind: 'locker', solid: true, label: 'Lost Property Lockers', action: 'loot_locker', lootCash: 85 },
      { id: 'ng_term', x: 700, y: 380, w: 150, h: 56, kind: 'terminal', solid: true, label: 'CCTV Security Rack', action: 'hack_terminal', lootCash: 160 }
    ],
    ambientNpcs: [
      {
        x: 170,
        y: 295,
        name: 'Night Cleaner',
        col: '#94a3b8',
        role: 'Transit Staff',
        line: 'They killed the floodlights at 11:46. Two men in dark coats lifted the stretcher before the ambulance even arrived.'
      }
    ]
  },

  police: {
    id: 'police',
    name: 'Veyra Central Police Station (VPD HQ)',
    subtitle: 'Precinct Lobby, Holding Cells & Evidence Room',
    w: 900,
    h: 620,
    floorCol: '#1e2433',
    floorAlt: '#242c3e',
    floorStyle: 'marble',
    wallCol: '#384666',
    accentCol: '#3b82f6',
    cameras: [
      { id: 'vpd_cam_1', x: 60, y: 270, baseAngle: 0.7, sweep: 0.55, range: 220, speed: 1.1 },
      { id: 'vpd_cam_2', x: 840, y: 240, baseAngle: 2.35, sweep: 0.6, range: 230, speed: 1.25 }
    ],
    exitX: 450,
    exitY: 586,
    spawnX: 450,
    spawnY: 530,
    walls: [
      { x: 0, y: 250, w: 340, h: 18 },
      { x: 460, y: 250, w: 440, h: 18 },
      { x: 580, y: 268, w: 18, h: 190 }
    ],
    props: [
      { x: 310, y: 400, w: 220, h: 44, kind: 'counter', solid: true, label: 'Front Dispatch Desk' },
      { x: 50, y: 50, w: 130, h: 120, kind: 'cell', solid: true, label: 'Holding Cell A' },
      { x: 200, y: 50, w: 130, h: 120, kind: 'cell', solid: true, label: 'Holding Cell B' },
      { x: 480, y: 54, w: 160, h: 52, kind: 'desk', solid: true, label: 'Chief Kade’s Desk' },
      { id: 'vpd_ev', x: 690, y: 54, w: 160, h: 130, kind: 'locker', solid: true, label: 'Evidence Vault', action: 'loot_locker', lootCash: 220 },
      { id: 'vpd_comms', x: 650, y: 310, w: 190, h: 80, kind: 'terminal', solid: true, label: 'Warrant Terminal (Hack)', action: 'hack_terminal', lootCash: 180 },
      { x: 60, y: 320, w: 160, h: 44, kind: 'bench', solid: true, label: 'Waiting Bench' }
    ],
    securityLevel: 1,
    ambientNpcs: [
      {
        x: 420,
        y: 374,
        name: 'Desk Sergeant',
        col: '#3b82f6',
        role: 'VPD Officer',
        isGuard: true,
        line: 'Evidence lockers are restricted to Special Intelligence clearance. Keep moving unless you have a warrant.'
      }
    ]
  },

  military: {
    id: 'military',
    name: 'Fort Morrow Command Bunker',
    subtitle: 'Restricted Military HQ, Alarm Relay & Spec-Ops Armory',
    w: 940,
    h: 620,
    floorCol: '#21261f',
    floorAlt: '#282f25',
    wallCol: '#45513d',
    accentCol: '#84cc16',
    exitX: 470,
    exitY: 586,
    spawnX: 470,
    spawnY: 530,
    securityLevel: 2,
    walls: [
      { x: 0, y: 245, w: 360, h: 20 },
      { x: 560, y: 245, w: 380, h: 20 },
      { x: 300, y: 265, w: 18, h: 175 }
    ],
    props: [
      { x: 56, y: 54, w: 180, h: 86, kind: 'bunk', solid: true, label: 'Barracks Bunks' },
      { id: 'mil_alarm', x: 340, y: 54, w: 230, h: 90, kind: 'terminal', solid: true, label: 'Base Alarm Override', action: 'hack_terminal', lootCash: 280 },
      { id: 'mil_crate_carbine', x: 645, y: 54, w: 230, h: 110, kind: 'vault', solid: true, label: 'XM-9 Spec-Ops Rack [E]', action: 'loot_military_crate', weaponId: 'mil_carbine' },
      { id: 'mil_armor', x: 66, y: 318, w: 180, h: 78, kind: 'crate', solid: true, label: 'Kevlar Plate Bench', action: 'armor_bench' },
      { id: 'mil_lock', x: 640, y: 324, w: 220, h: 80, kind: 'locker', solid: true, label: 'Quartermaster Locker', action: 'loot_locker', lootCash: 320 }
    ],
    ambientNpcs: [
      { x: 260, y: 205, name: 'Fort Morrow Sentinel', col: '#4b5943', role: 'Military Police', isGuard: true, line: 'Restricted zone. Step away from the armory vault or you will be fired upon.' },
      { x: 690, y: 215, name: 'Armory Sergeant', col: '#4b5943', role: 'Military Police', isGuard: true, line: 'XM-9 Spec-Ops rifles require biometric clearance.' }
    ]
  },

  military_armory: {
    id: 'military_armory',
    name: 'Fort Morrow Heavy Armory Vault',
    subtitle: 'Restricted Weapons Depot — Heavy LMG & .50 Cal Vault',
    w: 920,
    h: 600,
    floorCol: '#1f251d',
    floorAlt: '#262e23',
    wallCol: '#3f4b38',
    accentCol: '#a3e635',
    exitX: 460,
    exitY: 566,
    spawnX: 460,
    spawnY: 512,
    securityLevel: 2,
    walls: [
      { x: 0, y: 230, w: 330, h: 20 },
      { x: 590, y: 230, w: 330, h: 20 },
      { x: 452, y: 0, w: 16, h: 190 }
    ],
    props: [
      { id: 'arm_crate_lmg', x: 68, y: 54, w: 280, h: 100, kind: 'vault', solid: true, label: 'M249 SAW LMG Case [E]', action: 'loot_military_crate', weaponId: 'mil_lmg' },
      { id: 'arm_crate_amr', x: 572, y: 54, w: 280, h: 100, kind: 'vault', solid: true, label: 'M82 .50 Cal Case [E]', action: 'loot_military_crate', weaponId: 'mil_amr' },
      { id: 'arm_alarm', x: 350, y: 295, w: 220, h: 68, kind: 'terminal', solid: true, label: 'Armory Sensor Override', action: 'hack_terminal', lootCash: 260 },
      { id: 'arm_lock', x: 74, y: 310, w: 180, h: 70, kind: 'locker', solid: true, label: 'Ordnance Locker', action: 'loot_locker', lootCash: 340 },
      { id: 'arm_bench', x: 666, y: 310, w: 180, h: 70, kind: 'crate', solid: true, label: 'Tactical Armor Rack', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 240, y: 270, name: 'Armory Corporal', col: '#4b5943', role: 'Heavy Guard', isGuard: true, line: 'Weapon cages are live-alarmed. Breach a case without overriding sensors and the whole base rolls.' },
      { x: 680, y: 270, name: 'Ordnance Guard', col: '#4b5943', role: 'Heavy Guard', isGuard: true, line: 'Unauthorized civilian inside the heavy depot!' }
    ]
  },

  archive: {
    id: 'archive',
    name: 'Municipal Archive',
    subtitle: 'Paper Deeds, Microfilm Vault & Reading Room',
    w: 840,
    h: 560,
    floorCol: '#26231e',
    floorAlt: '#2e2a24',
    wallCol: '#574c3f',
    accentCol: '#d4a373',
    exitX: 420,
    exitY: 526,
    spawnX: 420,
    spawnY: 472,
    walls: [
      { x: 0, y: 250, w: 320, h: 16 },
      { x: 520, y: 250, w: 320, h: 16 }
    ],
    props: [
      { x: 70, y: 55, w: 200, h: 38, kind: 'shelf', solid: true, label: 'Deed Stacks A' },
      { x: 70, y: 135, w: 200, h: 38, kind: 'shelf', solid: true, label: 'Deed Stacks B' },
      { x: 570, y: 55, w: 200, h: 38, kind: 'shelf', solid: true, label: 'Zoning Ledger Vault' },
      { x: 570, y: 135, w: 200, h: 38, kind: 'shelf', solid: true, label: 'Redevelopment Files' },
      { x: 330, y: 320, w: 180, h: 66, kind: 'desk', solid: true, label: 'Archivist Desk' }
    ]
  },

  meridian: {
    id: 'meridian',
    name: 'Meridian Hall — Council Chamber',
    subtitle: 'Mayoral Office & Annex Briefing Room',
    w: 860,
    h: 560,
    floorCol: '#23222a',
    floorAlt: '#2b2934',
    wallCol: '#4f4a5c',
    accentCol: '#c084fc',
    exitX: 430,
    exitY: 526,
    spawnX: 430,
    spawnY: 472,
    walls: [
      { x: 0, y: 230, w: 310, h: 18 },
      { x: 550, y: 230, w: 310, h: 18 }
    ],
    props: [
      { x: 310, y: 62, w: 240, h: 72, kind: 'desk', solid: true, label: 'Mayor Voss’s Desk' },
      { x: 64, y: 80, w: 150, h: 52, kind: 'shelf', solid: true, label: 'Ordinance Volumes' },
      { x: 646, y: 80, w: 150, h: 52, kind: 'locker', solid: true, label: 'Annex Safe' },
      { x: 250, y: 310, w: 360, h: 74, kind: 'table', solid: true, label: 'Council Table' }
    ]
  },

  helix: {
    id: 'helix',
    name: 'Helix Civic Systems — Server Core',
    subtitle: 'Biometric Lobby & Algorithmic Tracking Floor',
    w: 880,
    h: 580,
    floorCol: '#17202b',
    floorAlt: '#1d2936',
    wallCol: '#33485e',
    accentCol: '#38bdf8',
    exitX: 440,
    exitY: 546,
    spawnX: 440,
    spawnY: 492,
    walls: [
      { x: 0, y: 260, w: 330, h: 18 },
      { x: 550, y: 260, w: 330, h: 18 }
    ],
    props: [
      { x: 80, y: 58, w: 140, h: 48, kind: 'server', solid: true, label: 'Server Rack 01' },
      { x: 80, y: 144, w: 140, h: 48, kind: 'server', solid: true, label: 'Server Rack 02' },
      { x: 660, y: 58, w: 140, h: 48, kind: 'server', solid: true, label: 'Server Rack 03' },
      { x: 660, y: 144, w: 140, h: 48, kind: 'server', solid: true, label: 'CCTV Index Node' },
      { x: 350, y: 90, w: 180, h: 76, kind: 'terminal', solid: true, label: 'Mainframe Console' },
      { x: 330, y: 370, w: 220, h: 48, kind: 'counter', solid: true, label: 'Security Reception' }
    ]
  },

  clinic: {
    id: 'clinic',
    name: 'Iqbal Community Clinic',
    subtitle: 'Triage Ward & Medical Records',
    w: 740,
    h: 500,
    floorCol: '#1e2b2b',
    floorAlt: '#243535',
    floorStyle: 'tile',
    wallCol: '#3c5757',
    accentCol: '#5ee49b',
    exitX: 370,
    exitY: 466,
    spawnX: 370,
    spawnY: 414,
    shopType: 'clinic',
    walls: [{ x: 460, y: 0, w: 16, h: 250 }],
    props: [
      { x: 60, y: 60, w: 110, h: 58, kind: 'bed', solid: true, label: 'Ward Bed 1' },
      { x: 60, y: 160, w: 110, h: 58, kind: 'bed', solid: true, label: 'Ward Bed 2' },
      { x: 240, y: 60, w: 110, h: 58, kind: 'bed', solid: true, label: 'Ward Bed 3' },
      { x: 520, y: 70, w: 150, h: 64, kind: 'desk', solid: true, label: 'Patient Ledger' },
      { x: 240, y: 310, w: 240, h: 44, kind: 'counter', solid: true, label: 'Triage Desk' }
    ],
    ambientNpcs: [
      {
        x: 360,
        y: 284,
        name: 'Triage Nurse',
        col: '#5ee49b',
        role: 'Medic',
        line: 'Step up to the triage desk if you need stitching or a field medkit.'
      }
    ]
  },

  gun: {
    id: 'gun',
    name: "Big Bob's Arms & Pawn",
    subtitle: 'Firearms Counter & Ammunition Wall',
    w: 700,
    h: 480,
    floorCol: '#241e1d',
    floorAlt: '#2c2524',
    floorStyle: 'wood',
    wallCol: '#543f3c',
    accentCol: '#ff5a4d',
    cameras: [{ id: 'gun_cam_1', x: 640, y: 60, baseAngle: 2.3, sweep: 0.5, range: 210, speed: 1.0 }],
    exitX: 350,
    exitY: 446,
    spawnX: 350,
    spawnY: 396,
    shopType: 'gun',
    walls: [],
    props: [
      { x: 180, y: 150, w: 340, h: 46, kind: 'counter', solid: true, label: 'Weapons Counter' },
      { x: 60, y: 42, w: 580, h: 36, kind: 'shelf', solid: true, label: 'Rifle & Ammo Rack' },
      { x: 60, y: 270, w: 110, h: 72, kind: 'crate', solid: true, label: 'Surplus Cases' },
      { x: 530, y: 270, w: 110, h: 72, kind: 'locker', solid: true, label: 'Gun Safe' }
    ],
    ambientNpcs: [
      {
        x: 350,
        y: 122,
        name: 'Big Bob',
        col: '#ff5a4d',
        role: 'Armorer',
        line: 'Cash only, no serial questions. Step to the counter to see stock.'
      }
    ]
  },

  food: {
    id: 'food',
    name: 'Veyra Night Diner',
    subtitle: 'Hot Counter & Corner Booths',
    w: 700,
    h: 480,
    floorCol: '#29221c',
    floorAlt: '#332a22',
    floorStyle: 'tile',
    wallCol: '#5c4b3c',
    accentCol: '#ff9f43',
    exitX: 350,
    exitY: 446,
    spawnX: 350,
    spawnY: 396,
    shopType: 'food',
    walls: [],
    props: [
      { x: 200, y: 120, w: 300, h: 46, kind: 'counter', solid: true, label: 'Grill Counter' },
      { x: 56, y: 240, w: 130, h: 58, kind: 'table', solid: true, label: 'Booth 1' },
      { x: 56, y: 330, w: 130, h: 58, kind: 'table', solid: true, label: 'Booth 2' },
      { x: 514, y: 240, w: 130, h: 58, kind: 'table', solid: true, label: 'Booth 3' },
      { x: 514, y: 330, w: 130, h: 58, kind: 'table', solid: true, label: 'Booth 4' }
    ],
    ambientNpcs: [
      {
        x: 350,
        y: 92,
        name: 'Line Cook',
        col: '#ff9f43',
        role: 'Diner Cook',
        line: 'Hot street tacos and coffee all night. Order at the grill counter.'
      }
    ]
  },

  store: {
    id: 'store',
    name: '24H Corner Store',
    subtitle: 'Supplies, Armor Vests & Medkits',
    w: 680,
    h: 460,
    floorCol: '#1f262c',
    floorAlt: '#262f37',
    floorStyle: 'tile',
    wallCol: '#3f505e',
    accentCol: '#29d3e8',
    cameras: [{ id: 'store_cam_1', x: 620, y: 58, baseAngle: 2.35, sweep: 0.55, range: 220, speed: 1.15 }],
    exitX: 340,
    exitY: 426,
    spawnX: 340,
    spawnY: 376,
    shopType: 'store',
    walls: [],
    props: [
      { id: 'st_reg', x: 180, y: 95, w: 280, h: 42, kind: 'counter', solid: true, label: 'Checkout Register', action: 'rob_register', lootCash: 260 },
      { x: 64, y: 210, w: 170, h: 36, kind: 'shelf', solid: true, label: 'Snacks & Meds' },
      { x: 446, y: 210, w: 170, h: 36, kind: 'shelf', solid: true, label: 'Gear Aisle' },
      { id: 'st_vend', x: 64, y: 300, w: 170, h: 36, kind: 'vending', solid: true, label: 'Cold Drinks', action: 'vending' }
    ],
    ambientNpcs: [
      {
        x: 320,
        y: 70,
        name: 'Night Clerk',
        col: '#29d3e8',
        role: 'Clerk',
        line: 'Medkits and surplus vests are behind the register.'
      }
    ]
  },

  lantern: {
    id: 'lantern',
    name: 'The Lantern Club',
    subtitle: 'Neutral Ground, Backroom Tables & Arcade',
    w: 820,
    h: 540,
    floorCol: '#211926',
    floorAlt: '#2a1f31',
    wallCol: '#4c3857',
    accentCol: '#ff7bd5',
    exitX: 410,
    exitY: 506,
    spawnX: 410,
    spawnY: 452,
    shopType: 'arcade',
    walls: [
      { x: 0, y: 220, w: 270, h: 16 },
      { x: 550, y: 220, w: 270, h: 16 }
    ],
    props: [
      { x: 250, y: 80, w: 320, h: 48, kind: 'bar', solid: true, label: 'Velvet Bar & Games' },
      { x: 70, y: 300, w: 140, h: 64, kind: 'sofa', solid: true, label: 'VIP Booth' },
      { x: 610, y: 300, w: 140, h: 64, kind: 'sofa', solid: true, label: 'Backroom Booth' },
      { x: 350, y: 320, w: 120, h: 66, kind: 'table', solid: true, label: 'Negotiation Table' }
    ]
  },

  mack: {
    id: 'mack',
    name: 'Red Knives Garage',
    subtitle: 'Redhook Chop Shop & Mack’s Office',
    w: 820,
    h: 540,
    floorCol: '#241e1e',
    floorAlt: '#2c2525',
    wallCol: '#573b3b',
    accentCol: '#ef4444',
    exitX: 410,
    exitY: 506,
    spawnX: 410,
    spawnY: 452,
    walls: [{ x: 520, y: 0, w: 16, h: 260 }],
    props: [
      { x: 70, y: 80, w: 190, h: 100, kind: 'carbay', solid: true, label: 'Service Bay 1' },
      { x: 70, y: 260, w: 190, h: 100, kind: 'carbay', solid: true, label: 'Bike Lift' },
      { x: 590, y: 74, w: 160, h: 62, kind: 'desk', solid: true, label: 'Mack’s Ledger Desk' },
      { x: 590, y: 180, w: 160, h: 48, kind: 'locker', solid: true, label: 'Garage Safe' }
    ]
  },

  juno: {
    id: 'juno',
    name: "Juno's Tuning Garage",
    subtitle: 'Custom Bikes, Performance Mods & Showroom',
    w: 840,
    h: 540,
    floorCol: '#21222c',
    floorAlt: '#292a38',
    wallCol: '#484a63',
    accentCol: '#f472b6',
    exitX: 420,
    exitY: 506,
    spawnX: 420,
    spawnY: 452,
    shopType: 'garage',
    walls: [],
    props: [
      { x: 74, y: 76, w: 200, h: 105, kind: 'carbay', solid: true, label: 'Dyno & Lift' },
      { x: 566, y: 76, w: 200, h: 105, kind: 'carbay', solid: true, label: 'Paint Booth' },
      { x: 310, y: 220, w: 220, h: 46, kind: 'counter', solid: true, label: 'Tuning Counter' }
    ],
    ambientNpcs: [
      {
        x: 420,
        y: 192,
        name: 'Juno Pike',
        col: '#f472b6',
        role: 'Tuner',
        line: 'Drive in outside or step to the counter to order bikes, cars, armor, or fresh plates.'
      }
    ]
  },

  broadcast: {
    id: 'broadcast',
    name: 'Broadcast Hill Studio',
    subtitle: 'Master Transmitter & Press Control Room',
    w: 820,
    h: 540,
    floorCol: '#1b202b',
    floorAlt: '#222836',
    wallCol: '#424e66',
    accentCol: '#fbbf24',
    exitX: 410,
    exitY: 506,
    spawnX: 410,
    spawnY: 452,
    walls: [
      { x: 0, y: 240, w: 300, h: 16 },
      { x: 520, y: 240, w: 300, h: 16 }
    ],
    props: [
      { x: 260, y: 64, w: 300, h: 72, kind: 'terminal', solid: true, label: 'Uplink Broadcast Console' },
      { x: 64, y: 80, w: 140, h: 90, kind: 'server', solid: true, label: 'Audio Archive' },
      { x: 616, y: 80, w: 140, h: 90, kind: 'server', solid: true, label: 'Signal Relay' },
      { x: 310, y: 320, w: 200, h: 64, kind: 'desk', solid: true, label: 'Newsroom Desk' }
    ]
  },

  bank: {
    id: 'bank',
    name: 'Veyra Credit Bank',
    subtitle: 'Marble Teller Hall, Security Control & Steel Vault',
    w: 940,
    h: 620,
    floorCol: '#242320',
    floorAlt: '#2e2c27',
    floorStyle: 'marble',
    wallCol: '#595346',
    accentCol: '#eab308',
    cameras: [
      { id: 'bank_cam_1', x: 56, y: 274, baseAngle: 0.65, sweep: 0.6, range: 240, speed: 1.15 },
      { id: 'bank_cam_2', x: 884, y: 274, baseAngle: 2.5, sweep: 0.6, range: 240, speed: 1.1 },
      { id: 'bank_cam_3', x: 580, y: 44, baseAngle: 2.3, sweep: 0.55, range: 230, speed: 1.35 }
    ],
    exitX: 470,
    exitY: 586,
    spawnX: 470,
    spawnY: 530,
    securityLevel: 2,
    walls: [
      { x: 0, y: 250, w: 330, h: 18 },
      { x: 520, y: 250, w: 420, h: 18 },
      { x: 610, y: 0, w: 18, h: 250 }
    ],
    props: [
      { id: 'bank_vault', x: 70, y: 48, w: 220, h: 120, kind: 'vault', solid: true, label: 'Main Steel Vault ($1250)', action: 'rob_vault', lootCash: 1250 },
      { id: 'bank_cctv', x: 670, y: 64, w: 210, h: 72, kind: 'terminal', solid: true, label: 'Security CCTV Override', action: 'hack_terminal', lootCash: 240 },
      { id: 'bank_reg', x: 240, y: 340, w: 460, h: 46, kind: 'counter', solid: true, label: 'Teller Cash Drawers', action: 'rob_register', lootCash: 420 },
      { id: 'bank_lock', x: 670, y: 164, w: 190, h: 54, kind: 'locker', solid: true, label: 'Guard Armory Locker', action: 'loot_locker', lootCash: 140 },
      { x: 64, y: 420, w: 140, h: 42, kind: 'bench', solid: true, label: 'Client Bench' },
      { x: 736, y: 420, w: 140, h: 42, kind: 'bench', solid: true, label: 'Client Bench' }
    ],
    ambientNpcs: [
      { x: 180, y: 310, name: 'Bank Guard', col: '#1e3a8a', role: 'Armed Security', isGuard: true, line: 'Stay behind the velvet rope. Vault corridor is armed response.' },
      { x: 740, y: 310, name: 'Vault Officer', col: '#1e3a8a', role: 'Armed Security', isGuard: true, line: 'CCTV links directly to VPD Central unless disabled in the security room.' }
    ]
  },

  pawn: {
    id: 'pawn',
    name: 'Golden Crown Pawn & Jewelry',
    subtitle: 'Glass Display Cases & Back-Room Safe',
    w: 760,
    h: 500,
    floorCol: '#241e26',
    floorAlt: '#2d2530',
    floorStyle: 'wood',
    wallCol: '#59425c',
    accentCol: '#f472b6',
    cameras: [{ id: 'pawn_cam_1', x: 700, y: 235, baseAngle: 2.4, sweep: 0.6, range: 230, speed: 1.2 }],
    exitX: 380,
    exitY: 466,
    spawnX: 380,
    spawnY: 416,
    securityLevel: 1,
    walls: [
      { x: 0, y: 210, w: 280, h: 16 },
      { x: 460, y: 210, w: 300, h: 16 }
    ],
    props: [
      { id: 'pawn_safe', x: 560, y: 54, w: 140, h: 92, kind: 'vault', solid: true, label: 'Back-Room Safe ($640)', action: 'rob_vault', lootCash: 640 },
      { id: 'pawn_lock', x: 64, y: 54, w: 160, h: 66, kind: 'locker', solid: true, label: 'Pawned Gear Rack', action: 'loot_locker', lootCash: 160 },
      { id: 'pawn_cases', x: 180, y: 290, w: 400, h: 48, kind: 'display', solid: true, label: 'Jewelry & Watch Cases', action: 'rob_register', lootCash: 390 }
    ],
    ambientNpcs: [
      { x: 380, y: 262, name: 'Broker Sal', col: '#f472b6', role: 'Pawnbroker', line: 'Look with your eyes. Touch the glass and I hit the silent buzzer.' }
    ]
  },

  dealer: {
    id: 'dealer',
    name: 'Veyra Auto Exchange Showroom',
    subtitle: 'Buy & Sell Cars, Motorcycles & Marina Boats',
    w: 880,
    h: 560,
    floorCol: '#1f232c',
    floorAlt: '#272c38',
    wallCol: '#4c5468',
    accentCol: '#f59e0b',
    exitX: 440,
    exitY: 526,
    spawnX: 440,
    spawnY: 474,
    shopType: 'dealer',
    walls: [],
    props: [
      { id: 'dl_desk', x: 310, y: 88, w: 260, h: 54, kind: 'counter', solid: true, label: 'Buy / Sell Sales Desk', action: 'dealer_desk' },
      { x: 64, y: 190, w: 210, h: 110, kind: 'carbay', solid: true, label: 'Showroom Display A' },
      { x: 606, y: 190, w: 210, h: 110, kind: 'carbay', solid: true, label: 'Bike & Boat Catalogue' },
      { id: 'dl_vend', x: 64, y: 360, w: 120, h: 44, kind: 'vending', solid: true, label: 'Lounge Coffee', action: 'vending' },
      { id: 'dl_term', x: 686, y: 360, w: 130, h: 52, kind: 'terminal', solid: true, label: 'Title Transfer Terminal', action: 'hack_terminal', lootCash: 150 }
    ],
    ambientNpcs: [
      { x: 440, y: 64, name: 'Broker Vance', col: '#f59e0b', role: 'Auto Dealer', line: 'Drive any car or bike onto the curb outside and step to my desk—I buy hot or clean, no questions asked.' }
    ]
  },

  fuel: {
    id: 'fuel',
    name: 'Veyra Fuel Mart',
    subtitle: 'Fuel Pumps, Portable Jerrycans & Midnight Snacks',
    w: 700,
    h: 460,
    floorCol: '#1e252e',
    floorAlt: '#252e3a',
    wallCol: '#3f5269',
    accentCol: '#38bdf8',
    exitX: 350,
    exitY: 426,
    spawnX: 350,
    spawnY: 376,
    shopType: 'fuel',
    walls: [],
    props: [
      { id: 'fuel_cnt', x: 200, y: 80, w: 300, h: 46, kind: 'counter', solid: true, label: 'Fuel & Jerrycan Counter', action: 'fuel_counter' },
      { id: 'fuel_reg', x: 540, y: 84, w: 100, h: 42, kind: 'desk', solid: true, label: 'Night Till', action: 'rob_register', lootCash: 240 },
      { id: 'fuel_vend', x: 60, y: 210, w: 150, h: 44, kind: 'vending', solid: true, label: 'Hot Coffee & Snacks', action: 'vending' },
      { id: 'fuel_lock', x: 490, y: 210, w: 150, h: 48, kind: 'locker', solid: true, label: 'Oil & Spare Canisters', action: 'loot_locker', lootCash: 60 }
    ],
    ambientNpcs: [
      { x: 350, y: 56, name: 'Pump Attendant', col: '#38bdf8', role: 'Cashier', line: 'Pull up outside to fill your tank, or grab spare jerrycans inside so you never run dry.' }
    ]
  },

  generic: {
    id: 'generic',
    name: 'Veyra Building Interior',
    subtitle: 'Lobby & Operations Room',
    w: 760,
    h: 500,
    floorCol: '#21242c',
    floorAlt: '#282c36',
    wallCol: '#454c5c',
    accentCol: '#29d3e8',
    exitX: 380,
    exitY: 466,
    spawnX: 380,
    spawnY: 414,
    walls: [
      { x: 0, y: 220, w: 260, h: 16 },
      { x: 500, y: 220, w: 260, h: 16 }
    ],
    props: [
      { id: 'gen_term', x: 280, y: 74, w: 200, h: 56, kind: 'terminal', solid: true, label: 'Operations Terminal', action: 'hack_terminal', lootCash: 130 },
      { id: 'gen_crate', x: 70, y: 74, w: 130, h: 64, kind: 'crate', solid: true, label: 'Supply Crate', action: 'loot_locker', lootCash: 75 },
      { id: 'gen_vend', x: 560, y: 74, w: 130, h: 64, kind: 'vending', solid: true, label: 'Breakroom Machine', action: 'vending' },
      { x: 290, y: 300, w: 180, h: 44, kind: 'counter', solid: true, label: 'Front Desk' }
    ]
  },

  metro_station: {
    id: 'metro_station',
    name: 'Veyra Central Metro Platform',
    subtitle: 'Walk to the Track Platform & Board the Next Train',
    w: 980,
    h: 520,
    floorCol: '#1b212c',
    floorAlt: '#232a38',
    wallCol: '#3f4a5e',
    accentCol: '#29d3e8',
    exitX: 490,
    exitY: 486,
    spawnX: 490,
    spawnY: 432,
    walls: [
      { x: 0, y: 310, w: 360, h: 16 },
      { x: 620, y: 310, w: 360, h: 16 }
    ],
    props: [
      { id: 'metro_board_1', x: 370, y: 174, w: 240, h: 40, kind: 'terminal', solid: true, label: 'Board Metro Train (Select Destination)', action: 'metro_board' },
      { id: 'metro_vend', x: 68, y: 360, w: 130, h: 44, kind: 'vending', solid: true, label: 'Platform Coffee & Ticket Kiosk', action: 'vending' },
      { x: 760, y: 360, w: 150, h: 42, kind: 'bench', solid: true, label: 'Commuter Bench' },
      { x: 84, y: 215, w: 150, h: 32, kind: 'bench', solid: true, label: 'Waiting Bench' },
      { x: 746, y: 215, w: 150, h: 32, kind: 'bench', solid: true, label: 'Waiting Bench' }
    ],
    ambientNpcs: [
      { x: 260, y: 245, name: 'Station Guard', col: '#38bdf8', role: 'Metro Transit', line: 'Step up to the cyan boarding console by the yellow platform line to catch the next train.' },
      { x: 710, y: 250, name: 'Late Commuter', col: '#94a3b8', role: 'Passenger', line: 'Trains run straight across all six districts—faster than driving in a storm.' }
    ]
  },

  underground_tunnel: {
    id: 'underground_tunnel',
    name: 'Veyra UnderCity — Subterranean Metro-District',
    subtitle: 'Neon Night-Market · Glowing Hydro-Canal · Underground Chop Shop & Black Market',
    w: 2200,
    h: 1500,
    floorCol: '#141821',
    floorAlt: '#1a202c',
    wallCol: '#334155',
    accentCol: '#22d3ee',
    exitX: 260,
    exitY: 1456,
    spawnX: 260,
    spawnY: 1360,
    securityLevel: 0,
    walls: [
      // NW Subway Concourse dividing pillars
      { x: 560, y: 0, w: 28, h: 320 },
      { x: 560, y: 460, w: 28, h: 170 },
      // NE Neon Night-Market arcade walls
      { x: 1480, y: 0, w: 28, h: 280 },
      { x: 1480, y: 420, w: 28, h: 210 },
      // SW Underground Chop Shop walls
      { x: 660, y: 920, w: 28, h: 320 },
      { x: 660, y: 1360, w: 28, h: 140 },
      // SE Black Market & Vault Alcove
      { x: 1540, y: 920, w: 28, h: 260 },
      { x: 1540, y: 1310, w: 28, h: 190 },
      // Hydro-Canal concrete retaining embankments (leaving 2 wide steel pedestrian bridges at x=760..980 & x=1260..1480!)
      { x: 0, y: 690, w: 740, h: 18 },
      { x: 0, y: 830, w: 740, h: 18 },
      { x: 1000, y: 690, w: 250, h: 18 },
      { x: 1000, y: 830, w: 250, h: 18 },
      { x: 1500, y: 690, w: 700, h: 18 },
      { x: 1500, y: 830, w: 700, h: 18 }
    ],
    props: [
      // 4 Surface City District Hatch Ladders across all 4 UnderCity Quarters
      { id: 'tun_lad_oldq', x: 180, y: 1260, w: 160, h: 48, kind: 'lift', solid: false, label: 'Surface Hatch → Old Quarter', action: 'tunnel_ladder', targetTunnelId: 'tun_oldq' },
      { id: 'tun_lad_fort', x: 180, y: 165, w: 175, h: 48, kind: 'lift', solid: false, label: 'Surface Hatch → Fort Morrow', action: 'tunnel_ladder', targetTunnelId: 'tun_fort' },
      { id: 'tun_lad_atoll', x: 1850, y: 165, w: 175, h: 48, kind: 'lift', solid: false, label: 'Surface Hatch → Smuggler Atoll', action: 'tunnel_ladder', targetTunnelId: 'tun_atoll' },
      { id: 'tun_lad_south', x: 1850, y: 1260, w: 175, h: 48, kind: 'lift', solid: false, label: 'Surface Hatch → Southpoint Docks', action: 'tunnel_ladder', targetTunnelId: 'tun_south' },

      // NW Subway Concourse & Commuter Plaza
      { id: 'uc_sub_term', x: 380, y: 260, w: 130, h: 52, kind: 'terminal', solid: true, label: 'UnderCity Transit Grid ($280)', action: 'hack_terminal', lootCash: 280 },
      { id: 'uc_rest_pod', x: 110, y: 420, w: 160, h: 64, kind: 'sofa', solid: true, label: 'Capsule Sleep Lounge (+6h Rest)', action: 'rest_couch' },

      // Central North: Neon Night-Market Ramen & Cyber-Stalls
      { id: 'uc_noodle_bar', x: 740, y: 210, w: 220, h: 52, kind: 'bar', solid: true, label: 'Neon Ramen & Dumpling Bar', action: 'vending' },
      { id: 'uc_cyber_stall', x: 1090, y: 210, w: 220, h: 52, kind: 'counter', solid: true, label: 'Night-Market Gear & Armor Bench', action: 'armor_bench' },
      { id: 'uc_market_crate', x: 890, y: 440, w: 150, h: 56, kind: 'crate', solid: true, label: 'Smuggler Supply Crate ($450)', action: 'loot_locker', lootCash: 450 },
      { id: 'uc_vending_ne', x: 1620, y: 390, w: 140, h: 48, kind: 'vending', solid: true, label: 'UnderCity Espresso & Stims', action: 'vending' },

      // SW Quarter: Underground Chop Shop & Neon Garage
      { x: 140, y: 970, w: 200, h: 98, kind: 'carbay', solid: false, label: 'Chop Shop Bay 1' },
      { id: 'uc_chop_term', x: 400, y: 990, w: 180, h: 54, kind: 'terminal', solid: true, label: 'VIN Scrubbing Terminal ($360)', action: 'hack_terminal', lootCash: 360 },
      { id: 'uc_fuel_stash', x: 420, y: 1210, w: 150, h: 56, kind: 'crate', solid: true, label: 'Underground Fuel & Ammo Stash', action: 'loot_locker', lootCash: 320 },

      // Central South: Speakeasy Lounge & Fight-Club Pit
      { id: 'uc_speakeasy_bar', x: 860, y: 990, w: 280, h: 52, kind: 'bar', solid: true, label: 'The Undertow Speakeasy Bar', action: 'vending' },
      { x: 880, y: 1220, w: 240, h: 86, kind: 'table', solid: true, label: 'High-Stakes Poker Table' },
      { x: 1240, y: 1030, w: 160, h: 64, kind: 'sofa', solid: true, label: 'Velvet Booth' },

      // SE Quarter: Syndicate Black-Market Vault & Relic Pod
      { id: 'tun_alien_stash', x: 1740, y: 980, w: 190, h: 78, kind: 'vault', solid: true, label: 'UnderCity Syndicate Vault ($1,450)', action: 'rob_vault', lootCash: 1450 },
      { id: 'uc_bm_locker', x: 1620, y: 1230, w: 150, h: 58, kind: 'locker', solid: true, label: 'Black-Market Tactical Locker', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 850, y: 292, name: 'Chef Kenji', col: '#f59e0b', role: 'Night-Market Chef', line: 'Best spicy ramen fifty feet below Veyra. Keep moving across the canal bridges if VPD sweeps the hatches.' },
      { x: 1200, y: 292, name: 'Sera Kade', col: '#22d3ee', role: 'Black-Market Fixer', line: 'Welcome to UnderCity. Four surface hatches connect straight to Old Quarter, Fort Morrow, Smuggler Atoll, and Southpoint.' },
      { x: 490, y: 1080, name: 'Torque Morales', col: '#fb7185', role: 'Chop Shop Tuner', line: 'We strip trackers down here where satellites go blind. Check the VIN terminal if you need quick cash.' },
      { x: 1000, y: 1085, name: 'Margo Vex', col: '#a855f7', role: 'Speakeasy Host', line: 'Everyone from downtown brokers to dock smugglers drinks down at The Undertow after midnight.' },
      { x: 350, y: 365, name: 'Old Man Rook', col: '#94a3b8', role: 'Metro Engineer', line: 'These hydro-tunnels were built in 1962—now a whole hidden city lives down here.' },
      { x: 1710, y: 500, name: 'Nyx', col: '#34d399', role: 'UnderCity Runner', line: 'Heard someone stashed a Syndicate gold vault in the Southeast sector past the east canal bridge.' }
    ]
  },

  player_garage: {
    id: 'player_garage',
    name: "Arin's Personal 6-Bay Garage",
    subtitle: 'Store, Repair, Refuel, Repaint & Retrieve Your Fleet',
    w: 960,
    h: 580,
    floorCol: '#1c2028',
    floorAlt: '#242933',
    wallCol: '#454f61',
    accentCol: '#34d399',
    exitX: 480,
    exitY: 546,
    spawnX: 480,
    spawnY: 486,
    shopType: 'garage_home',
    walls: [],
    props: [
      { id: 'pg_term', x: 350, y: 56, w: 260, h: 48, kind: 'terminal', solid: true, label: 'Garage Bay Console (Store / Pull Out / Tune)', action: 'garage_terminal' },
      { id: 'pg_armor', x: 64, y: 56, w: 150, h: 48, kind: 'bench', solid: true, label: 'Gear & Armor Bench', action: 'armor_bench' },
      { id: 'pg_rest', x: 746, y: 56, w: 150, h: 48, kind: 'sofa', solid: true, label: 'Garage Couch (+6h Rest)', action: 'rest_couch' },
      { x: 64, y: 170, w: 180, h: 100, kind: 'carbay', solid: false, label: 'Bay 1' },
      { x: 390, y: 170, w: 180, h: 100, kind: 'carbay', solid: false, label: 'Bay 2' },
      { x: 716, y: 170, w: 180, h: 100, kind: 'carbay', solid: false, label: 'Bay 3' },
      { x: 64, y: 330, w: 180, h: 100, kind: 'carbay', solid: false, label: 'Bay 4' },
      { x: 716, y: 330, w: 180, h: 100, kind: 'carbay', solid: false, label: 'Bay 5' }
    ]
  },

  alien_citadel_f1: {
    id: 'alien_citadel_f1',
    name: 'Alien Citadel · Floor 1: Entry Atrium',
    subtitle: 'Clear Wave 1 to Claim Exo-Weave Nano-Armor & Unlock Floor 2',
    w: 980,
    h: 640,
    floorCol: '#0f1622',
    floorAlt: '#152030',
    wallCol: '#243a54',
    accentCol: '#22d3ee',
    exitX: 490,
    exitY: 604,
    spawnX: 490,
    spawnY: 540,
    walls: [
      { x: 190, y: 230, w: 150, h: 24 },
      { x: 640, y: 230, w: 150, h: 24 },
      { x: 380, y: 380, w: 220, h: 24 }
    ],
    props: [
      { id: 'ac_ped_1', x: 420, y: 86, w: 140, h: 52, kind: 'display', solid: true, label: 'Floor 1 Unique: Exo-Weave Nano-Armor (150 Max Armor)', action: 'alien_pedestal', floorNum: 1, uniqueRewardId: 'exo_armor' },
      { id: 'ac_up_1', x: 790, y: 74, w: 120, h: 56, kind: 'lift', solid: false, label: 'Ascend to Floor 2', action: 'alien_stairs_up', floorNum: 1 }
    ]
  },

  alien_citadel_f2: {
    id: 'alien_citadel_f2',
    name: 'Alien Citadel · Floor 2: Bio-Lab Deck',
    subtitle: 'Clear Wave 2 to Claim Bio-Stim Pack & Unlock Floor 3',
    w: 980,
    h: 640,
    floorCol: '#101b24',
    floorAlt: '#172633',
    wallCol: '#234a54',
    accentCol: '#34d399',
    exitX: 490,
    exitY: 604,
    spawnX: 490,
    spawnY: 540,
    walls: [
      { x: 240, y: 180, w: 24, h: 220 },
      { x: 716, y: 180, w: 24, h: 220 },
      { x: 410, y: 290, w: 160, h: 24 }
    ],
    props: [
      { id: 'ac_ped_2', x: 420, y: 86, w: 140, h: 52, kind: 'display', solid: true, label: 'Floor 2 Unique: Bio-Stim Pack (+5 Medkits & Full HP)', action: 'alien_pedestal', floorNum: 2, uniqueRewardId: 'bio_stim' },
      { id: 'ac_up_2', x: 790, y: 74, w: 120, h: 56, kind: 'lift', solid: false, label: 'Ascend to Floor 3', action: 'alien_stairs_up', floorNum: 2 }
    ]
  },

  alien_citadel_f3: {
    id: 'alien_citadel_f3',
    name: 'Alien Citadel · Floor 3: Quantum Vault',
    subtitle: 'Clear Wave 3 to Claim Quantum Bounty Core & Unlock Floor 4',
    w: 980,
    h: 640,
    floorCol: '#171426',
    floorAlt: '#211c36',
    wallCol: '#433369',
    accentCol: '#a78bfa',
    exitX: 490,
    exitY: 604,
    spawnX: 490,
    spawnY: 540,
    walls: [
      { x: 160, y: 190, w: 230, h: 24 },
      { x: 590, y: 190, w: 230, h: 24 },
      { x: 160, y: 400, w: 230, h: 24 },
      { x: 590, y: 400, w: 230, h: 24 }
    ],
    props: [
      { id: 'ac_ped_3', x: 420, y: 86, w: 140, h: 52, kind: 'display', solid: true, label: 'Floor 3 Unique: Quantum Data Core (+$4,500 & Full Ammo)', action: 'alien_pedestal', floorNum: 3, uniqueRewardId: 'quantum_core' },
      { id: 'ac_up_3', x: 790, y: 74, w: 120, h: 56, kind: 'lift', solid: false, label: 'Ascend to Floor 4', action: 'alien_stairs_up', floorNum: 3 }
    ]
  },

  alien_citadel_f4: {
    id: 'alien_citadel_f4',
    name: 'Alien Citadel · Floor 4: Command Spire',
    subtitle: 'Clear Wave 4 to Claim Xeno-Phase Shield & Unlock Apex Floor 5',
    w: 980,
    h: 640,
    floorCol: '#1c1422',
    floorAlt: '#281c30',
    wallCol: '#5b2f5c',
    accentCol: '#f472b6',
    exitX: 490,
    exitY: 604,
    spawnX: 490,
    spawnY: 540,
    walls: [
      { x: 300, y: 170, w: 24, h: 170 },
      { x: 656, y: 170, w: 24, h: 170 },
      { x: 300, y: 390, w: 380, h: 24 }
    ],
    props: [
      { id: 'ac_ped_4', x: 420, y: 86, w: 140, h: 52, kind: 'display', solid: true, label: 'Floor 4 Unique: Xeno-Phase Shield (180 Max Armor + Full HP)', action: 'alien_pedestal', floorNum: 4, uniqueRewardId: 'xeno_shield' },
      { id: 'ac_up_4', x: 790, y: 74, w: 120, h: 56, kind: 'lift', solid: false, label: 'Ascend to APEX Floor 5', action: 'alien_stairs_up', floorNum: 4 }
    ]
  },

  alien_citadel_f5: {
    id: 'alien_citadel_f5',
    name: 'Alien Citadel · FLOOR 5: HYPERION SANCTUM',
    subtitle: 'Defeat the Alien Overlord Wave to Claim the X-99 HYPERION LASER CANNON',
    w: 1020,
    h: 680,
    floorCol: '#0d1526',
    floorAlt: '#132038',
    wallCol: '#1f4b6e',
    accentCol: '#22d3ee',
    exitX: 510,
    exitY: 644,
    spawnX: 510,
    spawnY: 575,
    walls: [
      { x: 220, y: 240, w: 120, h: 26 },
      { x: 680, y: 240, w: 120, h: 26 },
      { x: 220, y: 420, w: 120, h: 26 },
      { x: 680, y: 420, w: 120, h: 26 }
    ],
    props: [
      { id: 'ac_ped_5', x: 410, y: 78, w: 200, h: 64, kind: 'vault', solid: true, label: 'FLOOR 5 APEX: X-99 HYPERION LASER CANNON', action: 'alien_pedestal', floorNum: 5, uniqueRewardId: 'hyperion_laser', weaponId: 'alien_laser' }
    ]
  },

  airport: {
    id: 'airport',
    name: 'Veyra International Airport — Main Terminal & Classified Wing',
    subtitle: 'Check-In Concourse, TSA Checkpoint, Gates A1–A4 & Classified Hangar 7',
    w: 1520,
    h: 940,
    floorCol: '#1f2834',
    floorAlt: '#283342',
    floorStyle: 'airport',
    wallCol: '#475970',
    accentCol: '#06b6d4',
    exitX: 760,
    exitY: 904,
    spawnX: 760,
    spawnY: 842,
    securityLevel: 2,
    cameras: [
      { id: 'air_cam_1', x: 110, y: 538, baseAngle: 0.72, sweep: 0.58, range: 255, speed: 1.05 },
      { id: 'air_cam_2', x: 1410, y: 538, baseAngle: 2.42, sweep: 0.58, range: 255, speed: 1.1 },
      { id: 'air_cam_3', x: 960, y: 310, baseAngle: 0.85, sweep: 0.62, range: 270, speed: 1.25 },
      { id: 'air_cam_4', x: 1450, y: 60, baseAngle: 2.35, sweep: 0.55, range: 265, speed: 1.3 }
    ],
    walls: [
      // TSA Security Checkpoint dividing Public Check-In Hall (south) from Restricted Concourse (north)
      { x: 0, y: 560, w: 590, h: 20 },
      { x: 930, y: 560, w: 590, h: 20 },
      // Partition between Public Gates A1-A4 (west/center) and Classified Hangar 7 / ATC Ops (east)
      { x: 980, y: 0, w: 20, h: 320 },
      { x: 980, y: 425, w: 20, h: 135 },
      // VIP Airline Lounge divider (west)
      { x: 0, y: 295, w: 310, h: 16 },
      { x: 420, y: 295, w: 130, h: 16 }
    ],
    props: [
      // SOUTH CHECK-IN HALL: Airline Check-In Counters, Duty Free, Luggage Carousel, Concourse Cafe
      { x: 86, y: 695, w: 250, h: 46, kind: 'counter', solid: true, label: 'Veyra Air Check-In' },
      { x: 1184, y: 695, w: 250, h: 46, kind: 'counter', solid: true, label: 'Charter & Customs Desk' },
      { id: 'air_dutyfree', x: 110, y: 805, w: 220, h: 48, kind: 'display', solid: true, label: 'Duty-Free Luxury Counter ($380)', action: 'rob_register', lootCash: 380 },
      { id: 'air_cafe', x: 1190, y: 805, w: 220, h: 48, kind: 'vending', solid: true, label: 'Terminal Espresso & Hot Food', action: 'vending' },
      { x: 440, y: 740, w: 180, h: 52, kind: 'bench', solid: true, label: 'Arrivals Seating' },
      { x: 900, y: 740, w: 180, h: 52, kind: 'bench', solid: true, label: 'Departures Seating' },

      // MID TSA SECURITY CHECKPOINT: X-Ray Scanners & Camera Override Console
      { x: 615, y: 545, w: 96, h: 44, kind: 'server', solid: true, label: 'X-Ray Conveyor A' },
      { x: 810, y: 545, w: 96, h: 44, kind: 'server', solid: true, label: 'X-Ray Conveyor B' },
      { id: 'air_tsa_hack', x: 425, y: 478, w: 155, h: 52, kind: 'terminal', solid: true, label: 'Security Camera Override', action: 'hack_terminal', lootCash: 280 },

      // NORTH-WEST DEPARTURE GATES A1-A4 & VIP LOUNGE
      { x: 80, y: 66, w: 180, h: 44, kind: 'counter', solid: true, label: 'Gate A1 — International' },
      { x: 350, y: 66, w: 180, h: 44, kind: 'counter', solid: true, label: 'Gate A2 — Coastal Charter' },
      { x: 640, y: 66, w: 220, h: 44, kind: 'counter', solid: true, label: 'Gate A3 — Private Jetway' },
      { x: 100, y: 185, w: 200, h: 42, kind: 'bench', solid: true, label: 'Gate A1 Waiting Row' },
      { x: 630, y: 185, w: 220, h: 42, kind: 'bench', solid: true, label: 'Gate A3 Waiting Row' },
      { id: 'air_vip_couch', x: 68, y: 365, w: 155, h: 66, kind: 'sofa', solid: true, label: 'VIP First-Class Lounge', action: 'rest_couch' },
      { id: 'air_vip_bar', x: 68, y: 468, w: 200, h: 42, kind: 'bar', solid: true, label: 'Skyline Lounge Bar', action: 'vending' },

      // NORTH-EAST CLASSIFIED ATC OPS & HANGAR 7 CARGO VAULT
      { id: 'air_escalator_up', x: 705, y: 245, w: 110, h: 66, kind: 'lift', solid: false, label: 'ESCALATOR → FLOOR 2', action: 'interior_stairs', targetInteriorId: 'airport_f2' },
      { id: 'air_baggage_belt', x: 350, y: 805, w: 260, h: 52, kind: 'carbay', solid: false, label: 'Baggage Claim Belt 1' },
      { id: 'air_baggage_loot', x: 910, y: 805, w: 180, h: 52, kind: 'crate', solid: true, label: 'Unclaimed Courier Luggage', action: 'loot_locker', lootCash: 290 },
      { id: 'air_term', x: 1060, y: 66, w: 240, h: 58, kind: 'terminal', solid: true, label: 'Air Traffic & Charter Manifest', action: 'hack_terminal', lootCash: 460 },
      { id: 'air_vault', x: 1320, y: 66, w: 155, h: 118, kind: 'vault', solid: true, label: 'Classified Hangar 7 Vault ($1,450)', action: 'rob_vault', lootCash: 1450 },
      { id: 'air_crate', x: 1055, y: 225, w: 195, h: 74, kind: 'crate', solid: true, label: 'Black-Budget Cargo Crate', action: 'loot_locker', lootCash: 520 },
      { id: 'air_lock', x: 1295, y: 225, w: 175, h: 74, kind: 'locker', solid: true, label: 'Flight Crew Armor Lockers', action: 'armor_bench' },
      { x: 1065, y: 418, w: 360, h: 92, kind: 'carbay', solid: false, label: 'Classified Air-Freight Bay 7' }
    ],
    ambientNpcs: [
      { x: 760, y: 506, name: 'TSA Lead Officer', col: '#1e3a8a', role: 'Airport Security', isGuard: true, line: 'Clear the scanner arch slowly. East Ops Wing and Floor 2 ATC require aviation clearance.' },
      { x: 1150, y: 355, name: 'Hangar 7 Security', col: '#991b1b', role: 'Armed Security', isGuard: true, line: 'Restricted freight vault! Cameras are live and linked straight to VPD Dispatch.' },
      { x: 470, y: 155, name: 'Capt. Nadia Korr', col: '#06b6d4', role: 'Charter Pilot', line: 'Unmarked Fort Morrow freighters clear Runway 27 after midnight with transponders dark.' },
      { x: 210, y: 660, name: 'Gate Agent', col: '#38bdf8', role: 'Veyra Air', line: 'Check-in is open for Coastal Flights. Take the central escalator up to the Skybridge Lounge.' },
      { x: 520, y: 710, name: 'Business Traveler', col: '#cbd5e1', role: 'Passenger', line: 'Flight 404 has been delayed twice since those black SUVs pulled onto the runway.' },
      { x: 1030, y: 715, name: 'Baggage Handler', col: '#f59e0b', role: 'Ground Crew', line: 'Keep clear of Belt 1—we are still offloading the charter crates from Redhook.' }
    ]
  },

  airport_f2: {
    id: 'airport_f2',
    name: 'Veyra International Airport — Floor 2 Skybridge & ATC Operations',
    subtitle: 'Runway Observation Deck, Terminal Bistro, Maintenance Corridor & ATC Control',
    w: 1520,
    h: 920,
    floorCol: '#1b2430',
    floorAlt: '#243040',
    floorStyle: 'airport',
    wallCol: '#475970',
    accentCol: '#38bdf8',
    exitX: 760,
    exitY: 882,
    spawnX: 760,
    spawnY: 815,
    securityLevel: 2,
    cameras: [
      { id: 'air2_cam_1', x: 96, y: 260, baseAngle: 0.65, sweep: 0.6, range: 260, speed: 1.15 },
      { id: 'air2_cam_2', x: 1040, y: 80, baseAngle: 1.55, sweep: 0.65, range: 280, speed: 1.3 },
      { id: 'air2_cam_3', x: 1435, y: 490, baseAngle: 2.55, sweep: 0.55, range: 255, speed: 1.2 }
    ],
    walls: [
      { x: 0, y: 390, w: 460, h: 18 },
      { x: 960, y: 0, w: 20, h: 310 },
      { x: 960, y: 420, w: 20, h: 250 },
      { x: 980, y: 420, w: 240, h: 18 },
      { x: 1320, y: 420, w: 200, h: 18 }
    ],
    props: [
      { id: 'air2_escalator_dn', x: 705, y: 690, w: 110, h: 66, kind: 'lift', solid: false, label: 'ESCALATOR → FLOOR 1', action: 'interior_stairs', targetInteriorId: 'airport' },
      // Skybridge Restaurant & Duty-Free Boutique (West)
      { id: 'air2_bistro', x: 90, y: 92, w: 280, h: 48, kind: 'bar', solid: true, label: 'Skyview Terminal Restaurant', action: 'vending' },
      { x: 90, y: 200, w: 130, h: 62, kind: 'table', solid: true, label: 'Window Table 1' },
      { x: 260, y: 200, w: 130, h: 62, kind: 'table', solid: true, label: 'Window Table 2' },
      { id: 'air2_boutique', x: 90, y: 470, w: 240, h: 50, kind: 'display', solid: true, label: 'Executive Watch Boutique ($480)', action: 'rob_register', lootCash: 480 },
      { id: 'air2_lounge', x: 90, y: 610, w: 220, h: 68, kind: 'sofa', solid: true, label: 'First-Class Quiet Suite', action: 'rest_couch' },
      // Central Concourse Observation Lounge
      { x: 520, y: 90, w: 340, h: 46, kind: 'bench', solid: true, label: 'Runway 07L Panorama Bench' },
      { x: 520, y: 240, w: 340, h: 46, kind: 'bench', solid: true, label: 'Gate B2 Boarding Lounge' },
      // Restricted Air Traffic Control & Maintenance Server Wing (East)
      { id: 'air2_alarm_box', x: 1030, y: 470, w: 165, h: 52, kind: 'terminal', solid: true, label: 'Terminal Security Breaker', action: 'alarm_disable', lootCash: 180 },
      { id: 'air2_maint_lock', x: 1290, y: 490, w: 170, h: 64, kind: 'locker', solid: true, label: 'Maintenance Master Key Locker', action: 'loot_locker', lootCash: 340 },
      { id: 'air2_atc_main', x: 1040, y: 80, w: 260, h: 64, kind: 'server', solid: true, label: 'ATC Radar & Transponder Core', action: 'hack_terminal', lootCash: 620 },
      { id: 'air2_black_vault', x: 1330, y: 80, w: 145, h: 120, kind: 'vault', solid: true, label: 'Diplomatic Courier Safe ($1,900)', action: 'rob_vault', lootCash: 1900 },
      { id: 'air2_crew_armor', x: 1040, y: 235, w: 185, h: 64, kind: 'crate', solid: true, label: 'Air Marshal Tactical Case', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 1120, y: 180, name: 'ATC Flight Director', col: '#38bdf8', role: 'Air Traffic Control', isGuard: true, line: 'Who cleared you onto Floor 2 Operations? Security cameras are recording!' },
      { x: 1320, y: 350, name: 'Air Marshal', col: '#1e3a8a', role: 'Federal Security', isGuard: true, line: 'Step away from the diplomatic safe unless you want VPD tactical units on the tarmac.' },
      { x: 230, y: 160, name: 'Skyview Chef', col: '#fbbf24', role: 'Bistro Staff', line: 'Grab a hot meal at the Skyview counter—nothing beats watching widebodies lift off.' },
      { x: 640, y: 175, name: 'Off-Duty Co-Pilot', col: '#94a3b8', role: 'Flight Crew', line: 'Maintenance left the security breaker unlocked in the southeast corridor.' }
    ]
  },

  casino: {
    id: 'casino',
    name: 'Grand Veyra Casino & High-Roller Vault',
    subtitle: 'Gold Floor Tables, Cashier Cage & Underground Vault',
    w: 960,
    h: 620,
    floorCol: '#241820',
    floorAlt: '#2f1f2a',
    floorStyle: 'carpet',
    wallCol: '#61414e',
    accentCol: '#eab308',
    cameras: [
      { id: 'cas_cam_1', x: 80, y: 258, baseAngle: 0.7, sweep: 0.6, range: 235, speed: 1.2 },
      { id: 'cas_cam_2', x: 880, y: 258, baseAngle: 2.45, sweep: 0.6, range: 235, speed: 1.15 }
    ],
    exitX: 480,
    exitY: 586,
    spawnX: 480,
    spawnY: 530,
    securityLevel: 2,
    walls: [
      { x: 0, y: 230, w: 340, h: 18 },
      { x: 620, y: 230, w: 340, h: 18 }
    ],
    props: [
      { id: 'cas_vault', x: 76, y: 54, w: 220, h: 112, kind: 'vault', solid: true, label: 'Grand Casino Vault ($1,850)', action: 'rob_vault', lootCash: 1850 },
      { id: 'cas_cam', x: 660, y: 60, w: 220, h: 70, kind: 'terminal', solid: true, label: 'Surveillance Eye Console', action: 'hack_terminal', lootCash: 360 },
      { id: 'cas_cage', x: 320, y: 295, w: 320, h: 48, kind: 'counter', solid: true, label: 'High-Roller Chip Cage ($580)', action: 'rob_register', lootCash: 580 },
      { x: 80, y: 380, w: 170, h: 76, kind: 'table', solid: true, label: 'Roulette Table' },
      { x: 710, y: 380, w: 170, h: 76, kind: 'table', solid: true, label: 'Blackjack VIP' }
    ],
    ambientNpcs: [
      { x: 480, y: 266, name: 'Sloane Mercer', col: '#eab308', role: 'Floor Boss', line: 'House rules: dress sharp, pay your markers, and never touch the velvet stairs.' },
      { x: 250, y: 195, name: 'Casino Pit Guard', col: '#991b1b', role: 'Armed Guard', isGuard: true, line: 'Vault corridor is restricted to licensed couriers.' }
    ]
  },

  racetrack: {
    id: 'racetrack',
    name: 'Apex Motorsport Circuit — Paddock & Pit Lane',
    subtitle: 'Telemetry Room, Racing Garage & Trophy Lounge',
    w: 880,
    h: 540,
    floorCol: '#1f2228',
    floorAlt: '#272b33',
    wallCol: '#4c5566',
    accentCol: '#ec4899',
    exitX: 440,
    exitY: 506,
    spawnX: 440,
    spawnY: 452,
    shopType: 'garage',
    walls: [],
    props: [
      { x: 64, y: 76, w: 210, h: 110, kind: 'carbay', solid: true, label: 'Pit Bay 01 — Carbon Lift' },
      { x: 606, y: 76, w: 210, h: 110, kind: 'carbay', solid: true, label: 'Pit Bay 02 — Nitro Dyno' },
      { id: 'race_term', x: 320, y: 78, w: 240, h: 52, kind: 'terminal', solid: true, label: 'Lap Telemetry & Tuning Desk', action: 'hack_terminal', lootCash: 220 },
      { id: 'race_lock', x: 64, y: 310, w: 170, h: 58, kind: 'locker', solid: true, label: 'Driver Gear Lockers', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 440, y: 155, name: 'Rico Vega', col: '#ec4899', role: 'Apex Champion', line: 'Bring a hypercar or drift coupe outside—nitrous and carbon wings shave seconds off every hairpin.' }
    ]
  },

  quarry: {
    id: 'quarry',
    name: 'Obsidian Quarry — Blast Control & Shaft Office',
    subtitle: 'Seismic Monitors, Explosives Locker & Sealed Core Shaft',
    w: 840,
    h: 540,
    floorCol: '#24201c',
    floorAlt: '#2e2923',
    wallCol: '#594e43',
    accentCol: '#d97706',
    exitX: 420,
    exitY: 506,
    spawnX: 420,
    spawnY: 452,
    walls: [
      { x: 0, y: 230, w: 280, h: 18 },
      { x: 560, y: 230, w: 280, h: 18 }
    ],
    props: [
      { id: 'q_term', x: 310, y: 70, w: 220, h: 58, kind: 'terminal', solid: true, label: 'Seismic Drill Telemetry', action: 'hack_terminal', lootCash: 240 },
      { id: 'q_crate', x: 70, y: 76, w: 160, h: 72, kind: 'crate', solid: true, label: 'Blasting Supply Crate', action: 'loot_locker', lootCash: 310 },
      { id: 'q_armor', x: 610, y: 76, w: 160, h: 72, kind: 'locker', solid: true, label: 'Heavy Rig Lockers', action: 'armor_bench' },
      { x: 300, y: 310, w: 240, h: 48, kind: 'desk', solid: true, label: 'Foreman Survey Table' }
    ],
    ambientNpcs: [
      { x: 420, y: 280, name: 'Bram Holloway', col: '#d97706', role: 'Quarry Foreman', line: 'Shaft 4 hit titanium alloy fifty meters down. Helix paid cash to pour concrete over it.' }
    ]
  },

  beachclub: {
    id: 'beachclub',
    name: 'Siren Bay Beach Club & Yacht Lounge',
    subtitle: 'Boardwalk Bar, Cabana VIP & Charter Desk',
    w: 840,
    h: 520,
    floorCol: '#242024',
    floorAlt: '#2e282d',
    wallCol: '#574552',
    accentCol: '#fb7185',
    exitX: 420,
    exitY: 486,
    spawnX: 420,
    spawnY: 432,
    shopType: 'food',
    walls: [],
    props: [
      { x: 250, y: 80, w: 340, h: 48, kind: 'bar', solid: true, label: 'Siren Bay Cocktail Bar' },
      { id: 'bc_safe', x: 640, y: 80, w: 130, h: 66, kind: 'vault', solid: true, label: 'Charter Cash Safe ($520)', action: 'rob_vault', lootCash: 520 },
      { x: 70, y: 250, w: 160, h: 72, kind: 'sofa', solid: true, label: 'Oceanview Cabana' },
      { x: 610, y: 250, w: 160, h: 72, kind: 'sofa', solid: true, label: 'VIP Lounge' }
    ],
    ambientNpcs: [
      { x: 420, y: 152, name: 'Viktor Krol', col: '#fb7185', role: 'Club Host', line: 'JetSkis and yachts sit right off our pier. Stay clear of the northern fog bank after sundown.' }
    ]
  },

  observatory: {
    id: 'observatory',
    name: 'Solaris Cliff Observatory — Dome Control',
    subtitle: 'Deep-Space Array, Sector-0 Signal Dish & Lab',
    w: 900,
    h: 580,
    floorCol: '#141d2b',
    floorAlt: '#1b273a',
    wallCol: '#344c6e',
    accentCol: '#38bdf8',
    exitX: 450,
    exitY: 546,
    spawnX: 450,
    spawnY: 492,
    walls: [
      { x: 0, y: 250, w: 310, h: 16 },
      { x: 590, y: 250, w: 310, h: 16 }
    ],
    props: [
      { id: 'obs_dish', x: 320, y: 66, w: 260, h: 72, kind: 'terminal', solid: true, label: 'Sector-0 Deep Signal Array', action: 'hack_terminal', lootCash: 380 },
      { x: 70, y: 74, w: 170, h: 64, kind: 'server', solid: true, label: 'Spectrometer Rack A' },
      { x: 660, y: 74, w: 170, h: 64, kind: 'server', solid: true, label: 'Spectrometer Rack B' },
      { id: 'obs_lock', x: 70, y: 340, w: 160, h: 58, kind: 'locker', solid: true, label: 'Research Supply Locker', action: 'loot_locker', lootCash: 190 }
    ],
    ambientNpcs: [
      { x: 450, y: 165, name: 'Dr. Orson Hale', col: '#38bdf8', role: 'Astrophysicist', line: 'Three massive bio-energy signatures are pulsing on Sector-0 right now. Whatever is out there is awake.' }
    ]
  },

  container_port: {
    id: 'container_port',
    name: 'Kestrel Container Port — Customs Warehouse',
    subtitle: 'Manifest Office, Sealed Containers & Crane Dispatch',
    w: 880,
    h: 560,
    floorCol: '#1f2326',
    floorAlt: '#272c30',
    wallCol: '#4c565e',
    accentCol: '#f97316',
    exitX: 440,
    exitY: 526,
    spawnX: 440,
    spawnY: 472,
    walls: [
      { x: 250, y: 180, w: 18, h: 170 },
      { x: 610, y: 180, w: 18, h: 170 }
    ],
    props: [
      { id: 'kp_term', x: 330, y: 68, w: 220, h: 58, kind: 'terminal', solid: true, label: 'Customs Manifest Computer', action: 'hack_terminal', lootCash: 320 },
      { id: 'kp_c1', x: 64, y: 72, w: 150, h: 86, kind: 'crate', solid: true, label: 'Black Container #409', action: 'loot_locker', lootCash: 460 },
      { id: 'kp_c2', x: 666, y: 72, w: 150, h: 86, kind: 'crate', solid: true, label: 'Military Surplus Crate', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 440, y: 155, name: 'Kira Vance', col: '#f97316', role: 'Port Boss', line: 'Three sealed crates came off a ghost freighter last night with Fort Morrow stamps.' }
    ]
  },

  ironwood: {
    id: 'ironwood',
    name: 'Ironwood Forest — Ranger Station',
    subtitle: 'Firewatch Maps, Radio Tower & Field Gear',
    w: 760,
    h: 500,
    floorCol: '#24211b',
    floorAlt: '#2d2922',
    wallCol: '#544a38',
    accentCol: '#22c55e',
    exitX: 380,
    exitY: 466,
    spawnX: 380,
    spawnY: 414,
    walls: [],
    props: [
      { id: 'iw_radio', x: 260, y: 66, w: 240, h: 52, kind: 'terminal', solid: true, label: 'Forest Radio & Beacon Scanner', action: 'hack_terminal', lootCash: 210 },
      { id: 'iw_rest', x: 64, y: 80, w: 140, h: 66, kind: 'sofa', solid: true, label: 'Ranger Bunk (Rest)', action: 'rest_couch' },
      { id: 'iw_gear', x: 556, y: 80, w: 140, h: 66, kind: 'locker', solid: true, label: 'Field Trauma Locker', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 380, y: 150, name: 'Tessa Lin', col: '#22c55e', role: 'Park Ranger', line: 'Unmarked drones have been sweeping the ridge road every night since the power surge.' }
    ]
  },

  prison: {
    id: 'prison',
    name: 'Blackwater Penitentiary — Cellblock & Control',
    subtitle: 'Maximum Security Island Facility — Restricted Access',
    w: 960,
    h: 620,
    floorCol: '#1c1f26',
    floorAlt: '#242830',
    wallCol: '#475061',
    accentCol: '#94a3b8',
    exitX: 480,
    exitY: 586,
    spawnX: 480,
    spawnY: 530,
    securityLevel: 2,
    walls: [
      { x: 0, y: 245, w: 350, h: 20 },
      { x: 610, y: 245, w: 350, h: 20 }
    ],
    props: [
      { x: 60, y: 56, w: 130, h: 120, kind: 'cell', solid: true, label: 'Isolation Cell 01' },
      { x: 210, y: 56, w: 130, h: 120, kind: 'cell', solid: true, label: 'Isolation Cell 02' },
      { x: 620, y: 56, w: 130, h: 120, kind: 'cell', solid: true, label: 'Off-Book Wing A' },
      { x: 770, y: 56, w: 130, h: 120, kind: 'cell', solid: true, label: 'Off-Book Wing B' },
      { id: 'pr_ctrl', x: 380, y: 74, w: 200, h: 68, kind: 'terminal', solid: true, label: 'Cellblock Override Console', action: 'hack_terminal', lootCash: 420 },
      { id: 'pr_arm', x: 70, y: 330, w: 180, h: 68, kind: 'locker', solid: true, label: 'Corrections Armory', action: 'armor_bench' }
    ],
    ambientNpcs: [
      { x: 480, y: 180, name: 'Warden Garrick', col: '#94a3b8', role: 'Warden', isGuard: true, line: 'No lawyers, no cameras, no exit boat. You are trespassing on Blackwater Island!' },
      { x: 720, y: 330, name: 'Blackwater Guard', col: '#475569', role: 'Armed Guard', isGuard: true, line: 'Lock down the cellblock! Intruder on the floor!' }
    ]
  },

  nightclub: {
    id: 'nightclub',
    name: 'Crimson Nightclub & Syndicate Lounge',
    subtitle: 'Neon Dancefloor, VIP Mezzanine & Backroom Safe',
    w: 900,
    h: 580,
    floorCol: '#1f1422',
    floorAlt: '#2b1a30',
    wallCol: '#59335c',
    accentCol: '#f43f5e',
    exitX: 450,
    exitY: 546,
    spawnX: 450,
    spawnY: 492,
    shopType: 'arcade',
    walls: [
      { x: 0, y: 225, w: 300, h: 18 },
      { x: 600, y: 225, w: 300, h: 18 }
    ],
    props: [
      { x: 270, y: 76, w: 360, h: 48, kind: 'bar', solid: true, label: 'Crimson Velvet Bar' },
      { id: 'nc_safe', x: 690, y: 74, w: 140, h: 74, kind: 'vault', solid: true, label: 'VIP Backroom Safe ($740)', action: 'rob_vault', lootCash: 740 },
      { x: 70, y: 295, w: 160, h: 74, kind: 'sofa', solid: true, label: 'Syndicate Booth West' },
      { x: 670, y: 295, w: 160, h: 74, kind: 'sofa', solid: true, label: 'Syndicate Booth East' }
    ],
    ambientNpcs: [
      { x: 450, y: 155, name: 'Dante Cross', col: '#f43f5e', role: 'Club Owner', line: 'Keep your iron holstered on my floor, Vale. The music is loud so deals stay quiet.' }
    ]
  },

  customs_east: {
    id: 'customs_east',
    name: 'Midnight Customs & Turbo Lab',
    subtitle: 'Nitrous Kits, Carbon Wings, Underglow & Custom Paint',
    w: 880,
    h: 540,
    floorCol: '#1b1d28',
    floorAlt: '#242736',
    wallCol: '#4a4e6b',
    accentCol: '#ec4899',
    exitX: 440,
    exitY: 506,
    spawnX: 440,
    spawnY: 452,
    shopType: 'garage',
    walls: [],
    props: [
      { x: 70, y: 76, w: 205, h: 108, kind: 'carbay', solid: true, label: 'Nitro & Twin-Turbo Bay' },
      { x: 605, y: 76, w: 205, h: 108, kind: 'carbay', solid: true, label: 'Neon & Aero Lab' },
      { x: 320, y: 225, w: 240, h: 46, kind: 'counter', solid: true, label: 'Midnight Customs Counter' }
    ],
    ambientNpcs: [
      { x: 440, y: 195, name: 'Rico Vega', col: '#ec4899', role: 'Master Tuner', line: 'Pull any ride into the street bay outside for Nitrous, Underglow, Carbon Wings, and Sport Coilovers.' }
    ]
  },

  haunted_house: {
    id: 'haunted_house',
    name: 'Blackwood Hollow Manor',
    subtitle: 'Abandoned Victorian Parlor · Hidden Deep-Forest Estate',
    w: 920,
    h: 640,
    floorCol: '#1b1620',
    floorAlt: '#241d2b',
    wallCol: '#3b3047',
    accentCol: '#a855f7',
    exitX: 460,
    exitY: 604,
    spawnX: 460,
    spawnY: 546,
    walls: [
      { x: 0, y: 260, w: 340, h: 20 },
      { x: 580, y: 260, w: 340, h: 20 },
      { x: 260, y: 280, w: 18, h: 170 },
      { x: 642, y: 280, w: 18, h: 170 }
    ],
    props: [
      { x: 355, y: 42, w: 210, h: 96, kind: 'table', solid: true, label: 'Grand Cobwebbed Staircase' },
      { id: 'haunted_chest', x: 70, y: 66, w: 130, h: 66, kind: 'vault', solid: true, label: 'Blackwood Heirloom Chest', action: 'loot_locker', lootCash: 3500 },
      { id: 'haunted_diary', x: 710, y: 74, w: 145, h: 64, kind: 'desk', solid: true, label: 'Cursed Family Ledger', action: 'loot_locker', lootCash: 950 },
      { x: 70, y: 330, w: 140, h: 58, kind: 'sofa', solid: true, label: 'Moth-Eaten Velvet Divan' },
      { x: 705, y: 330, w: 145, h: 58, kind: 'desk', solid: true, label: 'Flickering Candelabra Altar' },
      { x: 390, y: 340, w: 140, h: 70, kind: 'table', solid: true, label: 'Dusty Séance Table' }
    ],
    ambientNpcs: [
      {
        x: 460,
        y: 215,
        name: 'Lady Evelyn Blackwood',
        col: '#a855f7',
        role: 'Phantom',
        line: 'No road leads to Blackwood Hollow, stranger. Take the iron heirloom chest before the forest fog seals the porch again...'
      }
    ]
  }
};

export function getInteriorForPoi(poiId: string, poiType: string, poiName: string): InteriorDef {
  if (INTERIORS[poiId]) return INTERIORS[poiId];
  if (poiType === 'haunted') return INTERIORS.haunted_house;
  if (poiId === 'dc') return INTERIORS.helix;
  if (poiId === 'hospital') return { ...INTERIORS.clinic, id: 'hospital', name: 'Veyra General — Emergency Wing' };
  if (poiId === 'hospital_coast') {
    return {
      ...INTERIORS.clinic,
      id: 'hospital_coast',
      name: 'St. Jude Coastal Hospital',
      subtitle: 'Coastal Trauma Wing & Burn Unit',
      ambientNpcs: [
        { x: 360, y: 284, name: 'Dr. Maya Chen', col: '#14b8a6', role: 'Trauma Surgeon', line: 'We pulled plasma shrapnel out of two boatmen rescued near Sector-0. Stay stocked on medkits.' }
      ]
    };
  }
  if (poiType === 'metro') return { ...INTERIORS.metro_station, id: `metro_${poiId}`, name: `${poiName} — Subway Platform` };
  if (poiType === 'tunnel') return INTERIORS.underground_tunnel;
  if (poiType === 'garage_home') return INTERIORS.player_garage;
  if (poiType === 'alien_citadel') return INTERIORS.alien_citadel_f1;
  if (poiType === 'airport') return INTERIORS.airport;
  if (poiType === 'casino') return INTERIORS.casino;
  if (poiType === 'racetrack') return INTERIORS.racetrack;
  if (poiType === 'quarry') return INTERIORS.quarry;
  if (poiType === 'observatory') return INTERIORS.observatory;
  if (poiType === 'prison') return INTERIORS.prison;
  if (poiType === 'nightclub') return INTERIORS.nightclub;
  if (poiType === 'bank') return { ...INTERIORS.bank, id: `bank_${poiId}`, name: poiName };
  if (poiType === 'pawn') return { ...INTERIORS.pawn, id: `pawn_${poiId}`, name: poiName };
  if (poiType === 'dealer') return { ...INTERIORS.dealer, id: `dealer_${poiId}`, name: poiName };
  if (poiType === 'fuel') return { ...INTERIORS.fuel, id: `fuel_${poiId}`, name: poiName };
  if (poiType === 'gun') return { ...INTERIORS.gun, id: `gun_${poiId}`, name: poiName };
  if (poiType === 'food') return { ...INTERIORS.food, id: `food_${poiId}`, name: poiName };
  if (poiType === 'clinic') return { ...INTERIORS.clinic, id: `clinic_${poiId}`, name: poiName };
  if (poiType === 'store') return { ...INTERIORS.store, id: `store_${poiId}`, name: poiName };
  if (poiType === 'arcade') return { ...INTERIORS.lantern, id: `arc_${poiId}`, name: poiName };
  if (poiType === 'garage') return poiId === 'customs_east' ? INTERIORS.customs_east : { ...INTERIORS.juno, id: `gar_${poiId}`, name: poiName };
  if (poiId === 'military_armory') return INTERIORS.military_armory;
  if (poiType === 'police') return INTERIORS.police;
  if (poiType === 'military') return INTERIORS.military;
  return { ...INTERIORS.generic, id: `loc_${poiId}`, name: poiName, subtitle: 'Interior Access' };
}
