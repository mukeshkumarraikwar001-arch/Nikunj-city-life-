// Pure logic & data for the NIKUNJ CITY GTA 5 / GTA 6 Style Ultra Update:
// - 6 connected cinematic Story Chapters × 4 missions = 24 Story Missions
// - Original fictional cast, unexpected twists, branching choices & 3 endings
// - Huge Illuminated Bridges & Mountain Tunnels (driveable heightfield math)
// - 10 open enterable Shop / Mall / Hotel / Restaurant / Dhaba categories
// - Explorable 3D Jail & Prison Complex with 3 release options (Bail, Work, Escape)
// - Reliable Auto-Save & Resume snapshot schema + Graphics Quality presets

import { GRAND_RIVER } from './transportSystemLogic';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type StoryEndingId = 'civic_legend' | 'highway_kingpin' | 'shadow_strategist';

export interface StoryDialogueLine {
  speaker: string;
  role: string;
  text: string;
}

export interface StoryChoiceOption {
  id: string;
  label: string;
  description: string;
  factionDelta: { civic: number; syndicate: number; shadow: number };
  bonusInr: number;
  outcomeLine: string;
}

export interface StoryCheckpoint {
  id: string;
  missionNumber: number;
  title: string;
  objective: string;
  targetName: string;
  targetX: number;
  targetZ: number;
  rewardInr: number;
  cameraHint: 'orbit' | 'low_hero' | 'skyline' | 'aerial';
  isTwist?: boolean;
  dialogue: StoryDialogueLine[];
  outroDialogue?: StoryDialogueLine[];
  choice?: {
    prompt: string;
    options: StoryChoiceOption[];
  };
}

export interface StoryChapterDef {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  estimatedPlaytime: string;
  accentHex: string;
  chapterRewardInr: number;
  checkpoints: StoryCheckpoint[];
}

export interface StoryCharacterBio {
  name: string;
  role: string;
  faction: 'Hero' | 'Ally' | 'Police' | 'Rival Gang' | 'Business';
  bio: string;
  accentHex: string;
}

export const STORY_CAST: StoryCharacterBio[] = [
  { name: 'Nikunj Verma', role: 'Protagonist · Ex-Mechanic', faction: 'Hero', bio: 'Driven builder who arrives with one dream: connect all 52 cities and claim the skyline.', accentHex: '#f0b43c' },
  { name: 'Rohan Mehta', role: 'Grand Mall Director', faction: 'Ally', bio: 'Sharp downtown strategist and your loyal first partner across retail and real estate.', accentHex: '#4ade80' },
  { name: 'Meera Nair', role: 'Tech & Media Architect', faction: 'Ally', bio: 'Uncovers encrypted city signals and orchestrates your skyline broadcast launches.', accentHex: '#38bdf8' },
  { name: 'Inspector Rao', role: 'Chief of Police HQ', faction: 'Police', bio: 'Honest veteran investigator tracking fictional highway syndicates and border smugglers.', accentHex: '#60a5fa' },
  { name: 'Dada Bhairav', role: 'Iron Wheel Syndicate', faction: 'Rival Gang', bio: 'Charismatic fictional outlaw boss controlling mountain tunnels and night street races.', accentHex: '#ef4444' },
  { name: 'Vikram Rathore', role: 'Horizon Conglomerate', faction: 'Business', bio: 'Billionaire rival who tries to buy out the 240m tower and double-cross your fleet.', accentHex: '#c084fc' },
];

