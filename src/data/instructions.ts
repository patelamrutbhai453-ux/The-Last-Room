import type { LevelId } from '../types/game';

export interface LevelInstruction {
  levelId: LevelId;
  requiredArtifact: string;
  freeSteps: [string, string, string];
  premiumSolution: string;
  premiumShortcutTip: string;
}

export const LEVEL_INSTRUCTIONS: Record<LevelId, LevelInstruction> = {
  1: {
    levelId: 1,
    requiredArtifact: 'Estate Brass Key (side table beside the vintage radio)',
    freeSteps: [
      'Walk forward down the hallway and collect the Estate Brass Key near the flickering field radio.',
      'Inspect the vintage field radio, scattered letters on the floorboards, and the stone wall urn on the left wall for both halves of the year.',
      'Approach the arched exit door at the end of the hall, open the brass combination lock, and step through the open archway.',
    ],
    premiumSolution: 'Combination Code: 1 8 9 4',
    premiumShortcutTip: 'Grab the Brass Key first, walk directly to the far arched door, dial 1894, and walk straight out.',
  },
  2: {
    levelId: 2,
    requiredArtifact: 'None required — clues unlock the Zodiac Wheel directly',
    freeSteps: [
      'Inspect the glowing blue cipher terminal on the scholar desk under the green banker lamp.',
      'Examine both marble busts flanking the circular wall vault and inspect the golden Jester painting on the right bookcase.',
      'Interact with the circular Zodiac Vault Wheel, rotate all four cardinal medallions, and walk through the hidden passage.',
    ],
    premiumSolution: 'North = Stag · East = Bull · South = Owl · West = Ram',
    premiumShortcutTip: 'No key item is required here—head straight to the Zodiac Vault Wheel and align Stag / Bull / Owl / Ram.',
  },
  3: {
    levelId: 3,
    requiredArtifact: 'Golden Escapement Gear (right-hand horologist workbench)',
    freeSteps: [
      'Search the right-hand clockmaker workbench to pick up the Golden Escapement Gear.',
      'Inspect the stacked leather horology tomes on the wooden floorboards to find the exact ritual hour.',
      'Approach the towering Grandfather Clock centerpiece, install the gear, calibrate both clock hands, and exit through the secret hatch.',
    ],
    premiumSolution: 'Clock Hands: 11 : 45',
    premiumShortcutTip: 'Collect the Golden Escapement Gear on the right bench, interact with the Grandfather Clock, and set 11:45.',
  },
  4: {
    levelId: 4,
    requiredArtifact: 'Emerald Catalyst Vial (round foreground metal table)',
    freeSteps: [
      'Pick up the glowing Emerald Catalyst Vial resting under the heavy pendant dome lamp.',
      'Walk toward the glowing cyan fume hood at the rear and read the Lab Synthesis Ledger for the exact chemical percentages.',
      'Interact with the synthesis manifold console, balance all three reagent gauges, and walk through the unsealed blast bulkhead.',
    ],
    premiumSolution: 'Aether = 70% · Verdigris = 40% · Lumen = 90%',
    premiumShortcutTip: 'Snatch the Emerald Vial from the round center table, go straight to the fume-hood console, and dial 70 / 40 / 90.',
  },
  5: {
    levelId: 5,
    requiredArtifact: 'Resonance Crystal (left glowing cavern stone pedestal)',
    freeSteps: [
      'Collect the glowing cyan Resonance Crystal resting atop the stone pedestal on the left side of the cavern.',
      'Inspect the central carved rune obelisk to learn the four-part cosmic ignition order.',
      'Approach the monumental Stargate conduit, tap the four celestial glyphs in exact order, and cross the stabilized portal.',
    ],
    premiumSolution: 'Rune Order: Star → Tide → Eclipse → Crown',
    premiumShortcutTip: 'Grab the left-side Resonance Crystal, then tap Star, Tide, Eclipse, Crown on the portal conduit.',
  },
  6: {
    levelId: 6,
    requiredArtifact: 'None required — inspect pilasters & confront the Guardian',
    freeSteps: [
      'Read the inscriptions carved along both the left and right sandstone temple pilasters.',
      'Walk down the golden-lit hall and interact with the Hooded Guardian waiting before the giant bronze vault door.',
      'Open the Three Golden Seals mechanism, align all three sigils, and select one of the three story endings.',
    ],
    premiumSolution: 'Upper Left = All-Seeing Triangle · Upper Right = Eight-Spoked Wheel · Center = Awakening Eye',
    premiumShortcutTip: 'Align all three golden seals to reveal the ending selector; replay Level 6 anytime to unlock all 3 endings.',
  },
  7: {
    levelId: 7,
    requiredArtifact: 'Sun-Glass Prism (left glowing orchid planter bed)',
    freeSteps: [
      'Cross the shallow rainwater floor to the left planter bed and collect the Sun-Glass Prism beside the bioluminescent orchids.',
      'Inspect the weathered Botanist Field Plaque mounted on the right stone planter for the valve numbers.',
      'Interact with the central prism fountain dial, balance the Sun, Rain, and Moon valves, and exit through the iron garden gate.',
    ],
    premiumSolution: 'Sun Valve = 3 · Rain Valve = 1 · Moon Valve = 4',
    premiumShortcutTip: 'Collect the Sun-Glass Prism on the left, set the fountain valves to 3 / 1 / 4, and step through the iron gate.',
  },
  8: {
    levelId: 8,
    requiredArtifact: 'Brass Tuning Fork (wooden carpenter crate on the right)',
    freeSteps: [
      'Search the carpenter crate on the right side of the belfry floor to collect the Brass Tuning Fork.',
      'Inspect the Bellringer Musical Score pinned to the left stone pillar to learn the four-bell chord.',
      'Interact with the central hanging bell ropes, strike the four bronze bells in harmonic order, and walk through the raised portcullis.',
    ],
    premiumSolution: 'Bell Sequence: Great Bass → Silver Treble → Tenor → Great Bass',
    premiumShortcutTip: 'Pick up the right-crate Tuning Fork, then ring Great Bass, Silver Treble, Tenor, Great Bass.',
  },
  9: {
    levelId: 9,
    requiredArtifact: 'Silver Focusing Lens (velvet gallery bench)',
    freeSteps: [
      'Retrieve the Silver Focusing Lens resting on the crimson velvet gallery bench.',
      'Examine the Optics Blueprint mounted along the left gilded mirror wall to find each mirror angle.',
      'Interact with the central beam pedestal, rotate all three gilded mirrors into alignment, and walk through the parted portrait doors.',
    ],
    premiumSolution: 'Mirror I = 45° · Mirror II = 135° · Mirror III = 90°',
    premiumShortcutTip: 'Grab the Silver Lens from the velvet bench and set the pedestal angles directly to 45° / 135° / 90°.',
  },
  10: {
    levelId: 10,
    requiredArtifact: 'Brass Star Chart Disc (right circular astronomer table)',
    freeSteps: [
      'Pick up the Brass Star Chart Disc from the circular astronomer table on the right side of the dome.',
      'Inspect the Telescope Logbook beside the giant brass refractor on the left to record the midnight transit.',
      'Interact with the central planetary orrery console, align all three celestial rings, and exit through the starlit dome arch.',
    ],
    premiumSolution: 'Inner Ring = Mercury · Middle Ring = Saturn · Outer Ring = Eclipse',
    premiumShortcutTip: 'Collect the Star Chart Disc on the right, then rotate the orrery rings to Mercury / Saturn / Eclipse.',
  },
  11: {
    levelId: 11,
    requiredArtifact: 'Iron Cellar Key (right barrel pedestal under ruby light)',
    freeSteps: [
      'Collect the Iron Cellar Key resting atop the pedestal on the right side of the candlelit oak cellar.',
      'Inspect both the Sommelier Ledger on the left front lectern and the chalk-marked oak cask near the rear arch.',
      'Open the Cellar Bulkhead Lock before the north door, dial the 4-digit reserve seal, and step through.',
    ],
    premiumSolution: 'Combination Code: 4 7 2 9',
    premiumShortcutTip: 'Pick up the right-side Iron Cellar Key, walk straight to the bulkhead console, and enter 4729.',
  },
  12: {
    levelId: 12,
    requiredArtifact: 'Obsidian Crypt Sigil (left pedestal near teal crystal brazier)',
    freeSteps: [
      'Take the Obsidian Crypt Sigil from the left pedestal beside the glowing teal crypt crystals.',
      'Read the carved Warden Epitaph Tablet on the right sarcophagus lectern to note the four ancient oaths.',
      'Activate the Mausoleum Rune Conduit in exact funerary order and pass through the grinding stone gate.',
    ],
    premiumSolution: 'Rune Order: Eclipse → Flame → Void → Star',
    premiumShortcutTip: 'Grab the left Obsidian Sigil and tap Eclipse, Flame, Void, Star at the mausoleum conduit.',
  },
  13: {
    levelId: 13,
    requiredArtifact: 'Brass Pendulum Weight (left riveted pedestal)',
    freeSteps: [
      'Collect the heavy Brass Pendulum Weight from the pedestal on the left side of the gear treasury.',
      'Read the engraved Horologist Cipher Plate on the right stanchion lectern to compute the dawn time.',
      'Approach the Master Chronometer Dial before the vault door, adjust the hour and minute hands, and walk out.',
    ],
    premiumSolution: 'Chronometer Dial: 07 : 25',
    premiumShortcutTip: 'Take the left Pendulum Weight, open the Master Chronometer, and set 07:25.',
  },
  14: {
    levelId: 14,
    requiredArtifact: 'Amber Reagent Phial (front-left apothecary stand)',
    freeSteps: [
      'Collect the glowing Amber Reagent Phial from the front-left apothecary pedestal.',
      'Inspect the stained Formula Scroll on the rear-right lectern beside the glowing flask shelves.',
      'Open the Distillation Manifold console, set all three percentages precisely, and exit through the annex hatch.',
    ],
    premiumSolution: 'Aether = 90% · Verdigris = 20% · Lumen = 60%',
    premiumShortcutTip: 'Pick up the Amber Phial, head straight to the rear console, and dial 90% / 20% / 60%.',
  },
  15: {
    levelId: 15,
    requiredArtifact: 'Aqua Quartz Prism (left submerged cistern pier)',
    freeSteps: [
      'Navigate across the reflective flooded catacomb floor to pick up the Aqua Quartz Prism on the left pier.',
      'Inspect the corroded Engineer Tide Plaque on the right rear lectern to learn the counterweight ratios.',
      'Interact with the Cistern Floodgate Console, set all three hydro valves, and exit through the raised iron sluice.',
    ],
    premiumSolution: 'Sun Valve = 5 · Rain Valve = 2 · Moon Valve = 5',
    premiumShortcutTip: 'Grab the left Aqua Quartz Prism and balance the floodgate valves directly to 5 / 2 / 5.',
  },
  16: {
    levelId: 16,
    requiredArtifact: 'Forged Iron Clapper (right lightning-lit pedestal)',
    freeSteps: [
      'Pick up the Forged Iron Clapper resting on the right pedestal beneath the swaying spire bells.',
      'Read the rain-soaked Tempest Carillon Manuscript on the left rear lectern for the exact 4-bell storm cadence.',
      'Interact with the Tempest Carillon Console, ring all four bells without error, and step through the granite arch.',
    ],
    premiumSolution: 'Bell Sequence: Sanctus → Great Bass → Silver Treble → Tenor',
    premiumShortcutTip: 'Take the right Forged Iron Clapper, then strike Sanctus, Great Bass, Silver Treble, Tenor.',
  },
  17: {
    levelId: 17,
    requiredArtifact: 'Obsidian Focusing Lens (central velvet display stand)',
    freeSteps: [
      'Collect the Obsidian Focusing Lens right down the center aisle on the velvet display stand.',
      'Inspect the Refraction Theorem Plaque on the left rear lectern along the black obsidian mirrors.',
      'Open the Obsidian Mirror Matrix console, orient all three mirrors to bounce the violet beam, and walk out.',
    ],
    premiumSolution: 'Mirror I = 135° · Mirror II = 45° · Mirror III = 135°',
    premiumShortcutTip: 'Grab the center Obsidian Lens on your way forward and set the matrix angles to 135° / 45° / 135°.',
  },
  18: {
    levelId: 18,
    requiredArtifact: 'Astral Bronze Key (front-left astrolabe pedestal)',
    freeSteps: [
      'Collect the Astral Bronze Key resting atop the front-left astrolabe pedestal.',
      'Read both the Northern Star Scroll (left rear) and the Southern Constellation Tablet (right rear) to map the inverted beasts.',
      'Interact with the Inverted Astral Zodiac console, align all four nocturnal medallions, and cross the threshold.',
    ],
    premiumSolution: 'North = Wolf · East = Serpent · South = Stag · West = Owl',
    premiumShortcutTip: 'Grab the left Astral Bronze Key and rotate the zodiac wheel to Wolf / Serpent / Stag / Owl.',
  },
  19: {
    levelId: 19,
    requiredArtifact: 'Master Cipher Key (front-left gilded treasury stand)',
    freeSteps: [
      'Pick up the Master Cipher Key beside the brass memory chest on the front-left side of the corridor.',
      'Inspect both the Left Brazier Plaque and Right Treasury Ledger near the rear to assemble all four vault digits.',
      'Approach the Armored Shadow Treasury Lock, dial the complete 4-digit code, and walk through the parted doors.',
    ],
    premiumSolution: 'Combination Code: 9 3 0 6',
    premiumShortcutTip: 'Collect the left Master Cipher Key, walk straight down the treasury corridor, and dial 9306.',
  },
  20: {
    levelId: 20,
    requiredArtifact: 'Sovereign Star Disc (right golden throne altar)',
    freeSteps: [
      'Collect the Sovereign Star Disc shining atop the right golden altar table beneath the celestial rings.',
      'Read the Final Testament engraved on the left obsidian monolith to learn the Sovereign Orrery transit.',
      'Align all three rings on the Sovereign Midnight Orrery console and choose the ultimate ending of Blackwood Estate.',
    ],
    premiumSolution: 'Inner Ring = Venus · Middle Ring = Mars · Outer Ring = Comet',
    premiumShortcutTip: 'Claim the right Sovereign Star Disc, set Venus / Mars / Comet, and choose any of the 3 Grand Finale Endings.',
  },
};
