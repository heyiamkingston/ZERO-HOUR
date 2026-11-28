import type { ChoiceDef, MissionDef } from '../types';
import { EXPANDED_MISSIONS } from './expandedMissions';

export const CHOICES: Record<string, ChoiceDef> = {
  c_ch1: {
    title: 'First Departure',
    text: 'You hold the Northgate evidence dossier—the police locker token, the edited camera gap, and the relocation list. Whoever receives it first decides what breaks into the daylight.',
    opts: [
      { label: 'Hand it to Niko Sen (Free Press)', fx: 'ev+2,fv+1', detail: 'Builds verified evidence and public momentum.' },
      { label: 'Hand it to Isha Nair (Free Veyra)', fx: 'fv+2', detail: 'Strengthens neighborhood resistance.' },
      { label: 'Hand it to Deputy Rook (Police Command)', fx: 'pol+2', detail: 'Gains leverage inside VPD Headquarters.' }
    ]
  },
  c_ch2: {
    title: 'City of Favors',
    text: 'Dockworkers are voting on the Helix camera crates while three factions bid for your full favor ledger. Who gets your backing?',
    opts: [
      { label: 'Back Omar’s Union & Free Veyra', fx: 'dock+2,fv+2,hlx-1', detail: 'Delays the camera towers and earns dock solidarity.' },
      { label: 'Back Mack & the Red Knives', fx: 'knv+2,pol-1', detail: 'Secures Redhook muscle and clinic protection.' },
      { label: 'Cut a pragmatic deal with Police Command', fx: 'pol+2,adm+1,dock-1', detail: 'Keeps patrol pressure lighter on your routes.' }
    ]
  },
  c_ch3: {
    title: 'The Public Record',
    text: 'Deputy Tomas Rook sits across from you with Kade’s internal wiretap logs, while Niko waits on the uncut station tape. Where does the verified public record go?',
    opts: [
      { label: 'Give the full uncut record to Niko Sen', fx: 'ev+2,fv+1,pol+1', detail: 'Maximizes public evidence quality.' },
      { label: 'Deliver it to Isha Nair’s civic network', fx: 'fv+2,civ+1', detail: 'Protects Eastbank tenants before demolition.' },
      { label: 'File it with an independent court clerk', fx: 'ev+1,adm-1,pol+1', detail: 'Forces an institutional inquiry.' }
    ]
  },
  c_ch4: {
    title: 'The Emergency Clause',
    text: 'You recovered the signed emergency-powers annex from Meridian Hall and identified the agitators behind the Civic Square clash. When do you leak the annex?',
    opts: [
      { label: 'Leak before the council vote', fx: 'civ+2,adm-2,flag:early', detail: 'Reduces checkpoints and protects protesters.' },
      { label: 'Hold until after the vote to keep Archive access', fx: 'ev+2,pol-1,flag:late', detail: 'Preserves deeper paper trails for the finale.' },
      { label: 'Expose the rebel agitator to calm the street', fx: 'pol+1,fv-1,civ+1', detail: 'Lowers street tension at the cost of rebel trust.' }
    ]
  },
  c_ch5: {
    title: 'The Broken Coalition',
    text: 'Free Veyra is fracturing between Isha’s peaceful organizers and a radical splinter, while Mack asks you to burn the ledger tying him to Dr. Sana’s clinic.',
    opts: [
      { label: 'Back Isha’s peaceful wing & protect Mack’s clinic', fx: 'fv+2,knv+1,civ+1,end:people+2', detail: 'Unites neighborhood allies for dawn.' },
      { label: 'Keep every ledger as hard evidence', fx: 'ev+2,knv-1,end:open+2', detail: 'Zero compromises on the public truth.' },
      { label: 'Back the radical strike on Helix servers', fx: 'fv-1,civ-1,end:black+2', detail: 'Prepares a total blackout of the grid.' }
    ]
  },
  c_subway: {
    title: 'The Subway Choice',
    text: 'Ten hours to dawn. Leena waits on the Central Line relay panel—an open subway moves civilians safely, but lets hostile strike teams cross the city just as fast.',
    opts: [
      { label: 'Keep every station open for evacuation', fx: 'civ+2,pol+1', detail: 'Protects fleeing residents across all districts.' },
      { label: 'Close the three central stations', fx: 'civ+1,metro:close3', detail: 'Balances civilian routes and choke points.' },
      { label: 'Shut down the entire metro line', fx: 'civ-1,metro:closeall,end:black+1', detail: 'Locks down movement completely.' }
    ]
  },
  c_final: {
    title: 'Zero Hour: The Showdown',
    text: 'Voss, Chief Kade, and Helix each drafted plans to betray the others inside Northgate’s hidden command room. The master broadcast terminal is live in front of you.',
    opts: [
      { label: 'Broadcast everything to every screen in Veyra', fx: 'end:open+4,ev+1', detail: 'Full public exposure—Voss, Kade, and Helix fall together.' },
      { label: 'Hand selected files to Chief Kade for order', fx: 'end:order+4,pol+2', detail: 'Voss is arrested; Kade holds emergency command.' },
      { label: 'Transfer the signal to Isha’s civic council', fx: 'end:people+4,fv+2', detail: 'Peaceful civic transition led by neighborhood delegates.' },
      { label: 'Wipe and destroy the Helix command network', fx: 'end:black+4', detail: 'Ends mass surveillance permanently in a dark reset.' },
      { label: 'Trade the file for immunity for Mira and your allies', fx: 'end:deal+4,knv+2', detail: 'Protects your family while leaving the power brokers standing.' }
    ]
  }
};

export const ENDINGS: Record<string, { title: string; body: string }> = {
  open: {
    title: 'The Open City',
    body: 'Every stamped deed, uncut platform tape, and emergency annex goes live across Broadcast Hill and the rail monitors. Mayor Voss and Chief Kade face federal indictments, Helix loses its municipal contract, and Veyra wakes to an open public inquiry.'
  },
  order: {
    title: 'The Necessary Order',
    body: 'Chief Kade uses your selected dossier to remove Mayor Voss before sunrise. Street violence drops sharply under extended curfews, and Arin becomes an untouchable fixer inside a tightly policed harbor city.'
  },
  people: {
    title: 'The People’s Signal',
    body: 'Isha’s peaceful coalition broadcasts the timeline while you neutralize the blackout cells. A transitional civic council takes Meridian Hall—fragile, loud, and fiercely watched by the neighborhoods that earned it.'
  },
  black: {
    title: 'The Blackout',
    body: 'The command room servers burn to slag. Helix’s tracking grid dies forever, freeing Veyra from algorithmic watch—though half the conspiracy’s architects slip away before the backup generators click on.'
  },
  deal: {
    title: 'The Deal',
    body: 'The dossier buys ironclad immunity for Mira, Dr. Sana’s clinic, and Mack’s Redhook blocks. One faction survives untouched in Meridian Hall, and Arin rides out past the coastal causeway with a fresh plate and a quiet rearview mirror.'
  }
};

/**
 * Core 22 Multi-Stage Episode Missions across Chapters 1-7.
 * Combined with EXPANDED_MISSIONS below for 63 total missions (9 per chapter).
 */