export const STORY_CHAPTERS: StoryChapterDef[] = [
  {
    id: 'ch_1_welcome',
    number: 1,
    title: 'Welcome to Nikunj City',
    subtitle: 'Arrive downtown, meet allies & unlock your first dream ride',
    estimatedPlaytime: '2–3 hrs exploration',
    accentHex: '#f0b43c',
    chapterRewardInr: 450_000,
    checkpoints: [
      {
        id: 'c1_cp1',
        missionNumber: 1,
        title: 'First Dawn at Grand Mall',
        objective: 'Meet Rohan Mehta beneath the illuminated canopy of Nikunj Mega Mall.',
        targetName: 'Nikunj Grand Mega Mall',
        targetX: 36,
        targetZ: 22,
        rewardInr: 50_000,
        cameraHint: 'skyline',
        dialogue: [
          { speaker: 'Rohan Mehta', role: 'Mall Director', text: 'Welcome to Nikunj City! Look up — 52 cities, neon towers, and bridges stretching past the horizon.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'I did not come here to stay small. Point me to the first door that matters.' },
          { speaker: 'Rohan Mehta', role: 'Mall Director', text: 'Start at Grand Horizon Hotel. Someone big is watching who steps into the showroom today.' },
        ],
        outroDialogue: [
          { speaker: 'Rohan Mehta', role: 'Mall Director', text: 'First handshake sealed. The whole boulevard knows your name now.' },
        ],
      },
      {
        id: 'c1_cp2',
        missionNumber: 2,
        title: 'Key to the Skyline Suite',
        objective: 'Check in at Grand Horizon Luxury Hotel and meet Meera Nair.',
        targetName: 'Grand Horizon Hotel',
        targetX: -38,
        targetZ: 20,
        rewardInr: 75_000,
        cameraHint: 'orbit',
        dialogue: [
          { speaker: 'Meera Nair', role: 'Tech Architect', text: 'Every camera on the expressway is buzzing with talk of a newcomer driving like a legend.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'Wait — why is someone already tracking my arrival?' },
          { speaker: 'Meera Nair', role: 'Tech Architect', text: 'Because Vikram Rathore owns half the tower leases, and he hates competition.' },
        ],
      },
      {
        id: 'c1_cp3',
        missionNumber: 3,
        title: 'Keys in the Showroom',
        objective: 'Visit Nikunj Super Car Showroom to inspect luxury G-Wagon & supercars.',
        targetName: 'Nikunj Super Car Showroom',
        targetX: 222,
        targetZ: 24,
        rewardInr: 125_000,
        cameraHint: 'low_hero',
        dialogue: [
          { speaker: 'Arjun Kapoor', role: 'Showroom Dealer', text: 'G-Wagon, Lamborghini, Ferrari, Monster Trucks — take your pick and own the bridges.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'Give me the fastest machine you have. Time to cross the Grand River.' },
        ],
      },
      {
        id: 'c1_cp4',
        missionNumber: 4,
        title: 'Bridge Crossing Initiation',
        objective: 'Drive across the Golden Suspension Bridge toward the East Highway.',
        targetName: 'Golden Suspension Bridge',
        targetX: 395,
        targetZ: 0,
        rewardInr: 200_000,
        cameraHint: 'aerial',
        isTwist: true,
        dialogue: [
          { speaker: 'Dada Bhairav', role: 'Iron Wheel Syndicate', text: 'Hold it, kid! Nobody crosses my bridge without picking a side.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'This bridge belongs to the whole city — not just your gang.' },
        ],
        choice: {
          prompt: 'Dada Bhairav offers you an off-the-books racing pact or a confrontation:',
          options: [
            { id: 'c1_refuse', label: 'Stand with the City', description: 'Refuse Bhairav & earn Police trust (+Civic)', factionDelta: { civic: 2, syndicate: 0, shadow: 0 }, bonusInr: 100_000, outcomeLine: 'Inspector Rao notes your integrity.' },
            { id: 'c1_pact', label: 'Accept Night Race Pact', description: 'Earn street cred & underground cash (+Syndicate)', factionDelta: { civic: 0, syndicate: 2, shadow: 0 }, bonusInr: 150_000, outcomeLine: 'Iron Wheel opens secret mountain routes.' },
          ],
        },
      },
    ],
  },
  {
    id: 'ch_2_business',
    number: 2,
    title: 'Wheels of the Empire',
    subtitle: 'Launch cargo fleets, dominate dhabas & crush rival transport bids',
    estimatedPlaytime: '2–3 hrs empire play',
    accentHex: '#4ade80',
    chapterRewardInr: 700_000,
    checkpoints: [
      {
        id: 'c2_cp1',
        missionNumber: 5,
        title: 'Transport Nagar Takeover',
        objective: 'Meet fleet boss Suresh Yadav across the river bridge.',
        targetName: 'Transport Nagar HQ',
        targetX: 545,
        targetZ: -155,
        rewardInr: 150_000,
        cameraHint: 'orbit',
        dialogue: [
          { speaker: 'Suresh Yadav', role: 'Fleet Boss', text: 'Heavy trucks keep all 52 cities fed. Rathore just tried to undercut our route contracts.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'Then we run faster, smarter, and double our fleet.' },
        ],
      },
      {
        id: 'c2_cp2',
        missionNumber: 6,
        title: 'Midnight Dhaba Supply',
        objective: 'Deliver fresh kitchen cargo along NH-1000 to Royal Highway Dhaba.',
        targetName: 'Royal Highway Dhaba',
        targetX: 640,
        targetZ: 706,
        rewardInr: 175_000,
        cameraHint: 'low_hero',
        dialogue: [
          { speaker: 'Vikram Singh', role: 'Dhaba Owner', text: 'Truckers stop here from every corner of the map. Your cargo saved tonight’s rush!' },
        ],
      },
      {
        id: 'c2_cp3',
        missionNumber: 7,
        title: 'Highway Pro Garage Tune-Up',
        objective: 'Upgrade your convoy rigs back at Highway Pro Garage.',
        targetName: 'Highway Pro Garage',
        targetX: 76,
        targetZ: 24,
        rewardInr: 175_000,
        cameraHint: 'orbit',
        dialogue: [
          { speaker: 'Imran Khan', role: 'Master Mechanic', text: 'Twin turbos armed and chassis lifted. Even a Monster Truck would envy these brakes.' },
        ],
      },
      {
        id: 'c2_cp4',
        missionNumber: 8,
        title: 'Concrete Expressway Sprint',
        objective: 'Beat the clock across the illuminated South Expressway Bridge.',
        targetName: 'South Expressway Bridge',
        targetX: 395,
        targetZ: 330,
        rewardInr: 200_000,
        cameraHint: 'aerial',
        dialogue: [
          { speaker: 'Meera Nair', role: 'Tech Architect', text: 'Rathore’s convoy is stalled — you just won the state expressway contract!' },
        ],
      },
    ],
  },
  {
    id: 'ch_3_challenge',
    number: 3,
    title: 'Neon Nights & Monster Steel',
    subtitle: 'Monster truck arenas, stadium finals & the luxury entertainment district',
    estimatedPlaytime: '2–3 hrs highway runs',
    accentHex: '#38bdf8',
    chapterRewardInr: 1_050_000,
    checkpoints: [
      {
        id: 'c3_cp1',
        missionNumber: 9,
        title: 'Stadium Broadcast Dash',
        objective: 'Deliver live match gear to Nikunj Football Stadium.',
        targetName: 'Nikunj Football Stadium',
        targetX: 580,
        targetZ: 268,
        rewardInr: 225_000,
        cameraHint: 'skyline',
        dialogue: [
          { speaker: 'Tournament Host', role: 'Stadium Director', text: '65,000 fans cheering live — your run just put Nikunj City on global screens!' },
        ],
      },
      {
        id: 'c3_cp2',
        missionNumber: 10,
        title: 'Monster Truck Arena Debut',
        objective: 'Show off inside the roaring Monster Truck Stunt Arena.',
        targetName: 'Monster Truck Arena',
        targetX: -225,
        targetZ: 245,
        rewardInr: 275_000,
        cameraHint: 'low_hero',
        dialogue: [
          { speaker: 'Arena Announcer', role: 'Stunt Host', text: 'Clear the ramps! Huge tires, wild air, zero mercy for crushed wrecks!' },
        ],
      },
      {
        id: 'c3_cp3',
        missionNumber: 11,
        title: 'VIP Casino Plaza Drop',
        objective: 'Inspect the glittering Entertainment District & virtual-card lounge.',
        targetName: 'Grand Star Casino Plaza',
        targetX: 165,
        targetZ: -215,
        rewardInr: 250_000,
        cameraHint: 'orbit',
        isTwist: true,
        dialogue: [
          { speaker: 'Vikram Rathore', role: 'Horizon Boss', text: 'Nice stunt, Nikunj. Sell me your company today and walk away rich.' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'Wait — was it your gang who tampered with my stadium shipment?' },
        ],
        choice: {
          prompt: 'Vikram Rathore corners you in the neon lounge:',
          options: [
            { id: 'c3_expose', label: 'Leak His Blueprints', description: 'Send evidence to Meera & public press (+Civic)', factionDelta: { civic: 2, syndicate: 0, shadow: 1 }, bonusInr: 150_000, outcomeLine: 'Rathore loses two city tower contracts.' },
            { id: 'c3_bluff', label: 'Play the Double Bluff', description: 'Pretend to deal while tracing his ledger (+Shadow)', factionDelta: { civic: 0, syndicate: 0, shadow: 2 }, bonusInr: 200_000, outcomeLine: 'You obtain hidden offshore coordinates.' },
          ],
        },
      },
      {
        id: 'c3_cp4',
        missionNumber: 12,
        title: 'International Airport Manifest',
        objective: 'Rush emergency aviation cargo to the Airport Terminal.',
        targetName: 'International Airport Terminal',
        targetX: 76,
        targetZ: -38,
        rewardInr: 300_000,
        cameraHint: 'aerial',
        dialogue: [
          { speaker: 'Ananya Verma', role: 'Airport Ops', text: 'Airliner cleared for takeoff! Next chapter goes dark — Police HQ needs you.' },
        ],
      },
    ],
  },
  {
    id: 'ch_4_mystery',
    number: 4,
    title: 'Shadows Behind the Badge',
    subtitle: 'Investigate the fictional syndicate, jailbreak rumors & mountain tunnels',
    estimatedPlaytime: '2–3 hrs investigation',
    accentHex: '#60a5fa',
    chapterRewardInr: 1_450_000,
    checkpoints: [
      {
        id: 'c4_cp1',
        missionNumber: 13,
        title: 'Night Briefing at Police HQ',
        objective: 'Report to Inspector Rao inside Nikunj Police Headquarters.',
        targetName: 'Nikunj Police Headquarters',
        targetX: -175,
        targetZ: -135,
        rewardInr: 300_000,
        cameraHint: 'skyline',
        dialogue: [
          { speaker: 'Inspector Rao', role: 'Police Chief', text: 'An insider disabled two bridge beacons. Trust nobody until we recover the black box.' },
        ],
      },
      {
        id: 'c4_cp2',
        missionNumber: 14,
        title: 'Central Prison Interrogation',
        objective: 'Inspect the security wing at Nikunj Central Prison.',
        targetName: 'Nikunj Central Prison',
        targetX: -365,
        targetZ: 145,
        rewardInr: 350_000,
        cameraHint: 'orbit',
        dialogue: [
          { speaker: 'Warden Verma', role: 'Prison Chief', text: 'One informant knows where the stolen ledger sits — deep past the North Tunnel.' },
        ],
      },
      {
        id: 'c4_cp3',
        missionNumber: 15,
        title: 'Through the Mountain Tunnel',
        objective: 'Drive straight through the illuminated North Mountain Tunnel.',
        targetName: 'North Mountain Tunnel',
        targetX: 0,
        targetZ: -410,
        rewardInr: 400_000,
        cameraHint: 'low_hero',
        isTwist: true,
        dialogue: [
          { speaker: 'Meera Nair', role: 'Tech Architect', text: 'Plot twist! The encryption key wasn’t stolen by Dada Bhairav — Rathore framed him!' },
          { speaker: 'Dada Bhairav', role: 'Iron Wheel Syndicate', text: 'Told you I run wheels, not cheap traps. Help me clear the tunnels and we crush Rathore.' },
        ],
      },
      {
        id: 'c4_cp4',
        missionNumber: 16,
        title: 'Silver Mist Waterfall Recovery',
        objective: 'Retrieve the hidden ledger drive near Silver Mist Waterfall.',
        targetName: 'Silver Mist Waterfall',
        targetX: -390,
        targetZ: 210,
        rewardInr: 400_000,
        cameraHint: 'aerial',
        dialogue: [
          { speaker: 'Inspector Rao', role: 'Police Chief', text: 'Ledger confirmed! Every fictional corrupt deal just landed in the daylight.' },
        ],
      },
    ],
  },
  {
    id: 'ch_5_military',
    number: 5,
    title: 'Frontier Steel & Sky Rescue',
    subtitle: 'Coordinate fictional border convoys, railway bridge defense & airlifts',
    estimatedPlaytime: '2–3 hrs border ops',
    accentHex: '#c084fc',
    chapterRewardInr: 2_050_000,
    checkpoints: [
      {
        id: 'c5_cp1',
        missionNumber: 17,
        title: 'Defence Airbase Alert',
        objective: 'Meet Commander Dev at Central Defence Airbase.',
        targetName: 'Central Defence Airbase',
        targetX: -355,
        targetZ: -345,
        rewardInr: 450_000,
        cameraHint: 'skyline',
        dialogue: [
          { speaker: 'Colonel Dev', role: 'Base Commander', text: 'Storm warnings hit our highland borders. We need urgent medical & supply airlifts.' },
        ],
      },
      {
        id: 'c5_cp2',
        missionNumber: 18,
        title: 'Railway Bridge Checkpoint',
        objective: 'Secure the steel arch railway bridge link over the Grand River.',
        targetName: 'Grand Railway Bridge',
        targetX: 395,
        targetZ: -260,
        rewardInr: 500_000,
        cameraHint: 'aerial',
        dialogue: [
          { speaker: 'Rail Chief', role: 'Express Ops', text: 'Tracks clear! Passenger and freight trains are rolling safely across the gorge.' },
        ],
      },
      {
        id: 'c5_cp3',
        missionNumber: 19,
        title: 'Cloud Peak Gate Airlift',
        objective: 'Deliver emergency crates across the northern frontier pass.',
        targetName: 'Cloud Peak Gate',
        targetX: 310,
        targetZ: -610,
        rewardInr: 550_000,
        cameraHint: 'low_hero',
        dialogue: [
          { speaker: 'Squad Lead', role: 'Frontier Patrol', text: 'Convoy landed on schedule. You saved every outpost along the ridge!' },
        ],
      },
      {
        id: 'c5_cp4',
        missionNumber: 20,
        title: 'Jade Pass Final Stand',
        objective: 'Escort the final relief convoy to Jade Pass Border Post.',
        targetName: 'Jade Pass Border Post',
        targetX: 1120,
        targetZ: -585,
        rewardInr: 550_000,
        cameraHint: 'orbit',
        dialogue: [
          { speaker: 'Colonel Dev', role: 'Base Commander', text: 'Every border secure. Only one summit remains: the 240m NIKUNJ CITY Tower.' },
        ],
      },
    ],
  },
  {
    id: 'ch_6_empire',
    number: 6,
    title: 'Kings of Nikunj City',
    subtitle: 'Decide the fate of all 52 mega cities beneath the glowing 240m LED banner',
    estimatedPlaytime: '2–3 hrs grand finale',
    accentHex: '#f472b6',
    chapterRewardInr: 3_500_000,
    checkpoints: [
      {
        id: 'c6_cp1',
        missionNumber: 21,
        title: 'Showdown at NIKUNJ Tower',
        objective: 'Confront Vikram Rathore beneath the giant glowing NIKUNJ CITY skyscraper.',
        targetName: 'NIKUNJ CITY TOWER (240m)',
        targetX: 205,
        targetZ: -116,
        rewardInr: 750_000,
        cameraHint: 'skyline',
        isTwist: true,
        dialogue: [
          { speaker: 'Vikram Rathore', role: 'Horizon Boss', text: 'So the mechanic climbed all the way to the clouds. Ready to choose who rules?' },
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'This skyline belongs to the people who built every road, bridge, and shop below.' },
        ],
        choice: {
          prompt: 'Final Destiny Choice — Decide the Future of Nikunj City:',
          options: [
            { id: 'end_civic', label: 'The Civic Legend', description: 'Hand power to public councils & honest businesses', factionDelta: { civic: 3, syndicate: 0, shadow: 0 }, bonusInr: 500_000, outcomeLine: 'All 52 cities cheer your golden era!' },
            { id: 'end_kingpin', label: 'The Highway Kingpin', description: 'Unite racers & transport fleets under one banner', factionDelta: { civic: 0, syndicate: 3, shadow: 0 }, bonusInr: 750_000, outcomeLine: 'Night highways bow to your crew!' },
            { id: 'end_shadow', label: 'The Shadow Strategist', description: 'Control the entire empire quietly from the penthouse', factionDelta: { civic: 0, syndicate: 0, shadow: 3 }, bonusInr: 1_000_000, outcomeLine: 'Invisible hand ruling all mega towers.' },
          ],
        },
      },
      {
        id: 'c6_cp2',
        missionNumber: 22,
        title: 'West Tunnel Victory Parade',
        objective: 'Lead the championship convoy through the West Mountain Tunnel.',
        targetName: 'West Mountain Tunnel',
        targetX: -275,
        targetZ: -35,
        rewardInr: 800_000,
        cameraHint: 'low_hero',
        dialogue: [
          { speaker: 'Rohan Mehta', role: 'Mall Director', text: 'Fireworks rising over every bridge and stadium — history made tonight!' },
        ],
      },
      {
        id: 'c6_cp3',
        missionNumber: 23,
        title: 'Bharat Metro Charter',
        objective: 'Sign the unified Mega City alliance in Bharat Metro.',
        targetName: 'Bharat Metro (Mega City)',
        targetX: -1550,
        targetZ: -1120,
        rewardInr: 950_000,
        cameraHint: 'aerial',
        dialogue: [
          { speaker: 'Metro Mayor', role: 'City Council', text: 'All 52 cities officially salute the Nikunj Empire Charter!' },
        ],
      },
      {
        id: 'c6_cp4',
        missionNumber: 24,
        title: 'Crown of Nova Infinity',
        objective: 'Reach Nova Infinity City for the cinematic campaign finale.',
        targetName: 'Nova Infinity City',
        targetX: 1520,
        targetZ: 1680,
        rewardInr: 1_000_000,
        cameraHint: 'skyline',
        dialogue: [
          { speaker: 'Meera Nair', role: 'Tech Architect', text: 'Lights across every bridge, tower, and stadium — welcome to your legend, Nikunj!' },
        ],
        outroDialogue: [
          { speaker: 'Nikunj Verma', role: 'Hero', text: 'The story ends here — yet every street, race, house, and city is ours forever.' },
        ],
      },
    ],
  },
];

export const TOTAL_STORY_MISSIONS = STORY_CHAPTERS.reduce(
  (sum, ch) => sum + ch.checkpoints.length,
  0
);

export function resolveStoryEnding(scores: { civic: number; syndicate: number; shadow: number }): {
  id: StoryEndingId;
  title: string;
  subtitle: string;
} {
  if (scores.shadow >= scores.civic && scores.shadow >= scores.syndicate && scores.shadow > 0) {
    return {
      id: 'shadow_strategist',
      title: 'Ending: The Shadow Strategist',
      subtitle: 'Quietly commanding all 52 skylines from the 240m penthouse vault.',
    };
  }
  if (scores.syndicate > scores.civic) {
    return {
      id: 'highway_kingpin',
      title: 'Ending: The Highway Kingpin',
      subtitle: 'United racers, Monster Trucks & Iron Wheel convoys across every expressway.',
    };
  }
  return {
    id: 'civic_legend',
    title: 'Ending: The Civic Legend',
    subtitle: 'Celebrated hero who rebuilt the bridges, malls & safe avenues of Nikunj City.',
  };
}

// =========================================================================
// HUGE ILLUMINATED BRIDGES & MOUNTAIN TUNNELS (Exact driveable height math!)
// =========================================================================
export interface GtaBridgeDef {
  id: string;
  name: string;
  kind: 'suspension' | 'expressway' | 'railway';
  minX: number;
  maxX: number;
  centerZ: number;
  halfWidth: number;
  deckHeight: number;
  rampLen: number;
  accentHex: string;
}

export const GTA_BRIDGES: GtaBridgeDef[] = [
  {
    id: 'bridge_golden_suspension',
    name: 'Golden Suspension Bridge',
    kind: 'suspension',
    minX: GRAND_RIVER.minX - 32,
    maxX: GRAND_RIVER.maxX + 32,
    centerZ: -95,
    halfWidth: 11,
    deckHeight: 9.5,
    rampLen: 36,
    accentHex: '#f59e0b',
  },
  {
    id: 'bridge_south_expressway',
    name: 'South Expressway Bridge',
    kind: 'expressway',
    minX: GRAND_RIVER.minX - 36,
    maxX: GRAND_RIVER.maxX + 36,
    centerZ: 330,
    halfWidth: 12.5,
    deckHeight: 7.2,
    rampLen: 34,
    accentHex: '#38bdf8',
  },
  {
    id: 'bridge_east_railway',
    name: 'Grand Railway Truss Bridge',
    kind: 'railway',
    minX: GRAND_RIVER.minX - 30,
    maxX: GRAND_RIVER.maxX + 30,
    centerZ: -260,
    halfWidth: 8.5,
    deckHeight: 8.0,
    rampLen: 30,
    accentHex: '#f87171',
  },
];

export interface GtaTunnelDef {
  id: string;
  name: string;
  x: number;
  z: number;
  length: number;
  width: number;
  height: number;
  rotY: number;
  accentHex: string;
}

export const GTA_TUNNELS: GtaTunnelDef[] = [
  {
    id: 'tunnel_north_mountain',
    name: 'North Mountain Tunnel',
    x: 0,
    z: -410,
    length: 76,
    width: 18,
    height: 11.5,
    rotY: 0,
    accentHex: '#fde047',
  },
  {
    id: 'tunnel_west_express',
    name: 'West Mountain Tunnel',
    x: -275,
    z: -35,
    length: 68,
    width: 18,
    height: 11.5,
    rotY: Math.PI / 2,
    accentHex: '#38bdf8',
  },
];

export function sampleGtaBridgeHeight(x: number, z: number): number | null {
  for (const b of GTA_BRIDGES) {
    if (Math.abs(z - b.centerZ) > b.halfWidth) continue;
    if (x < b.minX || x > b.maxX) continue;
    if (x < b.minX + b.rampLen) {
      const t = (x - b.minX) / b.rampLen;
      return b.deckHeight * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t))));
    }
    if (x > b.maxX - b.rampLen) {
      const t = (b.maxX - x) / b.rampLen;
      return b.deckHeight * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, t))));
    }
    return b.deckHeight;
  }
  return null;
}

