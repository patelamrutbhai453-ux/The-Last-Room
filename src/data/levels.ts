import type {
  DifficultyTier,
  EndingInfo,
  LevelConfig,
  LevelId,
  TierConfig,
} from '../types/game';

export const TIER_ORDER: DifficultyTier[] = [
  'beginner',
  'easy',
  'medium',
  'hard',
  'expert',
];

export const DIFFICULTY_TIERS: Record<DifficultyTier, TierConfig> = {
  beginner: {
    id: 'beginner',
    label: 'Beginner',
    tagline: '2 Starter Chambers',
    description:
      'Step inside Blackwood Estate with clear clues, warm lantern light, and foundational lock puzzles.',
    accentHex: '#34d399',
    badgeBgClass: 'bg-emerald-950/85',
    borderClass: 'border-emerald-400/50',
    textClass: 'text-emerald-300',
    levelIds: [1, 2],
  },
  easy: {
    id: 'easy',
    label: 'Easy',
    tagline: '3 Investigation Chambers',
    description:
      'Combine hidden artifacts with mechanical dials, reagent synthesis, and subterranean portal glyphs.',
    accentHex: '#60a5fa',
    badgeBgClass: 'bg-sky-950/85',
    borderClass: 'border-sky-400/50',
    textClass: 'text-sky-300',
    levelIds: [3, 4, 5],
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    tagline: '4 Mystery Chambers',
    description:
      'Navigate the Golden Vault, flooded greenhouse valves, harmonic belfry bells, and optical mirrors.',
    accentHex: '#f59e0b',
    badgeBgClass: 'bg-amber-950/85',
    borderClass: 'border-amber-400/55',
    textClass: 'text-amber-300',
    levelIds: [6, 7, 8, 9],
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    tagline: '5 Midnight Chambers',
    description:
      'Confront deeper wings with dimmer fog, intricate ciphers, hidden cellar vaults, and celestial alignment.',
    accentHex: '#fb7185',
    badgeBgClass: 'bg-rose-950/85',
    borderClass: 'border-rose-400/55',
    textClass: 'text-rose-300',
    levelIds: [10, 11, 12, 13, 14],
  },
  expert: {
    id: 'expert',
    label: 'Expert',
    tagline: '6 Grandmaster Chambers',
    description:
      'Master Blackwood Estate’s deepest shadow chambers, multi-clue riddles, and the Grand Midnight Throne.',
    accentHex: '#c084fc',
    badgeBgClass: 'bg-purple-950/85',
    borderClass: 'border-purple-400/60',
    textClass: 'text-purple-300',
    levelIds: [15, 16, 17, 18, 19, 20],
  },
};