const CORE_MISSIONS: MissionDef[] = [
  // ==================== CHAPTER 1: LAST TRAIN HOME ====================
  {
    id: 'EP01_LAST_ARRIVAL',
    num: 1,
    chap: 0,
    title: 'The Last Arrival',
    who: 'mira',
    mergedFrom: 'Arcs 1–6: Northgate Platform, Locker Token & Redhook Van',
    reward: 350,
    summary: 'Enter Northgate Station, speak to the night witness, recover a dropped evidence slip, report to Mira by phone, and intercept a fleeing courier.',
    briefing: [
      '11:47 p.m. A burner text summoned you to Northgate Platform 9, and Mira just saw your face on a leaked transit camera feed.',
      'Step inside Northgate Station, inspect the evidence left on the platform bench, report what you find to Mira by phone, and chase down the courier slipping out toward Ashline.'
    ],
    outcomeNote: 'The timestamp proves Arin’s photo was spliced into the feed—and the courier’s receipts point straight to a shell company linked to Mayor Voss.',
    revealChars: ['mira', 'niko', 'mack'],
    hiddenCheckpoint: {
      id: 'hc_01',
      title: 'Spliced CCTV Reel',
      locId: 'northgate',
      inInterior: true,
      ix: 775,
      iy: 410,
      detail: 'Behind the Northgate relay rack you found an uncut 60-second tape fragment showing a VPD supervisor unlocking Track 9.',
      rewardCash: 150,
      bonusEv: 1
    },
    steps: [
      {
        t: 'enter',
        locId: 'northgate',
        interiorId: 'northgate',
        text: 'Enter Northgate Station (walk to the glowing doorway & press E)'
      },
      {
        t: 'talk',
        locId: 'northgate',
        interiorId: 'northgate',
        charId: 'niko',
        revealChars: ['niko'],
        text: 'Talk to journalist Niko Sen inside Platform 9',
        dialogue: [
          { speakerId: 'niko', speakerName: 'Niko Sen', text: 'Arin Vale? Keep your head down and step away from the turnstile floodlights. I’m Niko Sen—City Desk, independent. Your face just went out on a quiet police BOLO.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Samir texted me from this burner an hour ago—said he had something my dad tried to prove before he died at the Northgate yards. Now Platform 9 is taped off and Samir is gone.' },
          {
            speakerId: 'niko',
            speakerName: 'Niko Sen',
            text: 'Your father was David Vale? The rail union steward who filed the safety complaint ten years ago? That explains why they picked this exact platform.',
            choices: [
              {
                label: '“He never backed down—and neither am I. Tell me who took Samir.”',
                arinLine: 'He never backed down—and neither am I. Tell me who took Samir off this platform.',
                replySpeakerId: 'niko',
                replySpeakerName: 'Niko Sen',
                replyText: 'Same stubborn fire as David. Keep your eyes on the ticket glass—the crew who pulled Samir off Track 9 moved like trained precinct brass, not street kids.',
                repDelta: { fv: 1 }
              },
              {
                label: '“Mira warned me not to come. I just want Samir found alive.”',
                arinLine: 'Mira practically stood in front of the garage door to stop me. I don’t care about headlines—I just want Samir found alive.',
                replySpeakerId: 'niko',
                replySpeakerName: 'Niko Sen',
                replyText: 'Fair enough—family comes first. Then grab what they dropped at the booth before the second patrol sweep wipes the floor clean.',
                repDelta: { dock: 1 }
              },
              {
                label: '“How did you get here before the first patrol car, Niko?”',
                arinLine: 'Funny how a reporter beat the first patrol car to a closed platform. Who tipped you off?',
                replySpeakerId: 'niko',
                replySpeakerName: 'Niko Sen',
                replyText: 'Smart question. A transit engineer pinged my burner when the substation breaker dropped at 23:46. If I wanted you framed, I wouldn’t be handing you the evidence.',
                repDelta: { pol: 1 }
              }
            ]
          },
          { speakerId: 'niko', speakerName: 'Niko Sen', text: 'Check the ticket counter before the patrol sweep loops back. Whoever carried Samir off the platform dropped a transit slip, a brass locker tag, and a folded note with your sister’s shop address on it.' }
        ]
      },
      {
        t: 'paper',
        locId: 'northgate',
        interiorId: 'northgate',
        text: 'Inspect the dropped evidence slip on the Northgate counter',
        paper: {
          id: 'doc_northgate_token',
          title: 'VPD Evidence Locker Tag #441-B & Samir’s Folded Note',
          docType: 'TRANSIT RECEIPT & PERSONAL NOTE',
          stamp: 'RECOVERED — PLATFORM 9',
          foundHow: 'Arin pried a damp laminated locker tag, a clinic receipt, and a rain-smudged note written in Samir’s hurried handwriting from beneath the cracked glass of the Northgate ticket booth.',
          body: [
            'ITEM: Brass Metro Maintenance Token (Serial NG-09) — signed out of VPD Central Evidence Vault by Special Intelligence Unit, never logged in civilian lost property.',
            'ATTACHED RECEIPT: Redhook courier delivery of insulin and trauma kits to Iqbal Clinic, stamped 23:41—six minutes before the missing minute.',
            'HANDWRITTEN NOTE (SAMIR): "Arin—if I miss the 11:45 train, tell Mira I’m sorry for dragging you back in. Your dad was right about the harbour land buyouts. Don’t trust the cameras. Run straight home if the lights die."'
          ],
          clueSummary: 'The dropped token belongs to a police evidence locker, Samir was trying to finish Arin’s father’s investigation, and the receipts tie straight to Redhook.',
          reportTo: 'mira',
          missionId: 'EP01_LAST_ARRIVAL'
        }
      },
      {
        t: 'phone',
        reportTo: 'mira',
        text: 'Open your Phone (T) and report the locker slip to Mira',
        reportText: 'Mira—it wasn’t a mugging. I found a police evidence tag on Platform 9 and a note from Samir. He was following Dad’s old harbour rail files.',
        reportReply: 'Arin, my hands are shaking… Dad fought those people and it broke his heart. Please get out of Northgate right now! A Red Knives runner just cut past the south exit on a bike—catch him before he dumps Samir’s bag, then come straight back to me!'
      },
      {
        t: 'chase',
        locId: 'ashline',
        text: 'Chase down the fleeing Red Knives courier through the streets',
        chase: {
          targetName: 'Red Knives Courier',
          mode: 'bike',
          vehicleModel: 'scrambler',
          speed: 235,
          hp: 65,
          maxDist: 920,
          startLocId: 'northgate',
          flavor: 'Stay close and cut off or disable the courier’s bike before he loses you!'
        }
      },
      {
        t: 'talk',
        locId: 'mack',
        charId: 'mack',
        revealChars: ['mack'],
        text: 'Meet Mack Rellan outside Red Knives Garage to confront him',
        dialogue: [
          { speakerId: 'mack', speakerName: 'Mack Rellan', text: 'Easy, Vale. Put the iron down before you wake half of Redhook. Your courier friend wasn’t my hit.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Your rider had Samir’s delivery slips in his saddlebag, Mack. Samir trusted me—and now he’s vanished off Platform 9.' },
          {
            speakerId: 'mack',
            speakerName: 'Mack Rellan',
            text: 'Look at the stamp on those slips—insulin and bandages for Dr. Sana’s clinic. I grew up three doors from that clinic, kid. My mother died waiting on a city ambulance that never crossed the bridge.',
            choices: [
              {
                label: '“Then help me find who borrowed your colors at Northgate.”',
                arinLine: 'If somebody wore Red Knives colors to snatch Samir, they just put a target on both of us. Help me trace that van.',
                replySpeakerId: 'mack',
                replySpeakerName: 'Mack Rellan',
                replyText: 'Now you’re thinking straight. That van came from a campaign shell tied to Meridian Hall—my lookouts will keep eyes on the docks for you.',
                repDelta: { knv: 1 }
              },
              {
                label: '“Keep your runners away from Mira’s shop, Mack.”',
                arinLine: 'Clinic or no clinic, if I see one Red Knives jacket near Mira’s garage door, I won’t knock next time.',
                replySpeakerId: 'mack',
                replySpeakerName: 'Mack Rellan',
                replyText: 'Respect. Your sister’s shop is off-limits—my word on it. Somebody in City Hall staged this to bury my crew and your family name together.',
                repDelta: { fv: 1 }
              }
            ]
          },
          { speakerId: 'mack', speakerName: 'Mack Rellan', text: 'Keep digging, Vale—just don’t bring sirens to my bay.' }
        ]
      }
    ]
  },

  {
    id: 'EP02_MISSING_MINUTE',
    num: 2,
    chap: 0,
    title: 'The Missing Minute',
    who: 'leena',
    mergedFrom: 'Arcs 7–12: Subway Power, Freight Yard & Rail Switch Points',
    reward: 480,
    summary: 'Meet transit engineer Dr. Leena Das, clear Southpoint Freight Yard, read the rail manifest, and defend Mira’s shop.',
    briefing: [
      'Sixty seconds were cut from Veyra’s rail cameras the night Samir vanished.',
      'Meet Dr. Leena Das at Southpoint, clear the guards at Siding 4, and read the manifest.'
    ],
    outcomeNote: 'The "medical" container holds Helix surveillance rigs—cleared with Deputy Rook’s credentials.',
    revealChars: ['leena', 'juno'],
    hiddenCheckpoint: {
      id: 'hc_02',
      title: 'Unlogged Switching Key',
      locId: 'south',
      wxOffset: 170,
      wyOffset: -110,
      detail: 'Tucked inside a rusted signal box east of the freight siding, Arin found a manual override key stamped "OLD SERVICE TUNNEL".',
      rewardCash: 180,
      bonusEv: 1
    },
    steps: [
      {
        t: 'talk',
        locId: 'south',
        charId: 'leena',
        revealChars: ['leena'],
        text: 'Meet Dr. Leena Das at Southpoint Freight Yard',
        dialogue: [
          { speakerId: 'leena', speakerName: 'Dr. Leena Das', text: 'You’re Arin. Someone cut power at 23:46 to erase sixty seconds of platform video.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'And the train from that minute?' },
          {
            speakerId: 'leena',
            speakerName: 'Dr. Leena Das',
            text: 'Sent straight into Siding 4 behind us. Armed contractors in fake Red Knives jackets are guarding the manifest.',
            choices: [
              {
                label: '“Stay back, Leena. I’ll clear Siding 4 myself.”',
                arinLine: 'Keep your head down behind the signal shed. I’ll clear Siding 4 and pull that manifest.',
                replySpeakerId: 'leena',
                replySpeakerName: 'Dr. Leena Das',
                replyText: 'Be careful, Arin—they carry heavy sidearms and know how to lock down a yard.',
                repDelta: { fv: 1 }
              },
              {
                label: '“How do you know the exact second the breaker dropped?”',
                arinLine: 'You know the timestamp down to the second. Were you on duty at Ashline that night?',
                replySpeakerId: 'leena',
                replySpeakerName: 'Dr. Leena Das',
                replyText: 'I built half the city’s switching relays. Check the manifest first—then judge me.',
                repDelta: { pol: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'kill',
        locId: 'south',
        n: 4,
        text: 'Clear the armed contractors guarding Siding 4 at Southpoint'
      },
      {
        t: 'paper',
        locId: 'south',
        text: 'Inspect the Southpoint Freight Manifest left on the crate',
        paper: {
          id: 'doc_freight_manifest',
          title: 'Freight Siding 4 — Override Manifest',
          docType: 'RAILWAY CUSTOMS MANIFEST',
          stamp: 'PRIORITY — DEPUTY AUTH',
          foundHow: 'Arin broke the zip-seal on a waterproof aluminum clipboard bolted inside the freight container marked "MEDICAL OXYGEN".',
          body: [
            'DECLARED CARGO: 14x Emergency Oxygen Cylinders (Veyra General).',
            'ACTUAL INSPECTION: 14x Helix Civic Systems Biometric Camera Towers + Directional Signal Jammers.',
            'TRACK CLEARANCE CODE: Authorized by Badge #002 (Deputy Commissioner Tomas Rook) during 23:46 blackout window.'
          ],
          clueSummary: 'The blackout hid a covert shipment of Helix surveillance hardware cleared under Deputy Rook’s credentials.',
          reportTo: 'niko',
          missionId: 'EP02_MISSING_MINUTE'
        }
      },
      {
        t: 'phone',
        reportTo: 'niko',
        text: 'Call Niko Sen on your Phone (T) to report the rigged shipment',
        reportText: 'Niko, the medical freight at Southpoint is full of Helix surveillance hardware—and the rail switch was unlocked with Deputy Rook’s code during the missing minute.',
        reportReply: 'That ties Police Command, Helix, and the blackout into one knot. Stay sharp—Mira just texted me that unmarked vans are rolling up to Vale Repairs!'
      },
      {
        t: 'kill',
        locId: 'mira',
        n: 4,
        text: 'Race back to Vale Repairs and drive off the intimidation crew'
      }
    ]
  },

  {
    id: 'EP03_FIRST_DEPARTURE',
    num: 3,
    chap: 0,
    title: 'First Departure',
    who: 'mira',
    mergedFrom: 'Arcs 13–18: Old Tunnel Case, Civic Square & Chapter 1 Delivery',
    reward: 620,
    summary: 'Recover the relocation list from the Old Service Tunnel, observe Mayor Voss at Civic Square, escape the police dragnet, and choose who receives the Chapter 1 dossier.',
    briefing: [
      'A waterproof case hidden in the Old Service Tunnel holds the reason someone died at Northgate.',
      'Recover the list, confront what Mayor Voss is staging at Civic Square, shake off the patrol response, and decide who gets the first evidence package.'
    ],
    outcomeNote: 'Whoever receives your dossier leaks a different thread into Veyra’s press and streets, reshaping the balance of power heading into Chapter 2.',
    revealChars: ['voss', 'isha', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_03',
      title: 'Cleaner’s Locker Note',
      locId: 'oldq',
      wxOffset: -140,
      wyOffset: 95,
      detail: 'In an Old Quarter alleyway, the vanished station cleaner left a handwritten timeline confirming the victim was still breathing when loaded into the van.',
      rewardCash: 220,
      bonusEv: 2
    },
    steps: [
      {
        t: 'paper',
        locId: 'tunnel',
        text: 'Retrieve and read the waterproof case at Old Service Tunnel',
        paper: {
          id: 'doc_relocation_list',
          title: 'Eastbank Mandatory Acquisition Schedule',
          docType: 'MUNICIPAL REDEVELOPMENT ANNEX',
          stamp: 'CONFIDENTIAL — MAYOR’S OFFICE',
          foundHow: 'Arin fished a chained steel case out of a drainage niche beside the Old Service Tunnel inspection hatch.',
          body: [
            'PARCELS 14–38 (EASTBANK HOUSING): Scheduled for emergency condemnation pending "Security Zone Declaration".',
            'NOTE: Standard council approval stalled. Security emergency clause bypasses public hearing requirement.',
            'WITNESS NOTE: Station courier attempted to carry copies to Municipal Archive on 23:40 train.'
          ],
          clueSummary: 'The Northgate courier was carrying proof of a rigged forced-relocation scheme tied to Mayor Voss.',
          reportTo: 'leena',
          missionId: 'EP03_FIRST_DEPARTURE'
        }
      },
      {
        t: 'talk',
        locId: 'civic',
        charId: 'voss',
        revealChars: ['voss', 'isha', 'rook'],
        text: 'Attend the rally at Civic Square and confront Mayor Selene Voss',
        dialogue: [
          { speakerId: 'voss', speakerName: 'Mayor Selene Voss', text: 'Look at you, Arin Vale—standing in the front row with rain on your collar and a recorder in your pocket. You have your father’s stubborn jaw.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Don’t put my father’s name in your mouth, Voss. You needed a panic to condemn Eastbank without a vote—three hundred families who built this waterfront.' },
          {
            speakerId: 'voss',
            speakerName: 'Mayor Selene Voss',
            text: 'Romanticism doesn’t pave seawalls or keep bond ratings alive, courier. Your father never understood that a harbor either modernizes or drowns.',
            choices: [
              {
                label: '“Samir was carrying receipts, not a weapon. Who gave the order?”',
                arinLine: 'Samir was twenty-four years old. He was carrying receipts, not a weapon. Who gave the order at Northgate?',
                replySpeakerId: 'voss',
                replySpeakerName: 'Mayor Selene Voss',
                replyText: 'Careful, Arin. Public accusations on a live plaza microphone have a way of attracting every patrol unit in District Two.',
                repDelta: { fv: 1, adm: -1 }
              },
              {
                label: '“Let’s see how your donors like reading the Eastbank annex.”',
                arinLine: 'I already pulled the Eastbank condemnation annex out of the service tunnel. Let’s see how your bondholders like tomorrow’s front page.',
                replySpeakerId: 'voss',
                replySpeakerName: 'Mayor Selene Voss',
                replyText: 'You actually went down into the Old Tunnel? Impressive—and reckless. Let’s see if you make it past the plaza cordon with that file.',
                repDelta: { pol: 1, adm: -1 }
              }
            ]
          },
          { speakerId: 'voss', speakerName: 'Mayor Selene Voss', text: 'Veyra wants safety, Arin—and safety always costs someone their evening. Let’s see how fast you run when the whole plaza hears your name on dispatch.' }
        ]
      },
      {
        t: 'escape',
        heat: 2,
        text: 'Break through the Civic Square police cordon and lose your Wanted stars'
      },
      {
        t: 'choice',
        choiceKey: 'c_ch1',
        text: 'Decide who receives the Chapter 1 evidence dossier'
      }
    ]
  },

  // ==================== CHAPTER 2: CITY OF FAVORS ====================
  {
    id: 'EP04_FAVORS_AND_CLINICS',
    num: 4,
    chap: 1,
    title: 'Red Knives, Blue Files',
    who: 'mack',
    mergedFrom: 'Arcs 19–27: Tow Yard Ledger, Cop’s Debt & Dr. Sana’s Clinic',
    reward: 740,
    summary: 'Infiltrate VPD Headquarters for Deputy Rook’s compromised wiretap file, defend Dr. Sana’s clinic during a staged blackout, and read Mack’s hidden charity ledger.',
    briefing: [
      'Every institution in Veyra owes somebody a quiet favor. Tomas Rook just discovered Chief Kade is wiretapping his own deputy.',
      'Slip inside Veyra Central Police Station to grab Rook’s compromised phone log, then rush to Iqbal Clinic before staged gang raiders tear it apart.'
    ],
    outcomeNote: 'The ledger proves Mack Rellan has been anonymously funding Iqbal Clinic—while a police analyst secretly drew the gang’s smuggling maps.',
    revealChars: ['sana', 'kade', 'eli'],
    hiddenCheckpoint: {
      id: 'hc_04',
      title: 'VPD Holding Cell Graffiti',
      locId: 'police',
      inInterior: true,
      ix: 120,
      iy: 195,
      detail: 'Scratched under Holding Cell A’s bench is the burner frequency used by Kade’s off-book intelligence detachment.',
      rewardCash: 250,
      bonusEv: 1
    },
    steps: [
      {
        t: 'enter',
        locId: 'police',
        interiorId: 'police',
        text: 'Enter Veyra Central Police Station (VPD HQ)'
      },
      {
        t: 'talk',
        locId: 'police',
        interiorId: 'police',
        charId: 'rook',
        revealChars: ['kade'],
        text: 'Speak quietly with Deputy Commissioner Tomas Rook inside VPD HQ',
        dialogue: [
          { speakerId: 'rook', speakerName: 'Tomas Rook', text: 'Keep your voice down and pretend you’re filing a tow complaint. Chief Kade put an internal-affairs sweep on my desk before sunrise.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Your badge number cleared Freight Siding 4 during the missing minute, Rook. Give me one honest reason I shouldn’t hand that paper to Niko right now.' },
          {
            speakerId: 'rook',
            speakerName: 'Tomas Rook',
            text: 'Because I swore an oath twenty-two years ago, and my daughter still thinks her father is one of the good ones. Kade cloned my override token while I was at her school recital.',
            choices: [
              {
                label: '“I believe you, Tomas. Show me where Kade keeps the log.”',
                arinLine: 'You stood by our garage door the night Dad died when nobody else from the precinct showed up. I believe you—point me to the log.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'Thank you, Arin. Beside the Evidence Vault door—there’s a carbon dispatch sheet Kade forgot to shred.',
                repDelta: { pol: 1 }
              },
              {
                label: '“Words don’t clear a badge number. Give me proof on paper.”',
                arinLine: 'Good intentions don’t erase your badge number off a rail manifest. Hand me hard proof on paper and we’ll talk trust.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'Fair. Check the half-open Evidence Vault door right behind the desk—the carbon sheet has Kade’s own unit code stamped across it.',
                repDelta: { fv: 1 }
              }
            ]
          },
          { speakerId: 'rook', speakerName: 'Tomas Rook', text: 'Move fast—grab the sheet beside the Evidence Vault door and warn Dr. Sana before the clinic raid hits.' }
        ]
      },
      {
        t: 'paper',
        locId: 'police',
        interiorId: 'police',
        text: 'Inspect the Internal Affairs Wiretap Sheet by the VPD Evidence Vault',
        paper: {
          id: 'doc_vpd_wiretap',
          title: 'VPD Off-Book Unit — Dispatch & Wiretap Log',
          docType: 'INTERNAL POLICE MEMO',
          stamp: 'EYES ONLY — CHIEF KADE',
          foundHow: 'Arin photographed a carbon-copied dispatch routing sheet pinned inside the half-open Evidence Vault door while the sergeant answered a radio call.',
          body: [
            'SUBJECT: Deputy T. Rook — Continuous GPS & Call Mirroring active since 11/19.',
            'ROUTE MAP APPENDIX: Redhook delivery corridors drawn by VPD Intelligence Analyst #07.',
            'CHARITY ACCOUNT #884: Anonymous monthly deposits from M. Rellan routed directly to Dr. Sana Iqbal’s community clinic.'
          ],
          clueSummary: 'Chief Kade is running an off-book surveillance unit targeting his own deputy, and Mack secretly funds Dr. Sana’s clinic.',
          reportTo: 'sana',
          missionId: 'EP04_FAVORS_AND_CLINICS'
        }
      },
      {
        t: 'phone',
        reportTo: 'sana',
        revealChars: ['sana'],
        text: 'Call Dr. Sana Iqbal on your Phone (T) to warn her about the clinic raid',
        reportText: 'Dr. Iqbal—this is Arin Vale. Someone’s using a staged power cut to hit your clinic tonight to justify a private security zone. Lock the doors!',
        reportReply: 'The breakers just popped! Armed men are pulling up outside Iqbal Clinic right now—please hurry!'
      },
      {
        t: 'kill',
        locId: 'clinic',
        n: 5,
        text: 'Defend Iqbal Clinic from the staged raiders'
      }
    ]
  },

  {
    id: 'EP05_CLEAN_GETAWAY',
    num: 5,
    chap: 1,
    title: 'A Clean Getaway',
    who: 'juno',
    mergedFrom: 'Arcs 28–31: Red HorseXX4 Escape, Union Vote & Glassbank Contract',
    reward: 860,
    summary: 'Meet Juno Pike, test Samir’s Red HorseXX4 along Seafront, and warn dock leader Omar Quill at Harbourfront.',
    briefing: [
      'Juno Pike has been hiding Samir’s Red HorseXX4 coupe in Redhook.',
      'Test the coupe down the Seafront Expressway to expose Helix’s tracking grid, then warn Omar Quill at the docks.'
    ],
    outcomeNote: 'Helix’s camera grid locked onto the coupe’s plates in under twenty seconds.',
    revealChars: ['juno', 'omar', 'vera'],
    hiddenCheckpoint: {
      id: 'hc_05',
      title: 'Couriers’ Glovebox Keycard',
      locId: 'juno',
      inInterior: true,
      ix: 170,
      iy: 130,
      detail: 'Taped underneath the Red HorseXX4’s spare tire rim on Juno’s lift is a Helix visitor badge issued to an alias.',
      rewardCash: 260,
      bonusEv: 1
    },
    steps: [
      {
        t: 'enter',
        locId: 'juno',
        interiorId: 'juno',
        text: 'Enter Juno’s Tuning Garage in Redhook'
      },
      {
        t: 'talk',
        locId: 'juno',
        interiorId: 'juno',
        charId: 'juno',
        revealChars: ['juno'],
        text: 'Talk to Juno Pike about the Red HorseXX4',
        dialogue: [
          { speakerId: 'juno', speakerName: 'Juno Pike', text: 'Samir’s Red HorseXX4 is tuned and idling outside. He hid it here two nights before Northgate, shaking like a leaf.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Who was tailing him?' },
          {
            speakerId: 'juno',
            speakerName: 'Juno Pike',
            text: 'Not a car—Helix’s traffic cams. Drive his coupe down Seafront Expressway and see how fast the city grid locks on.',
            choices: [
              {
                label: '“I’ll draw their cams myself. Keep Mira safe.”',
                arinLine: 'If Helix wants to watch Samir’s coupe, I’ll give them a show down Seafront. Just keep an eye on Mira.',
                replySpeakerId: 'juno',
                replySpeakerName: 'Juno Pike',
                replyText: 'Always. Burn rubber, Arin—and don’t let the cruisers box you in.',
                repDelta: { knv: 1 }
              },
              {
                label: '“Did Samir leave anything hidden in the car?”',
                arinLine: 'Before I pull out—did Samir stash any notes or badges inside the coupe?',
                replySpeakerId: 'juno',
                replySpeakerName: 'Juno Pike',
                replyText: 'Check the spare rim in my bay before you roll out. He always hid his best cards in steel.',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'car',
        locId: 'juno',
        vehicleModel: 'red',
        text: 'Get into the Red HorseXX4 parked outside Juno’s Garage'
      },
      {
        t: 'drive',
        locId: 'seafront',
        heat: 2,
        time: 120,
        text: 'Tear down to Seafront Expressway in the Red HorseXX4 before time runs out'
      },
      {
        t: 'talk',
        locId: 'harbour',
        charId: 'omar',
        revealChars: ['omar'],
        text: 'Meet union leader Omar Quill at Harbourfront Docks',
        dialogue: [
          { speakerId: 'omar', speakerName: 'Omar Quill', text: 'Your dad walked this pier in the rain for crane safety, Arin. My dockworkers still remember him.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'Those crates on Pier 4 aren’t medical gear—they’re Helix surveillance towers.' },
          {
            speakerId: 'omar',
            speakerName: 'Omar Quill',
            text: 'Then those cranes don’t move an inch. You ready to pull the real contract out of Glassbank?',
            choices: [
              {
                label: '“Hold the piers, Omar. I’ll crack Glassbank.”',
                arinLine: 'Lock the pier gates and keep your union together. I’ll pull Helix’s signed contract myself.',
                replySpeakerId: 'omar',
                replySpeakerName: 'Omar Quill',
                replyText: 'Done. Nothing rolls off Pier 4 until you bring the paper back.',
                repDelta: { dock: 2 }
              },
              {
                label: '“Don’t risk a police raid on your crew—stall quietly.”',
                arinLine: 'Don’t give Kade an excuse to raid the docks. Slow the paperwork down while I hit Helix.',
                replySpeakerId: 'omar',
                replySpeakerName: 'Omar Quill',
                replyText: 'Smart call, kid. A "hydraulic fault" buys us two full days.',
                repDelta: { dock: 1, pol: 1 }
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'EP06_CITY_OF_FAVORS',
    num: 6,
    chap: 1,
    title: 'City of Favors',
    who: 'vera',
    mergedFrom: 'Arcs 32–36: Glassbank Lobby Job, Underpass Voice & Chapter 2 Choice',
    reward: 940,
    summary: 'Break into Helix Civic Systems in Glassbank, recover the emergency data-sharing contract, intercept a fleeing Helix courier, and make the Chapter 2 faction choice.',
    briefing: [
      'Helix Security Director Vera Holt keeps the real municipal contract locked behind biometric glass in Glassbank.',
      'Enter Helix Civic Systems, steal the contract copy, chase down the data courier bolting from the lobby, and decide which faction earns your Chapter 2 alliance.'
    ],
    outcomeNote: 'The contract contains an automatic trigger: if Veyra declares a 72-hour emergency, Helix inherits direct police camera feeds regardless of who wins the next election.',
    revealChars: ['vera', 'switchman'],
    hiddenCheckpoint: {
      id: 'hc_06',
      title: 'Switchman Intercom Recording',
      locId: 'canal',
      wxOffset: 90,
      wyOffset: -85,
      detail: 'At the Canal Underpass emergency callbox, an old transit intercom plays a looping chime—your first direct contact from the Switchman.',
      rewardCash: 300,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'helix',
        interiorId: 'helix',
        text: 'Enter Helix Civic Systems in Glassbank'
      },
      {
        t: 'paper',
        locId: 'helix',
        interiorId: 'helix',
        revealChars: ['vera'],
        text: 'Recover the Emergency Data-Sharing Contract from Helix’s Console',
        paper: {
          id: 'doc_helix_contract',
          title: 'Helix-Veyra Continuity Addendum §14',
          docType: 'CORPORATE SECURITY CONTRACT',
          stamp: 'SIGNED — VERIFIED COPY',
          foundHow: 'Arin pulled the warm laser-printed addendum directly out of the tray beside Helix’s mainframe console before the lobby shutters dropped.',
          body: [
            'CLAUSE 14.2: Upon Municipal Emergency Declaration, all VPD dispatch, metro barriers, and street optics transfer to Helix automated control.',
            'SURVIVAL PROVISION: Contract remains irrevocable for 12 years across any change of Mayor or Council.',
            'SIGNATORIES: Vera Holt (Helix Security) & Mayor Selene Voss (countersigned in blank).'
          ],
          clueSummary: 'Helix’s contract is engineered to outlive Mayor Voss herself once any emergency is declared.',
          reportTo: 'mira',
          missionId: 'EP06_CITY_OF_FAVORS'
        }
      },
      {
        t: 'chase',
        locId: 'canal',
        text: 'Chase down the Helix data runner escaping toward Canal Underpass',
        chase: {
          targetName: 'Helix Data Runner',
          mode: 'car',
          vehicleModel: 'asterion',
          speed: 255,
          hp: 90,
          maxDist: 1050,
          startLocId: 'helix',
          flavor: 'The runner took a silent Asterion E electric sedan—close the gap and stop the car!'
        }
      },
      {
        t: 'phone',
        reportTo: 'mira',
        revealChars: ['switchman'],
        text: 'Report the Helix contract to Mira by Phone (T)',
        reportText: 'Mira, Helix wrote a twelve-year lockdown clause that activates the second the city calls an emergency. And someone calling themselves "The Switchman" just pinged my phone from the rail line.',
        reportReply: 'Everyone wants that file now, Arin—Omar’s union, Mack, and Rook are all blowing up my line. Decide who you trust.'
      },
      {
        t: 'choice',
        choiceKey: 'c_ch2',
        text: 'Choose which faction receives your Chapter 2 support'
      }
    ]
  },

  // ==================== CHAPTER 3: THE PUBLIC RECORD ====================
  {
    id: 'EP07_PAPER_WALLS',
    num: 7,
    chap: 2,
    title: 'Paper Walls & Ghost Tenants',
    who: 'eli',
    mergedFrom: 'Arcs 37–42: Archive Key, Ghost Tenants & Eastbank Demolition',
    reward: 1050,
    summary: 'Enter the Municipal Archive, speak with archivist Eli Mercer, inspect the forged vacancy deeds, and stop an illegal demolition prep team in Eastbank.',
    briefing: [
      'Digital records can be edited in milliseconds—paper deeds in the Municipal Archive cannot.',
      'Meet Eli Mercer inside the Municipal Archive, examine the erased Eastbank tenancy ledger, report the truth to Isha by phone, and clear the demolition crew in Eastbank Housing.'
    ],
    outcomeNote: 'Every "vacant" Eastbank block is still full of families—and one of the redevelopment beneficiaries is a foundation quietly linked to Free Veyra’s own peaceful wing.',
    revealChars: ['eli'],
    hiddenCheckpoint: {
      id: 'hc_07',
      title: 'Vanished Archivist’s Margin Note',
      locId: 'archive',
      inInterior: true,
      ix: 670,
      iy: 100,
      detail: 'Penciled inside Deed Volume 19 is the private address of the Westmoor dinner where Voss and Helix shook hands.',
      rewardCash: 320,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'archive',
        interiorId: 'archive',
        text: 'Enter the Municipal Archive'
      },
      {
        t: 'talk',
        locId: 'archive',
        interiorId: 'archive',
        charId: 'eli',
        revealChars: ['eli'],
        text: 'Talk to Municipal Archivist Eli Mercer',
        dialogue: [
          { speakerId: 'eli', speakerName: 'Eli Mercer', text: 'Shut the heavy doors. The city erased three hundred Eastbank families from the digital registry overnight.' },
          {
            speakerId: 'eli',
            speakerName: 'Eli Mercer',
            text: 'The original paper ledger is right on my desk. Nobody can fake wet ink.',
            choices: [
              {
                label: '“I’ll get copies to Isha and stop the demolition crew.”',
                arinLine: 'Give me the ink ledger. I’ll warn Isha before the bulldozers even warm up.',
                replySpeakerId: 'eli',
                replySpeakerName: 'Eli Mercer',
                replyText: 'Hurry—and lock your door behind you. My predecessor vanished for holding this exact book.',
                repDelta: { fv: 1 }
              },
              {
                label: '“Keep a certified copy locked here for the courts.”',
                arinLine: 'Stamp a duplicate and hide it in the lower vault. If anything happens to me, the courts still have proof.',
                replySpeakerId: 'eli',
                replySpeakerName: 'Eli Mercer',
                replyText: 'Already done. Read the occupancy roll on my table.',
                repDelta: { pol: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'paper',
        locId: 'archive',
        interiorId: 'archive',
        text: 'Inspect the Original Eastbank Land Deeds on Eli’s desk',
        paper: {
          id: 'doc_archive_deeds',
          title: 'Eastbank Housing Occupancy & Beneficiary Roll',
          docType: 'CERTIFIED PAPER DEED LEDGER',
          stamp: 'ORIGINAL INK — UNALTERED',
          foundHow: 'Eli unlocked a fireproof tin under the reading table; Arin compared the 2024 ink ledger against the forged digital demolition order.',
          body: [
            'OCCUPANCY STATUS: 94% occupied (312 active family leases).',
            'FORGED OVERRIDE: Marked "0% VACANT" via Meridian Hall terminal at 02:14 a.m.',
            'BENEFICIARY TRUST #09: Harbour Renewal Foundation—partially funded through an indirect grant tied to Isha Nair’s civic office.'
          ],
          clueSummary: 'Three hundred occupied apartments were digitally erased for demolition, and someone planted a tie to Isha’s foundation inside the trust.',
          reportTo: 'isha',
          missionId: 'EP07_PAPER_WALLS'
        }
      },
      {
        t: 'phone',
        reportTo: 'isha',
        text: 'Report the forged vacancy deeds to Isha Nair by Phone (T)',
        reportText: 'Isha, I’m at the Archive. They digitally erased three hundred Eastbank leases—and demolition crews are already staging outside your blocks.',
        reportReply: 'They’re cutting the stairwells right now! Get to Eastbank Housing and push those contractors off the block before anyone gets hurt!'
      },
      {
        t: 'kill',
        locId: 'eastbank',
        n: 5,
        text: 'Stop the illegal demolition squad at Eastbank Housing'
      }
    ]
  },

  {
    id: 'EP08_DEAD_AIR',
    num: 8,
    chap: 2,
    title: 'Dead Air & The Contract Dinner',
    who: 'niko',
    mergedFrom: 'Arcs 43–49: Hidden Cameras, Radio Jamming & Westmoor Heights',
    reward: 1180,
    summary: 'Enter Broadcast Hill Studio to clear police jammers, crash the private Helix–Voss dinner at Westmoor Heights, and read the intercepted dinner briefing.',
    briefing: [
      'Niko tried airing a correction on local radio, and police emergency jammers immediately drowned the frequency.',
      'Meet Niko inside Broadcast Hill Studio, break up the private security cordon around Mayor Voss’s dinner in Westmoor Heights, and pull the guest briefing.'
    ],
    outcomeNote: 'At Westmoor, Voss and Helix didn’t agree—they hedged against each other, and fresh footprints in an "empty" Eastbank flat confirm someone is tracking Arin personally.',
    revealChars: ['voss', 'vera'],
    hiddenCheckpoint: {
      id: 'hc_08',
      title: 'Warm Laptop in Eastbank Flat',
      locId: 'broadcast',
      inInterior: true,
      ix: 130,
      iy: 120,
      detail: 'Inside Broadcast Hill’s audio archive you uncovered a voice-sampling script already harvesting Arin’s phone calls.',
      rewardCash: 340,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'broadcast',
        interiorId: 'broadcast',
        text: 'Enter Broadcast Hill Studio'
      },
      {
        t: 'talk',
        locId: 'broadcast',
        interiorId: 'broadcast',
        charId: 'niko',
        text: 'Speak with Niko Sen at the newsroom desk',
        dialogue: [
          { speakerId: 'niko', speakerName: 'Niko Sen', text: 'Dead static on every band. Police jammers are drowning us out while Mayor Voss dines with Vera Holt at Westmoor.' },
          {
            speakerId: 'niko',
            speakerName: 'Niko Sen',
            text: 'Crash that dinner and grab whatever agenda their security carries.',
            choices: [
              {
                label: '“I’m going in loud—let Voss know we’re watching.”',
                arinLine: 'Good. I’ll break their security ring myself and pull the folder straight off their hood.',
                replySpeakerId: 'niko',
                replySpeakerName: 'Niko Sen',
                replyText: 'Watch the side driveways at Westmoor—Voss’s private guards shoot first.',
                repDelta: { knv: 1 }
              },
              {
                label: '“Keep your transmitter warm—I’ll bring proof.”',
                arinLine: 'Stay by the broadcast desk, Niko. The second I pull their dinner notes, we put them on air.',
                replySpeakerId: 'niko',
                replySpeakerName: 'Niko Sen',
                replyText: 'Count on it. Bring back something ink-signed.',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'kill',
        locId: 'westmoor',
        n: 5,
        text: 'Breach the private security detail at Westmoor Heights'
      },
      {
        t: 'paper',
        locId: 'westmoor',
        text: 'Inspect the Westmoor Dinner Briefing dropped by Voss’s aide',
        paper: {
          id: 'doc_westmoor_dinner',
          title: 'Private Dinner Agenda — Westmoor Residence',
          docType: 'CONFIDENTIAL BRIEFING CARD',
          stamp: 'RECOVERED — WESTMOOR',
          foundHow: 'Arin snatched a cream linen briefing folder from the hood of an idling Vanta S6 as Voss’s security withdrew.',
          body: [
            'ITEM 1: Confirm Fort Morrow military relay remains on standby for false-alarm drill.',
            'ITEM 2: Helix guarantees emergency contract continuity if council vote stalls.',
            'HANDWRITTEN MARGIN (VOSS): "If press traces Northgate, cut Helix loose and blame private contractor overreach."'
          ],
          clueSummary: 'Fort Morrow military relays are being pulled into a staged emergency drill, and Voss is ready to betray Helix.',
          reportTo: 'leena',
          missionId: 'EP08_DEAD_AIR'
        }
      },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Call Leena on your Phone (T) about Fort Morrow’s relay',
        reportText: 'Leena, Voss’s Westmoor notes mention Fort Morrow Military Camp—they’re wiring an emergency alert drill through the military relay!',
        reportReply: 'Fort Morrow?! That’s restricted army ground up by the dam. Stay off the main road and ditch the heat first!'
      },
      {
        t: 'escape',
        heat: 2,
        text: 'Escape the Westmoor patrol response'
      }
    ]
  },

  {
    id: 'EP09_PUBLIC_RECORD',
    num: 9,
    chap: 2,
    title: 'The Uncut Tape',
    who: 'rook',
    mergedFrom: 'Arcs 50–54: False Alarm, Splinter Gang & Original Station Tape',
    reward: 1320,
    summary: 'Stop a violent Red Knives splinter faction in Redhook, recover the uncut Northgate station footage, and decide who receives the verified public record.',
    briefing: [
      'A rogue lieutenant inside the Red Knives is trying to spark open gang war on Kade’s cue—while the original uncut Northgate tape is being moved out of the station.',
      'Back up Mack in Redhook, chase down the courier carrying the uncut Northgate reel, and choose who receives the verified record.'
    ],
    outcomeNote: 'The uncut tape shows a uniformed police unit carrying the Northgate courier off Platform 9 alive—meaning the official time of death was fabricated.',
    revealChars: ['mack', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_09',
      title: 'Splinter Payoff Envelope',
      locId: 'redhook',
      wxOffset: 145,
      wyOffset: 90,
      detail: 'Found on the splinter boss’s workbench: cash bands stamped with a Meridian Hall campaign vault serial.',
      rewardCash: 360,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'redhook',
        n: 6,
        text: 'Stop the violent splinter gang trying to start a war in Redhook'
      },
      {
        t: 'chase',
        locId: 'northgate',
        text: 'Intercept the unmarked car smuggling the Uncut Northgate Tape',
        chase: {
          targetName: 'Off-Book Evidence Courier',
          mode: 'car',
          vehicleModel: 'ko82',
          speed: 260,
          hp: 115,
          maxDist: 1050,
          startLocId: 'redhook',
          flavor: 'He’s driving an armored KO82 Blue Panker—ram or shoot it to recover the tape!'
        }
      },
      {
        t: 'paper',
        locId: 'tunnel',
        text: 'Review the Uncut Station Footage Log & Timestamp Sheet',
        paper: {
          id: 'doc_uncut_tape',
          title: 'Northgate Camera 04 — Uncut Timecode Log',
          docType: 'FORENSIC VIDEO TRANSCRIPT',
          stamp: 'VERIFIED ORIGINAL',
          foundHow: 'Arin jacked the recovered reel into a dusty transit monitor in the Old Service Tunnel and printed the raw frame log.',
          body: [
            '23:46:12 — Floodlights cut via remote Helix command.',
            '23:46:34 — Three VPD Special Intelligence officers carry courier onto service flatcar; subject is visibly conscious and speaking.',
            '23:47:19 — Edited loop resumes; forged frame inserts Arin Vale arriving at turnstile.'
          ],
          clueSummary: 'The victim was alive when taken by Kade’s officers—the entire platform timeline was staged.',
          reportTo: 'niko',
          missionId: 'EP09_PUBLIC_RECORD'
        }
      },
      {
        t: 'choice',
        choiceKey: 'c_ch3',
        text: 'Choose who receives the verified Chapter 3 public record'
      }
    ]
  },

  // ==================== CHAPTER 4: MANUFACTURED FIRE ====================
  {
    id: 'EP10_SMOKE_HARBOUR',
    num: 10,
    chap: 3,
    title: 'Smoke Over Harbourfront',
    who: 'omar',
    mergedFrom: 'Arcs 55–59: Warehouse Fire, Chemical Scare & Friendly Riot',
    reward: 1450,
    summary: 'Rescue trapped dockworkers from a staged chemical scare at Harbourfront, inspect the arson accelerant invoice, and expose the paid riot agitators at Civic Square.',
    briefing: [
      'A warehouse blaze at Harbourfront is being blamed on the Red Knives—while locked gates trap Omar’s union crew inside.',
      'Clear the armed saboteurs at Harbourfront, recover the shipping invoice for the accelerant, and report the double-agent scheme to Omar and Isha.'
    ],
    outcomeNote: 'Both the police asset and the rebel informant at Civic Square were paid by the same Meridian Hall intermediary to push peaceful crowds into violence.',
    revealChars: ['omar', 'isha'],
    hiddenCheckpoint: {
      id: 'hc_10',
      title: 'Contractor Accelerant Drum',
      locId: 'harbour',
      wxOffset: -130,
      wyOffset: 110,
      detail: 'Stenciled beneath scraped-off Red Knives spray paint is a Helix logistics barcode.',
      rewardCash: 380,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'harbour',
        n: 6,
        text: 'Break the locked gate cordon at Harbourfront to free the dockworkers'
      },
      {
        t: 'paper',
        locId: 'harbour',
        text: 'Inspect the Contractor Storage Invoice at Harbourfront',
        paper: {
          id: 'doc_harbour_arson',
          title: 'Harbour Storage Unit 12 — Chemical & Crowd Payout Sheet',
          docType: 'CONTRACTOR LOGISTICS INVOICE',
          stamp: 'RECOVERED — PIER 4',
          foundHow: 'Arin pulled a half-scorched clipboard from the sabotaged gatehouse where the fake chemical alarm was triggered.',
          body: [
            'SMOKE CANISTERS & ACCELERANT: Drawn from Helix Contractor Depot, falsely billed to Redhook Scrap.',
            'CIVIC SQUARE AGITATOR PAYMENTS: Two cash retainers issued simultaneously—one to a VPD undercover asset, one to a radical splinter recruiter.',
            'OBJECTIVE: Manufacture violent footage ahead of Friday’s Emergency Powers Council Vote.'
          ],
          clueSummary: 'The harbour scare and Civic Square riot were both staged by contractor operatives to force the emergency vote.',
          reportTo: 'omar',
          missionId: 'EP10_SMOKE_HARBOUR'
        }
      },
      {
        t: 'phone',
        reportTo: 'omar',
        text: 'Report the staged arson proof to Omar Quill by Phone (T)',
        reportText: 'Omar, the fire and chemical alarm came straight out of a Helix contractor locker—they tried to frame Mack and lock your crew inside.',
        reportReply: 'My crew is safe thanks to you, Arin. Tell Isha to watch Civic Square—a convoy just rolled out of the docks headed straight for Fort Morrow!'
      },
      {
        t: 'talk',
        locId: 'civic',
        charId: 'isha',
        text: 'Meet Isha Nair at Civic Square to warn the protest marshals',
        dialogue: [
          { speakerId: 'isha', speakerName: 'Isha Nair', text: 'Two strangers kept screaming at our crowd to rush the barricades. Now I know Meridian Hall paid them.' },
          {
            speakerId: 'isha',
            speakerName: 'Isha Nair',
            text: 'If the crowd breaks, Voss gets her emergency vote tonight. What’s our move, Arin?',
            choices: [
              {
                label: '“Keep the crowd peaceful—I’ll pull the clause from Meridian Hall.”',
                arinLine: 'Hold your marshals back and keep people safe. I’ll hit Meridian Hall and get the signed clause.',
                replySpeakerId: 'isha',
                replySpeakerName: 'Isha Nair',
                replyText: 'Thank you, Arin. We’ll hold the square without throwing a single stone.',
                repDelta: { fv: 2 }
              },
              {
                label: '“Disperse everyone now—Fort Morrow is mobilizing.”',
                arinLine: 'Get families off Civic Square now. Convoys just rolled toward Fort Morrow Military Base.',
                replySpeakerId: 'isha',
                replySpeakerName: 'Isha Nair',
                replyText: 'Understood. Moving everyone south toward Eastbank right now.',
                repDelta: { dock: 1 }
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'EP11_FORT_MORROW_CONVOY',
    num: 11,
    chap: 3,
    title: 'The Port Ledger & Fort Morrow',
    who: 'leena',
    mergedFrom: 'Arcs 60–66: Helix Data Index, Moving Freight Truck & Military Camp',
    reward: 1620,
    summary: 'Infiltrate the restricted Fort Morrow Military Camp bunker to uncover the rerouted Helix server shipment and escape the military lockdown.',
    briefing: [
      'A heavy freight container disappeared from Harbourfront and ended up inside Fort Morrow Military Camp beside the dam.',
      'Breach Fort Morrow Military Camp, step inside the Command Bunker to read the military-contractor requisition paper, and survive the high-heat breakout.'
    ],
    outcomeNote: 'Fort Morrow’s emergency broadcast relay was quietly linked to Helix’s server core—giving whoever holds the key instant control over every siren and screen in Veyra.',
    revealChars: ['vera', 'kade'],
    hiddenCheckpoint: {
      id: 'hc_11',
      title: 'Armory Frequency Cipher',
      locId: 'military',
      inInterior: true,
      ix: 720,
      iy: 115,
      detail: 'Inside Fort Morrow’s tactical armory, Arin copied the override cipher that disables military APC tracking beacons.',
      rewardCash: 450,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'military',
        interiorId: 'military',
        text: 'Infiltrate Fort Morrow Military Camp & enter the Command Bunker (restricted zone!)'
      },
      {
        t: 'paper',
        locId: 'military',
        interiorId: 'military',
        text: 'Inspect the Rerouted Cargo & Relay Order on the Bunker Table',
        paper: {
          id: 'doc_fort_morrow',
          title: 'Fort Morrow Joint Operations Relay Directive',
          docType: 'MILITARY REQUISITION ORDER',
          stamp: 'RESTRICTED — FORT MORROW',
          foundHow: 'Arin slipped past the Fort Morrow watchtowers into the Command Bunker and copied the laminated directive bolted to the relay table.',
          body: [
            'REROUTED CARGO: Harbour Container #88-H delivered to Morrow Dam Auxiliary Relay.',
            'CONTENTS: Helix Master Override Rack + Deepfake Audio Synthesizer.',
            'AUTHORIZATION: Joint Civic Defense Protocol—activated on receipt of Emergency Clause signature from Meridian Hall.'
          ],
          clueSummary: 'Fort Morrow houses the backup relay Helix plans to use to broadcast a fabricated confession and enforce lockdown.',
          reportTo: 'leena',
          missionId: 'EP11_FORT_MORROW_CONVOY'
        }
      },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Call Dr. Leena Das on your Phone (T) from outside the bunker',
        reportText: 'Leena, the missing harbour container is inside Fort Morrow. They wired a Helix master relay and an audio synthesizer directly into the dam’s emergency tower!',
        reportReply: 'That’s why they’ve been recording your voice on street mics! Grab a military jeep or bike and punch through the perimeter—alarms are tripping across the camp!'
      },
      {
        t: 'escape',
        heat: 3,
        text: 'Break out of Fort Morrow Military Camp and shake the pursuit'
      }
    ]
  },

  {
    id: 'EP12_EMERGENCY_CLAUSE',
    num: 12,
    chap: 3,
    title: 'The Emergency Clause',
    who: 'eli',
    mergedFrom: 'Arcs 67–72: Meridian Hall Annex, Broadcast Test & Rook’s Rescue',
    reward: 1750,
    summary: 'Enter Meridian Hall to pull the signed Emergency Clause, stop a fabricated confession from airing at Broadcast Hill, and choose when to leak the annex.',
    briefing: [
      'The council vote on emergency powers is tonight, and a fabricated voice confession using Arin’s own earlier phone calls is queued at Broadcast Hill.',
      'Enter Meridian Hall for the signed annex, clear the saboteurs at Broadcast Hill, and decide when to leak the clause.'
    ],
    outcomeNote: 'Even after exposing the staged incidents, Voss pushes emergency authority through a hidden second approval route—and Rook slips you the key to Kade’s private evidence room.',
    revealChars: ['voss', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_12',
      title: 'Kade’s Private Locker Key',
      locId: 'meridian',
      inInterior: true,
      ix: 710,
      iy: 125,
      detail: 'Tucked behind the Meridian Hall annex safe is a brass key tagged "VPD ROOM 00 — PERSONAL".',
      rewardCash: 420,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'meridian',
        interiorId: 'meridian',
        text: 'Enter Meridian Hall Council Chamber'
      },
      {
        t: 'paper',
        locId: 'meridian',
        interiorId: 'meridian',
        text: 'Retrieve the Signed Emergency Powers Annex from Voss’s desk',
        paper: {
          id: 'doc_emergency_clause',
          title: 'Veyra Municipal Emergency Powers Annex (Signed)',
          docType: 'EXECUTIVE ORDINANCE',
          stamp: 'SECRET RATIFICATION',
          foundHow: 'Arin cracked the brass clasp on Mayor Voss’s desk portfolio inside Meridian Hall while security swept the courtyard.',
          body: [
            'SECTION 4: Suspends municipal elections and public assembly for 180 days upon "Infrastructure Threat".',
            'DUAL APPROVAL ROUTE: Even if full Council rejects vote, joint signature of Mayor Voss + Police Chief Kade enacts Annex immediately.',
            'PRESS COUNTERMEASURE: Pre-assembled audio confession attributed to courier "Arin Vale" scheduled for 22:00 broadcast.'
          ],
          clueSummary: 'Voss and Kade don’t even need the council vote—and they built a fake confession in your voice to air tonight.',
          reportTo: 'niko',
          missionId: 'EP12_EMERGENCY_CLAUSE'
        }
      },
      {
        t: 'kill',
        locId: 'broadcast',
        n: 6,
        text: 'Storm Broadcast Hill and stop the fabricated confession from airing'
      },
      {
        t: 'choice',
        choiceKey: 'c_ch4',
        text: 'Decide when to leak the Emergency Powers Annex'
      }
    ]
  },

  // ==================== CHAPTER 5: THE BROKEN COALITION ====================
  {
    id: 'EP13_VOTE_IS_FIXED',
    num: 13,
    chap: 4,
    title: 'The Missing Councillor & Mack’s Rule',
    who: 'isha',
    mergedFrom: 'Arcs 73–78: Fixed Vote, Missing Councillor & Mack’s Ledger',
    reward: 1880,
    summary: 'Rescue the coerced council member at Westmoor Heights, defend Mack inside Red Knives Garage from a hostile takeover, and inspect the clinic ledger.',
    briefing: [
      'The decisive council swing vote didn’t abstain—they were locked inside a private Westmoor clinic and forced to sign a resignation.',
      'Free the councillor at Westmoor, then back up Mack Rellan at Red Knives Garage where his second-in-command is staging a coup.'
    ],
    outcomeNote: 'With his mutiny crushed, Mack places his clinic funding ledger in your hands—and whispers that someone inside your own circle just sold your routes to Helix.',
    revealChars: ['mack', 'isha'],
    hiddenCheckpoint: {
      id: 'hc_13',
      title: 'Coerced Resignation Carbon',
      locId: 'mack',
      inInterior: true,
      ix: 670,
      iy: 205,
      detail: 'Inside Mack’s garage safe sits a signed affidavit proving the missing councillor was escorted to Westmoor in a VPD Cruiser.',
      rewardCash: 460,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'westmoor',
        n: 5,
        text: 'Free the coerced councillor held at Westmoor Heights'
      },
      {
        t: 'enter',
        locId: 'mack',
        interiorId: 'mack',
        text: 'Enter Red Knives Garage to meet Mack Rellan'
      },
      {
        t: 'talk',
        locId: 'mack',
        interiorId: 'mack',
        charId: 'mack',
        text: 'Speak with Mack inside Red Knives Garage',
        dialogue: [
          { speakerId: 'mack', speakerName: 'Mack Rellan', text: 'My own lieutenant took Kade’s bribe and tried to lock the bays. You kept my crew alive, Vale.' },
          {
            speakerId: 'mack',
            speakerName: 'Mack Rellan',
            text: 'My ledger’s on the desk—every dime I sent to Dr. Sana’s clinic, and every mistake I made. You decide whether it burns or prints.',
            choices: [
              {
                label: '“I protect people who protect this neighborhood.”',
                arinLine: 'You kept Dr. Sana’s clinic open when City Hall abandoned Redhook. I won’t hang you out to dry.',
                replySpeakerId: 'mack',
                replySpeakerName: 'Mack Rellan',
                replyText: 'You’ve got Redhook’s backing when dawn hits, Arin. Read the final page—there’s a warning for you.',
                repDelta: { knv: 2 }
              },
              {
                label: '“The whole truth goes on record—even yours.”',
                arinLine: 'I’ll read the ledger, Mack, but I’m not burning evidence for anyone.',
                replySpeakerId: 'mack',
                replySpeakerName: 'Mack Rellan',
                replyText: 'Fair. At least you say it to my face. Take a look at what’s inside.',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'paper',
        locId: 'mack',
        interiorId: 'mack',
        text: 'Inspect Mack’s Clinic & Territory Ledger',
        paper: {
          id: 'doc_mack_ledger',
          title: 'Redhook Neighborhood Ledger — M. Rellan',
          docType: 'HANDWRITTEN ACCOUNT BOOK',
          stamp: 'PRIVATE LEDGER',
          foundHow: 'Mack slid a grease-stained leather ledger across his steel workbench and stepped back without touching his holster.',
          body: [
            'EXPENSES: $14,000/mo direct to Iqbal Clinic medical supply accounts (insulin, antibiotics, trauma kits).',
            'INCIDENT NOTE (11/26): "VPD black van dumped courier body behind Northgate freight wall. Ordered my boys to move him out of sight so Kade couldn’t raid Redhook."',
            'WARNING: "Someone close to your crew sold your courier routes to Helix to pay a family hospital bill."'
          ],
          clueSummary: 'Mack moved the victim after death out of fear of a raid—he was not the killer, and a desperate ally leaked your location to Helix.',
          reportTo: 'mira',
          missionId: 'EP13_VOTE_IS_FIXED'
        }
      }
    ]
  },

  {
    id: 'EP14_QUIET_COUP',
    num: 14,
    chap: 4,
    title: 'The Quiet Coup',
    who: 'rook',
    mergedFrom: 'Arcs 79–84: Helix Board, Quiet Coup & Betrayal at The Lantern',
    reward: 2050,
    summary: 'Uncover Chief Kade’s secret coup plan against Mayor Voss, rescue Niko from a compromised safehouse, and confront the informant inside The Lantern.',
    briefing: [
      'Chief Darius Kade isn’t loyal to Mayor Voss—he’s drafting arrest warrants for her so he can seize emergency command himself.',
      'Meet Rook to stop Kade’s strike team at Meridian Hall, intercept the fleeing leak at The Lantern, and report the double-cross to Niko.'
    ],
    outcomeNote: 'Niko stashed the complete evidence backup inside Veyra’s automated transit announcement archive before going dark.',
    revealChars: ['kade', 'rook'],
    hiddenCheckpoint: {
      id: 'hc_14',
      title: 'Kade’s Sealed Warrant for Voss',
      locId: 'lantern',
      inInterior: true,
      ix: 670,
      iy: 330,
      detail: 'Tucked under The Lantern’s backroom sofa cushion is a pre-signed arrest warrant for Mayor Selene Voss bearing Chief Kade’s seal.',
      rewardCash: 480,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'meridian',
        n: 6,
        text: 'Intercept Kade’s off-book strike unit staging outside Meridian Hall'
      },
      {
        t: 'enter',
        locId: 'lantern',
        interiorId: 'lantern',
        text: 'Enter The Lantern Club to track down who leaked your route'
      },
      {
        t: 'talk',
        locId: 'lantern',
        interiorId: 'lantern',
        charId: 'rook',
        text: 'Confront Tomas Rook at The Lantern’s back table',
        dialogue: [
          { speakerId: 'rook', speakerName: 'Tomas Rook', text: 'Kade is moving tonight—he’s arresting Voss under her own emergency decree to seize martial law.' },
          {
            speakerId: 'rook',
            speakerName: 'Tomas Rook',
            text: 'And Niko’s safehouse just burned. An informant bolted out the back alley on a sportbike!',
            choices: [
              {
                label: '“Stand down your precincts, Rook—I’ll catch the rider.”',
                arinLine: 'Keep the honest cops off Kade’s frequency. I’ll run down that bike and save Niko’s backup.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'I’m jamming Kade’s dispatch channel right now. Go!',
                repDelta: { pol: 2 }
              },
              {
                label: '“If Kade arrests Voss, let them tear each other apart.”',
                arinLine: 'Let Kade and Voss fight over the ashes—I just care about keeping Niko alive.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'Then hurry! That rider is already cutting through Ashline!',
                repDelta: { fv: 1 }
              }
            ]
          }
        ]
      },
      {
        t: 'chase',
        locId: 'ashline',
        text: 'Chase down the informant fleeing The Lantern on a Veyra Volt sportbike',
        chase: {
          targetName: 'Helix Informant',
          mode: 'bike',
          vehicleModel: 'volt',
          speed: 270,
          hp: 75,
          maxDist: 1050,
          startLocId: 'lantern',
          flavor: 'He’s weaving through traffic on a fast sportbike—stay on his tail and force a stop!'
        }
      },
      {
        t: 'phone',
        reportTo: 'niko',
        text: 'Call Niko Sen on your Phone (T) to confirm the backup archive is safe',
        reportText: 'Niko, I stopped the informant before Helix got your backup coordinates. Kade is planning a full coup against Voss tonight!',
        reportReply: 'Then the whole conspiracy is eating itself. Hang tight—sirens just lit up Ashline, Eastbank, and the Docks all at once!'
      }
    ]
  },

  {
    id: 'EP15_NIGHT_OF_SIRENS',
    num: 15,
    chap: 4,
    title: 'The Night of Sirens',
    who: 'leena',
    mergedFrom: 'Arcs 85–90: Coordinated Raids, Server Convoy, Morrow Relay & The Split',
    reward: 2250,
    summary: 'Break the Helix server convoy at Southpoint, secure the Morrow Dam broadcast relay, and choose how to unite your fractured coalition before dawn.',
    briefing: [
      'Coordinated raids across three districts are a smokescreen—Helix is moving its central server out of Glassbank under joint police-and-gang escort.',
      'Intercept the server convoy at Southpoint, fight through Morrow Dam’s relay perimeter, and make the defining Chapter 5 coalition decision.'
    ],
    outcomeNote: 'The Switchman sends one final encrypted text: the emergency blueprint was drafted months before Arin ever stepped onto Platform 9.',
    revealChars: ['switchman'],
    hiddenCheckpoint: {
      id: 'hc_15',
      title: 'Server Convoy Black Box',
      locId: 'morrow',
      wxOffset: -120,
      wyOffset: 95,
      detail: 'Pulled from a smoking escort truck near Morrow Dam: an unencrypted transit key bearing Dr. Leena Das’s engineering signature.',
      rewardCash: 520,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'south',
        n: 6,
        text: 'Ambush the Helix Server Convoy escort at Southpoint Freight Yard'
      },
      {
        t: 'kill',
        locId: 'morrow',
        n: 6,
        text: 'Secure the emergency broadcast relay beside Morrow Dam'
      },
      {
        t: 'paper',
        locId: 'morrow',
        text: 'Inspect the Server Convoy Manifest & Coalition Intercept',
        paper: {
          id: 'doc_server_convoy',
          title: 'Helix Core Transfer & Splinter Cell Routing',
          docType: 'ENCRYPTED TRANSFER MANIFEST',
          stamp: 'STAGE 5 — FINAL MIGRATION',
          foundHow: 'Arin pried open the armoured server rack inside the disabled Morrow escort truck while sirens echoed off the dam wall.',
          body: [
            'DESTINATION: Decommissioned Northgate Command Vault (omitted from public transit maps).',
            'SPLINTER MANIPULATION: Anonymous sabotage orders sent to Free Veyra’s radical wing originated from Voss’s campaign office.',
            'SWITCHMAN SIGNAL TRACE: Station chime harmonic matches Northgate Sub-Level Maintenance Terminal #1.'
          ],
          clueSummary: 'All roads—the server, Voss, Kade, and the Switchman—converge beneath Northgate Station before dawn.',
          reportTo: 'isha',
          missionId: 'EP15_NIGHT_OF_SIRENS'
        }
      },
      {
        t: 'choice',
        choiceKey: 'c_ch5',
        text: 'Decide how your coalition enters the final night'
      }
    ]
  },

  // ==================== CHAPTER 6: ZERO HOUR ====================
  {
    id: 'EP16_TEN_HOURS_TO_DAWN',
    num: 16,
    chap: 5,
    title: 'Ten Hours to Dawn',
    who: 'mira',
    mergedFrom: 'Arcs 91–99: Preparations, Subway Choice, Evacuation & Garage Alliance',
    reward: 2450,
    summary: 'Rally your allies across Veyra, make the crucial subway lockdown choice, evacuate Eastbank residents under fire, and secure the Harbourfront convoy route.',
    briefing: [
      'Ten hours until the emergency decree becomes permanent. Factions are deploying across every bridge and subway turnstile.',
      'Decide the fate of Veyra’s Central Metro Line, evacuate the threatened Eastbank tower block, and clear the dawn convoy route at Harbourfront.'
    ],
    outcomeNote: 'Juno unlocks a hidden compartment inside the Red HorseXX4 containing the murdered courier’s final master keycard—and five independent witnesses align on one unbreakable timeline.',
    revealChars: ['mira', 'juno', 'sana', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_16',
      title: 'Omitted Command Room Blueprint',
      locId: 'eastbank',
      wxOffset: 135,
      wyOffset: -100,
      detail: 'An elderly retired rail draftsman in Eastbank hands you the 1988 tunnel blueprint showing a back ventilator shaft into Northgate’s hidden room.',
      rewardCash: 550,
      bonusEv: 2
    },
    steps: [
      {
        t: 'choice',
        choiceKey: 'c_subway',
        text: 'Decide which Central Line subway stations stay open during the crisis'
      },
      {
        t: 'kill',
        locId: 'eastbank',
        n: 6,
        text: 'Hold off the lockdown squads while Dr. Sana evacuates Eastbank Housing'
      },
      {
        t: 'kill',
        locId: 'harbour',
        n: 6,
        text: 'Secure Omar’s Harbourfront dock route for the witness convoy'
      },
      {
        t: 'talk',
        locId: 'mira',
        interiorId: 'mira',
        charId: 'mira',
        text: 'Return inside Vale Repairs to brief Mira before the final push',
        dialogue: [
          { speakerId: 'mira', speakerName: 'Mira Vale', text: 'Look at your knuckles, Arin. Juno tuned the bikes, Dr. Sana got Eastbank across the bridge, and Niko’s transmitter is hot.' },
          {
            speakerId: 'mira',
            speakerName: 'Mira Vale',
            text: 'Promise me you walk back through my garage door before sunrise.',
            choices: [
              {
                label: '“I’ll be home for breakfast, Mira. Put the kettle on.”',
                arinLine: 'I’m finishing what Dad and Samir started—and I’m walking back through this door before sunrise.',
                replySpeakerId: 'mira',
                replySpeakerName: 'Mira Vale',
                replyText: 'Hold yourself to that, little brother. The whole harbor is behind you.',
                repDelta: { fv: 1 }
              },
              {
                label: '“If anything goes wrong, take the ferry out of Veyra.”',
                arinLine: 'Keep a bag packed by the bay door just in case. You come first, Mira.',
                replySpeakerId: 'mira',
                replySpeakerName: 'Mira Vale',
                replyText: 'Not a chance—I’m staying right here until you bring the dawn home.',
                repDelta: { dock: 1 }
              }
            ]
          }
        ]
      }
    ]
  },

  {
    id: 'EP17_SWITCHMAN_FACE',
    num: 17,
    chap: 5,
    title: 'The Switchman’s Face',
    who: 'switchman',
    mergedFrom: 'Arcs 100–105: Chief’s Offer, Mayor’s File, Radical Line & Unmasking',
    reward: 2700,
    summary: 'Stop the radical blackout cell at Civic Square, recover Mayor Voss’s private decision log, and unmask the Switchman inside Northgate’s hidden terminal.',
    briefing: [
      'A radical splinter cell is minutes from cutting Veyra’s power grid at Civic Square while Chief Kade and Mayor Voss scramble to bury each other.',
      'Stop the blackout squad, intercept Kade’s liaison fleeing Civic Square, and confront the Switchman face-to-face inside Northgate Station.'
    ],
    outcomeNote: 'The Switchman is Dr. Leena Das—trying to dismantle the surveillance machine she helped build while hiding the maintenance log she altered to save her crew.',
    revealChars: ['leena', 'switchman', 'kade'],
    hiddenCheckpoint: {
      id: 'hc_17',
      title: 'Voss’s Burned Sacrifice Memo',
      locId: 'civic',
      wxOffset: -135,
      wyOffset: -90,
      detail: 'Recovered from a scorched briefcase beside the Civic Square podium: Voss’s handwritten order to pin Northgate on Chief Kade at sunrise.',
      rewardCash: 600,
      bonusEv: 2
    },
    steps: [
      {
        t: 'kill',
        locId: 'civic',
        n: 6,
        text: 'Stop the radical blackout squad at Civic Square'
      },
      {
        t: 'chase',
        locId: 'northgate',
        text: 'Chase down Kade’s Tactical Interceptor escaping toward Northgate',
        chase: {
          targetName: 'Kade’s Tactical Officer',
          mode: 'car',
          vehicleModel: 'cop',
          speed: 275,
          hp: 120,
          maxDist: 1100,
          startLocId: 'civic',
          flavor: 'He’s racing to seal Northgate’s command room—cut him off before he reaches the perimeter!'
        }
      },
      {
        t: 'enter',
        locId: 'northgate',
        interiorId: 'northgate',
        text: 'Enter Northgate Station to unmask the Switchman'
      },
      {
        t: 'talk',
        locId: 'northgate',
        interiorId: 'northgate',
        charId: 'leena',
        text: 'Confront the Switchman inside Northgate Station',
        dialogue: [
          { speakerId: 'leena', speakerName: 'Dr. Leena Das', text: 'Lower the weapon, Arin. I’m the Switchman. Every rail chime and warning text came from this console.' },
          { speakerId: 'arin', speakerName: 'Arin Vale', text: 'You built the grid that trapped Samir on Platform 9!' },
          {
            speakerId: 'leena',
            speakerName: 'Dr. Leena Das',
            text: 'I tried to stop that train—Helix used my signature to threaten my family. Now Voss, Kade, and Vera Holt are walking into the vault beneath us.',
            choices: [
              {
                label: '“Then help me burn their cover to the ground.”',
                arinLine: 'We settle scores later. Unlock the vault and help me put all three of them on every screen in Veyra.',
                replySpeakerId: 'leena',
                replySpeakerName: 'Dr. Leena Das',
                replyText: 'Door’s open. Call Niko and arm the Zero Hour signal!',
                repDelta: { fv: 2 }
              },
              {
                label: '“You’re answering to the city when dawn breaks.”',
                arinLine: 'Open the command room now, Leena—and when sunrise hits, your name goes in the public record too.',
                replySpeakerId: 'leena',
                replySpeakerName: 'Dr. Leena Das',
                replyText: 'I accept that. Call Niko—let’s finish this.',
                repDelta: { pol: 2 }
              }
            ]
          }
        ]
      },
      {
        t: 'phone',
        reportTo: 'niko',
        text: 'Call Niko Sen on your Phone (T) to arm the Zero Hour signal',
        reportText: 'Niko—Leena is the Switchman, and she just unlocked the old command room beneath Northgate. Voss, Kade, and Helix are all converging right here. Arm the uplink for Samir and for Dad!',
        reportReply: 'Signal locked and hot across every tower in Veyra! Break through Kade’s final barricade outside Northgate and flip the master switch—the whole bay is listening!'
      }
    ]
  },

  {
    id: 'EP18_ZERO_HOUR',
    num: 18,
    chap: 5,
    title: 'Zero Hour: After the Last Train',
    who: 'niko',
    mergedFrom: 'Arcs 106–108: First Signal, The Showdown & After the Last Train',
    reward: 5000,
    summary: 'Break Chief Kade’s final lockdown assault at Northgate Station, read the triple-betrayal dossier, and decide Veyra’s future at the master broadcast terminal.',
    briefing: [
      'Zero Hour. Chief Kade hijacked the first broadcast with a live martial-law feed while Helix tactical teams seal Northgate’s approaches.',
      'Defeat Kade’s heavy assault unit and commander at Northgate, inspect the final command-room file, and choose how Veyra wakes up at dawn.'
    ],
    outcomeNote: 'Dawn breaks over the coastal bay of Veyra. Your choices across every faction, witness, and evidence file seal the city’s future.',
    revealChars: ['voss', 'kade', 'vera', 'mira', 'niko', 'leena', 'isha', 'mack', 'rook', 'sana', 'omar', 'eli', 'juno', 'switchman'],
    hiddenCheckpoint: {
      id: 'hc_18',
      title: 'The Original Courier’s Final Letter',
      locId: 'northgate',
      inInterior: true,
      ix: 120,
      iy: 410,
      detail: 'Inside Northgate Lost Property Locker #9 rests a sealed note addressed to Arin: "If you’re reading this, you didn’t run. Don’t let them own the clock."',
      rewardCash: 1000,
      bonusEv: 3
    },
    steps: [
      {
        t: 'kill',
        locId: 'northgate',
        n: 7,
        boss: true,
        bossName: 'Commander Holt’s Heavy Unit',
        text: 'Break the final Helix & VPD assault force at Northgate Station'
      },
      {
        t: 'enter',
        locId: 'northgate',
        interiorId: 'northgate',
        text: 'Enter Northgate Station’s Command Room'
      },
      {
        t: 'paper',
        locId: 'northgate',
        interiorId: 'northgate',
        text: 'Inspect the Master Command Dossier on the Relay Console',
        paper: {
          id: 'doc_zero_hour_master',
          title: 'Zero Hour — Complete Conspiracy & Samir’s Final Broadcast Letter',
          docType: 'MASTER INTELLIGENCE DOSSIER',
          stamp: 'READY FOR TRANSMISSION',
          foundHow: 'Arin placed every hard-won sheet—VPD locker tag, Southpoint manifest, Archive deeds, Fort Morrow directive, Kade’s warrant, and David Vale’s 10-year-old union grievance—onto the live broadcast deck.',
          body: [
            '1. MAYOR VOSS authorized forced Eastbank evictions and staged civic emergencies to pass the 180-day Emergency Clause.',
            '2. CHIEF KADE ran an off-book intelligence detachment, covered up the Northgate abduction, and prepared a midnight coup against Voss.',
            '3. HELIX CIVIC SYSTEMS engineered an irrevocable 12-year surveillance contract built to outlive both offices.',
            'FINAL ENCLOSURE (DAVID VALE & SAMIR): "A harbor belongs to the people who repair its engines, tend its clinics, and walk its piers in the rain. Let the morning ferries sail into an honest city."'
          ],
          clueSummary: 'All three powers are exposed on one terminal. For David Vale, for Samir, and for Mira—the final broadcast belongs to Arin.',
          reportTo: 'mira',
          missionId: 'EP18_ZERO_HOUR'
        }
      },
      {
        t: 'choice',
        choiceKey: 'c_final',
        text: 'Choose Veyra’s fate at the master broadcast terminal'
      },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Answer Dr. Leena Das’s urgent deep-signal alert on your Phone (T)',
        reportText: 'Leena, the broadcast went live across Veyra—Voss and Kade are finished. What is this deep-sea interference knocking out the coastal radar?',
        reportReply: 'It’s not Helix, Arin. When we killed their jammer, a dormant signal beneath the Underground Tunnels and an uncharted island southeast of Seafront woke up!'
      }
    ]
  },

  // ==================== CHAPTER 7: DEEP SIGNAL ====================
  {
    id: 'EP19_BENEATH_VEYRA',
    num: 19,
    chap: 6,
    title: 'Echoes Beneath the Tunnels',
    who: 'leena',
    mergedFrom: 'Deep Signal I: Underground Conduit & Hidden Chamber',
    reward: 3100,
    summary: 'Descend into Veyra’s hidden Underground Service Tunnels to trace the mysterious energy surge and recover the seabed coordinates.',
    briefing: [
      'Now that Helix’s jammers are down, a strange low-frequency beacon is pulsing beneath Old Quarter’s storm drains.',
      'Enter the Underground Service Tunnels, inspect the surveyor’s seabed chart, and report the hidden alien signature to Leena.'
    ],
    outcomeNote: 'Helix didn’t build the energy core from scratch—they were siphoning power from an uncharted island beyond the outer bay.',
    revealChars: ['leena', 'niko', 'mira'],
    hiddenCheckpoint: {
      id: 'hc_19',
      title: 'Sub-Tunnel Energy Sample',
      locId: 'tun_oldq',
      inInterior: true,
      ix: 960,
      iy: 560,
      detail: 'Inside the eastern tunnel alcove sits a humming crystalline relay shard pulsing with cyan light.',
      rewardCash: 750,
      bonusEv: 2
    },
    steps: [
      {
        t: 'enter',
        locId: 'tun_oldq',
        interiorId: 'underground_tunnel',
        text: 'Descend the Underground Service Tunnel hatch in Old Quarter'
      },
      {
        t: 'paper',
        locId: 'tun_oldq',
        interiorId: 'underground_tunnel',
        text: 'Inspect the Sealed Deep-Sea Cable Survey inside the tunnel',
        paper: {
          id: 'doc_deep_cable',
          title: 'Offshore Conduit Survey — Sector-0 Anomaly',
          docType: 'CLASSIFIED SURVEY LOG',
          stamp: 'EYES ONLY — DEEP SIGNAL',
          foundHow: 'Arin pulled a waterproof titanium tube from the smuggler drain wall beside a scorched glowing cable.',
          body: [
            'ORIGIN: Uncharted volcanic island 4 km southeast of Seafront Key — zero bridges, single western beach cove.',
            'PERIMETER: Non-human sentries detected on coastal cliffs; high-energy maze shielding a five-story obsidian citadel.',
            'WARNING: Fort Morrow radar bunker holds the only naval chart marking safe boat passage through the reefs.'
          ],
          clueSummary: 'An isolated boat-only island southeast of Veyra houses an alien citadel and an apex energy weapon.',
          reportTo: 'leena',
          missionId: 'EP19_BENEATH_VEYRA'
        }
      },
      {
        t: 'phone',
        reportTo: 'leena',
        text: 'Report the Sector-0 cable survey to Dr. Leena Das by Phone (T)',
        reportText: 'Leena, the cable runs straight out under the ocean to an uncharted island past Seafront. The log says non-human guards are patrolling a five-floor citadel!',
        reportReply: 'That explains why Fort Morrow was built twenty times larger than a normal harbor garrison. Head to Fort Morrow’s airfield and pull their radar chart!'
      }
    ]
  },

  {
    id: 'EP20_SUPERBASE_RADAR',
    num: 20,
    chap: 6,
    title: 'Fort Morrow Black Radar',
    who: 'rook',
    mergedFrom: 'Deep Signal II: Fort Morrow Superbase Raid',
    reward: 3600,
    summary: 'Infiltrate the massive Fort Morrow Superbase to secure military-grade firepower and extract the naval approach chart to Sector-0 Island.',
    briefing: [
      'Fort Morrow’s command bunker tracks every signal coming off the deep-sea island—and its heavy armory holds the only rifles strong enough to pierce alien armor.',
      'Meet Tomas Rook at the perimeter, breach Fort Morrow HQ, and escape with the Sector-0 naval chart.'
    ],
    outcomeNote: 'With Fort Morrow’s naval chart and heavy military hardware in hand, Arin has the exact bearing to the single beach opening on Sector-0 Island.',
    revealChars: ['rook', 'mira', 'omar'],
    hiddenCheckpoint: {
      id: 'hc_20',
      title: 'Airfield Black-Box Transponder',
      locId: 'military_armory',
      inInterior: true,
      ix: 420,
      iy: 120,
      detail: 'Stashed inside Fort Morrow’s Heavy Armory is a flight recorder from a recon jet that skimmed Sector-0’s citadel roof.',
      rewardCash: 900,
      bonusEv: 2
    },
    steps: [
      {
        t: 'talk',
        locId: 'morrow',
        charId: 'rook',
        text: 'Meet Tomas Rook outside Morrow Dam before hitting the superbase',
        dialogue: [
          { speakerId: 'rook', speakerName: 'Tomas Rook', text: 'Fort Morrow stretches ten blocks wide now—airfield, radar towers, APCs, and an entire heavy armory.' },
          {
            speakerId: 'rook',
            speakerName: 'Tomas Rook',
            text: 'If you’re really sailing out to Sector-0, stock up on military rifles inside the base first.',
            choices: [
              {
                label: '“I’ll hit the Armory and grab the naval chart myself.”',
                arinLine: 'Keep the dam road open, Rook. I’ll grab a heavy carbine and pull the radar log from Fort Morrow HQ.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'Smart. Look for the lime-lit crates in the munitions yard and the Heavy Armory.',
                repDelta: { pol: 2 }
              },
              {
                label: '“Tell Mira and Omar to prep a fast boat at the marina.”',
                arinLine: 'Call Omar at the marina and have a fast boat fueled up. Once I get the coordinates, I’m crossing the sea.',
                replySpeakerId: 'rook',
                replySpeakerName: 'Tomas Rook',
                replyText: 'Already calling Harbour Marina Pier. Watch out for the APC patrols.',
                repDelta: { dock: 2 }
              }
            ]
          }
        ]
      },
      {
        t: 'enter',
        locId: 'military',
        interiorId: 'military',
        text: 'Breach Fort Morrow Command Bunker to download the Sector-0 Naval Chart'
      },
      {
        t: 'paper',
        locId: 'military',
        interiorId: 'military',
        text: 'Inspect the Sector-0 Naval Bearing & Citadel Schematic',
        paper: {
          id: 'doc_sector0_chart',
          title: 'Fort Morrow Naval Recon — Sector-0 Approach',
          docType: 'TACTICAL RECON DOSSIER',
          stamp: 'TOP SECRET — BOAT ACCESS ONLY',
          foundHow: 'Arin printed the sonar depth map directly from Fort Morrow’s deep-water radar console.',
          body: [
            'LANDING: Only ONE break exists in the obsidian cliff wall on the west beach of Sector-0.',
            'DEFENSES: Expect Gate Guards at the cove, an Outer Army in the courtyard, a Crystal Maze, and an Inner Army before the Citadel doors.',
            'CITADEL INTEL: Five stacked combat floors—one wave per floor, rare tech on Floors 1–4, and the X-99 Hyperion Laser Cannon sealed on Floor 5.'
          ],
          clueSummary: 'Sail by boat to Sector-0’s single western beach opening, clear the gauntlet & maze, and climb all 5 Citadel floors for the Laser Cannon.',
          reportTo: 'omar',
          missionId: 'EP20_SUPERBASE_RADAR'
        }
      },
      {
        t: 'escape',
        heat: 3,
        text: 'Break out of Fort Morrow Superbase and lose the military pursuit'
      }
    ]
  },

  {
    id: 'EP21_SMUGGLER_ATOLL',
    num: 21,
    chap: 6,
    title: 'Supply Run to Smuggler’s Atoll',
    who: 'omar',
    mergedFrom: 'Deep Signal III: Maritime Supply & Sea Route',
    reward: 3900,
    summary: 'Meet Omar at Harbour Marina Pier, pilot a speedboat across the channel to Smuggler’s Atoll for combat supplies, and intercept a rival salvage crew.',
    briefing: [
      'Before crossing the open sea to Sector-0 Island, Omar cached spare armor, medkits, and fuel drums out on Smuggler’s Atoll.',
      'Board a fast boat at Harbour Marina Pier, clear the hijackers trying to raid the atoll cache, and prep for the final voyage.'
    ],
    outcomeNote: 'With a full tank, heavy gear, and Mira’s blessing over the radio, Arin points the bow straight southeast toward the storm clouds over Sector-0.',
    revealChars: ['omar', 'mira', 'juno'],
    hiddenCheckpoint: {
      id: 'hc_21',
      title: 'Lighthouse Cay Beacon Log',
      locId: 'marina_s',
      wxOffset: -110,
      wyOffset: 90,
      detail: 'Tucked beneath Seafront Yacht Pier sits a waterproof flare kit and an extra $900 emergency roll.',
      rewardCash: 900,
      bonusEv: 2
    },
    steps: [
      {
        t: 'talk',
        locId: 'marina',
        charId: 'omar',
        text: 'Meet Omar Quill at Harbour Marina Pier for a deep-water boat',
        dialogue: [
          { speakerId: 'omar', speakerName: 'Omar Quill', text: 'The offshore speedboat at Slip 1 is topped off with fuel. Nothing on four wheels can reach Sector-0—it’s pure open sea.' },
          {
            speakerId: 'omar',
            speakerName: 'Omar Quill',
            text: 'First swing past Seafront Yacht Pier—armed salvagers are trying to strip our spare armor crates.',
            choices: [
              {
                label: '“I’ll clear the pier and sail straight for Sector-0.”',
                arinLine: 'I’ll sweep Seafront Pier, grab the spare gear, and cross the deep channel right after.',
                replySpeakerId: 'omar',
                replySpeakerName: 'Omar Quill',
                replyText: 'Fair winds, Arin. Keep the bow steady if a squall rolls in.',
                repDelta: { dock: 2 }
              },
              {
                label: '“Keep Mira safe on the mainland while I’m out there.”',
                arinLine: 'Watch over Vale Repairs while I’m offshore, Omar. I’ll bring back whatever is powering that signal.',
                replySpeakerId: 'omar',
                replySpeakerName: 'Omar Quill',
                replyText: 'My whole union crew has Mira’s back. Go show them what Veyra’s made of.',
                repDelta: { fv: 2 }
              }
            ]
          }
        ]
      },
      {
        t: 'kill',
        locId: 'marina_s',
        n: 6,
        text: 'Clear the armed salvage crew raiding Seafront Yacht Pier'
      },
      {
        t: 'phone',
        reportTo: 'mira',
        text: 'Call Mira on your Phone (T) before launching across the open sea',
        reportText: 'Mira, Seafront Pier is clear and the boat is gassed up. I can see the cyan glow of Sector-0 Island on the southeast horizon.',
        reportReply: 'Come home in one piece, Arin. Clear that five-floor citadel, grab that laser weapon, and shut the beacon down for good!'
      }
    ]
  },

  {
    id: 'EP22_SECTOR_ZERO',
    num: 22,
    chap: 6,
    title: 'Sector-0: The Hyperion Sanctum',
    who: 'mira',
    mergedFrom: 'Deep Signal Finale: Boat Crossing, Alien Gauntlet, Maze & 5-Floor Citadel',
    reward: 8500,
    summary: 'Cross the open sea by boat to the isolated Sector-0 Island, breach the single cove opening, fight past the Alien Guards, Outer Army, Crystal Maze, and Inner Army, and conquer all 5 floors of the Alien Citadel to claim the X-99 Hyperion Laser Cannon.',
    briefing: [
      'No bridges. No roads. Only a boat can reach the massive isolated island of Sector-0 in the far southeast ocean.',
      'Land at the single west beach cove, battle through the alien guards, outer army, obsidian maze, and inner army, then climb all 5 floors of the Alien Citadel to claim the most powerful weapon in Veyra—the X-99 Hyperion Laser Cannon.'
    ],
    outcomeNote: 'With the Sector-0 beacon silenced and the X-99 Hyperion Laser in your hands, dawn finally breaks clean over the entire Veyra archipelago.',
    revealChars: ['voss', 'kade', 'vera', 'mira', 'niko', 'leena', 'isha', 'mack', 'rook', 'sana', 'omar', 'eli', 'juno', 'switchman'],
    hiddenCheckpoint: {
      id: 'hc_22',
      title: 'Alien Overlord Sovereign Signet',
      locId: 'alien_citadel',
      inInterior: true,
      ix: 490,
      iy: 120,
      detail: 'Carved from starlight alloy at the base of the Citadel pedestal—proof that Arin Vale conquered Sector-0.',
      rewardCash: 2500,
      bonusEv: 4
    },
    steps: [
      {
        t: 'goto',
        locId: 'alien_cove',
        r: 220,
        text: 'Sail a boat across the deep sea to Sector-0 Island’s single western beach opening'
      },
      {
        t: 'enter',
        locId: 'alien_citadel',
        interiorId: 'alien_citadel_f1',
        text: 'Fight past the Alien Guards, Outer Army, Crystal Maze & Inner Army and enter the 5-Floor Alien Citadel'
      },
      {
        t: 'ending',
        text: 'Conquer Floor 5, claim the X-99 Hyperion Laser Cannon & witness dawn over Veyra'
      }
    ]
  }
];

function buildAllMissions(): MissionDef[] {
  const out: MissionDef[] = [];
  for (let chap = 0; chap <= 6; chap++) {
    const core = CORE_MISSIONS.filter((m) => m.chap === chap);
    const extra = EXPANDED_MISSIONS.filter((m) => m.chap === chap);
    if (core.length === 0) {
      out.push(...extra);
      continue;
    }
    // Keep opening core episodes first, insert chapter's expanded arcs before the chapter finale
    const beforeFinale = core.slice(0, Math.max(1, core.length - 1));
    const finale = core.slice(Math.max(1, core.length - 1));
    out.push(...beforeFinale, ...extra, ...finale);
  }
  return out.map((m, idx) => ({ ...m, num: idx + 1 }));
}

export const MISSIONS: MissionDef[] = buildAllMissions();