export interface ShopProductItem {
  id: string;
  name: string;
  priceInr: number;
  category: string;
  description: string;
}

export interface OpenShopDef {
  id: string;
  name: string;
  shopkeeperName: string;
  kind:
    | 'mall'
    | 'clothes'
    | 'mobile'
    | 'electronics'
    | 'grocery'
    | 'supermarket'
    | 'car_showroom'
    | 'truck_showroom'
    | 'bike_showroom'
    | 'furniture'
    | 'restaurant'
    | 'hotel';
  x: number;
  z: number;
  accentHex: string;
  products: ShopProductItem[];
}

export const OPEN_SHOPS_CATALOG: OpenShopDef[] = [
  {
    id: 'shop_mall',
    name: 'Nikunj Grand Mega Mall',
    shopkeeperName: 'Rohan Mehta',
    kind: 'mall',
    x: 36,
    z: 22,
    accentHex: '#60a5fa',
    products: [
      { id: 'item_mall_pass', name: 'VIP Mall Lounge Pass', priceInr: 5_000, category: 'Mall', description: 'Access luxury rooftop & cinema floors' },
      { id: 'item_watch', name: 'Chrono Gold Smartwatch', priceInr: 25_000, category: 'Mall', description: 'Premium city edition wristwatch' },
      { id: 'item_perfume', name: 'Royal Oud Perfume', priceInr: 8_500, category: 'Mall', description: 'Signature scent from Floor 2' },
    ],
  },
  {
    id: 'shop_clothes',
    name: 'Royal Fashion Mart',
    shopkeeperName: 'Meera Kapoor',
    kind: 'clothes',
    x: 52,
    z: 20,
    accentHex: '#f472b6',
    products: [
      { id: 'item_kurta', name: 'Festive Silk Kurta Set', priceInr: 4_500, category: 'Clothes', description: 'Traditional Indian designer outfit' },
      { id: 'item_jacket', name: 'Street Leather Jacket', priceInr: 12_000, category: 'Clothes', description: 'GTA-style black racing jacket' },
      { id: 'item_suit', name: 'Executive Empire Suit', priceInr: 35_000, category: 'Clothes', description: 'Tailored suit for tower meetings' },
    ],
  },
  {
    id: 'shop_mobile',
    name: '5G Tech Mobile Hub',
    shopkeeperName: 'Aakash Jain',
    kind: 'mobile',
    x: 64,
    z: 20,
    accentHex: '#38bdf8',
    products: [
      { id: 'item_phone_pro', name: 'Nikunj Ultra 5G Pro', priceInr: 85_000, category: 'Mobile', description: 'Flagship smartphone with satellite map' },
      { id: 'item_earbuds', name: 'AirSound ANC Buds', priceInr: 14_000, category: 'Mobile', description: 'Noise-cancelling wireless earbuds' },
      { id: 'item_powerbank', name: 'Solar Fast Powerbank', priceInr: 3_500, category: 'Mobile', description: 'Charges on long highway trips' },
    ],
  },
  {
    id: 'shop_electronics',
    name: 'Apex Electronics Plaza',
    shopkeeperName: 'Sandeep Rao',
    kind: 'electronics',
    x: 64,
    z: -16,
    accentHex: '#a78bfa',
    products: [
      { id: 'item_tv', name: '85" 4K OLED Smart TV', priceInr: 145_000, category: 'Electronics', description: 'Home cinema display for your house' },
      { id: 'item_laptop', name: 'Creator Gaming Laptop', priceInr: 110_000, category: 'Electronics', description: 'Runs empire transport software' },
      { id: 'item_drone', name: 'SkyView Camera Drone', priceInr: 48_000, category: 'Electronics', description: 'Aerial photography across 52 cities' },
    ],
  },
  {
    id: 'shop_grocery',
    name: 'Fresh Mart Kirana',
    shopkeeperName: 'Ramesh Gupta',
    kind: 'grocery',
    x: -24,
    z: 24,
    accentHex: '#4ade80',
    products: [
      { id: 'item_fruits', name: 'Fresh Fruit Basket', priceInr: 600, category: 'Grocery', description: 'Restores energy on long walks' },
      { id: 'item_snacks', name: 'Highway Snack Pack', priceInr: 450, category: 'Grocery', description: 'Chips, juice & roasted nuts' },
      { id: 'item_spices', name: 'Masala Spice Box', priceInr: 1_200, category: 'Grocery', description: 'Authentic Indian kitchen essentials' },
    ],
  },
  {
    id: 'shop_supermarket',
    name: 'Bharat Hypermarket',
    shopkeeperName: 'Pooja Nair',
    kind: 'supermarket',
    x: -56,
    z: 20,
    accentHex: '#2dd4bf',
    products: [
      { id: 'item_trolley', name: 'Monthly Home Grocery Pack', priceInr: 9_500, category: 'Supermarket', description: 'Full family kitchen stock' },
      { id: 'item_toolkit', name: 'Car & Bike Emergency Kit', priceInr: 4_800, category: 'Supermarket', description: 'Wrench, torch & jumper cables' },
      { id: 'item_camping', name: 'Mountain Camping Tent', priceInr: 18_000, category: 'Supermarket', description: 'Stay overnight near the waterfall' },
    ],
  },
  {
    id: 'shop_furniture',
    name: 'CraftHome Furniture',
    shopkeeperName: 'Harish Verma',
    kind: 'furniture',
    x: -56,
    z: -18,
    accentHex: '#fbbf24',
    products: [
      { id: 'item_sofa', name: 'Italian Leather Sofa', priceInr: 95_000, category: 'Furniture', description: 'Luxury living room centerpiece' },
      { id: 'item_bed', name: 'Royal Teak King Bed', priceInr: 72_000, category: 'Furniture', description: 'Carved wooden master bedroom set' },
      { id: 'item_desk', name: 'CEO Executive Desk', priceInr: 42_000, category: 'Furniture', description: 'For your Nikunj Tower office' },
    ],
  },
  {
    id: 'shop_restaurant',
    name: 'Spice Route Restaurant & Dhaba',
    shopkeeperName: 'Vikram Singh',
    kind: 'restaurant',
    x: -24,
    z: -36,
    accentHex: '#fb923c',
    products: [
      { id: 'item_thali', name: 'Royal Maharaja Thali', priceInr: 850, category: 'Food', description: 'Full HP boost & authentic taste' },
      { id: 'item_biryani', name: 'Hyderabadi Dum Biryani', priceInr: 550, category: 'Food', description: 'Warm highway favorite dish' },
      { id: 'item_chai', name: 'Kulhad Masala Chai', priceInr: 120, category: 'Food', description: 'Instant refresh before driving' },
    ],
  },
  {
    id: 'shop_hotel',
    name: 'Grand Horizon Luxury Hotel',
    shopkeeperName: 'Priya Sharma',
    kind: 'hotel',
    x: -38,
    z: 20,
    accentHex: '#e879f9',
    products: [
      { id: 'item_room', name: 'Deluxe City View Room', priceInr: 12_000, category: 'Hotel', description: 'Full rest & autosave checkpoint' },
      { id: 'item_penthouse', name: 'Sky Penthouse Suite', priceInr: 65_000, category: 'Hotel', description: 'Panoramic view of Nikunj Tower' },
      { id: 'item_buffet', name: 'Grand Dinner Buffet', priceInr: 3_500, category: 'Hotel', description: '5-star multi-cuisine feast' },
    ],
  },
  {
    id: 'shop_cars',
    name: 'Nikunj Super Car Showroom',
    shopkeeperName: 'Arjun Kapoor',
    kind: 'car_showroom',
    x: 222,
    z: 24,
    accentHex: '#facc15',
    products: [
      { id: 'item_car_gwagon', name: 'G-Wagon VIP Key', priceInr: 1_800_000, category: 'Car', description: 'Own the luxury black 4x4 SUV' },
      { id: 'item_car_lambo', name: 'Lamborghini Supercar Pass', priceInr: 2_500_000, category: 'Car', description: 'Fastest V12 highway machine' },
      { id: 'item_car_detail', name: 'Custom Ceramic Coating', priceInr: 25_000, category: 'Car', description: 'Mirror-gloss showroom shine' },
    ],
  },
  {
    id: 'shop_trucks',
    name: 'Nikunj Mega Truck Showroom',
    shopkeeperName: 'Raju Yadav',
    kind: 'truck_showroom',
    x: 222,
    z: 74,
    accentHex: '#f97316',
    products: [
      { id: 'item_truck_hauler', name: 'Heavy Cargo Hauler Key', priceInr: 1_200_000, category: 'Truck', description: 'Long-distance highway freighter rig' },
      { id: 'item_truck_tipper', name: 'Mega Tipper Dump Truck', priceInr: 1_500_000, category: 'Truck', description: 'Massive construction & gravel dump truck' },
      { id: 'item_truck_tanker', name: 'Highway Fuel Tanker Rig', priceInr: 1_800_000, category: 'Truck', description: 'Heavy twin-axle tanker transporter' },
    ],
  },
];

