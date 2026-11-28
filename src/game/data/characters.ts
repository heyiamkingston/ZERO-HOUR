import type { CharacterDef } from '../types';

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'arin',
    name: 'Arin Vale',
    shortName: 'Arin',
    role: 'Former Courier & Fixer',
    faction: 'Independent',
    color: '#ff3d81',
    jacket: '#2d3748',
    hair: '#1a1a24',
    hat: 'none',
    bio: 'You. Knows every shortcut, rail siding, and back alley in Veyra.',
    startsRevealed: true
  },
  {
    id: 'mira',
    name: 'Mira Vale',
    shortName: 'Mira',
    role: 'Owner, Vale Repairs',
    faction: 'Family',
    color: '#f59e0b',
    jacket: '#b45309',
    hair: '#3b2418',
    hat: 'cap',
    bio: 'Your sister. Keeps the workshop running and lets you crash in the flat upstairs.',
    startsRevealed: true
  },
  {
    id: 'niko',
    name: 'Niko Sen',
    shortName: 'Niko',
    role: 'Investigative Journalist',
    faction: 'Free Press',
    color: '#fbbf24',
    jacket: '#785a3a',
    hair: '#1f2937',
    hat: 'none',
    bio: 'Independent reporter chasing the missing minute from Northgate Station.'
  },
  {
    id: 'leena',
    name: 'Dr. Leena Das',
    shortName: 'Leena',
    role: 'Senior Transit Engineer',
    faction: 'Veyra Metro',
    color: '#29d3e8',
    jacket: '#0e7490',
    hair: '#18181b',
    hat: 'none',
    bio: 'Built the control relays beneath Veyra’s rail network. Knows every locked tunnel.'
  },
  {
    id: 'mack',
    name: 'Marek "Mack" Rellan',
    shortName: 'Mack',
    role: 'Red Knives Leader',
    faction: 'Red Knives',
    color: '#ef4444',
    jacket: '#991b1b',
    hair: '#451a03',
    hat: 'none',
    bio: 'Controls Redhook garages with strict neighborhood rules—and secretly funds a clinic.'
  },
  {
    id: 'juno',
    name: 'Juno Pike',
    shortName: 'Juno',
    role: 'Street Racer & Mechanic',
    faction: 'Redhook',
    color: '#f472b6',
    jacket: '#9d174d',
    hair: '#1e1b4b',
    hat: 'beanie',
    bio: 'Tunes getaway cars and bikes at Juno’s Garage. Faster on wet asphalt than anyone in town.'
  },
  {
    id: 'isha',
    name: 'Isha Nair',
    shortName: 'Isha',
    role: 'Community Organizer',
    faction: 'Free Veyra',
    color: '#34d399',
    jacket: '#065f46',
    hair: '#171717',
    hat: 'none',
    bio: 'Leads the peaceful civic resistance against forced relocations in Eastbank.'
  },
  {
    id: 'rook',
    name: 'Tomas Rook',
    shortName: 'Rook',
    role: 'Deputy Police Commissioner',
    faction: 'Police Command',
    color: '#60a5fa',
    jacket: '#1e3a8a',
    hair: '#64748b',
    hat: 'cap',
    bio: 'Chief Kade’s second-in-command. Realizing too late what his off-book unit is really for.',
    startsRevealed: true
  },
  {
    id: 'voss',
    name: 'Mayor Selene Voss',
    shortName: 'Voss',
    role: 'Mayor of Veyra',
    faction: 'Voss Administration',
    color: '#c084fc',
    jacket: '#4c1d95',
    hair: '#d6d3d1',
    hat: 'none',
    bio: 'Elected on a reform promise; quietly orchestrating an emergency-powers overhaul.'
  },
  {
    id: 'kade',
    name: 'Chief Darius Kade',
    shortName: 'Kade',
    role: 'Police Chief',
    faction: 'Police Command',
    color: '#3b82f6',
    jacket: '#172554',
    hair: '#334155',
    hat: 'cap',
    bio: 'Commands VPD Headquarters and an off-book intelligence detachment with ruthless discipline.'
  },
  {
    id: 'sana',
    name: 'Dr. Sana Iqbal',
    shortName: 'Sana',
    role: 'Community Physician',
    faction: 'Iqbal Clinic',
    color: '#2dd4bf',
    jacket: '#f1f5f9',
    hair: '#1e1b18',
    hat: 'none',
    bio: 'Treats anyone who walks through her doors in Old Quarter, no questions asked.'
  },
  {
    id: 'omar',
    name: 'Omar Quill',
    shortName: 'Omar',
    role: 'Dockworkers’ Union Rep',
    faction: 'Dockworkers’ Union',
    color: '#a3e635',
    jacket: '#3f6212',
    hair: '#52525b',
    hat: 'beanie',
    bio: 'Controls cargo movement at Harbourfront and refuses to let his crew become collateral.'
  },
  {
    id: 'eli',
    name: 'Eli Mercer',
    shortName: 'Eli',
    role: 'Municipal Archivist',
    faction: 'City Records',
    color: '#d4a373',
    jacket: '#5c4033',
    hair: '#9ca3af',
    hat: 'none',
    bio: 'Keeps the old paper ledgers and land deeds that Helix cannot silently edit.'
  },
  {
    id: 'vera',
    name: 'Vera Holt',
    shortName: 'Vera',
    role: 'Helix Security Director',
    faction: 'Helix Civic Systems',
    color: '#cbd5e1',
    jacket: '#0f172a',
    hair: '#475569',
    hat: 'visor',
    bio: 'Runs corporate security and algorithmic tracking for Helix Civic Systems.'
  },
  {
    id: 'switchman',
    name: 'The Switchman',
    shortName: 'Switchman',
    role: 'Anonymous Rail Insider',
    faction: 'Unknown',
    color: '#94a3b8',
    jacket: '#334155',
    hair: '#0f172a',
    hat: 'beanie',
    bio: 'Sends encrypted routing hints through Veyra’s rail terminals. True identity concealed until Act VI.'
  },
  {
    id: 'rico',
    name: 'Rico Vega',
    shortName: 'Rico',
    role: 'Apex Drift Champion & Tuner',
    faction: 'Midnight Customs',
    color: '#ec4899',
    jacket: '#831843',
    hair: '#18181b',
    hat: 'cap',
    bio: 'Runs Midnight Customs & Turbo Lab beside Apex Circuit. Knows every street racing syndicate on the coast.'
  },
  {
    id: 'sloane',
    name: 'Sloane Mercer',
    shortName: 'Sloane',
    role: 'Grand Casino Floor Boss',
    faction: 'Veyra Syndicate',
    color: '#eab308',
    jacket: '#713f12',
    hair: '#292524',
    hat: 'none',
    bio: 'Manages the Grand Veyra Casino vault and high-roller suites. Trades secrets for favors that stick.'
  },
  {
    id: 'garrick',
    name: 'Warden Garrick',
    shortName: 'Garrick',
    role: 'Blackwater Prison Warden',
    faction: 'Corrections',
    color: '#94a3b8',
    jacket: '#1e293b',
    hair: '#64748b',
    hat: 'cap',
    bio: 'Commands Blackwater Penitentiary Island off the west coast. Runs off-record holding wings for Kade.'
  },
  {
    id: 'orson',
    name: 'Dr. Orson Hale',
    shortName: 'Orson',
    role: 'Solaris Chief Astrophysicist',
    faction: 'Solaris Observatory',
    color: '#38bdf8',
    jacket: '#1e3a8a',
    hair: '#cbd5e1',
    hat: 'none',
    bio: 'Monitors deep-sea electromagnetic anomalies from Solaris Cliff Observatory—including Sector-0 signals.'
  },
  {
    id: 'nadia',
    name: 'Capt. Nadia Korr',
    shortName: 'Nadia',
    role: 'Veyra International Cargo Pilot',
    faction: 'Veyra Aviation',
    color: '#06b6d4',
    jacket: '#164e63',
    hair: '#3f2e26',
    hat: 'visor',
    bio: 'Flies unmarked freight charters out of Veyra International Airport. Saw black-budget crates arrive from Fort Morrow.'
  },
  {
    id: 'dante',
    name: 'Dante Cross',
    shortName: 'Dante',
    role: 'Crimson Nightclub Impresario',
    faction: 'Veyra Syndicate',
    color: '#f43f5e',
    jacket: '#881337',
    hair: '#171717',
    hat: 'none',
    bio: 'Owns the velvet-lit Crimson Nightclub. Every corrupt councillor, broker, and smuggler drinks in his back booths.'
  },
  {
    id: 'kira',
    name: 'Kira Vance',
    shortName: 'Kira',
    role: 'Harbour Crane & Smuggler Boss',
    faction: 'Kestrel Port',
    color: '#f97316',
    jacket: '#7c2d12',
    hair: '#27272a',
    hat: 'beanie',
    bio: 'Runs the night shift at Kestrel Container Port. Tracks sealed black containers before customs sees the manifests.'
  },
  {
    id: 'bram',
    name: 'Bram Holloway',
    shortName: 'Bram',
    role: 'Obsidian Quarry Foreman',
    faction: 'Quarry Crew',
    color: '#d97706',
    jacket: '#78350f',
    hair: '#57534e',
    hat: 'helmet',
    bio: 'Blasts bedrock at Obsidian Quarry. His drills broke into a metallic cavern wall that Helix sealed overnight.'
  },
  {
    id: 'tessa',
    name: 'Tessa Lin',
    shortName: 'Tessa',
    role: 'Ironwood Park Ranger',
    faction: 'Ironwood Reserve',
    color: '#22c55e',
    jacket: '#14532d',
    hair: '#1c1917',
    hat: 'cap',
    bio: 'Patrols Ironwood Pine Forest. Found scorched relay beacons and unmarked military drop crates in the ridge clearing.'
  },
  {
    id: 'viktor',
    name: 'Viktor Krol',
    shortName: 'Viktor',
    role: 'Siren Bay Beach Club Host',
    faction: 'Siren Bay',
    color: '#fb7185',
    jacket: '#9f1239',
    hair: '#d6d3d1',
    hat: 'none',
    bio: 'Hosts Siren Bay Beach Club and charters fast yachts across the strait—for clients who pay in cash.'
  },
  {
    id: 'maya',
    name: 'Dr. Maya Chen',
    shortName: 'Maya',
    role: 'St. Jude Trauma Surgeon',
    faction: 'St. Jude Coastal',
    color: '#14b8a6',
    jacket: '#e2e8f0',
    hair: '#18181b',
    hat: 'none',
    bio: 'Leads emergency surgery at St. Jude Coastal Hospital. Treated two fishermen burned by unknown plasma near Sector-0.'
  },
  {
    id: 'zarek',
    name: 'Commander Zarek',
    shortName: 'Zarek',
    role: 'Fort Morrow Garrison Commander',
    faction: 'Fort Morrow',
    color: '#84cc16',
    jacket: '#365314',
    hair: '#475569',
    hat: 'helmet',
    bio: 'Commands the 5-layer Fort Morrow superbase and its armored tank brigade. Answers directly to a hidden defense board.'
  }
];

export const CHAR_BY_ID: Record<string, CharacterDef> = Object.fromEntries(
  CHARACTERS.map((c) => [c.id, c])
);

export const FACTION_LABELS: Record<string, string> = {
  adm: 'Voss Administration',
  pol: 'Police Command',
  knv: 'Red Knives',
  fv: 'Free Veyra',
  hlx: 'Helix Civic Systems',
  dock: "Dockworkers' Union",
  syn: 'Veyra Syndicate',
  mil: 'Fort Morrow Garrison',
  sci: 'Solaris Observatory'
};

export const CHAPTER_NAMES = [
  'Last Train Home',
  'City of Favors',
  'The Public Record',
  'Manufactured Fire',
  'The Broken Coalition',
  'Zero Hour',
  'Deep Signal'
];
