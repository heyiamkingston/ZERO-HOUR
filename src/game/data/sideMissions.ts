import type { SideMissionDef } from '../types';

export const SIDE_MISSIONS: SideMissionDef[] = [
  {
    id: 'side_bank_heist',
    title: 'Veyra Credit Vault Score',
    category: 'Heist',
    giver: 'Juno',
    reward: 1850,
    summary:
      'Enter Veyra Credit Bank, disable the CCTV security terminal, crack the steel vault inside, and shake the police pursuit.',
    locId: 'bank',
    kind: 'bank_heist'
  },
  {
    id: 'side_casino_vip',
    title: 'Grand Veyra VIP Sweep',
    category: 'Heist',
    giver: 'Sloane Mercer',
    reward: 2600,
    summary:
      'Syndicate fixers locked down Grand Veyra Casino’s courtyard. Clear out 5 armed guards around the casino plaza and claim the VIP payout.',
    locId: 'casino',
    kind: 'casino_vip',
    enemiesCount: 5
  },
  {
    id: 'side_apex_time_trial',
    title: 'Apex Circuit Velocity Run',
    category: 'Motorsport',
    giver: 'Rico Vega',
    reward: 1750,
    summary:
      'Take any sports car, hypercar, or bike to Apex Motorsport Circuit and hit 145+ km/h along the track straightaway (Nitrous [Shift] helps!).',
    locId: 'racetrack',
    kind: 'apex_time_trial'
  },
  {
    id: 'side_airport_contraband',
    title: 'Runway 07 Charter Ambush',
    category: 'Bounty',
    giver: 'Capt. Nadia Korr',
    reward: 2100,
    summary:
      'Helix mercenaries seized a charter cargo load at Veyra Intl Airport. Neutralize 5 armed smugglers on the airport apron.',
    locId: 'airport',
    kind: 'airport_contraband',
    enemiesCount: 5
  },
  {
    id: 'side_crimson_bouncer',
    title: 'Crimson Nightclub Sweep',
    category: 'Street Brawl',
    giver: 'Dante Cross',
    reward: 1450,
    summary:
      'Rival enforcers are shaking down VIP guests outside Crimson Nightclub in Redhook. Clear out 4 enforcers to restore order.',
    locId: 'nightclub',
    kind: 'crimson_bouncer',
    enemiesCount: 4
  },
  {
    id: 'side_observatory_signal',
    title: 'Solaris Deep-Sea Calibration',
    category: 'Courier',
    giver: 'Dr. Maya Chen',
    reward: 1600,
    summary:
      'Drive up the east coast cliffs to Solaris Observatory and lock in the deep-ocean anomaly dish aimed toward Sector-0.',
    locId: 'observatory',
    kind: 'observatory_signal'
  },
  {
    id: 'side_alien_boss_bounty',
    title: 'Sector-0 Alien Boss Bounty',
    category: 'Bounty',
    giver: 'Tessa Lin',
    reward: 5500,
    summary:
      'Take a boat from Seafront Yacht Pier to isolated Sector-0 Island and defeat any multi-phase Alien Boss (Krell, Vexis, or Hyperion).',
    locId: 'marina_s',
    targetLocId: 'alien_citadel',
    kind: 'alien_boss_bounty'
  },
  {
    id: 'side_boat_chase',
    title: 'Harbour Smuggler Intercept',
    category: 'Maritime',
    giver: 'Omar Haddad',
    reward: 1350,
    summary:
      'Head to Harbour Marina Pier, board a speedboat on the water, and intercept a fleeing Helix smuggler skiff before it clears the bay.',
    locId: 'marina',
    kind: 'boat_chase'
  },
  {
    id: 'side_car_export',
    title: 'Auto Exchange Hot Order',
    category: 'Auto Export',
    giver: 'Veyra Auto Broker',
    reward: 1200,
    summary:
      'Acquire a fast sports coupe or superbike anywhere in Veyra and deliver it intact to the Veyra Auto Exchange selling lot.',
    locId: 'dealer',
    kind: 'car_export',
    requiredModel: 'cinder'
  },
  {
    id: 'side_boardwalk_brawl',
    title: 'Waterfront Promenade Sweep',
    category: 'Street Brawl',
    giver: 'Isha Menon',
    reward: 850,
    summary:
      'Clear out armed extortion thugs hassling families along the Seafront Key waterfront walk path.',
    locId: 'seafront',
    kind: 'boardwalk_brawl',
    enemiesCount: 4
  },
  {
    id: 'side_fuel_run',
    title: 'Midnight Fuel Lifeline',
    category: 'Courier',
    giver: 'Mira Vale',
    reward: 780,
    summary:
      'Dr. Sana’s mobile clinic generator is running dry. Pick up emergency fuel at Ashline Fuel Depot and deliver it to Iqbal Clinic.',
    locId: 'fuel_hq',
    targetLocId: 'clinic',
    kind: 'fuel_run'
  },
  {
    id: 'side_bridge_escape',
    title: 'Two-Bridge Blockade Run',
    category: 'Pursuit',
    giver: 'Niko Sen',
    reward: 1150,
    summary:
      'Draw VPD interceptors across Harbourfront Suspension Bridge to Harbour Island, survive their stop-and-pull tactics, and lose your heat.',
    locId: 'harbour',
    kind: 'bridge_escape'
  },
  {
    id: 'side_bare_knuckle',
    title: 'Ashline Bare-Knuckle Ring',
    category: 'Street Brawl',
    giver: 'Mack Rellan',
    reward: 950,
    summary:
      'Step into Ashline Market and drop 3 tough enforcers using your Bare Knuckles punch combo [F]—no firearms needed.',
    locId: 'ashline',
    kind: 'bare_knuckle',
    enemiesCount: 3
  },
  {
    id: 'side_pawn_repo',
    title: 'Golden Crown Repo Job',
    category: 'Heist',
    giver: 'Mira Vale',
    reward: 920,
    summary:
      'Someone fenced our father’s antique torque wrench at Golden Crown Pawn. Go inside, clean out the back safe, and take back what is ours.',
    locId: 'pawn',
    kind: 'pawn_repo'
  }
];