export const PRISON_COMPLEX = {
  name: 'Nikunj Central Prison',
  centerX: -365,
  centerZ: 195,
  width: 96,
  depth: 82,
  bailAmountInr: 50_000,
  totalSentenceSec: 120,
  workTasks: [
    { id: 'work_cafeteria', title: 'Cafeteria Tray Duty', rewardProgress: 35, durationLabel: 'Short task' },
    { id: 'work_yard', title: 'Exercise Yard Cleanup', rewardProgress: 35, durationLabel: 'Short task' },
    { id: 'work_laundry', title: 'Uniform Laundry Fold', rewardProgress: 35, durationLabel: 'Short task' },
  ],
  escapeTarget: {
    name: 'Guard Checkpoint Exit',
    x: -312,
    z: 195,
  },
};

export interface NikunjSaveData {
  version: number;
  savedAt: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  activeVehicle: string;
  rupees: number;
  coins: number;
  bankBalance: number;
  ownedBusinesses: string[];
  ownedRupeeBusinessIds: string[];
  purchasedItemIds: string[];
  shopkeeperEarnings: Record<string, number>;
  completedShopMissionIds: string[];
  missionHistory: Array<{
    id: string;
    missionId: string;
    title: string;
    type: string;
    difficulty: string;
    rewardInr: number;
    completedAt: number;
  }>;
  storyChapterIndex: number;
  completedStoryCheckpointIds: string[];
  activeStoryCheckpointId: string | null;
  storyChoices: Record<string, string>;
  storyScores: { civic: number; syndicate: number; shadow: number };
  ownedPropertyIds: string[];
  ownedDecorIds: string[];
  hiredEmployees: Record<string, number>;
  completedCatalogMissionIds: string[];
  gangName: string;
  ownedGuns: string[];
  equippedGunId: string | null;
  completedMissions: string[];
  graphicsQuality: GraphicsQuality;
  inPrison: boolean;
  prisonWorkProgress: number;
  prisonRemainingSec: number;
}

