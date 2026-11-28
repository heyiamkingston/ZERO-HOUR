import type { MissionDef } from '../types';

/**
 * 41 Additional Story Missions expanding Zero Hour: Veyra across all 7 Chapters
 * so EVERY chapter has 9 full multi-stage missions (63 Story Missions total!),
 * integrating all 12 new locations (Airport, Grand Casino, Apex Racetrack,
 * Obsidian Quarry, Siren Bay Beach Club, Solaris Observatory, Kestrel Container Port,
 * Ironwood Outpost, St. Jude Hospital, Blackwater Prison, Crimson Nightclub,
 * Midnight Customs) and all 12 new cast members!
 */
export const EXPANDED_MISSIONS: MissionDef[] = [
  // ==================== CHAPTER 1 ADDITIONS (6 new -> 9 total in Ch 1) ====================
  {
    id: 'EP01B_MIDNIGHT_CUSTOMS',
    num: 0,
    chap: 0,
    title: 'Turbo Smoke at Midnight',
    who: 'rico',
    mergedFrom: 'Chapter 1 · Midnight Customs & Apex Circuit',
    reward: 580,
    summary: 'Meet Rico Vega at Midnight Customs Lab to trace the modified getaway coupe seen speeding away from Northgate Station.',
    briefing: [
      'A twin-turbo coupe left burnt rubber outside Northgate minutes after the blackout.',
      'Visit Rico Vega inside Midnight Customs Lab, inspect the tire tread log, and run down the spotter fleeing toward Apex Circuit.'
    ],
    outcomeNote: 'Rico confirms Helix contractors paid cash for untraceable carbon parts and points you toward Crimson Nightclub.',
    revealChars: ['rico', 'juno'],
    hiddenCheckpoint: {
      id: 'hc_exp_01',
      title: 'Tuned ECU Chip',
      locId: 'customs_east',
      inInterior: true,
      ix: 180,
      iy: 130,
      detail: 'Tucked on the Nitro dyno bench is a spare ECU chip carrying a VPD impound barcode.',
      rewardCash: 220,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'customs_east', interiorId: 'customs_east', text: 'Enter Midnight Customs & Turbo Lab on Eastbank' },
      {
        t: 'talk',
        locId: 'customs_east',
        interiorId: 'customs_east',
        charId: 'rico',
        text: 'Talk to Rico Vega about the unmarked coupe from Northgate',
        dialogue: [
          { speakerId: 'rico', speakerName: 'Rico Vega', text: 'Arin Vale. Juno told me you were asking about a matte-black coupe running nitrous.' },
          {
            speakerId: 'rico',
            speakerName: 'Rico Vega',
            text: 'Their spotter just pulled out past Apex Speedway in a tuned drift coupe. Want the plate number or want to stop him yourself?',
            choices: [
              {
                label: '“I’ll catch him on the road right now.”',
                arinLine: 'Give me the direction—I’ll box him in before he reaches the bridge.',
                replySpeakerId: 'rico',
                replySpeakerName: 'Rico Vega',
                replyText: 'That’s the spirit. Swing back anytime for Nitrous, Wings, or Underglow!',
                repDelta: { knv: 1 }
              },
              {
                label: '“Give me every receipt he signed too.”',
                arinLine: 'I need paper proof alongside the driver, Rico. Keep those invoices safe.',
                replySpeakerId: 'rico',
                replySpeakerName: 'Rico Vega',
                replyText: 'Invoices are locked in my desk. Go grab that runner!',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'chase',
        locId: 'racetrack',
        text: 'Intercept the tuned getaway spotter racing past Apex Motorsport Circuit',
        chase: {
          targetName: 'Apex Getaway Spotter',
          mode: 'car',
          vehicleModel: 'drift_rx',
          speed: 255,
          hp: 90,
          maxDist: 1050,
          startLocId: 'racetrack',
          flavor: 'He’s pushing a widebody drift coupe—stay tight through the corners!'
        }
      },
      {
        t: 'phone',
        reportTo: 'mira',
        text: 'Call Mira on your Phone (T) with Rico’s garage lead',
        reportText: 'Mira, Rico at Midnight Customs confirmed the Northgate getaway car was tuned on a Helix cash tab. The driver pointed straight to Crimson Nightclub.',
        reportReply: 'Careful around Dante Cross’s club in Redhook, Arin—every deal there has teeth.'
      }
    ]
  },
  {
    id: 'EP01C_CRIMSON_BOOTH',
    num: 0,
    chap: 0,
    title: 'Velvet & Alibis',
    who: 'dante',
    mergedFrom: 'Chapter 1 · Crimson Nightclub',
    reward: 640,
    summary: 'Cross into Redhook to enter Crimson Nightclub, question Dante Cross, and clear the enforcers tailing you out of the lounge.',
    briefing: [
      'Dante Cross owns Crimson Nightclub—the quietest backroom in Redhook for off-book fixers.',
      'Step inside Crimson Nightclub, question Dante about the midnight couriers, and fight off the ambush outside.'
    ],
    outcomeNote: 'Dante admits a Casino floor runner paid for private rooms the night of the Northgate blackout.',
    revealChars: ['dante', 'sloane'],
    hiddenCheckpoint: {
      id: 'hc_exp_02',
      title: 'VIP Guest Roster',
      locId: 'nightclub',
      inInterior: true,
      ix: 140,
      iy: 325,
      detail: 'Left inside the west syndicate booth: a torn guest card initialed "S.M. — Grand Casino".',
      rewardCash: 240,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'nightclub', interiorId: 'nightclub', text: 'Enter Crimson Nightclub in Redhook' },
      {
        t: 'talk',
        locId: 'nightclub',
        interiorId: 'nightclub',
        charId: 'dante',
        text: 'Question Dante Cross at the Crimson Velvet Bar',
        dialogue: [
          { speakerId: 'dante', speakerName: 'Dante Cross', text: 'You’re Mira Vale’s brother. People asking about Platform 9 usually leave through the alley.' },
          {
            speakerId: 'dante',
            speakerName: 'Dante Cross',
            text: 'Two men wearing airport ground badges drank in my VIP booth until 11:30. Ask Capt. Nadia Korr what left Runway 27 that night.',
            choices: [
              {
                label: '“Appreciate the straight answer, Dante.”',
                arinLine: 'Keep the noise down and I won’t bring VPD to your velvet doors.',
                replySpeakerId: 'dante',
                replySpeakerName: 'Dante Cross',
                replyText: 'Smart kid. Watch your back in the parking lane—someone followed you across the bridge.',
                repDelta: { syn: 2 }
              },
              {
                label: '“You’re covering for Syndicate money.”',
                arinLine: 'You know who paid their tab, Dante. I’ll find out at the Casino myself.',
                replySpeakerId: 'dante',
                replySpeakerName: 'Dante Cross',
                replyText: 'Bold talk. Survive the street outside first.',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      { t: 'kill', locId: 'nightclub', n: 4, text: 'Clear the ambush squad waiting outside Crimson Nightclub' }
    ]
  },
  {
    id: 'EP01D_RUNWAY_TWENTY_SEVEN',
    num: 0,
    chap: 0,
    title: 'Runway Twenty-Seven',
    who: 'nadia',
    mergedFrom: 'Chapter 1 · Veyra International Airport',
    reward: 720,
    summary: 'Head south to Veyra International Airport to meet Capt. Nadia Korr and pull the ghost-charter manifest from Hangar Control.',
    briefing: [
      'A dark-transponder cargo plane taxied off Runway 27 an hour after the Northgate incident.',
      'Enter Veyra International Airport, talk to Capt. Nadia Korr, and inspect the charter flight log.'
    ],
    outcomeNote: 'The ghost charter carried sealed crates tagged for Obsidian Quarry and Fort Morrow.',
    revealChars: ['nadia', 'bram'],
    hiddenCheckpoint: {
      id: 'hc_exp_03',
      title: 'Unfiled Flight Strip',
      locId: 'airport',
      inInterior: true,
      ix: 150,
      iy: 115,
      detail: 'Stuck beneath a cargo pallet inside Hangar Control is a carbon flight strip signed by a Helix dispatcher.',
      rewardCash: 260,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'airport', interiorId: 'airport', text: 'Enter Veyra International Airport Terminal & Hangar' },
      {
        t: 'talk',
        locId: 'airport',
        interiorId: 'airport',
        charId: 'nadia',
        text: 'Meet Capt. Nadia Korr at Flight Dispatch',
        dialogue: [
          { speakerId: 'nadia', speakerName: 'Capt. Nadia Korr', text: 'Keep your voice low, Vale. Tower cameras record everything except Hangar 4.' },
          { speakerId: 'nadia', speakerName: 'Capt. Nadia Korr', text: 'Pull the cargo sheet off my desk—two armored trucks took those crates straight up to Obsidian Quarry.' }
        ]
      },
      {
        t: 'paper',
        locId: 'airport',
        interiorId: 'airport',
        text: 'Inspect the Unmarked Charter Cargo Manifest',
        paper: {
          id: 'doc_airport_charter',
          title: 'Veyra Intl Charter Log — Ghost Flight VY-00',
          docType: 'AVIATION MANIFEST',
          stamp: 'NO TRANSPONDER',
          foundHow: 'Capt. Nadia Korr slid the grease-smudged tarmac log across the dispatch counter.',
          body: [
            'AIRCRAFT: Unregistered twin-turboprop cleared by Emergency Municipal Order.',
            'CARGO: 6 lead-lined relay trunks transferred to Obsidian Quarry & Fort Morrow.',
            'ESCORT: Two matte-black Guardian SUVs bearing Helix Civic plates.'
          ],
          clueSummary: 'Helix flew heavy relay hardware in through Veyra Airport the same night Samir disappeared.',
          reportTo: 'niko',
          missionId: 'EP01D_RUNWAY_TWENTY_SEVEN'
        }
      },
      {
        t: 'phone',
        reportTo: 'niko',
        text: 'Call Niko Sen on your Phone (T) with the airport flight log',
        reportText: 'Niko, Capt. Nadia Korr just gave me proof an unmarked cargo flight landed on Runway 27 during the blackout and hauled lead-lined crates to Obsidian Quarry.',
        reportReply: 'That ties aviation directly to the transit shutdown! Check out the Quarry foreman next.'
      }
    ]
  },
  {
    id: 'EP01E_OBSIDIAN_SHAFT',
    num: 0,
    chap: 0,
    title: 'Dust in Obsidian Shaft',
    who: 'bram',
    mergedFrom: 'Chapter 1 · Obsidian Quarry',
    reward: 780,
    summary: 'Drive north to Obsidian Quarry to speak with Foreman Bram Holloway and fight off the Helix guards sealing Shaft 4.',
    briefing: [
      'Foreman Bram Holloway watched Helix pour concrete over a metallic vault his drills uncovered at Obsidian Quarry.',
      'Meet Bram inside Blast Control and drive out the armed contractors locking down the canyon road.'
    ],
    outcomeNote: 'Bram hands you a sheared copper tag showing the same serial stamp as Northgate’s missing relay.',
    revealChars: ['bram', 'tessa'],
    hiddenCheckpoint: {
      id: 'hc_exp_04',
      title: 'Quarry Core Sample',
      locId: 'quarry',
      inInterior: true,
      ix: 140,
      iy: 115,
      detail: 'A dull titanium shard chipped from Shaft 4—warm to the touch and etched with strange parallel grooves.',
      rewardCash: 290,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'quarry', interiorId: 'quarry', text: 'Enter Obsidian Quarry Blast Control' },
      {
        t: 'talk',
        locId: 'quarry',
        interiorId: 'quarry',
        charId: 'bram',
        text: 'Speak with Foreman Bram Holloway',
        dialogue: [
          { speakerId: 'bram', speakerName: 'Bram Holloway', text: 'My drill bits snapped against solid alloy fifty meters down—and ten minutes later Helix men showed up with rifles.' },
          { speakerId: 'bram', speakerName: 'Bram Holloway', text: 'Clear their roadblock outside my yard before they torch my seismic logs!' }
        ]
      },
      { t: 'kill', locId: 'quarry', n: 5, text: 'Clear the Helix security squad blocking Obsidian Quarry' }
    ]
  },
  {
    id: 'EP01F_IRONWOOD_BEACON',
    num: 0,
    chap: 0,
    title: 'Pines on the Ridge',
    who: 'tessa',
    mergedFrom: 'Chapter 1 · Ironwood Pine Forest',
    reward: 820,
    summary: 'Cross Westmoor Bridge into Ironwood Pine Forest to assist Ranger Tessa Lin and recover a downed surveillance relay.',
    briefing: [
      'Ranger Tessa Lin spotted unmarked drones sweeping the ridge above Westmoor Heights.',
      'Visit Ironwood Ranger Outpost, inspect the intercepted signal log, and lose the patrol unit alerted by the beacon.'
    ],
    outcomeNote: 'The forest relay triangulates directly between Meridian Hall, Solaris Observatory, and Fort Morrow.',
    revealChars: ['tessa', 'orson'],
    hiddenCheckpoint: {
      id: 'hc_exp_05',
      title: 'Scorched Drone Battery',
      locId: 'ironwood',
      wxOffset: 110,
      wyOffset: -80,
      detail: 'Found beneath a tall cedar near the ranger station: a Helix recon drone wing tagged "SECTOR-0 CALIBRATION".',
      rewardCash: 300,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'ironwood', interiorId: 'ironwood', text: 'Enter Ironwood Ranger Outpost in the NW pine ridge' },
      {
        t: 'talk',
        locId: 'ironwood',
        interiorId: 'ironwood',
        charId: 'tessa',
        text: 'Brief with Ranger Tessa Lin at the radio console',
        dialogue: [
          { speakerId: 'tessa', speakerName: 'Tessa Lin', text: 'Every midnight a drone drops down from the coast and pings this ridge. I recorded its burst frequency.' },
          { speakerId: 'tessa', speakerName: 'Tessa Lin', text: 'Take the log to Dr. Orson Hale at Solaris Observatory—and watch out, my scanner just tripped a VPD response.' }
        ]
      },
      { t: 'escape', heat: 2, text: 'Evade the ridge patrol alerted by the Ironwood radio sweep' }
    ]
  },
  {
    id: 'EP01G_SIREN_BAY_CHARTER',
    num: 0,
    chap: 0,
    title: 'Low Tide at Siren Bay',
    who: 'viktor',
    mergedFrom: 'Chapter 1 · Siren Bay Beach Club',
    reward: 880,
    summary: 'Visit Viktor Krol at Siren Bay Beach Club on Seafront Island to identify the boatman who ferried sealed cases out into the dark.',
    briefing: [
      'Someone rented a high-speed yacht out of Siren Bay Beach Club the same night Northgate went dark.',
      'Talk to Viktor Krol inside Siren Bay Beach Club and chase down the courier fleeing along the resort causeway.'
    ],
    outcomeNote: 'The yacht crew headed southeast toward uncharted open ocean—and Dr. Maya Chen treated one of their deckhands.',
    revealChars: ['viktor', 'maya'],
    hiddenCheckpoint: {
      id: 'hc_exp_06',
      title: 'Waterproof Pier Receipt',
      locId: 'beachclub',
      inInterior: true,
      ix: 675,
      iy: 110,
      detail: 'Tucked beside the charter cash safe: a fuel receipt for 180L of marine diesel paid in sequential bills.',
      rewardCash: 320,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'beachclub', interiorId: 'beachclub', text: 'Enter Siren Bay Beach Club on Seafront Key' },
      {
        t: 'talk',
        locId: 'beachclub',
        interiorId: 'beachclub',
        charId: 'viktor',
        text: 'Question Viktor Krol at the Siren Bay Bar',
        dialogue: [
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'Cash charters don’t leave names, Vale—except one kid came back with strange blue burns on his hands.' },
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'His buddy is pulling out onto the boardwalk on a JetSki-trailer truck right now. Catch him!' }
        ]
      },
      {
        t: 'chase',
        locId: 'seafront',
        text: 'Run down the Siren Bay deckhand fleeing across Seafront Key',
        chase: {
          targetName: 'Charter Deckhand',
          mode: 'car',
          vehicleModel: 'baja',
          speed: 250,
          hp: 95,
          maxDist: 1050,
          startLocId: 'beachclub',
          flavor: 'He’s cutting across the coastal boulevard in an off-road Baja buggy!'
        }
      }
    ]
  },

  // ==================== CHAPTER 2 ADDITIONS (6 new -> 9 total in Ch 2) ====================
  {
    id: 'EP02B_GRAND_CASINO_MARKERS',
    num: 0,
    chap: 1,
    title: 'House Edge at Grand Veyra',
    who: 'sloane',
    mergedFrom: 'Chapter 2 · Grand Veyra Casino',
    reward: 1050,
    summary: 'Step onto the marble floor of Grand Veyra Casino to meet Sloane Mercer and inspect the off-book council debt markers.',
    briefing: [
      'Half the city council owes silent markers to Grand Veyra Casino—and Sloane Mercer knows who bought their votes.',
      'Enter Grand Veyra Casino, strike a deal with Sloane, and inspect the high-roller debt sheet.'
    ],
    outcomeNote: 'Three swing-vote councillors had their gambling debts wiped clean by a Helix shell company.',
    revealChars: ['sloane', 'voss'],
    hiddenCheckpoint: {
      id: 'hc_exp_07',
      title: 'Gold VIP Chip',
      locId: 'casino',
      inInterior: true,
      ix: 140,
      iy: 415,
      detail: 'A heavy $500 ceremonial casino chip etched with an encrypted account number.',
      rewardCash: 380,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'casino', interiorId: 'casino', text: 'Enter Grand Veyra Casino on Seafront Key' },
      {
        t: 'talk',
        locId: 'casino',
        interiorId: 'casino',
        charId: 'sloane',
        text: 'Meet Floor Boss Sloane Mercer near the chip cage',
        dialogue: [
          { speakerId: 'sloane', speakerName: 'Sloane Mercer', text: 'I run odds, Arin, and right now Voss’s emergency decree hurts my floor revenue.' },
          {
            speakerId: 'sloane',
            speakerName: 'Sloane Mercer',
            text: 'Look at the marker sheet behind the cage. Just don’t tell Chief Kade where you got it.',
            choices: [
              {
                label: '“Keep my name off your cameras and we’re even.”',
                arinLine: 'Scrub my entry footage and I’ll focus my heat on Helix, not your floor.',
                replySpeakerId: 'sloane',
                replySpeakerName: 'Sloane Mercer',
                replyText: 'Already looped your camera feed. Go read the ledger.',
                repDelta: { syn: 2 }
              },
              {
                label: '“Nobody stays clean when they launder council votes.”',
                arinLine: 'I’ll take the ledger, Sloane—and you can explain yourself when the press prints it.',
                replySpeakerId: 'sloane',
                replySpeakerName: 'Sloane Mercer',
                replyText: 'Always the idealist. Read fast and walk out calmly.',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'paper',
        locId: 'casino',
        interiorId: 'casino',
        text: 'Inspect the Grand Casino Council Debt Markers',
        paper: {
          id: 'doc_casino_markers',
          title: 'Grand Veyra Casino — Settled Marker Schedule',
          docType: 'VIP CREDIT LEDGER',
          stamp: 'PAID IN FULL — HELIX TRUST',
          foundHow: 'Sloane unlocked the mahogany ledger drawer beneath the high-roller cage.',
          body: [
            'THREE COUNCIL MEMBERS: $240,000 in overdue markers settled overnight by "Northgate Civic Holdings".',
            'CONDITION: Unanimous absence during the Eastbank Zoning & Emergency Powers reading.',
            'BROKER SIGNATURE: Counter-signed by Dante Cross & Vera Holt.'
          ],
          clueSummary: 'Helix bought the council’s silence by quietly paying off gambling debts at Grand Veyra Casino.',
          reportTo: 'isha',
          missionId: 'EP02B_GRAND_CASINO_MARKERS'
        }
      }
    ]
  },
  {
    id: 'EP02C_KESTREL_CONTAINERS',
    num: 0,
    chap: 1,
    title: 'Container Four-Oh-Nine',
    who: 'kira',
    mergedFrom: 'Chapter 2 · Kestrel Container Port',
    reward: 1120,
    summary: 'Head to Kestrel Container Port to assist Kira Vance and defend the customs warehouse from mercenaries trying to erase Container #409.',
    briefing: [
      'Kira Vance isolated a black military container at Kestrel Port that bypassed customs inspection.',
      'Enter Kestrel Container Port, talk to Kira, and repel the hired guns raiding the crane yard.'
    ],
    outcomeNote: 'Container #409 holds ballistic plating and foreign energy cells addressed straight to Commander Zarek.',
    revealChars: ['kira', 'zarek'],
    hiddenCheckpoint: {
      id: 'hc_exp_08',
      title: 'Customs Seal Cutter',
      locId: 'container_port',
      inInterior: true,
      ix: 120,
      iy: 115,
      detail: 'Dropped beside Container #409: a brass customs seal stamped "FORT MORROW LAYER 4".',
      rewardCash: 360,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'container_port', interiorId: 'container_port', text: 'Enter Kestrel Container Port Warehouse' },
      {
        t: 'talk',
        locId: 'container_port',
        interiorId: 'container_port',
        charId: 'kira',
        text: 'Speak with Port Boss Kira Vance',
        dialogue: [
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'Omar told me you don’t blink when armed crews roll onto the piers.' },
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'Helix mercs just cut my perimeter fence to torch Container #409. Help me hold the yard!' }
        ]
      },
      { t: 'kill', locId: 'container_port', n: 6, text: 'Repel the mercenaries raiding Kestrel Container Port' }
    ]
  },
  {
    id: 'EP02D_APEX_PINKSLIPS',
    num: 0,
    chap: 1,
    title: 'Apex Heat Check',
    who: 'rico',
    mergedFrom: 'Chapter 2 · Apex Motorsport Circuit',
    reward: 1180,
    summary: 'Join Rico Vega at Apex Motorsport Circuit to outrun a syndicate street racer carrying encrypted VPD patrol schedules.',
    briefing: [
      'A Syndicate courier uses late-night Apex Circuit meets to pass VPD patrol blind-spot maps between Redhook and Eastbank.',
      'Meet Rico at Apex Paddock, chase down the courier’s supercar, and phone the routes to Juno.'
    ],
    outcomeNote: 'Juno maps every blind spot across Veyra’s bridges so your crew can move freely at night.',
    revealChars: ['rico', 'juno'],
    hiddenCheckpoint: {
      id: 'hc_exp_09',
      title: 'Apex Pit Transponder',
      locId: 'racetrack',
      inInterior: true,
      ix: 420,
      iy: 105,
      detail: 'A lap-timing beacon modded to jam nearby police speed traps.',
      rewardCash: 390,
      bonusEv: 1
    },
    steps: [
      { t: 'enter', locId: 'racetrack', interiorId: 'racetrack', text: 'Enter Apex Motorsport Circuit Paddock' },
      {
        t: 'talk',
        locId: 'racetrack',
        interiorId: 'racetrack',
        charId: 'rico',
        text: 'Get the syndicate driver’s car specs from Rico Vega',
        dialogue: [
          { speakerId: 'rico', speakerName: 'Rico Vega', text: 'He’s driving an orange Zenith Spyder with illegal plates. He just bolted south toward Harbourfront!' },
          { speakerId: 'rico', speakerName: 'Rico Vega', text: 'Catch him and take that patrol schedule—and if your ride feels slow, bolt on Nitrous at my lab.' }
        ]
      },
      {
        t: 'chase',
        locId: 'harbour',
        text: 'Chase down the Syndicate Courier in the Zenith GT Spyder',
        chase: {
          targetName: 'Syndicate Supercar Courier',
          mode: 'car',
          vehicleModel: 'zenith',
          speed: 275,
          hp: 105,
          maxDist: 1150,
          startLocId: 'racetrack',
          flavor: 'Watch the wide corners—his Zenith Spyder accelerates like a rocket!'
        }
      },
      {
        t: 'phone',
        reportTo: 'juno',
        text: 'Send the captured patrol blind-spot schedule to Juno by Phone (T)',
        reportText: 'Juno, I ran down the Apex courier and pulled VPD’s patrol blind-spot timings across all six bridges.',
        reportReply: 'Gold dust, Arin! I’m uploading them to Mira and Omar right now.'
      }
    ]
  },
  {
    id: 'EP02E_ST_JUDE_BURN_WARD',
    num: 0,
    chap: 1,
    title: 'Blue Burns at St. Jude',
    who: 'maya',
    mergedFrom: 'Chapter 2 · St. Jude Coastal Hospital',
    reward: 1220,
    summary: 'Visit Dr. Maya Chen at St. Jude Coastal Hospital to inspect the medical report on fishermen burned by unknown plasma near the outer reef.',
    briefing: [
      'Dr. Maya Chen quietly contacted Dr. Sana Iqbal after two coastal fishermen arrived with ionized plasma burns no conventional weapon makes.',
      'Enter St. Jude Coastal Hospital, review the trauma chart, and stop the two gunmen sent to silence the witness.'
    ],
    outcomeNote: 'The fishermen drifted close to an uncharted obsidian island southeast of Seafront Key before bright blue beams shattered their hull.',
    revealChars: ['maya', 'sana'],
    hiddenCheckpoint: {
      id: 'hc_exp_10',
      title: 'Plasma Shrapnel Vial',
      locId: 'hospital_coast',
      inInterior: true,
      ix: 560,
      iy: 100,
      detail: 'Sealed on Dr. Maya Chen’s ledger desk: a glass vial holding a glowing cyan metallic flake.',
      rewardCash: 410,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'hospital_coast', interiorId: 'hospital_coast', text: 'Enter St. Jude Coastal Hospital near Southpoint' },
      {
        t: 'talk',
        locId: 'hospital_coast',
        interiorId: 'hospital_coast',
        charId: 'maya',
        text: 'Speak with Trauma Surgeon Dr. Maya Chen',
        dialogue: [
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'These burns aren’t thermal fuel or arc welding, Arin. Whatever hit their trawler fired coherent cyan plasma.' },
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'Two men in dark suits just asked for the patients’ room numbers at reception. Stop them before they reach the ward!' }
        ]
      },
      { t: 'kill', locId: 'hospital_coast', n: 5, text: 'Stop the Helix silencing crew outside St. Jude Coastal Hospital' }
    ]
  },
  {
    id: 'EP02F_SOLARIS_DISH',
    num: 0,
    chap: 1,
    title: 'Static on Solaris Cliff',
    who: 'orson',
    mergedFrom: 'Chapter 2 · Solaris Observatory',
    reward: 1280,
    summary: 'Climb the eastern coastal promontory to Solaris Cliff Observatory and help Dr. Orson Hale trace the deep-sea radio burst.',
    briefing: [
      'Dr. Orson Hale’s cliffside dish picked up the exact same signal Tessa heard in Ironwood Forest—originating from deep ocean southeast of Veyra.',
      'Enter Solaris Observatory, read the telemetry spectrum, and report the offshore bearing to Leena.'
    ],
    outcomeNote: 'Orson maps three distinct bio-electric signatures pulsing inside the forbidden southeast ocean zone.',
    revealChars: ['orson', 'leena'],
    hiddenCheckpoint: {
      id: 'hc_exp_11',
      title: 'Starlight Calibration Tape',
      locId: 'observatory',
      inInterior: true,
      ix: 120,
      iy: 105,
      detail: 'Magnetic tape reel proving Solaris picked up the Sector-0 pulse three weeks before the Northgate murder.',
      rewardCash: 420,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'observatory', interiorId: 'observatory', text: 'Enter Solaris Cliff Observatory on the far east coast' },
      {
        t: 'talk',
        locId: 'observatory',
        interiorId: 'observatory',
        charId: 'orson',
        text: 'Meet Astrophysicist Dr. Orson Hale at Dome Control',
        dialogue: [
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'Ranger Lin sent her tape ahead. Look at the dish spectrum—it isn’t coming from orbit.' },
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'It’s bouncing off a five-story metallic spire on an uncharted island beyond Seafront Key.' }
        ]
      },
      {
        t: 'paper',
        locId: 'observatory',
        interiorId: 'observatory',
        text: 'Inspect the Solaris Deep-Signal Spectrum Printout',
        paper: {
          id: 'doc_solaris_spectrum',
          title: 'Solaris Observatory — Deep-Sea Telemetry Report',
          docType: 'SCIENTIFIC SPECTRUM',
          stamp: 'ANOMALY CLASS-OMEGA',
          foundHow: 'Dr. Orson Hale tore the warm thermal-paper readout straight from Spectrometer Rack A.',
          body: [
            'BEARING: 138° SE of Seafront Yacht Pier — completely isolated by deep water.',
            'EMISSIONS: Three high-output bio-energy bosses detected guarding the outer cove, inner labyrinth, and upper spire.',
            'COVER-UP: Helix civic relays are actively jamming public maritime radar in that quadrant.'
          ],
          clueSummary: 'Helix’s citywide relay grid isn’t just for spying on citizens—it’s hiding an active alien stronghold offshore.',
          reportTo: 'leena',
          missionId: 'EP02F_SOLARIS_DISH'
        }
      },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Call Dr. Leena Das on your Phone (T) with Orson’s spectrum report',
        reportText: 'Leena, Dr. Orson Hale at Solaris Observatory confirmed Helix’s grid is jamming a massive deep-sea anomaly southeast of Seafront!',
        reportReply: 'That explains why my subway relays kept drawing triple voltage at midnight. Keep digging, Arin.'
      }
    ]
  },
  {
    id: 'EP02G_CRIMSON_LEDGER',
    num: 0,
    chap: 1,
    title: 'Last Call at Crimson',
    who: 'dante',
    mergedFrom: 'Chapter 2 · Syndicate Debt & Blackwater Hint',
    reward: 1340,
    summary: 'Return to Crimson Nightclub to broker a truce between Mack’s crew and Dante Cross before Kade’s tactical squad hits Redhook.',
    briefing: [
      'A turf clash between Red Knives and Crimson Nightclub is exactly the pretext Chief Kade wants to declare martial law.',
      'Speak with Dante Cross at Crimson Nightclub, repel Kade’s plainclothes provocateurs, and shake the police heat.'
    ],
    outcomeNote: 'Dante whispers that Chief Kade is holding missing union witnesses off-book on Blackwater Penitentiary Island.',
    revealChars: ['dante', 'garrick'],
    hiddenCheckpoint: {
      id: 'hc_exp_12',
      title: 'Blackwater Ferry Pass',
      locId: 'nightclub',
      inInterior: true,
      ix: 710,
      iy: 330,
      detail: 'A laminated corrections ferry ticket signed by Warden Garrick—no prisoner names listed.',
      rewardCash: 430,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'nightclub', interiorId: 'nightclub', text: 'Enter Crimson Nightclub to meet Dante Cross' },
      {
        t: 'talk',
        locId: 'nightclub',
        interiorId: 'nightclub',
        charId: 'dante',
        text: 'Broker the Redhook truce with Dante Cross',
        dialogue: [
          { speakerId: 'dante', speakerName: 'Dante Cross', text: 'Kade sent plainclothes gunmen to fire on both my door and Mack’s garage so we’d blame each other.' },
          { speakerId: 'dante', speakerName: 'Dante Cross', text: 'Drop those agitators on the street outside—and I’ll give you Warden Garrick’s off-book prison boat schedule.' }
        ]
      },
      { t: 'kill', locId: 'redhook', n: 5, text: 'Stop Kade’s plainclothes provocateurs in Redhook' },
      { t: 'escape', heat: 2, text: 'Lose the VPD response cruisers before returning to Old Quarter' }
    ]
  },

  // ==================== CHAPTER 3 ADDITIONS (6 new -> 9 total in Ch 3) ====================
  {
    id: 'EP03B_BLACKWATER_WITNESS',
    num: 0,
    chap: 2,
    title: 'Ghosts of Blackwater Rock',
    who: 'garrick',
    mergedFrom: 'Chapter 3 · Blackwater Penitentiary Island',
    reward: 1480,
    summary: 'Launch a boat from Redhook Boat Dock to reach isolated Blackwater Penitentiary Island, infiltrate the cellblock, and extract the off-book detainee log.',
    briefing: [
      'Blackwater Penitentiary sits isolated off the western coast—zero bridges, guarded waters, and Warden Garrick’s off-record cells.',
      'Sail a boat across the west channel, breach Blackwater Penitentiary, grab the detainee manifest, and break out past the patrol boats.'
    ],
    outcomeNote: 'Three union crane operators who saw the Northgate body transferred are locked inside Blackwater under false charges.',
    revealChars: ['garrick', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_exp_13',
      title: 'Off-Book Intake Stamp',
      locId: 'prison',
      inInterior: true,
      ix: 460,
      iy: 105,
      detail: 'Stashed behind the cellblock console: Chief Kade’s handwritten seal ordering "NO ATTORNEY ACCESS".',
      rewardCash: 520,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'prison', interiorId: 'prison', text: 'Sail by boat to Blackwater Penitentiary Island and breach the cellblock' },
      {
        t: 'paper',
        locId: 'prison',
        interiorId: 'prison',
        text: 'Extract the Off-Book Detainee Manifest from Cellblock Control',
        paper: {
          id: 'doc_blackwater_intake',
          title: 'Blackwater Penitentiary — Unindexed Intake Log',
          docType: 'CORRECTIONS TRANSFER SHEET',
          stamp: 'WARDEN GARRICK EYES ONLY',
          foundHow: 'Arin pulled the carbon roster straight from the steel cellblock override desk while sirens echoed across the island.',
          body: [
            'WING A-01 to A-03: Three Harbourfront Union witnesses detained without booking numbers.',
            'AUTHORIZATION: Verbal executive hold from Chief Darius Kade & Mayor Voss’s chief of staff.',
            'TRANSFER SCHEDULE: Scheduled for permanent relocation once the Emergency Clause passes.'
          ],
          clueSummary: 'Warden Garrick is running a secret black-site wing on Blackwater Island to hide witnesses before the council vote.',
          reportTo: 'niko',
          missionId: 'EP03B_BLACKWATER_WITNESS'
        }
      },
      { t: 'escape', heat: 3, text: 'Escape Blackwater Penitentiary Island and shake the maritime pursuit' },
      {
        t: 'phone',
        reportTo: 'niko',
        text: 'Call Niko Sen on your Phone (T) with the Blackwater inmate log',
        reportText: 'Niko, I broke into Blackwater Penitentiary Island and pulled Warden Garrick’s off-book intake sheet. Kade is holding Omar’s missing crane operators there without charges!',
        reportReply: 'Front-page dynamite, Arin! Hold onto that sheet until we pair it with the Municipal Archive deeds!'
      }
    ]
  },
  {
    id: 'EP03C_HANGAR_BLACKBOX',
    num: 0,
    chap: 2,
    title: 'Night Flight Out of Veyra',
    who: 'nadia',
    mergedFrom: 'Chapter 3 · Airport Tarmac Intercept',
    reward: 1520,
    summary: 'Race back to Veyra International Airport where Helix gunmen are attempting to fly the shredded archive backup off the island.',
    briefing: [
      'Capt. Nadia Korr tipped off Eli that Helix is airlifting the original Eastbank land deeds out of Veyra International tonight.',
      'Hit the Airport tarmac, neutralize the extraction squad, and chase down the courier van fleeing Runway 27.'
    ],
    outcomeNote: 'Nadia delays the tower clearance long enough for you to recover the sealed deed trunk intact.',
    revealChars: ['nadia', 'eli'],
    hiddenCheckpoint: {
      id: 'hc_exp_14',
      title: 'Runway Baggage Tag',
      locId: 'airport',
      wxOffset: 120,
      wyOffset: 110,
      detail: 'Torn from the tarmac courier bag: destination coordinates pointing to an offshore shell vault.',
      rewardCash: 450,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'airport', n: 6, text: 'Stop the Helix airlift squad staging at Veyra International Airport' },
      {
        t: 'chase',
        locId: 'southpoint',
        text: 'Chase down the armored SUV fleeing the airport apron with the archive backup',
        chase: {
          targetName: 'Helix Archive Escort',
          mode: 'car',
          vehicleModel: 'armored_suv',
          speed: 260,
          hp: 145,
          maxDist: 1100,
          startLocId: 'airport',
          flavor: 'Heavy ballistic Guardian SUV—keep pouring fire into its engine block!'
        }
      },
      {
        t: 'phone',
        reportTo: 'eli',
        text: 'Confirm the recovered archive trunk with Eli Mercer by Phone (T)',
        reportText: 'Eli, I stopped the Helix airlift at Veyra International and pulled the stolen land deeds out of their SUV.',
        reportReply: 'Bless you, Arin! Bring the full file straight into the public record.'
      }
    ]
  },
  {
    id: 'EP03D_CASINO_BLACKMAIL',
    num: 0,
    chap: 2,
    title: 'Loaded Dice in Seafront',
    who: 'sloane',
    mergedFrom: 'Chapter 3 · Grand Casino Surveillance Raid',
    reward: 1580,
    summary: 'Sloane Mercer asks for help clearing rogue Helix auditors attempting to seize Grand Veyra Casino’s camera tapes of Chief Kade.',
    briefing: [
      'Grand Casino’s surveillance room holds uncut video of Chief Kade shaking hands with Vera Holt two hours before the Northgate blackout.',
      'Defend Grand Veyra Casino’s floor, speak with Sloane Mercer, and secure the camera tape.'
    ],
    outcomeNote: 'Sloane hands over the untouched master surveillance reel linking Kade and Helix in broad daylight.',
    revealChars: ['sloane', 'vera'],
    hiddenCheckpoint: {
      id: 'hc_exp_15',
      title: 'Backroom Tape Vault Key',
      locId: 'casino',
      inInterior: true,
      ix: 720,
      iy: 100,
      detail: 'Clipped under the surveillance console: a spare tape showing Mayor Voss’s limo parked in the Casino rear alley.',
      rewardCash: 490,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'casino', n: 6, text: 'Stop the Helix auditors storming Grand Veyra Casino' },
      { t: 'enter', locId: 'casino', interiorId: 'casino', text: 'Step inside Grand Veyra Casino to meet Sloane Mercer' },
      {
        t: 'talk',
        locId: 'casino',
        interiorId: 'casino',
        charId: 'sloane',
        text: 'Collect the untouched camera tape from Sloane Mercer',
        dialogue: [
          { speakerId: 'sloane', speakerName: 'Sloane Mercer', text: 'You just saved half my floor staff, Arin. Take the uncut reel of Kade and Vera Holt.' },
          { speakerId: 'sloane', speakerName: 'Sloane Mercer', text: 'When you drop it on the evening news, tell everyone Grand Veyra paid its debt to the city.' }
        ]
      }
    ]
  },
  {
    id: 'EP03E_QUARRY_SEISMIC_PROOF',
    num: 0,
    chap: 2,
    title: 'Bedrock & Concrete',
    who: 'bram',
    mergedFrom: 'Chapter 3 · Obsidian Quarry Cover-Up',
    reward: 1620,
    summary: 'Return to Obsidian Quarry with Bram Holloway to stop demolition charges planted to collapse the underground conduit shaft.',
    briefing: [
      'Helix rigged Shaft 4 at Obsidian Quarry to blow at midnight—wiping out the physical power tunnel linking the mainland to the sea.',
      'Fight through the demolition crew at Obsidian Quarry and inspect the blasting order.'
    ],
    outcomeNote: 'The blasting order reveals Fort Morrow engineers supplied military C-4 directly to Helix contractors.',
    revealChars: ['bram', 'zarek'],
    hiddenCheckpoint: {
      id: 'hc_exp_16',
      title: 'Fort Morrow C-4 Crate Tag',
      locId: 'quarry',
      wxOffset: -115,
      wyOffset: 95,
      detail: 'Stencil reads: "ORDNANCE LOT 9B — COMMANDER ZAREK AUTHORIZED RELEASE".',
      rewardCash: 470,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'quarry', n: 6, text: 'Eliminate the Helix demolition squad at Obsidian Quarry' },
      { t: 'enter', locId: 'quarry', interiorId: 'quarry', text: 'Enter Quarry Blast Control to disarm the seismic relay' },
      {
        t: 'paper',
        locId: 'quarry',
        interiorId: 'quarry',
        text: 'Inspect the Military Demolition Work Order',
        paper: {
          id: 'doc_quarry_blast',
          title: 'Obsidian Quarry — Emergency Shaft Sealing Order',
          docType: 'ORDNANCE TRANSFER',
          stamp: 'FORT MORROW GARRISON',
          foundHow: 'Arin pulled the detonator manifesto clipped beside the quarry seismic panel.',
          body: [
            'EXPLOSIVES: 120 kg military-grade demolition blocks released from Fort Morrow Layer 4 Ordnance Yard.',
            'OBJECTIVE: Permanently seal sub-sea alloy conduit running southeast toward Sector-0.',
            'AUTHORIZING OFFICER: Commander Zarek, Fort Morrow Garrison.'
          ],
          clueSummary: 'Fort Morrow’s Commander Zarek is actively supplying military ordnance to bury evidence of the offshore conduit.',
          reportTo: 'leena',
          missionId: 'EP03E_QUARRY_SEISMIC_PROOF'
        }
      }
    ]
  },
  {
    id: 'EP03F_KESTREL_CRANE_DROP',
    num: 0,
    chap: 2,
    title: 'Midnight Cranes at Kestrel',
    who: 'kira',
    mergedFrom: 'Chapter 3 · Kestrel Container Port',
    reward: 1680,
    summary: 'Meet Kira Vance at Kestrel Container Port to hijack a disguised courier truck hauling Helix surveillance servers to the waterfront.',
    briefing: [
      'Kira tracked a fake municipal utility rig loading surveillance hardware off Pier 7 at Kestrel Container Port.',
      'Talk to Kira at the port warehouse, intercept the fleeing cargo rig, and deliver the coordinates to Omar.'
    ],
    outcomeNote: 'Kira and Omar formally merge Kestrel Container Port with the Dockworkers’ Union strike.',
    revealChars: ['kira', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_exp_17',
      title: 'Pier 7 Crane Key',
      locId: 'container_port',
      wxOffset: 100,
      wyOffset: 85,
      detail: 'Hidden inside a dockside electrical box: shipping manifests showing 14 unmarked night deliveries.',
      rewardCash: 480,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'container_port', interiorId: 'container_port', text: 'Enter Kestrel Container Port Warehouse' },
      {
        t: 'talk',
        locId: 'container_port',
        interiorId: 'container_port',
        charId: 'kira',
        text: 'Get the truck route from Kira Vance',
        dialogue: [
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'They painted a Helix server truck like a city utility rig and just rolled out the east gate!' },
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'Stop that truck before it hits the bridge and my entire crane crew joins Omar’s strike tomorrow.' }
        ]
      },
      {
        t: 'chase',
        locId: 'eastbank',
        text: 'Intercept the disguised Helix server truck leaving Kestrel Port',
        chase: {
          targetName: 'Disguised Server Rig',
          mode: 'car',
          vehicleModel: 'util',
          speed: 235,
          hp: 150,
          maxDist: 1050,
          startLocId: 'container_port',
          flavor: 'Heavy utility frame—cut across its nose and force it off the road!'
        }
      }
    ]
  },
  {
    id: 'EP03G_IRONWOOD_DROPZONE',
    num: 0,
    chap: 2,
    title: 'Timberline Ambush',
    who: 'tessa',
    mergedFrom: 'Chapter 3 · Ironwood Forest Supply Drop',
    reward: 1720,
    summary: 'Ranger Tessa Lin spotted armed smugglers recovering a Fort Morrow parachute drop in Ironwood Pine Forest—move in and seize the hardware.',
    briefing: [
      'A low-flying military cargo plane dropped a sealed weapons crate into the Ironwood ridge clearing.',
      'Clear the recovery squad at Ironwood Ranger Outpost and phone the recovered serial numbers to Tomas Rook.'
    ],
    outcomeNote: 'Rook confirms the weapons came straight out of Fort Morrow’s off-book inventory—proving Commander Zarek is arming street crews.',
    revealChars: ['tessa', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_exp_18',
      title: 'Parachute Cargo Tag',
      locId: 'ironwood',
      inInterior: true,
      ix: 600,
      iy: 115,
      detail: 'Stashed in Tessa’s field locker: a kevlar drop strap stamped with Fort Morrow’s Layer 3 Airfield emblem.',
      rewardCash: 490,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'ironwood', n: 6, text: 'Clear the armed recovery team at Ironwood Ranger Outpost' },
      {
        t: 'phone',
        reportTo: 'rook',
        text: 'Report the Fort Morrow drop serials to Tomas Rook by Phone (T)',
        reportText: 'Rook, Tessa and I just broke up an off-book military parachute drop in Ironwood Forest. The crates carry Commander Zarek’s airfield serials.',
        reportReply: 'Zarek is feeding heavy hardware straight onto the streets to justify martial law. Keep moving, Arin!'
      }
    ]
  },

  // ==================== CHAPTER 4 ADDITIONS (6 new -> 9 total in Ch 4) ====================
  {
    id: 'EP04B_APEX_FIRE_RUN',
    num: 0,
    chap: 3,
    title: 'Burning Rubber at Apex',
    who: 'rico',
    mergedFrom: 'Chapter 4 · Apex Circuit & Arson Crew',
    reward: 1790,
    summary: 'An arson squad paid to torch Eastbank garages is refueling at Apex Motorsport Circuit—team up with Rico Vega to shut them down.',
    briefing: [
      'The staged fires sweeping Eastbank aren’t random—fuel tankers staged behind Apex Speedway are supplying the accelerant.',
      'Clear the arson crew at Apex Circuit and stop their lead driver before he reaches Eastbank Housing.'
    ],
    outcomeNote: 'Rico opens Midnight Customs’ full racing bays to Free Veyra couriers at cost.',
    revealChars: ['rico', 'isha'],
    hiddenCheckpoint: {
      id: 'hc_exp_19',
      title: 'Accelerant Dispatch Slip',
      locId: 'racetrack',
      wxOffset: -110,
      wyOffset: 95,
      detail: 'Soaked in racing fuel beside Pit Lane: a handwritten list of Eastbank community buildings marked for tonight.',
      rewardCash: 500,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'racetrack', n: 6, text: 'Stop the arson squad refueling at Apex Motorsport Circuit' },
      {
        t: 'chase',
        locId: 'eastbank',
        text: 'Run down the arson ringleader speeding toward Eastbank on a track superbike',
        chase: {
          targetName: 'Arson Ringleader',
          mode: 'bike',
          vehicleModel: 'supermoto',
          speed: 280,
          hp: 95,
          maxDist: 1150,
          startLocId: 'racetrack',
          flavor: 'Apex Nitro 1100R track bike—stay aggressive on the straightaways!'
        }
      }
    ]
  },
  {
    id: 'EP04C_ST_JUDE_TRIAGE',
    num: 0,
    chap: 3,
    title: 'Code Red at St. Jude',
    who: 'maya',
    mergedFrom: 'Chapter 4 · St. Jude Coastal Hospital Siege',
    reward: 1840,
    summary: 'Defend St. Jude Coastal Hospital while Dr. Maya Chen transfers injured Eastbank protesters and extracts the smoke-bomb chemical analysis.',
    briefing: [
      'A rogue VPD riot detachment is blocking ambulance bays at St. Jude Coastal Hospital to seize Dr. Maya Chen’s toxin samples.',
      'Clear the hostile blockade outside St. Jude and collect Maya’s chemical breakdown inside.'
    ],
    outcomeNote: 'Maya’s lab sheet proves the riot tear gas contained a military tracer agent exclusively issued to Fort Morrow.',
    revealChars: ['maya', 'sana'],
    hiddenCheckpoint: {
      id: 'hc_exp_20',
      title: 'Canister Serial Label',
      locId: 'hospital_coast',
      wxOffset: 115,
      wyOffset: -90,
      detail: 'Recovered from the hospital ambulance ramp: a spent military smoke canister stamped "FM-L4".',
      rewardCash: 520,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'hospital_coast', n: 6, text: 'Break the rogue lockdown squad outside St. Jude Coastal Hospital' },
      { t: 'enter', locId: 'hospital_coast', interiorId: 'hospital_coast', text: 'Enter St. Jude Coastal Hospital to meet Dr. Maya Chen' },
      {
        t: 'talk',
        locId: 'hospital_coast',
        interiorId: 'hospital_coast',
        charId: 'maya',
        text: 'Speak with Dr. Maya Chen about the chemical samples',
        dialogue: [
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'Thank you, Arin. Every ambulance got through cleanly, and Dr. Sana’s clinic has our overflow.' },
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'Take this toxicology printout to Niko—the riot gas wasn’t VPD issue, it came straight from Fort Morrow.' }
        ]
      }
    ]
  },
  {
    id: 'EP04D_SIREN_BAY_GUNBOAT',
    num: 0,
    chap: 3,
    title: 'Whitecaps & Contraband',
    who: 'viktor',
    mergedFrom: 'Chapter 4 · Siren Bay Maritime Pursuit',
    reward: 1900,
    summary: 'Meet Viktor Krol at Siren Bay Beach Club and intercept a smuggling speedboat running fake Free Veyra weapons caches into Harbourfront.',
    briefing: [
      'To frame Isha Nair’s movement as violent, Helix is smuggling untraceable rifles onto Harbourfront beaches from offshore.',
      'Talk to Viktor Krol at Siren Bay Beach Club and intercept the fast boat cutting across Seafront Bay.'
    ],
    outcomeNote: 'Sinking the framed weapons shipment denies Mayor Voss her headline justification for a citywide curfew.',
    revealChars: ['viktor', 'isha'],
    hiddenCheckpoint: {
      id: 'hc_exp_21',
      title: 'Waterproof Crate Manifest',
      locId: 'beachclub',
      wxOffset: -120,
      wyOffset: 90,
      detail: 'Washed up against the Siren Bay boardwalk: packing slips listing "FAKE FREE VEYRA BANNERS + 20 RIFLES".',
      rewardCash: 530,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'beachclub', interiorId: 'beachclub', text: 'Enter Siren Bay Beach Club to meet Viktor Krol' },
      {
        t: 'talk',
        locId: 'beachclub',
        interiorId: 'beachclub',
        charId: 'viktor',
        text: 'Get the smuggler boat heading from Viktor Krol',
        dialogue: [
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'A dark WaveRunner loaded with wooden rifle cases just slipped past my yacht pier heading northwest!' },
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'Grab one of my JetSkis or yachts on the water and sink that framed shipment!' }
        ]
      },
      {
        t: 'chase',
        locId: 'marina_s',
        text: 'Intercept the smuggling speedboat offshore from Seafront Yacht Pier',
        chase: {
          targetName: 'Framed Arms Smuggler',
          mode: 'boat',
          vehicleModel: 'speedboat',
          speed: 255,
          hp: 115,
          maxDist: 1350,
          startLocId: 'marina_s',
          flavor: 'Open water pursuit—grab a boat or JetSki at Seafront Pier and cut him off!'
        }
      }
    ]
  },
  {
    id: 'EP04E_SOLARIS_INTERCEPT',
    num: 0,
    chap: 3,
    title: 'Dish Overdrive',
    who: 'orson',
    mergedFrom: 'Chapter 4 · Solaris Observatory Raid',
    reward: 1960,
    summary: 'Fort Morrow soldiers are attempting to commandeer Solaris Cliff Observatory’s dish to jam Niko’s pirate broadcast—hold the cliffside dome.',
    briefing: [
      'Commander Zarek sent a tactical detachment up Solaris Headland to hijack Dr. Orson Hale’s radio array.',
      'Clear the military squad outside Solaris Observatory and inspect the frequency jammer key inside.'
    ],
    outcomeNote: 'With Solaris Observatory free, Dr. Orson Hale relays Niko’s uncensored signal across every FM receiver in Veyra.',
    revealChars: ['orson', 'zarek'],
    hiddenCheckpoint: {
      id: 'hc_exp_22',
      title: 'Encrypted Jammer Card',
      locId: 'observatory',
      inInterior: true,
      ix: 700,
      iy: 105,
      detail: 'Left inside Spectrometer Rack B: a military cipher card unlocking Fort Morrow’s Layer 1 radio frequency.',
      rewardCash: 560,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'observatory', n: 7, text: 'Repel Commander Zarek’s troops seizing Solaris Cliff Observatory' },
      { t: 'enter', locId: 'observatory', interiorId: 'observatory', text: 'Check in with Dr. Orson Hale inside Dome Control' },
      {
        t: 'talk',
        locId: 'observatory',
        interiorId: 'observatory',
        charId: 'orson',
        text: 'Confirm the dish is clear with Dr. Orson Hale',
        dialogue: [
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'They nearly fried our cryogenic receiver! Because of you, Niko’s emergency uplink stays live.' },
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'One more thing—while the soldiers were here, Sector-0’s energy spikes doubled. Something big is moving out there.' }
        ]
      }
    ]
  },
  {
    id: 'EP04F_CRIMSON_PRESSURE',
    num: 0,
    chap: 3,
    title: 'Neon & Gunpowder',
    who: 'dante',
    mergedFrom: 'Chapter 4 · Crimson Nightclub Shakedown',
    reward: 2020,
    summary: 'Chief Kade’s off-book hit squad is raiding Crimson Nightclub to burn Dante Cross’s financial records—help Dante hold the club and escape the dragnet.',
    briefing: [
      'Dante Cross knows where every off-book bribe from Voss’s campaign landed—so Kade’s unit is sweeping Crimson Row tonight.',
      'Defend Crimson Nightclub, collect Dante’s encrypted thumb drive, and lose the police lockdown.'
    ],
    outcomeNote: 'Dante hands over the full Syndicate money trail tying Voss’s emergency fund directly to Fort Morrow.',
    revealChars: ['dante', 'kade'],
    hiddenCheckpoint: {
      id: 'hc_exp_23',
      title: 'Syndicate Cash Stub',
      locId: 'nightclub',
      inInterior: true,
      ix: 730,
      iy: 105,
      detail: 'Hidden beside the VIP Backroom Safe: a bank transfer stub wiring $180K to a Fort Morrow front account.',
      rewardCash: 580,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'nightclub', n: 6, text: 'Fight off Chief Kade’s strike unit outside Crimson Nightclub' },
      { t: 'enter', locId: 'nightclub', interiorId: 'nightclub', text: 'Enter Crimson Nightclub to collect the bribe ledger' },
      {
        t: 'talk',
        locId: 'nightclub',
        interiorId: 'nightclub',
        charId: 'dante',
        text: 'Receive the Syndicate financial trail from Dante Cross',
        dialogue: [
          { speakerId: 'dante', speakerName: 'Dante Cross', text: 'Never thought a courier would save my house twice. Take the ledger—Kade’s dirty money is all yours.' },
          { speakerId: 'dante', speakerName: 'Dante Cross', text: 'Now roll out fast—SWAT vans are closing Redhook Bridge!' }
        ]
      },
      { t: 'escape', heat: 3, text: 'Break out of Redhook and lose the VPD dragnet' }
    ]
  },
  {
    id: 'EP04G_AIRPORT_LOCKDOWN',
    num: 0,
    chap: 3,
    title: 'Grounded at Veyra Intl',
    who: 'nadia',
    mergedFrom: 'Chapter 4 · Airport Emergency Charter',
    reward: 2080,
    summary: 'Stop an armored convoy carrying Helix’s voice-synthesis rig onto Runway 27 before it relocates offshore.',
    briefing: [
      'Capt. Nadia Korr reports an armored convoy just breached Veyra International’s north freight gate carrying high-value electronics.',
      'Clear the tarmac security detail and phone Nadia once the runway is back under civilian control.'
    ],
    outcomeNote: 'Nadia grounds every Helix charter indefinitely, trapping Vera Holt inside Veyra until dawn.',
    revealChars: ['nadia', 'vera'],
    hiddenCheckpoint: {
      id: 'hc_exp_24',
      title: 'Tower Override Keycard',
      locId: 'airport',
      inInterior: true,
      ix: 460,
      iy: 100,
      detail: 'Found on the Flight Dispatch console: Vera Holt’s private hangar access code.',
      rewardCash: 590,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'airport', n: 7, text: 'Disable the Helix armored convoy staging at Veyra International Airport' },
      {
        t: 'phone',
        reportTo: 'nadia',
        text: 'Call Capt. Nadia Korr on your Phone (T) to seal the runway',
        reportText: 'Nadia, the Helix convoy on Runway 27 is neutralized. Lock down every private departure gate until sunrise!',
        reportReply: 'Copy that, Arin—tower lights off, runway sealed. Nobody from Helix flies out tonight!'
      }
    ]
  },

  // ==================== CHAPTER 5 ADDITIONS (6 new -> 9 total in Ch 5) ====================
  {
    id: 'EP05B_BLACKWATER_BREAKOUT',
    num: 0,
    chap: 4,
    title: 'Breakout From Blackwater',
    who: 'omar',
    mergedFrom: 'Chapter 5 · Blackwater Prison Rescue',
    reward: 2350,
    summary: 'Sail back to Blackwater Penitentiary Island, defeat Warden Garrick’s heavily armed guard detail, and unlock the off-book wing holding Omar’s witnesses.',
    briefing: [
      'Warden Garrick ordered the off-book witnesses transferred off Blackwater Island before morning.',
      'Reach Blackwater Penitentiary by boat, neutralize Garrick’s heavy squad, and trigger the cellblock override inside.'
    ],
    outcomeNote: 'All three union witnesses swim straight onto Omar’s waiting tugboat—giving Free Veyra live testimony against Kade.',
    revealChars: ['garrick', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_exp_25',
      title: 'Warden’s Master Ring',
      locId: 'prison',
      inInterior: true,
      ix: 120,
      iy: 355,
      detail: 'Hanging inside Corrections Armory: a backup roster naming every off-book detainee in Veyra.',
      rewardCash: 650,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'prison', n: 7, boss: true, bossName: 'Warden Garrick’s Riot Squad', text: 'Defeat Warden Garrick’s guard force on Blackwater Penitentiary Island' },
      { t: 'enter', locId: 'prison', interiorId: 'prison', text: 'Enter Blackwater Cellblock Control to release the union witnesses' },
      {
        t: 'phone',
        reportTo: 'omar',
        text: 'Signal Omar’s rescue tugboat by Phone (T)',
        reportText: 'Omar, cellblock doors are wide open and Garrick’s guards are down. Pull your tugboat right up to the south pier!',
        reportReply: 'We’ve got all three of my boys aboard, Arin! You just won the whole harbour!'
      }
    ]
  },
  {
    id: 'EP05C_CASINO_VAULT_ALLIANCE',
    num: 0,
    chap: 4,
    title: 'All In at Grand Veyra',
    who: 'sloane',
    mergedFrom: 'Chapter 5 · Grand Casino Coalition Fund',
    reward: 2420,
    summary: 'Chief Kade sent armored thugs to empty Grand Veyra Casino’s vault to finance his coup—stop the robbery and win Sloane Mercer’s full backing.',
    briefing: [
      'With municipal accounts frozen, Kade’s mercenaries are hitting Grand Veyra Casino’s vault to bankroll their midnight takeover.',
      'Repel the armed raiders at Grand Casino and intercept the fleeing armored getaway car.'
    ],
    outcomeNote: 'Sloane Mercer pledges Grand Casino’s fleet and street informants to back your final push.',
    revealChars: ['sloane', 'kade'],
    hiddenCheckpoint: {
      id: 'hc_exp_26',
      title: 'Coup Payroll Briefcase',
      locId: 'casino',
      wxOffset: 125,
      wyOffset: -90,
      detail: 'Dropped near the casino porte-cochere: payroll sheets listing every corrupt officer in Kade’s coup unit.',
      rewardCash: 680,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'casino', n: 7, text: 'Stop Kade’s mercenaries raiding Grand Veyra Casino' },
      {
        t: 'chase',
        locId: 'seafront',
        text: 'Chase down the heist captain escaping in a Monarch Sovereign',
        chase: {
          targetName: 'Kade’s Vault Captain',
          mode: 'car',
          vehicleModel: 'monarch',
          speed: 270,
          hp: 135,
          maxDist: 1150,
          startLocId: 'casino',
          flavor: 'He’s burning rubber across Seafront Causeway—cut him off before he hits Downtown!'
        }
      }
    ]
  },
  {
    id: 'EP05D_CUSTOMS_NITRO_RUN',
    num: 0,
    chap: 4,
    title: 'Midnight Nitro Express',
    who: 'rico',
    mergedFrom: 'Chapter 5 · Midnight Customs Convoy',
    reward: 2480,
    summary: 'Help Rico Vega defend Midnight Customs Lab from a Helix raid and test-run a tuned escape route straight to Vale Repairs.',
    briefing: [
      'Helix traced your coalition’s custom escape cars back to Rico Vega’s Midnight Customs Lab.',
      'Clear the raiders hitting Midnight Customs, talk to Rico, and race back to Old Quarter to alert Mira.'
    ],
    outcomeNote: 'Rico and Juno combine both shops into a single citywide fleet network.',
    revealChars: ['rico', 'juno', 'mira'],
    hiddenCheckpoint: {
      id: 'hc_exp_27',
      title: 'Prototype Nitrous Valve',
      locId: 'customs_east',
      inInterior: true,
      ix: 690,
      iy: 120,
      detail: 'Custom-machined by Rico Vega—worth a $650 bounty and unlocks top tuning respect.',
      rewardCash: 650,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'customs_east', n: 6, text: 'Defend Midnight Customs & Turbo Lab from Helix raiders' },
      { t: 'enter', locId: 'customs_east', interiorId: 'customs_east', text: 'Check in with Rico Vega inside Midnight Customs' },
      {
        t: 'talk',
        locId: 'customs_east',
        interiorId: 'customs_east',
        charId: 'rico',
        text: 'Finalize the coalition vehicle plan with Rico Vega',
        dialogue: [
          { speakerId: 'rico', speakerName: 'Rico Vega', text: 'Nobody torches my shop and walks away, Vale. Juno and I have six tuned rides ready for your dawn run.' },
          { speakerId: 'rico', speakerName: 'Rico Vega', text: 'Drive safe—every bridge is hot tonight.' }
        ]
      }
    ]
  },
  {
    id: 'EP05E_QUARRY_CONVOY',
    num: 0,
    chap: 4,
    title: 'Steel Over Obsidian',
    who: 'bram',
    mergedFrom: 'Chapter 5 · Obsidian Quarry Heavy Ambush',
    reward: 2540,
    summary: 'Bram Holloway spotted a Fort Morrow armored convoy extracting alien power cores out of Obsidian Quarry—intercept them before they reach the bridge.',
    briefing: [
      'Commander Zarek is rushing his last heavy crates out of Obsidian Quarry before your coalition exposes the tunnel.',
      'Break the armored guard detail at Obsidian Quarry and report the cargo numbers to Dr. Orson Hale.'
    ],
    outcomeNote: 'Orson warns that the power cores are military-modified batteries harvested straight from Sector-0.',
    revealChars: ['bram', 'orson', 'zarek'],
    hiddenCheckpoint: {
      id: 'hc_exp_28',
      title: 'Harvested Plasma Cell',
      locId: 'quarry',
      wxOffset: 125,
      wyOffset: -95,
      detail: 'Rolling inside a cracked crate at the quarry entrance: a pulsing blue battery marked "SECTOR-0 SPECIMEN".',
      rewardCash: 690,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'quarry', n: 7, text: 'Ambush Commander Zarek’s extraction team at Obsidian Quarry' },
      {
        t: 'phone',
        reportTo: 'orson',
        text: 'Call Dr. Orson Hale on your Phone (T) about the glowing power cells',
        reportText: 'Orson, Zarek’s troops were hauling glowing cyan power cells straight out of Obsidian Quarry toward Fort Morrow!',
        reportReply: 'Those match the exact spectral signature of the Sector-0 Citadel! They’ve been harvesting alien tech all along!'
      }
    ]
  },
  {
    id: 'EP05F_KESTREL_BLOCKADE',
    num: 0,
    chap: 4,
    title: 'Iron Cranes of Kestrel',
    who: 'kira',
    mergedFrom: 'Chapter 5 · Kestrel Container Port Standoff',
    reward: 2600,
    summary: 'Break the mercenary blockade locking down Kestrel Container Port so Kira Vance can open the harbor cranes for the dawn evacuation.',
    briefing: [
      'With Eastbank tension boiling over, armed strikebreakers occupied Kestrel Container Port to stop Omar’s ferries.',
      'Clear the mercenaries at Kestrel Container Port and speak with Kira Vance inside the warehouse.'
    ],
    outcomeNote: 'Kestrel Port’s cranes swing clear, securing the eastern sea lane for every civilian ferry in Veyra.',
    revealChars: ['kira', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_exp_29',
      title: 'Harbour Master Ledger',
      locId: 'container_port',
      inInterior: true,
      ix: 440,
      iy: 100,
      detail: 'Complete manifest of every private security vessel berthed in Veyra Bay.',
      rewardCash: 700,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'container_port', n: 7, text: 'Clear the mercenary blockade at Kestrel Container Port' },
      { t: 'enter', locId: 'container_port', interiorId: 'container_port', text: 'Enter Kestrel Port Warehouse to confirm the pier is clear' },
      {
        t: 'talk',
        locId: 'container_port',
        interiorId: 'container_port',
        charId: 'kira',
        text: 'Brief with Kira Vance inside Kestrel Container Port',
        dialogue: [
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'Piers 1 through 9 are open and lit. Every ferry captain on the east coast is standing by for your signal.' },
          { speakerId: 'kira', speakerName: 'Kira Vance', text: 'Finish Voss and Kade at sunrise, Arin—we’ll hold the water.' }
        ]
      }
    ]
  },
  {
    id: 'EP05G_IRONWOOD_SNIPER',
    num: 0,
    chap: 4,
    title: 'Watchtower in the Pines',
    who: 'tessa',
    mergedFrom: 'Chapter 5 · Ironwood Radio Tower',
    reward: 2660,
    summary: 'A Helix counter-broadcast unit seized the Ironwood firewatch ridge—help Ranger Tessa Lin clear the ridge before they cut Westmoor’s signal.',
    briefing: [
      'If Helix disables Ironwood’s northern repeater, half of Westmoor and Redhook won’t hear the Zero Hour broadcast.',
      'Eliminate the tactical squad at Ironwood Ranger Outpost and shake the backup cruisers.'
    ],
    outcomeNote: 'Tessa locks the firewatch antenna onto Niko’s master frequency—every district in Veyra is now wired live.',
    revealChars: ['tessa', 'niko'],
    hiddenCheckpoint: {
      id: 'hc_exp_30',
      title: 'Repeater Cipher Disk',
      locId: 'ironwood',
      wxOffset: -115,
      wyOffset: 90,
      detail: 'Recovered from the ridge jammer van—guarantees clean broadcast reception across Westmoor.',
      rewardCash: 720,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'ironwood', n: 7, text: 'Neutralize the Helix jammer unit at Ironwood Ranger Outpost' },
      { t: 'escape', heat: 3, text: 'Evade the VPD interceptors rushing across Westmoor Bridge' }
    ]
  },

  // ==================== CHAPTER 6 ADDITIONS (6 new -> 9 total in Ch 6) ====================
  {
    id: 'EP06B_AIRPORT_FINAL_EXTRACTION',
    num: 0,
    chap: 5,
    title: 'No Flight Out of Veyra',
    who: 'nadia',
    mergedFrom: 'Chapter 6 · Zero Hour Runway Showdown',
    reward: 2850,
    summary: 'Mayor Voss’s inner circle is racing toward a private jet on Runway 27 at Veyra International Airport—intercept their stretch limo before takeoff.',
    briefing: [
      'With the broadcast minutes away, Voss’s chief fixer packed the offshore bank keys into an armored stretch limo headed for Runway 27.',
      'Chase down the VIP stretch limo leaving Airport Road and neutralize the hangar escort.'
    ],
    outcomeNote: 'Capt. Nadia Korr locks the hangar doors behind the captured aides—no one escapes accountability before dawn.',
    revealChars: ['nadia', 'voss'],
    hiddenCheckpoint: {
      id: 'hc_exp_31',
      title: 'Offshore Wire Key',
      locId: 'airport',
      wxOffset: -130,
      wyOffset: -85,
      detail: 'Tossed from the VIP limo window: the account ledger for Voss’s emergency slush fund.',
      rewardCash: 760,
      bonusEv: 2
    },
    steps: [
      {
        t: 'chase',
        locId: 'airport',
        text: 'Intercept the VIP Meridian Stretch Limo racing toward Runway 27',
        chase: {
          targetName: 'Voss’s Escape Limo',
          mode: 'car',
          vehicleModel: 'limo',
          speed: 265,
          hp: 165,
          maxDist: 1200,
          startLocId: 'southpoint',
          flavor: 'Armored stretch limousine—pin it against the runway apron!'
        }
      },
      { t: 'kill', locId: 'airport', n: 6, text: 'Clear the private hangar security detail at Veyra International Airport' }
    ]
  },
  {
    id: 'EP06C_CASINO_LAST_BET',
    num: 0,
    chap: 5,
    title: 'Closing the House',
    who: 'sloane',
    mergedFrom: 'Chapter 6 · Seafront Causeway Defense',
    reward: 2950,
    summary: 'Helix mercenaries are setting barricades outside Grand Veyra Casino to trap Seafront residents—clear the strip with Sloane Mercer’s intel.',
    briefing: [
      'Vera Holt ordered Seafront Causeway sealed so coastal witnesses can’t reach Civic Square.',
      'Break the Helix barricade at Grand Veyra Casino and report the open bridge to Isha Nair.'
    ],
    outcomeNote: 'Seafront Key stays open through the night, letting hundreds of residents join the dawn vigil at Civic Square.',
    revealChars: ['sloane', 'isha'],
    hiddenCheckpoint: {
      id: 'hc_exp_32',
      title: 'Helix Barricade Orders',
      locId: 'casino',
      wxOffset: -120,
      wyOffset: 105,
      detail: 'Signed directly by Vera Holt: "Cut every bridge into Downtown until 06:00".',
      rewardCash: 780,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'casino', n: 7, text: 'Shatter the Helix causeway blockade outside Grand Veyra Casino' },
      {
        t: 'phone',
        reportTo: 'isha',
        text: 'Confirm Seafront Causeway is clear with Isha Nair by Phone (T)',
        reportText: 'Isha, Seafront Causeway and Grand Casino plaza are clear. Your buses can cross straight into Downtown!',
        reportReply: 'We’re rolling now, Arin! See you at dawn!'
      }
    ]
  },
  {
    id: 'EP06D_APEX_HYPERCAR_RUN',
    num: 0,
    chap: 5,
    title: 'Two Hundred Across the Bridge',
    who: 'rico',
    mergedFrom: 'Chapter 6 · High-Speed Relay Delivery',
    reward: 3050,
    summary: 'Rico Vega tuned a Hyperion Apex GT at Apex Circuit to carry Dr. Leena’s master decryption key across the city before Helix’s signal locks.',
    briefing: [
      'Helix’s firewall resets in minutes—only a high-speed run from Apex Motorsport Circuit to Broadcast Hill can beat the lockout.',
      'Meet Rico at Apex Circuit, outrun the pursuing Helix interceptor, and deliver the key to Broadcast Hill.'
    ],
    outcomeNote: 'Broadcast Hill locks onto Leena’s decryption key with seconds to spare.',
    revealChars: ['rico', 'leena'],
    hiddenCheckpoint: {
      id: 'hc_exp_33',
      title: 'Carbon Aero Blueprint',
      locId: 'racetrack',
      inInterior: true,
      ix: 140,
      iy: 120,
      detail: 'Rico’s hand-annotated circuit telemetry—comes with a $800 racer’s purse.',
      rewardCash: 800,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'racetrack', interiorId: 'racetrack', text: 'Pick up the encrypted relay key at Apex Motorsport Circuit' },
      {
        t: 'chase',
        locId: 'broadcast',
        text: 'Outrun and disable the Helix Interceptor hunting you toward Broadcast Hill',
        chase: {
          targetName: 'Helix Pursuit Hypercar',
          mode: 'car',
          vehicleModel: 'hyperion',
          speed: 290,
          hp: 130,
          maxDist: 1250,
          startLocId: 'racetrack',
          flavor: 'Hyperion Apex GT pursuit unit—use Nitrous [SHIFT] on the straightaways!'
        }
      },
      { t: 'goto', locId: 'broadcast', r: 160, text: 'Deliver the decryption key to Broadcast Hill Studios' }
    ]
  },
  {
    id: 'EP06E_ST_JUDE_SAFE_PASSAGE',
    num: 0,
    chap: 5,
    title: 'Night Shift at St. Jude',
    who: 'maya',
    mergedFrom: 'Chapter 6 · St. Jude Medical Convoy',
    reward: 3150,
    summary: 'Protect Dr. Maya Chen and Dr. Sana Iqbal’s emergency trauma convoy outside St. Jude Coastal Hospital as riots peak across Southpoint.',
    briefing: [
      'Looters and rogue enforcers are crowding Southpoint Boulevard right outside St. Jude Coastal Hospital.',
      'Clear the armed squad threatening the emergency entrance and check in with Dr. Maya Chen.'
    ],
    outcomeNote: 'St. Jude Coastal Hospital becomes Veyra’s neutral sanctuary for the rest of the night.',
    revealChars: ['maya', 'sana'],
    hiddenCheckpoint: {
      id: 'hc_exp_34',
      title: 'Trauma Supply Grant',
      locId: 'hospital_coast',
      inInterior: true,
      ix: 110,
      iy: 100,
      detail: 'Emergency medical kit reserve + $820 city hero bonus.',
      rewardCash: 820,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'hospital_coast', n: 7, text: 'Protect St. Jude Coastal Hospital from the armed raid' },
      { t: 'enter', locId: 'hospital_coast', interiorId: 'hospital_coast', text: 'Check in with Dr. Maya Chen inside St. Jude' },
      {
        t: 'talk',
        locId: 'hospital_coast',
        interiorId: 'hospital_coast',
        charId: 'maya',
        text: 'Confirm the trauma wing is secure',
        dialogue: [
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'You held the whole avenue by yourself, Arin. Every patient inside is safe.' },
          { speakerId: 'maya', speakerName: 'Dr. Maya Chen', text: 'Take extra field medkits from the desk—you’re going to need them at Northgate.' }
        ]
      }
    ]
  },
  {
    id: 'EP06F_CRIMSON_SYNDICATE_PACT',
    num: 0,
    chap: 5,
    title: 'Blood & Velvet',
    who: 'dante',
    mergedFrom: 'Chapter 6 · Crimson & Red Knives Final Stand',
    reward: 3250,
    summary: 'Join Dante Cross and Mack’s crew outside Crimson Nightclub to crush Chief Kade’s final attempt to seize Redhook Bridge.',
    briefing: [
      'Kade rolled an armored SWAT detachment across Redhook Steel Bridge to silence both Crimson Nightclub and Mack’s Garage.',
      'Break Kade’s tactical commander outside Crimson Nightclub and escape the counter-sweep.'
    ],
    outcomeNote: 'Redhook Bridge stands free, cutting off Kade’s western reinforcements ahead of Northgate.',
    revealChars: ['dante', 'mack'],
    hiddenCheckpoint: {
      id: 'hc_exp_35',
      title: 'SWAT Tactical Radio',
      locId: 'nightclub',
      wxOffset: 115,
      wyOffset: 95,
      detail: 'Captured tactical handset tuned directly to Kade’s Northgate assault channel.',
      rewardCash: 850,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'nightclub', n: 8, boss: true, bossName: 'Kade’s Bridge Commander', text: 'Defeat Chief Kade’s tactical assault unit outside Crimson Nightclub' },
      { t: 'escape', heat: 3, text: 'Shake the remaining pursuit squads before heading to Northgate' }
    ]
  },
  {
    id: 'EP06G_SOLARIS_UPLINK_LOCK',
    num: 0,
    chap: 5,
    title: 'Clear Sky Frequency',
    who: 'orson',
    mergedFrom: 'Chapter 6 · Solaris Master Relay Lock',
    reward: 3350,
    summary: 'Escort Niko’s final uplink patch to Dr. Orson Hale at Solaris Cliff Observatory so the Zero Hour broadcast reaches every satellite and coastal radio.',
    briefing: [
      'Broadcast Hill covers Veyra, but Solaris Observatory’s deep-space dish bounces the signal across the entire coast so nobody can bury the truth.',
      'Enter Solaris Observatory, link the uplink console with Dr. Orson Hale, and fight off the last Helix helicopter drop team.'
    ],
    outcomeNote: 'Solaris Observatory locks onto global maritime bands—when Northgate flips the switch, the whole world hears it.',
    revealChars: ['orson', 'niko'],
    hiddenCheckpoint: {
      id: 'hc_exp_36',
      title: 'Deep-Space Relay Chip',
      locId: 'observatory',
      wxOffset: -110,
      wyOffset: -90,
      detail: 'Backup orbital transmitter chip + $900 science council grant.',
      rewardCash: 900,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'observatory', interiorId: 'observatory', text: 'Enter Solaris Cliff Observatory Dome Control' },
      {
        t: 'talk',
        locId: 'observatory',
        interiorId: 'observatory',
        charId: 'orson',
        text: 'Sync the Zero Hour global relay with Dr. Orson Hale',
        dialogue: [
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'Dish is aligned and locked on every coastal repeater. When you transmit from Northgate, nothing can silence it.' },
          { speakerId: 'orson', speakerName: 'Dr. Orson Hale', text: 'Watch the terrace—Helix tacticals just dropped onto the headland!' }
        ]
      },
      { t: 'kill', locId: 'observatory', n: 7, text: 'Eliminate the final Helix drop squad outside Solaris Observatory' }
    ]
  },

  // ==================== CHAPTER 7 ADDITIONS (5 new -> 9 total in Ch 7: Deep Signal) ====================
  {
    id: 'EP23_SOLARIS_BOSS_SCAN',
    num: 0,
    chap: 6,
    title: 'Three Signals in the Fog',
    who: 'orson',
    mergedFrom: 'Deep Signal IV · Alien Boss Bio-Signature Scan',
    reward: 4100,
    summary: 'Return to Solaris Cliff Observatory where Dr. Orson Hale has isolated the three Alien Bosses commanding Sector-0 Island.',
    briefing: [
      'Before assaulting Sector-0 Island, Dr. Orson Hale wants you to read the full thermal dossier on the three Alien Bosses holding the island.',
      'Enter Solaris Observatory, read the Alien Boss tactical dossier, and clear the rogue reconnaissance drones outside.'
    ],
    outcomeNote: 'You now know every phase of Xeno-Warden Krell, Hive-Matriarch Vexis, and Apex Overlord Hyperion.',
    revealChars: ['orson', 'maya'],
    hiddenCheckpoint: {
      id: 'hc_exp_37',
      title: 'Thermal Boss Weakpoint Map',
      locId: 'observatory',
      inInterior: true,
      ix: 450,
      iy: 110,
      detail: 'Pinpoints solid obsidian walls & pillars you can use as plasma-blocking cover during Alien Boss fights!',
      rewardCash: 950,
      bonusEv: 2
    },
    steps: [
      { t: 'enter', locId: 'observatory', interiorId: 'observatory', text: 'Enter Solaris Cliff Observatory for the Alien Boss scan' },
      {
        t: 'paper',
        locId: 'observatory',
        interiorId: 'observatory',
        text: 'Read the Sector-0 Three-Boss Tactical Dossier',
        paper: {
          id: 'doc_alien_bosses',
          title: 'Sector-0 Threat Profile — The Three Alien Bosses',
          docType: 'XENO-TACTICAL DOSSIER',
          stamp: 'CLASS-OMEGA THREAT',
          foundHow: 'Dr. Orson Hale and Dr. Maya Chen compiled every plasma-burn and radar reading into one survival brief.',
          body: [
            '1. XENO-WARDEN KRELL (Outer Cove & Gate Yard): Armored shock-boss firing radial cyan plasma bursts.',
            '2. HIVE-MATRIARCH VEXIS (Crystal Maze & Citadel Floor 3): High-speed phase-shifter commanding labyrinth troopers.',
            '3. APEX OVERLORD HYPERION (Citadel Floor 5 Sanctum): Two-phase sovereign boss guarding the X-99 Hyperion Laser Cannon. Use solid walls & pillars to block its beam!'
          ],
          clueSummary: 'Three animated multi-phase Alien Bosses command Sector-0—use solid cover and Fort Morrow firepower to survive!',
          reportTo: 'maya',
          missionId: 'EP23_SOLARIS_BOSS_SCAN'
        }
      },
      {
        t: 'phone',
        reportTo: 'maya',
        text: 'Call Dr. Maya Chen on your Phone (T) to pack anti-plasma medkits',
        reportText: 'Maya, Orson just confirmed three Alien Bosses on Sector-0—Krell, Vexis, and Overlord Hyperion. Any survival tips for plasma fire?',
        reportReply: 'Keep concrete walls and steel pillars between you and their beams—solid cover stops every pulse! Stock up on armor before sailing!'
      }
    ]
  },
  {
    id: 'EP24_COMMANDER_ZAREK_CONFRONT',
    num: 0,
    chap: 6,
    title: 'Five Layers of Iron',
    who: 'zarek',
    mergedFrom: 'Deep Signal V · Commander Zarek & Fort Morrow Layer 5',
    reward: 4500,
    summary: 'Breach through Fort Morrow’s single South Main Gate and all 5 fortified tank layers to confront Commander Zarek and seize his experimental railgun clearance.',
    briefing: [
      'Commander Zarek sealed Fort Morrow’s five security layers—tanks, fuel tankers, APCs, and missile silos—to keep the X-7 Railgun out of your hands.',
      'Push through Fort Morrow’s 5-layer gauntlet, defeat Zarek’s Layer 5 command guard, and escape the superbase.'
    ],
    outcomeNote: 'With Zarek’s command defeated, Fort Morrow’s armored depot stands wide open for your final Sector-0 gear-up.',
    revealChars: ['zarek', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_exp_38',
      title: 'Zarek’s Command Dog Tags',
      locId: 'military',
      inInterior: true,
      ix: 470,
      iy: 100,
      detail: 'Stamped with clearance for all 5 Fort Morrow layers + $1,200 black-ops bounty.',
      rewardCash: 1200,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'military', n: 8, boss: true, bossName: 'Commander Zarek', text: 'Fight through Fort Morrow’s 5 layers and defeat Commander Zarek at HQ' },
      { t: 'escape', heat: 4, text: 'Break back out through Fort Morrow’s South Gate and shake the military chase' }
    ]
  },
  {
    id: 'EP25_QUARRY_DEEP_CONDUIT',
    num: 0,
    chap: 6,
    title: 'Heart of the Quarry',
    who: 'bram',
    mergedFrom: 'Deep Signal VI · Quarry Alien Scout Incursion',
    reward: 4700,
    summary: 'Alien scouts just breached the sealed alloy shaft inside Obsidian Quarry—race north with Bram Holloway to stop them before they reach Downtown.',
    briefing: [
      'Something crawled up the sub-sea conduit from Sector-0 and broke through the concrete seal at Obsidian Quarry!',
      'Neutralize the alien vanguard at Obsidian Quarry and call Dr. Leena Das to seal the mainland tunnel.'
    ],
    outcomeNote: 'The mainland is safe, confirming Sector-0’s Hive has noticed Veyra—it’s time to finish the source.',
    revealChars: ['bram', 'leena'],
    hiddenCheckpoint: {
      id: 'hc_exp_39',
      title: 'Chitin Plasma Core',
      locId: 'quarry',
      wxOffset: 90,
      wyOffset: 120,
      detail: 'Glowing alien power conduit fragment + $1,100 salvage reward.',
      rewardCash: 1100,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'quarry', n: 7, text: 'Stop the Alien vanguard emerging at Obsidian Quarry' },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Call Dr. Leena Das on your Phone (T) to lock the mainland bulkhead',
        reportText: 'Leena, alien scouts came right up Shaft 4 at Obsidian Quarry! We stopped them, seal the underground bulkhead now!',
        reportReply: 'Bulkheads welded shut! The only path left is across the deep water straight to Sector-0!'
      }
    ]
  },
  {
    id: 'EP26_SIREN_YACHT_ARMADA',
    num: 0,
    chap: 6,
    title: 'Crossing the Deep Strait',
    who: 'viktor',
    mergedFrom: 'Deep Signal VII · Siren Bay Offshore Prep',
    reward: 5000,
    summary: 'Meet Viktor Krol and Capt. Nadia Korr at Siren Bay Beach Club to fuel a fast luxury yacht and sweep the rogue patrol boats blocking the southeast strait.',
    briefing: [
      'Viktor Krol and Kira Vance stocked a Veyra Royale Yacht and JetSkis off Siren Bay for the long sea crossing to Sector-0.',
      'Clear the hostile blockade outside Siren Bay Beach Club and speak with Viktor before setting sail.'
    ],
    outcomeNote: 'The southeast sea corridor is wide open—every ally in Veyra is listening on your radio.',
    revealChars: ['viktor', 'kira', 'nadia'],
    hiddenCheckpoint: {
      id: 'hc_exp_40',
      title: 'Sector-0 Flare Beacon',
      locId: 'beachclub',
      wxOffset: 115,
      wyOffset: -85,
      detail: 'High-altitude maritime rescue beacon + $1,250 charter fund.',
      rewardCash: 1250,
      bonusEv: 2
    },
    steps: [
      { t: 'kill', locId: 'beachclub', n: 7, text: 'Clear the hostile mercenaries trying to sink the boats at Siren Bay' },
      { t: 'enter', locId: 'beachclub', interiorId: 'beachclub', text: 'Meet Viktor Krol inside Siren Bay Beach Club' },
      {
        t: 'talk',
        locId: 'beachclub',
        interiorId: 'beachclub',
        charId: 'viktor',
        text: 'Collect the yacht keys from Viktor Krol',
        dialogue: [
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'Full tank on the Royale Yacht and two JetSkis tied right at Seafront Yacht Pier.' },
          { speakerId: 'viktor', speakerName: 'Viktor Krol', text: 'Take down Krell, Vexis, and Hyperion out there, Arin—drinks are on the house when you return.' }
        ]
      }
    ]
  },
  {
    id: 'EP27_KRELL_COVE_BREACH',
    num: 0,
    chap: 6,
    title: 'Breaching Xeno-Warden Krell',
    who: 'orson',
    mergedFrom: 'Deep Signal VIII · Sector-0 Beachhead & Boss I',
    reward: 6200,
    summary: 'Cross the deep ocean by boat to Sector-0 Island’s single western beach opening, breach the obsidian cove, and bring down Alien Boss Xeno-Warden Krell.',
    briefing: [
      'Sail south-east past Seafront Yacht Pier until the dark cliffs of Sector-0 rise out of the waves.',
      'Land at the single west beach cove, fight past the Gate Guards, and defeat Xeno-Warden Krell guarding the path to the Crystal Maze!'
    ],
    outcomeNote: 'With Xeno-Warden Krell shattered, the Crystal Maze and the 5-Floor Alien Citadel lie directly ahead!',
    revealChars: ['orson', 'mira', 'leena'],
    hiddenCheckpoint: {
      id: 'hc_exp_41',
      title: 'Krell’s Obsidian Gauntlet',
      locId: 'alien_cove',
      wxOffset: 240,
      wyOffset: -70,
      detail: 'Glowing alien trophy recovered from Sector-0’s beachhead + $1,500 research bounty.',
      rewardCash: 1500,
      bonusEv: 3
    },
    steps: [
      { t: 'goto', locId: 'alien_cove', r: 220, text: 'Sail by boat across the open sea to Sector-0 Island’s single west beach opening' },
      { t: 'kill', locId: 'alien_cove', n: 6, boss: true, bossName: 'Xeno-Warden Krell', text: 'Defeat the Alien Gate Guards & Alien Boss Xeno-Warden Krell at the cove!' },
      {
        t: 'phone',
        reportTo: 'orson',
        text: 'Report Xeno-Warden Krell’s defeat to Dr. Orson Hale by Phone (T)',
        reportText: 'Orson, Xeno-Warden Krell is down and the Sector-0 beachhead is open! I’m heading into the Crystal Maze toward the 5-Floor Citadel!',
        reportReply: 'Incredible, Arin! Watch out for Hive-Matriarch Vexis in the maze and Overlord Hyperion on Floor 5—bring that Laser Cannon home!'
      }
    ]
  }
];