export const LEVELS: Record<LevelId, LevelConfig> = {
  // ═══════════════════════════════════════════════════════════════════
  // TIER 1 — BEGINNER (2 Levels: 1–2)
  // ═══════════════════════════════════════════════════════════════════
  1: {
    id: 1,
    roman: 'I',
    tier: 'beginner',
    taskSummary: 'Task 1 · Find the Brass Key & crack the 4-digit founding code',
    title: 'The Entrance',
    subtitle: 'Abandoned Mansion Hallway',
    referenceImage: './assets/aistudio/1797234189923_d1d68381.jpg',
    atmosphereNotes:
      'Slate-blue wainscoting, peeling warm ochre plaster, flickering brass chandelier, scattered floor letters, and a mist-lit arched exit.',
    puzzleType: 'combination_lock',
    puzzleTitle: 'Hallway Brass Combination Lock',
    objective:
      'Search the hallway for clues, retrieve the Brass Key, and unlock the combination seal on the arched entrance door.',
    hints: [
      'Inspect the vintage field radio on the side table and the scattered letters along the floorboards.',
      'Check the stone wall urn on the left side of the hallway — an engraved date completes the four-digit code.',
      'Place the estate founding century from the wall urn first, followed by the final pair hinted by the midnight letters and radio.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Can you hear me? Stay calm. The clock above the estate is approaching midnight.',
        durationMs: 4600,
      },
      {
        speaker: 'Radio Voice',
        text: 'You have lost your memory, not your mind. Search this hallway and open the arched door before the house seals forever.',
        durationMs: 5200,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The lock yielded. Step through the archway to complete this chamber.',
        durationMs: 4200,
      },
    ],
  },
  2: {
    id: 2,
    roman: 'II',
    tier: 'beginner',
    taskSummary: 'Task 2 · Decode the scholar desk & align the 4 cardinal zodiacs',
    title: 'The Forgotten Library',
    subtitle: 'Rotunda of the Zodiac Vault',
    referenceImage: './assets/aistudio/1797234192931_d7c59442.jpg',
    atmosphereNotes:
      'Octagonal mahogany bookshelves, glowing green banker lamp on the scholar desk, twin marble busts, golden jester painting, and the giant circular zodiac wheel.',
    puzzleType: 'zodiac_vault',
    puzzleTitle: 'Astrological Zodiac Vault Wheel',
    objective:
      'Decipher the glowing cipher desk, inspect the jester portrait and marble busts, then align the four cardinal zodiac rings.',
    hints: [
      'Read the glowing blue cipher terminal on the wooden desk beside the green lamp.',
      'Inspect the golden Jester painting on the right bookcase and both marble busts flanking the vault.',
      'Match each cardinal direction on the wheel with the beast clue paired to it across the desk terminal, busts, and portrait.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'The shelves have shifted since you were last here. Look at the circular zodiac vault embedded in the wall.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'The scholar desk still hums with blue light. Read what was left behind.',
        durationMs: 4200,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The zodiac wheel turns! Step through the open passage to complete the Library.',
        durationMs: 4400,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 2 — EASY (3 Levels: 3–5)
  // ═══════════════════════════════════════════════════════════════════
  3: {
    id: 3,
    roman: 'III',
    tier: 'easy',
    taskSummary: 'Task 1 · Recover the Escapement Gear & set the ritual clock hands',
    title: 'The Clock Room',
    subtitle: 'Horologist Workshop',
    referenceImage: './assets/aistudio/1797234195857_cc7e30c9.jpg',
    atmosphereNotes:
      'Towering mahogany grandfather clock with exposed brass gears, cluttered gear workbenches, dusty amber window rays, and stacked leather horology tomes.',
    puzzleType: 'clock_calibration',
    puzzleTitle: 'Grandfather Clock Escapement & Dial',
    objective:
      'Collect the Missing Brass Gear from the workbench, read the horologist tomes, and calibrate the grandfather clock to release the secret passage.',
    hints: [
      'Pick up the Golden Escapement Gear resting on the right-hand clockmaker workbench.',
      'Inspect the leather horology tomes stacked on the wooden floor to learn the ritual time.',
      'After fitting the escapement gear, count back a quarter hour from midnight as described in the horologist tomes.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Every tick in this workshop echoes through the walls. One missing gear froze the great clock.',
        durationMs: 4700,
      },
      {
        speaker: 'Radio Voice',
        text: 'Find the escapement wheel among the benches and set the hands to the hour the experiment began.',
        durationMs: 4900,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The chimes resonate! Step through the secret hatch behind the clock tower.',
        durationMs: 4500,
      },
    ],
  },
  4: {
    id: 4,
    roman: 'IV',
    tier: 'easy',
    taskSummary: 'Task 2 · Retrieve the Catalyst Vial & balance 3 chemical gauges',
    title: 'The Secret Laboratory',
    subtitle: 'Sub-Level Alchemical Wing',
    referenceImage: './assets/aistudio/1797234199588_a260b9ed.jpg',
    atmosphereNotes:
      'Emerald-green flasks under a heavy industrial dome lamp, glowing cyan fume-hood panels, barred misty window, steel worktables, and tangled floor cables.',
    puzzleType: 'lab_reagents',
    puzzleTitle: 'Alchemical Catalyst Synthesis',
    objective:
      'Retrieve the Emerald Catalyst Vial, inspect the lab ledger under the fume hood, and balance the three reagent vessels to unlock the blast door.',
    hints: [
      'Pick up the Emerald Catalyst Vial from the round foreground metal table beneath the pendant lamp.',
      'Read the Lab Synthesis Ledger on the rear cyan-lit fume hood bench.',
      'Keep Verdigris lowest, Aether in the upper middle range, and Lumen highest—verify the exact readings in your Clues Journal.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Emerald glass and cold steel... This is where you worked before your memory was wiped.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Synthesize the catalyst formula on the fume-hood bench to unseal the containment bulkhead.',
        durationMs: 4900,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'Stabilization complete. Step through the open bulkhead door.',
        durationMs: 4400,
      },
    ],
  },
  5: {
    id: 5,
    roman: 'V',
    tier: 'easy',
    taskSummary: 'Task 3 · Charge the Resonance Crystal & ignite 4 portal runes',
    title: 'The Underground Chamber',
    subtitle: 'Cavern of the Luminous Portal',
    referenceImage: './assets/aistudio/1797234202214_49a0eb63.jpg',
    atmosphereNotes:
      'Towering misty stone cavern with stalactites, glowing cyan crystal pedestals, rune-carved stone altars, and a colossal circular stargate portal with a swirling cosmic vortex.',
    puzzleType: 'stargate_runes',
    puzzleTitle: 'Ancient Stargate Conduit Sequence',
    objective:
      'Collect the Resonance Crystal from the cavern pedestal, study the carved rune obelisk, and ignite the four portal glyphs in sequence.',
    hints: [
      'Take the Resonance Crystal glowing atop the left stone pedestal.',
      'Examine the central carved rune obelisk to learn the four-part cosmic ignition order.',
      'Follow the cosmic story from the obelisk chronologically: start with the night sky light, then ocean pull, shadow crossing, and royal finish.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'The mansion was never just a house. It was built to hide this cavern and the ring carved into the stone.',
        durationMs: 5000,
      },
      {
        speaker: 'Radio Voice',
        text: 'Channel the blue crystals into the ancient ring to stabilize the vortex.',
        durationMs: 4600,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The vortex stabilizes! Ascend the stone steps and cross the portal.',
        durationMs: 4500,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 3 — MEDIUM (4 Levels: 6–9)
  // ═══════════════════════════════════════════════════════════════════
  6: {
    id: 6,
    roman: 'VI',
    tier: 'medium',
    taskSummary: 'Task 1 · Confront the Hooded Guardian & align 3 Golden Seals',
    title: 'The Last Room',
    subtitle: 'Sanctum of the Golden Vault',
    referenceImage: './assets/aistudio/1797234204404_3f588219.jpg',
    atmosphereNotes:
      'Monumental sandstone temple hall with towering carved pilasters, warm golden backlight, geometric inlaid floor, an immense embossed golden sigil door, and the hooded guardian.',
    puzzleType: 'final_sigils',
    puzzleTitle: 'The Three Golden Seals & The Truth',
    objective:
      'Examine the carved pilasters, confront the Hooded Guardian, unlock the three golden vault seals, and choose your fate.',
    hints: [
      'Inspect the left and right carved sandstone pilasters to learn the three golden seals.',
      'Approach the Hooded Guardian in front of the golden vault door to uncover the truth about the Radio Voice.',
      'Assign the geometric symbol to the upper left, the spoked emblem to the upper right, and the watcher motif to the center seal.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'You made it before midnight. Look at the figure waiting before the golden door.',
        durationMs: 4600,
      },
      {
        speaker: 'The Guardian',
        text: 'The voice on your radio was your own recording—left behind the night you sealed yourself inside.',
        durationMs: 5400,
      },
    ],
    completionLines: [
      {
        speaker: 'The Guardian',
        text: 'The seals are broken—and deeper wings of Blackwood Estate now reveal themselves.',
        durationMs: 4800,
      },
    ],
  },
  7: {
    id: 7,
    roman: 'VII',
    tier: 'medium',
    taskSummary: 'Task 2 · Place the Sun-Glass Prism & balance 3 irrigation valves',
    title: 'The Flooded Conservatory',
    subtitle: 'Shattered Victorian Greenhouse',
    illustrationKey: 'conservatory',
    atmosphereNotes:
      'Arched iron-and-glass greenhouse dome under blue stormlight, shallow reflective rainwater pool, bioluminescent orchids, and a carved botanical prism fountain.',
    puzzleType: 'conservatory_prism',
    puzzleTitle: 'Botanical Irrigation & Prism Dial',
    objective:
      'Collect the Sun-Glass Prism near the orchid bed, read the Botanist Field Log, and balance the three greenhouse valves to open the iron garden gate.',
    hints: [
      'Pick up the Sun-Glass Prism resting beside the glowing orchids on the left planter bed.',
      'Inspect the weathered Botanist Plaque on the right stone planter for the exact valve counts.',
      'Check your recorded Botanist Plaque: Rain takes the smallest turn, Sun sits mid-range, and Moon requires the highest flow.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Rain leaks through the iron dome. The estate’s botanical wing holds the earliest records of the blue spores.',
        durationMs: 4900,
      },
      {
        speaker: 'Radio Voice',
        text: 'Find the Sun-Glass Prism and align the stone fountain valves to open the iron gate.',
        durationMs: 4600,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The iron conservatory gate slides clear. Step into the mist to complete this wing.',
        durationMs: 4400,
      },
    ],
  },
  8: {
    id: 8,
    roman: 'VIII',
    tier: 'medium',
    taskSummary: 'Task 3 · Tune the Bronze Bells & ring a 4-note harmonic chord',
    title: 'The Bell Tower',
    subtitle: 'High Stone Belfry',
    illustrationKey: 'belfry',
    atmosphereNotes:
      'Tall timber-and-stone belfry high above the mansion roof, massive suspended bronze bells, moonlight pouring through louvered arches, and swinging bell ropes.',
    puzzleType: 'belfry_chimes',
    puzzleTitle: 'Harmonic Bronze Bell Sequence',
    objective:
      'Collect the Brass Tuning Fork from the carpenter crate, inspect the Bellringer Score, and ring the four bronze bells in harmonic order.',
    hints: [
      'Take the Brass Tuning Fork from the wooden crate on the right side of the belfry.',
      'Read the Bellringer Musical Score pinned to the left stone pillar.',
      'Notice the chord starts and ends on the deepest resonant bell, bridging the brightest and middle voices in between.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Wind howls through the belfry arches. These bronze bells were cast to hold back the midnight toll.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Find the tuning fork and strike the harmonic sequence to lower the belfry gate.',
        durationMs: 4500,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The bronze chords echo across the valley! Walk through the lowered belfry arch.',
        durationMs: 4500,
      },
    ],
  },
  9: {
    id: 9,
    roman: 'IX',
    tier: 'medium',
    taskSummary: 'Task 4 · Mount the Focusing Lens & bounce moonlight off 3 mirrors',
    title: 'The Mirror Gallery',
    subtitle: 'Hall of Gilded Reflections',
    illustrationKey: 'mirrors',
    atmosphereNotes:
      'Opulent dark slate and crimson gallery lined with tall gold-framed mirrors, crystal lanterns, velvet benches, and a silver beam pedestal focusing moonlight.',
    puzzleType: 'mirror_angles',
    puzzleTitle: 'Optical Mirror Beam Alignment',
    objective:
      'Retrieve the Silver Focusing Lens from the velvet bench, study the Optics Diagram, and rotate the three gilded mirrors to strike the far door seal.',
    hints: [
      'Pick up the Silver Focusing Lens resting on the velvet gallery bench.',
      'Inspect the Optics Blueprint mounted on the left gilded wall panel.',
      'Use the Optics Blueprint to angle the west mirror sharply inward, deflect the east mirror obtusely, and finish straight ahead.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Every mirror in this gallery remembers someone who walked through it. Do not stare too long.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Focus the lantern beam across the three angled mirrors to unlock the portrait vault.',
        durationMs: 4600,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The silver beam hit the seal! Walk through the parted gallery doors.',
        durationMs: 4400,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 4 — HARD (5 Levels: 10–14)
  // ═══════════════════════════════════════════════════════════════════
  10: {
    id: 10,
    roman: 'X',
    tier: 'hard',
    taskSummary: 'Task 1 · Chart the Brass Star Disc & align the Celestial Orrery',
    title: 'The Midnight Observatory',
    subtitle: 'Starlit Brass Dome',
    illustrationKey: 'observatory',
    atmosphereNotes:
      'Grand domed circular observatory beneath a star-filled skylight, giant brass refractor telescope, rotating golden planetary orrery, and star-chart tables.',
    puzzleType: 'orrery_alignment',
    puzzleTitle: 'Celestial Orrery Alignment',
    objective:
      'Collect the Brass Star Chart from the astronomer table, read the Telescope Logbook, and align the three planetary rings.',
    hints: [
      'Pick up the Brass Star Chart from the circular astronomer table on the right.',
      'Inspect the Telescope Logbook beside the great brass refractor on the left.',
      'Place the innermost swift planet closest to the sun, the ringed giant in the middle orbit, and the darkened event on the outer rim.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Welcome to the Hard Wing. Every chamber ahead demands sharper observation under dimmer light.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Align the golden planetary orrery under the dome to open the observatory gate.',
        durationMs: 4600,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The celestial rings lock into orbit. Step through the open dome arch.',
        durationMs: 4400,
      },
    ],
  },
  11: {
    id: 11,
    roman: 'XI',
    tier: 'hard',
    taskSummary: 'Task 2 · Decode vintage barrel labels & crack the 4-digit cellar seal',
    title: 'The Crimson Wine Cellar',
    subtitle: 'Subterranean Oak Vault',
    illustrationKey: 'cellar',
    atmosphereNotes:
      'Candlelit stone brick arches, towering vintage oak wine casks, ruby-tinted lantern sconces, iron bottle racks, and a rusted cellar bulkhead lock.',
    puzzleType: 'combination_lock',
    puzzleTitle: 'Cellar Vintage Combination Lock',
    objective:
      'Retrieve the Iron Cellar Key near the tasting table, inspect the Vintage Ledger and etched oak cask, and enter the 4-digit cellar vault code.',
    hints: [
      'Pick up the Iron Cellar Key from the candlelit barrel table on the right.',
      'Inspect both the Sommelier Ledger on the left rack and the chalk-marked oak cask near the rear arch.',
      'Open your Clues Journal and put the cask number from the ledger before the bottling day chalked onto the rear oak stave.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Beneath the dining hall lies the Crimson Cellar. Lord Blackwood hid his private cipher ledger among the oak casks.',
        durationMs: 5000,
      },
      {
        speaker: 'Radio Voice',
        text: 'Find the Iron Cellar Key and deduce the four-digit reserve seal.',
        durationMs: 4500,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The iron bolts retract! Step past the cellar bulkhead to clear this chamber.',
        durationMs: 4300,
      },
    ],
  },
  12: {
    id: 12,
    roman: 'XII',
    tier: 'hard',
    taskSummary: 'Task 3 · Claim the Crypt Sigil & ignite 4 funerary stone runes',
    title: 'The Sunken Crypt',
    subtitle: 'Catacomb of the First Warden',
    illustrationKey: 'crypt',
    atmosphereNotes:
      'Damp moss-covered limestone pillars, carved stone sarcophagi, cold teal funeral braziers, mist-shrouded flagstones, and an ancient rune-sealed mausoleum portal.',
    puzzleType: 'stargate_runes',
    puzzleTitle: 'Warden Crypt Rune Conduit',
    objective:
      'Collect the Obsidian Crypt Sigil from the stone sarcophagus, decode the Epitaph Tablet, and invoke the four crypt runes in sequence.',
    hints: [
      'Take the Obsidian Crypt Sigil resting beside the left funeral brazier.',
      'Read the carved Epitaph Tablet mounted on the right sarcophagus plinth.',
      'Tap the runes in the exact historical order carved on the epitaph: darkness first, then fire, then depth, then guiding light.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'You are standing in the estate’s oldest tomb. The air down here freezes the lantern flame.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Read the Warden’s epitaph carefully—one wrong rune resets the mausoleum conduit.',
        durationMs: 4700,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The mausoleum gate grinds open. Walk into the misty passage to finish.',
        durationMs: 4300,
      },
    ],
  },
  13: {
    id: 13,
    roman: 'XIII',
    tier: 'hard',
    taskSummary: 'Task 4 · Hang the Pendulum Weight & calibrate the Vault Chronometer',
    title: 'The Clockwork Vault',
    subtitle: 'Inner Gear Treasury',
    illustrationKey: 'clockwork',
    atmosphereNotes:
      'Interlocking wall-sized copper gears, warm tungsten inspection lamps, riveted steel vault beams, hanging brass counterweights, and a twin-hand vault chronometer.',
    puzzleType: 'clock_calibration',
    puzzleTitle: 'Master Chronometer Vault Dial',
    objective:
      'Retrieve the Brass Pendulum Weight from the steel anvil, study the Horologist Cipher Plate, and calibrate the vault chronometer hands.',
    hints: [
      'Pick up the Brass Pendulum Weight on the left riveted worktable.',
      'Read the engraved Horologist Cipher Plate mounted on the right gear stanchion.',
      'Count the morning bells and dawn minutes described on the Horologist Cipher Plate to position both chronometer hands.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'The Clockwork Vault drives every hidden wall in the mansion. Without its counterweight, the vault door stays jammed.',
        durationMs: 5000,
      },
      {
        speaker: 'Radio Voice',
        text: 'Mount the pendulum weight and calculate the exact chronometer setting.',
        durationMs: 4400,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The great steel gear unlocks! Step through the vault archway.',
        durationMs: 4300,
      },
    ],
  },
  14: {
    id: 14,
    roman: 'XIV',
    tier: 'hard',
    taskSummary: 'Task 5 · Find the Amber Phial & mix the Hard-tier volatile elixir',
    title: 'The Alchemist Apothecary',
    subtitle: 'Distillation Annex',
    illustrationKey: 'apothecary',
    atmosphereNotes:
      'Tiered apothecary shelves glowing with violet and emerald glass bottles, copper distillation coils, smoky green lantern pools, and a locked brass fume gate.',
    puzzleType: 'lab_reagents',
    puzzleTitle: 'Volatile Elixir Distillation Manifold',
    objective:
      'Pick up the Amber Reagent Phial, decipher the Apothecary Formula Scroll, and set the three distillation valves accurately.',
    hints: [
      'Collect the Amber Reagent Phial from the front apothecary workbench.',
      'Inspect the stained Formula Scroll pinned to the copper distillation column.',
      'Drive Aether highest, keep Verdigris restrained near the bottom, and balance Lumen between the two using your scroll notes.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Final chamber of the Hard wing. One mismeasured valve here spoils the distillate.',
        durationMs: 4700,
      },
      {
        speaker: 'Radio Voice',
        text: 'Recover the Amber Phial and verify every percentage before opening the manifold.',
        durationMs: 4700,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'Distillation balanced! Cross the open annex gate to unlock the Expert wing.',
        durationMs: 4500,
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════
  // TIER 5 — EXPERT (6 Levels: 15–20)
  // ═══════════════════════════════════════════════════════════════════
  15: {
    id: 15,
    roman: 'XV',
    tier: 'expert',
    taskSummary: 'Task 1 · Socket the Aqua Prism & solve the triple cistern floodgate',
    title: 'The Flooded Catacombs',
    subtitle: 'Submerged Cistern Hall',
    illustrationKey: 'catacombs',
    atmosphereNotes:
      'Knee-deep shimmering cistern water beneath vaulted black stone piers, eerie cyan lantern reflections, moss-choked drainage arches, and a central hydro-prism plinth.',
    puzzleType: 'conservatory_prism',
    puzzleTitle: 'Cistern Floodgate Pressure Valves',
    objective:
      'Collect the Aqua Quartz Prism from the sunken pier, decode the Engineer Tide Plaque, and balance the three hydro valves.',
    hints: [
      'Retrieve the Aqua Quartz Prism glowing atop the left submerged stone pier.',
      'Examine the corroded Engineer Tide Plaque on the right cistern wall.',
      'Equalize the Sun and Moon counterweights to the maximum tide reading while holding Rain much lower per the plaque.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'You have entered the Expert Chambers—six final trials built for only the sharpest minds.',
        durationMs: 4900,
      },
      {
        speaker: 'Radio Voice',
        text: 'Listen to the rising water. Equalize the cistern valves before the floodgate jams.',
        durationMs: 4600,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The cistern drains and the iron sluice rises! Step through to complete Expert Task 1.',
        durationMs: 4500,
      },
    ],
  },
  16: {
    id: 16,
    roman: 'XVI',
    tier: 'expert',
    taskSummary: 'Task 2 · Fit the Iron Clapper & ring the 4-bell storm cadence',
    title: 'The Storm Belfry',
    subtitle: 'Lightning-Lit Spire',
    illustrationKey: 'storm_belfry',
    atmosphereNotes:
      'Wind-lashed upper spire bathed in electric indigo flashes, weathered granite arches, four towering cast-iron storm bells, and frayed hemp pull-ropes.',
    puzzleType: 'belfry_chimes',
    puzzleTitle: 'Tempest Spire Carillon Lock',
    objective:
      'Recover the Forged Iron Clapper, read the Storm Carillon Manuscript, and ring all four spire bells in exact tempest order.',
    hints: [
      'Pick up the Forged Iron Clapper lying on the right timber beam crate.',
      'Study the rain-soaked Carillon Manuscript nailed to the left spire column.',
      'Open the storm with the sacred bell named first in the choir sheet, then move from thunderous depth to clear high ring and closing voice.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Lightning shakes the upper spire. Every bell up here carries a different overtone.',
        durationMs: 4800,
      },
      {
        speaker: 'Radio Voice',
        text: 'Fit the iron clapper and follow the Tempest Carillon order without a single missed strike.',
        durationMs: 4800,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'Thunder answers the spire bells! Walk through the open granite arch.',
        durationMs: 4400,
      },
    ],
  },
  17: {
    id: 17,
    roman: 'XVII',
    tier: 'expert',
    taskSummary: 'Task 3 · Mount the Obsidian Lens & bend laser moonlight at 3 angles',
    title: 'The Obsidian Mirror Maze',
    subtitle: 'Black Marble Optics Hall',
    illustrationKey: 'obsidian_mirrors',
    atmosphereNotes:
      'Polished black obsidian columns, tall silvered refraction mirrors, violet-cyan beam prisms, velvet runners, and a sealed quartz refraction vault.',
    puzzleType: 'mirror_angles',
    puzzleTitle: 'Obsidian Prism Angle Matrix',
    objective:
      'Collect the Obsidian Focusing Lens, analyze the Refraction Theorem Plaque, and orient all three obsidian mirrors accurately.',
    hints: [
      'Take the Obsidian Focusing Lens from the central velvet display stand.',
      'Inspect the Refraction Theorem Plaque engraved beside the left obsidian pillar.',
      'Mirror I and Mirror III share the same obtuse deflection angle, framing the sharper acute bounce on Mirror II between them.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Black marble swallows every stray beam. Only exact complementary angles reach the vault crystal.',
        durationMs: 4900,
      },
      {
        speaker: 'Radio Voice',
        text: 'Mount the Obsidian Lens and align all three mirrors.',
        durationMs: 4400,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The refraction matrix locks! Step through the parted obsidian doors.',
        durationMs: 4400,
      },
    ],
  },
  18: {
    id: 18,
    roman: 'XVIII',
    tier: 'expert',
    taskSummary: 'Task 4 · Claim the Astral Key & unlock the inverted Zodiac Sanctum',
    title: 'The Astral Zodiac Sanctum',
    subtitle: 'Nocturnal Constellation Chamber',
    illustrationKey: 'astral_sanctum',
    atmosphereNotes:
      'Deep indigo star-vault ceiling, gilded constellation pillars, floating blue rune motes, twin marble astrolabes, and an inverted bronze zodiac wheel.',
    puzzleType: 'zodiac_vault',
    puzzleTitle: 'Inverted Astral Zodiac Seal',
    objective:
      'Pick up the Astral Bronze Key, study both Constellation Tablets, and set the four cardinal beasts in their nocturnal positions.',
    hints: [
      'Collect the Astral Bronze Key atop the left brass astrolabe pedestal.',
      'Read both the Northern Star Scroll and Southern Constellation Tablet across the hall.',
      'Compare both constellation tablets carefully—every beast stands shifted from the daytime Library wheel you solved earlier.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Forget the Library’s daylight zodiac. Under the midnight stars, every constellation stands inverted.',
        durationMs: 5000,
      },
      {
        speaker: 'Radio Voice',
        text: 'Cross-check both constellation tablets before rotating the bronze wheel.',
        durationMs: 4500,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The astral wheel parts cleanly! Walk through the starlit threshold.',
        durationMs: 4400,
      },
    ],
  },
  19: {
    id: 19,
    roman: 'XIX',
    tier: 'expert',
    taskSummary: 'Task 5 · Find the Master Cipher & crack the 4-digit Shadow Vault',
    title: 'The Shadow Combination Vault',
    subtitle: 'Treasury of Sealed Memories',
    illustrationKey: 'shadow_vault',
    atmosphereNotes:
      'Narrow obsidian-and-gold treasury corridor, flickering amber wall braziers, sealed brass memory chests, floor cipher plaques, and an armored four-tumbler vault gate.',
    puzzleType: 'combination_lock',
    puzzleTitle: 'Armored Shadow Treasury Tumblers',
    objective:
      'Collect the Master Cipher Key from the gilded chest, decode both split cipher plaques, and enter the final 4-digit treasury code.',
    hints: [
      'Pick up the Master Cipher Key resting beside the brass memory chest on the left.',
      'Inspect both the Left Brazier Plaque and Right Treasury Ledger to assemble all four digits.',
      'Read the brazier plaque count for the opening pair, then append the audit ledger count for the closing pair.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Only one corridor stands between you and the Grand Midnight Throne.',
        durationMs: 4700,
      },
      {
        speaker: 'Radio Voice',
        text: 'The code is split across two plaques in the shadows. Combine every digit carefully.',
        durationMs: 4700,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The armored treasury door swings open! Step forward to unlock the final Expert chamber.',
        durationMs: 4500,
      },
    ],
  },
  20: {
    id: 20,
    roman: 'XX',
    tier: 'expert',
    taskSummary: 'Task 6 · Align the Sovereign Orrery & claim the Grand Finale Ending',
    title: 'The Grand Midnight Throne',
    subtitle: 'Apex of Blackwood Estate',
    illustrationKey: 'midnight_throne',
    atmosphereNotes:
      'Colossal twilight throne hall crowned by three giant golden celestial rings, radiant starlight altar, towering obsidian pillars, and the final sovereign orrery.',
    puzzleType: 'orrery_alignment',
    puzzleTitle: 'Sovereign Midnight Orrery Finale',
    objective:
      'Claim the Sovereign Star Disc, read the Final Testament of Blackwood, align the three sovereign rings, and decide the estate’s ultimate fate.',
    hints: [
      'Pick up the Sovereign Star Disc resting on the right golden altar table.',
      'Inspect the Final Testament engraved on the left obsidian monolith.',
      'Match memory, courage, and the shattering sky from the Final Testament to the inner, middle, and outer sovereign rings respectively.',
    ],
    introLines: [
      {
        speaker: 'Radio Voice',
        text: 'Level Twenty. The apex of Blackwood Estate—every Beginner, Easy, Medium, Hard, and Expert trial led here.',
        durationMs: 5200,
      },
      {
        speaker: 'Radio Voice',
        text: 'Align the Sovereign Orrery one final time and claim your true ending before midnight.',
        durationMs: 4900,
      },
    ],
    completionLines: [
      {
        speaker: 'Radio Voice',
        text: 'The midnight throne opens to the stars. You have mastered every chamber of The Last Room!',
        durationMs: 5000,
      },
    ],
  },
};