export function getActiveStoryCheckpoint(
  chapterIndex: number,
  completedCheckpointIds: string[]
): { chapter: StoryChapterDef; checkpoint: StoryCheckpoint } | null {
  const ch = STORY_CHAPTERS[Math.min(chapterIndex, STORY_CHAPTERS.length - 1)];
  if (!ch) return null;
  const nextCp = ch.checkpoints.find((cp) => !completedCheckpointIds.includes(cp.id));
  if (nextCp) return { chapter: ch, checkpoint: nextCp };
  for (let i = chapterIndex + 1; i < STORY_CHAPTERS.length; i++) {
    const c = STORY_CHAPTERS[i];
    const cp = c.checkpoints.find((x) => !completedCheckpointIds.includes(x.id));
    if (cp) return { chapter: c, checkpoint: cp };
  }
  return null;
}

export function resolvePoliceBribe(
  offeredInr: number,
  walletInr: number
): { accepted: boolean; paidInr: number; message: string } {
  const safeOffer = Math.max(0, Math.floor(offeredInr));
  const safeWallet = Math.max(0, Math.floor(walletInr));
  if (safeWallet <= 0 || safeOffer <= 0) {
    // Even if player has ₹0, small symbolic apology still keeps game fun — or ask for ₹100
    return {
      accepted: false,
      paidInr: 0,
      message: 'Wallet khali hai! Watch +₹ Ad or do a quick job first.',
    };
  }
  // Always pay at most what the player actually has, and ALWAYS accept even small bribes!
  const paid = Math.min(safeOffer, safeWallet);
  return {
    accepted: true,
    paidInr: paid,
    message: `Police ne ₹${paid.toLocaleString('en-IN')} rishwat lekar aapko chhod diya!`,
  };
}

export const RESERVE_BANK = {
  name: 'Nikunj Reserve Bank',
  centerX: -102,
  centerZ: -28,
  width: 28,
  depth: 22,
  vaultX: -102,
  vaultZ: -33.5,
  drillDurationSec: 8.0,
  rewardInr: 18_000,
};

export const BANK_HEIST_HIDEOUT = {
  name: 'Secret Warehouse Hideout',
  x: -222,
  z: -148,
};

export interface MissionContactDef {
  id: 'bank_boss' | 'rival_chief' | 'truck_chief';
  name: string;
  role: string;
  title: string;
  briefing: string;
  x: number;
  z: number;
  targetName: string;
  targetX: number;
  targetZ: number;
  rewardInr: number;
  accentHex: string;
}

export const MISSION_CONTACTS: MissionContactDef[] = [
  {
    id: 'bank_boss',
    name: 'Vikram Boss',
    role: 'Heist Planner',
    title: 'Nikunj Reserve Bank Heist',
    briefing: 'Enter the Bank Vault, drill 8s, then escape to the Hideout for a Special Mission reward!',
    x: -82,
    z: -12,
    targetName: RESERVE_BANK.name + ' Vault',
    targetX: RESERVE_BANK.vaultX,
    targetZ: RESERVE_BANK.vaultZ,
    rewardInr: RESERVE_BANK.rewardInr,
    accentHex: '#facc15',
  },
  {
    id: 'rival_chief',
    name: 'Inspector Rao',
    role: 'Task Commander',
    title: 'Takedown 3 Syndicate Enforcers',
    briefing: 'Stop the 3 red-vest criminals in the East Lot to earn a Big Mission payout!',
    x: -24,
    z: 36,
    targetName: 'East Lot · 3 Rival Enforcers',
    targetX: 108,
    targetZ: -18,
    rewardInr: 8_500,
    accentHex: '#ef4444',
  },
  {
    id: 'truck_chief',
    name: 'Raju Yadav',
    role: 'Truck Depot Boss',
    title: 'Mega Airport Cargo Run',
    briefing: 'Drive from Truck Showroom to International Airport Terminal to complete this Special delivery!',
    x: 204,
    z: 78,
    targetName: 'Nikunj Intl Airport Terminal',
    targetX: 130,
    targetZ: -242,
    rewardInr: 12_000,
    accentHex: '#f97316',
  },
];