export const LEVEL_ORDER: LevelId[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
];

export const LEVEL_20_PREREQUISITES: LevelId[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
];

export function countLevel20PrereqsSolved(solvedLevels: LevelId[]): number {
  return LEVEL_20_PREREQUISITES.filter((id) => solvedLevels.includes(id)).length;
}

export function isLevel20Unlocked(solvedLevels: LevelId[]): boolean {
  return LEVEL_20_PREREQUISITES.every((id) => solvedLevels.includes(id));
}

export const ENDINGS: Record<string, EndingInfo> = {
  awakening: {
    id: 'awakening',
    title: 'Ending I: The Awakening',
    subtitle: 'You stepped past the golden threshold and reclaimed your memory.',
    narration: [
      'As the monumental bronze doors parted, warm dawn light poured across the sandstone corridor.',
      'Every fragment returned at once: the failed horological experiment, the emerald catalyst, and the pact you made to protect the outside world from the cavern ring.',
      'With the loop closed before midnight, you walk out of the abandoned estate as the first bell of a new morning rings.',
    ],
    epilogue: 'True Escape Ending — Unlocked by completing the Golden Seals or Sovereign Orrery and choosing to step into the dawn.',
  },
  keepers_pact: {
    id: 'keepers_pact',
    title: 'Ending II: The Keeper’s Pact',
    subtitle: 'You took the hood and became the silent warden of The Last Room.',
    narration: [
      'The robed figure bows and dissolves into golden dust as you lift the mantle.',
      'Someone must hold the midnight gears in check so the subterranean portal never bleeds into the waking world.',
      'You switch on the brass field radio, record a calm warning for the next soul who wakes in the hallway, and wait in the golden silence.',
    ],
    epilogue: 'Guardian Ending — Unlocked by accepting the mantle of Blackwood Estate.',
  },
  shatter_loop: {
    id: 'shatter_loop',
    title: 'Ending III: Shatter the Midnight Loop',
    subtitle: 'You overloaded the vault sigils and collapsed the mansion’s timeless trap forever.',
    narration: [
      'Channeling the Emerald Catalyst and Resonance Crystal into the All-Seeing Seal, the bronze reliefs flare blinding white.',
      'Behind you, the subterranean portal folds inward, the grandfather clock strikes twelve and stops permanently, and the impossible architecture dissolves into mist.',
      'When you open your eyes, only weathered ruins remain under a quiet starlit sky—free at last.',
    ],
    epilogue: 'Secret Liberation Ending — Unlocked by destroying the Vault Seals before midnight.',
  },
};