export const RIVAL_TARGETS_SPAWNS: Array<{ id: string; x: number; z: number; name: string }> = [
  { id: 'rival_1', x: 98, z: -24, name: 'Syndicate Guard #1' },
  { id: 'rival_2', x: 108, z: -12, name: 'Syndicate Guard #2' },
  { id: 'rival_3', x: 118, z: -22, name: 'Syndicate Boss' },
];

export const HOSPITAL_COMPLEX = {
  name: 'Nikunj Multi-Speciality Hospital',
  centerX: -268,
  centerZ: 76,
  width: 34,
  depth: 26,
  healRadius: 19,
};

export const CINEMA_HALL_COMPLEX = {
  name: 'Nikunj Cinema Hall',
  centerX: 106,
  centerZ: -196,
  width: 32,
  depth: 22,
  enterRadius: 18,
};

export interface ExpansionCityNode {
  id: string;
  name: string;
  centerX: number;
  centerZ: number;
  towerCount: number;
  accentHex: number;
}

const EXPANSION_PREFIXES = [
  'Surya', 'Lotus', 'Metro', 'Apex', 'Grand', 'Royal', 'River', 'Cloud', 'Sky', 'Green',
  'Emerald', 'Gold', 'Silver', 'Harbor', 'Crown', 'North', 'South', 'East', 'West', 'Central',
  'Star', 'Prime', 'Horizon', 'Palm', 'Liberty', 'Unity', 'Victory', 'Diamond', 'Ocean', 'Summit',
];
const EXPANSION_SUFFIXES = ['Nagar', 'City', 'Bay', 'Park', 'Heights', 'Plaza', 'District', 'Central', 'Square', 'Towers'];
const EXPANSION_COLORS = [0x38bdf8, 0xf0b43c, 0x4ade80, 0xf472b6, 0xc084fc, 0xfb923c, 0x94a3b8, 0xe2e8f0];

/**
 * 150 deterministic connected outer cities forming a massive 202-city metropolitan network
 * rendered efficiently via THREE.InstancedMesh (zero FPS drop).
 */
export const GENERATED_EXPANSION_CITIES: ExpansionCityNode[] = (() => {
  const nodes: ExpansionCityNode[] = [];
  const total = 150;
  for (let i = 0; i < total; i++) {
    // 5 concentric highway rings around the core 52 cities (safe clearance from Grand River & center)
    const ring = Math.floor(i / 30); // 0..4
    const slot = i % 30;
    const angle = (slot / 30) * Math.PI * 2 + ring * 0.11;
    const radius = 560 + ring * 185;
    const cx = Math.round(Math.cos(angle) * radius);
    const cz = Math.round(Math.sin(angle) * radius);
    const prefix = EXPANSION_PREFIXES[i % EXPANSION_PREFIXES.length];
    const suffix = EXPANSION_SUFFIXES[Math.floor(i / 3) % EXPANSION_SUFFIXES.length];
    nodes.push({
      id: `ext_city_${i + 53}`,
      name: `${prefix} ${suffix} ${i + 53}`,
      centerX: cx,
      centerZ: cz,
      towerCount: 4 + (i % 3),
      accentHex: EXPANSION_COLORS[i % EXPANSION_COLORS.length],
    });
  }
  return nodes;
})();

export interface PoliticalPartyDef {
  id: string;
  name: string;
  candidate: string;
  slogan: string;
  colorHex: string;
  baseVotes: number;
}

export const POLITICAL_PARTIES: PoliticalPartyDef[] = [
  { id: 'progress', name: 'Nikunj Vikas Party', candidate: 'Aarav Sharma', slogan: 'Fast Highways & 200 Smart Cities', colorHex: '#f0b43c', baseVotes: 42 },
  { id: 'green', name: 'Green Horizon Front', candidate: 'Meera Nair', slogan: 'Clean Rivers, Hospitals & Free Transit', colorHex: '#4ade80', baseVotes: 36 },
  { id: 'tech', name: 'Skyline Tech Alliance', candidate: 'Rohan Mehta', slogan: 'Super Showrooms, Cinemas & Startup Grants', colorHex: '#38bdf8', baseVotes: 31 },
  { id: 'order', name: 'Civic Shield Union', candidate: 'Inspector Rao', slogan: 'Strong Border Posts & Safe Boulevards', colorHex: '#c084fc', baseVotes: 28 },
];

export interface PresidentPolicyDef {
  id: 'biz_boost' | 'turbo_free' | 'safe_roads' | 'city_bonus';
  title: string;
  description: string;
}

export const PRESIDENT_POLICIES: PresidentPolicyDef[] = [
  { id: 'biz_boost', title: '+25% Business Income', description: 'Higher earnings from Restaurants, Hotels & Shops.' },
  { id: 'turbo_free', title: 'Express Turbo Roads', description: 'Reduces Turbo cooldown from 10s to 5s!' },
  { id: 'safe_roads', title: 'Zero Bribe Patrols', description: 'Friendly Police patrols across all 200 cities.' },
  { id: 'city_bonus', title: 'Citizen Dividend', description: 'Bonus ₹25,000 payout every election cycle.' },
];

export function verifyPrisonAndShopsBounds(): boolean {
  const pMinX = PRISON_COMPLEX.centerX - PRISON_COMPLEX.width / 2;
  const pMaxX = PRISON_COMPLEX.centerX + PRISON_COMPLEX.width / 2;
  if (pMaxX > GRAND_RIVER.minX && pMinX < GRAND_RIVER.maxX) return false;
  if (OPEN_SHOPS_CATALOG.length < 10) return false;
  if (STORY_CHAPTERS.length !== 6) return false;
  if (TOTAL_STORY_MISSIONS < 20) return false;
  if (GTA_BRIDGES.length < 3 || GTA_TUNNELS.length < 2) return false;
  if (GENERATED_EXPANSION_CITIES.length < 150) return false;
  return true;
}
