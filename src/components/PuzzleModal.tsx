import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Crown, KeyRound, Lock, RotateCcw, Unlock, X } from 'lucide-react';
import type { EndingId, LevelId, PuzzleType } from '../types/game';

interface PuzzleModalProps {
  levelId: LevelId;
  puzzleType: PuzzleType;
  title: string;
  hasRequiredItem: boolean;
  requiredItemName?: string;
  canRevealSolution?: boolean;
  solutionText?: string;
  onSolve: (endingChoice?: EndingId) => void;
  onWrongAttempt: () => void;
  onDialClick: () => void;
  onClose: () => void;
}

const ZODIAC_ANIMALS = ['Stag', 'Bull', 'Owl', 'Ram', 'Serpent', 'Wolf'];
const STARGATE_GLYPHS = ['Star', 'Tide', 'Eclipse', 'Crown', 'Flame', 'Void'];
const SEAL_OPTIONS = [
  'All-Seeing Triangle',
  'Eight-Spoked Wheel',
  'Awakening Eye',
  'Crescent Chalice',
  'Inverted Key',
];
const BELFRY_BELLS = ['Great Bass', 'Tenor', 'Silver Treble', 'Sanctus'];
const MIRROR_ANGLES = [0, 45, 90, 135];
const ORRERY_BODIES = ['Mercury', 'Venus', 'Mars', 'Saturn', 'Eclipse', 'Comet'];

export const PuzzleModal: React.FC<PuzzleModalProps> = ({
  levelId,
  puzzleType,
  title,
  hasRequiredItem,
  requiredItemName,
  canRevealSolution = false,
  solutionText,
  onSolve,
  onWrongAttempt,
  onDialClick,
  onClose,
}) => {
  const [feedback, setFeedback] = useState<string>('');
  const [solvedFinalSeals, setSolvedFinalSeals] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  // Level 1: 4-Digit Brass Combination Lock (1894)
  const [digits, setDigits] = useState<[number, number, number, number]>([0, 0, 0, 0]);

  // Level 2: Zodiac Vault Wheel (N: Stag, E: Bull, S: Owl, W: Ram)
  const [zodiac, setZodiac] = useState({ north: 4, east: 5, south: 0, west: 1 });

  // Level 3: Grandfather Clock Calibration (11:45)
  const [clockHour, setClockHour] = useState(3);
  const [clockMinute, setClockMinute] = useState(15);

  // Level 4: Lab Reagent Synthesis (Aether 70, Verdigris 40, Lumen 90)
  const [reagents, setReagents] = useState({ aether: 30, verdigris: 20, lumen: 50 });

  // Level 5: Stargate 4-Glyph Sequence (Star -> Tide -> Eclipse -> Crown)
  const [runeSeq, setRuneSeq] = useState<string[]>([]);

  // Level 6: Final Golden Seals
  const [seals, setSeals] = useState({ upperLeft: 3, upperRight: 4, center: 3 });

  // Level 7: Conservatory Valves (Sun 3, Rain 1, Moon 4)
  const [valves, setValves] = useState({ sun: 0, rain: 0, moon: 0 });

  // Level 8: Belfry Chime Sequence (Great Bass -> Silver Treble -> Tenor -> Great Bass)
  const [bellSeq, setBellSeq] = useState<string[]>([]);

  // Level 9: Mirror Beam Angles (45, 135, 90)
  const [mirrors, setMirrors] = useState({ m1: 0, m2: 0, m3: 0 });

  // Level 10: Celestial Orrery Rings (Inner: Mercury, Middle: Saturn, Outer: Eclipse)
  const [orrery, setOrrery] = useState({ inner: 2, middle: 1, outer: 0 });

  const stepDigit = (idx: number, delta: number) => {
    onDialClick();
    setFeedback('');
    setDigits((prev) => {
      const next = [...prev] as [number, number, number, number];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
  };

  const handleSubmit = () => {
    if (!hasRequiredItem && requiredItemName) {
      onWrongAttempt();
      setFeedback(`Missing required item: ${requiredItemName}. Explore the room first.`);
      return;
    }

    if (puzzleType === 'combination_lock') {
      const code = digits.join('');
      const expected = levelId === 11 ? '4729' : levelId === 19 ? '9306' : '1894';
      if (code === expected) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 11
            ? 'The iron tumblers jam. Check the Sommelier Ledger and chalk-marked oak cask.'
            : levelId === 19
              ? 'The shadow vault refuses to budge. Combine both split plaques along the corridor.'
              : 'The brass tumblers jam. Check the stone wall urn and radio log for the 4-digit year.',
        );
      }
      return;
    }

    if (puzzleType === 'zodiac_vault') {
      const expected =
        levelId === 18
          ? { north: 'Wolf', east: 'Serpent', south: 'Stag', west: 'Owl' }
          : { north: 'Stag', east: 'Bull', south: 'Owl', west: 'Ram' };
      const ok =
        ZODIAC_ANIMALS[zodiac.north] === expected.north &&
        ZODIAC_ANIMALS[zodiac.east] === expected.east &&
        ZODIAC_ANIMALS[zodiac.south] === expected.south &&
        ZODIAC_ANIMALS[zodiac.west] === expected.west;
      if (ok) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 18
            ? 'The astral wheel resists. Cross-check both the Northern and Southern Constellation Tablets.'
            : 'The circular wheel resists. Check the cipher desk, marble busts, and jester portrait.',
        );
      }
      return;
    }

    if (puzzleType === 'clock_calibration') {
      const expectedHour = levelId === 13 ? 7 : 11;
      const expectedMinute = levelId === 13 ? 25 : 45;
      if (clockHour === expectedHour && clockMinute === expectedMinute) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 13
            ? 'The vault chronometer stalls. Inspect the engraved Horologist Cipher Plate.'
            : 'The chimes stay silent. Read the stacked horology tomes for the exact ritual time.',
        );
      }
      return;
    }

    if (puzzleType === 'lab_reagents') {
      const expected =
        levelId === 14
          ? { aether: 90, verdigris: 20, lumen: 60 }
          : { aether: 70, verdigris: 40, lumen: 90 };
      if (
        reagents.aether === expected.aether &&
        reagents.verdigris === expected.verdigris &&
        reagents.lumen === expected.lumen
      ) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 14
            ? 'Elixir pressure spikes! Verify the exact ratios on the Apothecary Formula Scroll.'
            : 'Catalyst mixture unstable. Verify the exact percentages in the lab synthesis ledger.',
        );
      }
      return;
    }

    if (puzzleType === 'stargate_runes') {
      const expected =
        levelId === 12
          ? ['Eclipse', 'Flame', 'Void', 'Star']
          : ['Star', 'Tide', 'Eclipse', 'Crown'];
      const ok =
        runeSeq.length === 4 && runeSeq.every((g, i) => g === expected[i]);
      if (ok) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 12
            ? 'The crypt conduit flickers out. Read the Warden Epitaph Tablet carefully.'
            : 'The portal ring flickers and resets. Inspect the central carved rune obelisk.',
        );
        setRuneSeq([]);
      }
      return;
    }

    if (puzzleType === 'final_sigils') {
      const ok =
        SEAL_OPTIONS[seals.upperLeft] === 'All-Seeing Triangle' &&
        SEAL_OPTIONS[seals.upperRight] === 'Eight-Spoked Wheel' &&
        SEAL_OPTIONS[seals.center] === 'Awakening Eye';
      if (ok) {
        onDialClick();
        setFeedback('');
        setSolvedFinalSeals(true);
      } else {
        onWrongAttempt();
        setFeedback('The golden door remains sealed. Read both carved sandstone pilasters in the hall.');
      }
      return;
    }

    if (puzzleType === 'conservatory_prism') {
      const expected =
        levelId === 15
          ? { sun: 5, rain: 2, moon: 5 }
          : { sun: 3, rain: 1, moon: 4 };
      if (
        valves.sun === expected.sun &&
        valves.rain === expected.rain &&
        valves.moon === expected.moon
      ) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 15
            ? 'Cistern floodgate pressure stalls. Check the corroded Engineer Tide Plaque.'
            : 'Water pressure falters. Check the Botanist Field Plaque on the right stone planter.',
        );
      }
      return;
    }

    if (puzzleType === 'belfry_chimes') {
      const expected =
        levelId === 16
          ? ['Sanctus', 'Great Bass', 'Silver Treble', 'Tenor']
          : ['Great Bass', 'Silver Treble', 'Tenor', 'Great Bass'];
      const ok = bellSeq.length === 4 && bellSeq.every((b, i) => b === expected[i]);
      if (ok) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 16
            ? 'The tempest bells clash discordantly. Check the Tempest Carillon Manuscript.'
            : 'The chord dies out discordantly. Read the Bellringer Score on the left pillar.',
        );
        setBellSeq([]);
      }
      return;
    }

    if (puzzleType === 'mirror_angles') {
      const expected =
        levelId === 17
          ? { m1: 135, m2: 45, m3: 135 }
          : { m1: 45, m2: 135, m3: 90 };
      if (
        MIRROR_ANGLES[mirrors.m1] === expected.m1 &&
        MIRROR_ANGLES[mirrors.m2] === expected.m2 &&
        MIRROR_ANGLES[mirrors.m3] === expected.m3
      ) {
        onSolve();
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 17
            ? 'The violet beam misses the obsidian seal. Study the Refraction Theorem Plaque.'
            : 'The silver beam misses the vault seal. Study the Optics Blueprint on the left wall.',
        );
      }
      return;
    }

    if (puzzleType === 'orrery_alignment') {
      const expected =
        levelId === 20
          ? { inner: 'Venus', middle: 'Mars', outer: 'Comet' }
          : { inner: 'Mercury', middle: 'Saturn', outer: 'Eclipse' };
      const ok =
        ORRERY_BODIES[orrery.inner] === expected.inner &&
        ORRERY_BODIES[orrery.middle] === expected.middle &&
        ORRERY_BODIES[orrery.outer] === expected.outer;
      if (ok) {
        if (levelId === 20) {
          onDialClick();
          setFeedback('');
          setSolvedFinalSeals(true);
        } else {
          onSolve();
        }
      } else {
        onWrongAttempt();
        setFeedback(
          levelId === 20
            ? 'The sovereign rings drift out of phase. Read the Final Testament on the obsidian monolith.'
            : 'The planetary rings drift out of phase. Read the Telescope Logbook beside the brass refractor.',
        );
      }
    }
  };

  const renderBody = () => {
    if ((puzzleType === 'final_sigils' || (puzzleType === 'orrery_alignment' && levelId === 20)) && solvedFinalSeals) {
      return (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-[#d7cfc0]">
            The three golden seals click open and blinding dawn pours around the Hooded Guardian.
            The voice on your radio was your own recording—left behind to guide you back before midnight.
            Choose your ending:
          </p>
          <div className="grid gap-3">
            <button
              type="button"
              onClick={() => onSolve('awakening')}
              className="flex flex-col items-start gap-1 rounded-lg border border-[#d4a259]/50 bg-[#151d2b] p-4 text-left transition-colors hover:border-[#f0c576] hover:bg-[#1c2638]"
            >
              <span className="font-display text-base font-semibold text-[#f3cf85]">
                Step Into the Dawn
              </span>
              <span className="text-xs text-[#a9b4c4]">
                Walk through the golden vault doors and reclaim your life beyond the mansion.
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSolve('keepers_pact')}
              className="flex flex-col items-start gap-1 rounded-lg border border-white/15 bg-[#121824] p-4 text-left transition-colors hover:border-[#d4a259]/60 hover:bg-[#1a2232]"
            >
              <span className="font-display text-base font-semibold text-[#e6e1d6]">
                Accept the Guardian’s Mantle
              </span>
              <span className="text-xs text-[#a9b4c4]">
                Take the hood and stay behind to watch over the midnight threshold.
              </span>
            </button>
            <button
              type="button"
              onClick={() => onSolve('shatter_loop')}
              className="flex flex-col items-start gap-1 rounded-lg border border-[#4be6ff]/35 bg-[#0e1b26] p-4 text-left transition-colors hover:border-[#6ff2ff] hover:bg-[#142736]"
            >
              <span className="font-display text-base font-semibold text-[#87ecff]">
                Overload the Seals & Shatter the Loop
              </span>
              <span className="text-xs text-[#a9b4c4]">
                Destroy the vault mechanism permanently so the mansion can never trap anyone again.
              </span>
            </button>
          </div>
        </div>
      );
    }

    switch (puzzleType) {
      case 'combination_lock':
        return (
          <div className="space-y-6">
            <p className="text-sm text-[#b9c2cf]">
              Rotate the four tarnished brass tumblers to match the mansion’s founding seal.
            </p>
            <div className="flex items-center justify-center gap-3 sm:gap-4">
              {digits.map((d, idx) => (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1.5 rounded-lg border border-[#d4a259]/40 bg-[#121824] p-2.5"
                >
                  <button
                    type="button"
                    onClick={() => stepDigit(idx, 1)}
                    aria-label={`Increase digit ${idx + 1}`}
                    className="flex h-10 w-12 items-center justify-center rounded bg-[#1b2434] text-[#e7be72] hover:bg-[#253147]"
                  >
                    <ChevronUp className="h-5 w-5" />
                  </button>
                  <span className="font-mono-tabular flex h-14 w-12 items-center justify-center rounded border border-[#d4a259]/30 bg-[#090d14] text-2xl font-semibold text-[#f3cf85]">
                    {d}
                  </span>
                  <button
                    type="button"
                    onClick={() => stepDigit(idx, -1)}
                    aria-label={`Decrease digit ${idx + 1}`}
                    className="flex h-10 w-12 items-center justify-center rounded bg-[#1b2434] text-[#e7be72] hover:bg-[#253147]"
                  >
                    <ChevronDown className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'zodiac_vault':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Rotate each of the four cardinal medallions on the library zodiac wheel until all four align.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {(['north', 'east', 'south', 'west'] as const).map((dir) => (
                <div
                  key={dir}
                  className="flex items-center justify-between rounded-lg border border-[#d4a259]/30 bg-[#121824] px-4 py-3"
                >
                  <div>
                    <div className="text-xs text-[#9aa5b8] capitalize">{dir} Medallion</div>
                    <div className="font-display text-base font-semibold text-[#f3cf85]">
                      {ZODIAC_ANIMALS[zodiac[dir]]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onDialClick();
                      setFeedback('');
                      setZodiac((prev) => ({
                        ...prev,
                        [dir]: (prev[dir] + 1) % ZODIAC_ANIMALS.length,
                      }));
                    }}
                    className="rounded-md border border-[#d4a259]/40 bg-[#1c2638] px-3 py-2 text-xs font-medium text-[#f3cf85] hover:bg-[#27344d]"
                  >
                    Rotate
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'clock_calibration': {
        const hourAngle = ((clockHour % 12) + clockMinute / 60) * 30;
        const minAngle = clockMinute * 6;
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Set the grandfather clock hands to the exact horological ritual time.
            </p>
            <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-around">
              <svg viewBox="0 0 160 160" className="h-36 w-36 shrink-0">
                <circle cx="80" cy="80" r="74" fill="#18120c" stroke="#d4a259" strokeWidth="4" />
                <circle cx="80" cy="80" r="64" fill="#e8ddc2" />
                {Array.from({ length: 12 }).map((_, i) => {
                  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <line
                      key={i}
                      x1={80 + Math.cos(a) * 52}
                      y1={80 + Math.sin(a) * 52}
                      x2={80 + Math.cos(a) * 60}
                      y2={80 + Math.sin(a) * 60}
                      stroke="#2a1d10"
                      strokeWidth={i % 3 === 0 ? 3 : 1.5}
                    />
                  );
                })}
                <line
                  x1="80"
                  y1="80"
                  x2={80 + Math.sin((hourAngle * Math.PI) / 180) * 34}
                  y2={80 - Math.cos((hourAngle * Math.PI) / 180) * 34}
                  stroke="#1c140c"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <line
                  x1="80"
                  y1="80"
                  x2={80 + Math.sin((minAngle * Math.PI) / 180) * 48}
                  y2={80 - Math.cos((minAngle * Math.PI) / 180) * 48}
                  stroke="#4a2e12"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="80" cy="80" r="4" fill="#b88435" />
              </svg>

              <div className="flex flex-col gap-3">
                <div className="font-mono-tabular text-center text-3xl font-semibold text-[#f3cf85]">
                  {String(clockHour).padStart(2, '0')}:{String(clockMinute).padStart(2, '0')}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onDialClick();
                      setClockHour((h) => (h === 12 ? 1 : h + 1));
                    }}
                    className="rounded-md border border-[#d4a259]/40 bg-[#1a2233] px-3.5 py-2 text-xs font-semibold text-[#e6e1d6] hover:bg-[#243047]"
                  >
                    +1 Hour
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onDialClick();
                      setClockMinute((m) => (m + 5) % 60);
                    }}
                    className="rounded-md border border-[#d4a259]/40 bg-[#1a2233] px-3.5 py-2 text-xs font-semibold text-[#e6e1d6] hover:bg-[#243047]"
                  >
                    +5 Minutes
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'lab_reagents':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Adjust the three synthesis valves in 10% increments to stabilize the catalyst.
            </p>
            {(
              [
                ['aether', 'Aether Distillate', '#34f5c5'],
                ['verdigris', 'Verdigris Salt', '#2ce06e'],
                ['lumen', 'Lumen Extract', '#5ee7ff'],
              ] as const
            ).map(([key, label, color]) => (
              <div key={key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#d7e2ea]">{label}</span>
                  <span className="font-mono-tabular font-semibold" style={{ color }}>
                    {reagents[key]}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={10}
                  value={reagents[key]}
                  onChange={(e) => {
                    onDialClick();
                    setFeedback('');
                    setReagents((prev) => ({ ...prev, [key]: Number(e.target.value) }));
                  }}
                  className="h-2 w-full cursor-pointer accent-[#34f5c5]"
                />
              </div>
            ))}
          </div>
        );

      case 'stargate_runes':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Tap four celestial glyphs in exact order to energize the cavern portal vortex.
            </p>
            <div className="flex items-center justify-between rounded-lg border border-[#4be6ff]/30 bg-[#0d1924] px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-[#87ecff]">
                {[0, 1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className="font-mono-tabular inline-flex min-w-[66px] justify-center rounded border border-[#4be6ff]/25 bg-[#09121a] px-2 py-1 text-xs"
                  >
                    {runeSeq[slot] ?? '—'}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onDialClick();
                  setRuneSeq([]);
                }}
                aria-label="Clear sequence"
                className="rounded p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {STARGATE_GLYPHS.map((glyph) => (
                <button
                  key={glyph}
                  type="button"
                  disabled={runeSeq.length >= 4}
                  onClick={() => {
                    onDialClick();
                    setFeedback('');
                    setRuneSeq((prev) => (prev.length < 4 ? [...prev, glyph] : prev));
                  }}
                  className="rounded-lg border border-[#4be6ff]/35 bg-[#10202e] px-3 py-3 font-display text-sm font-semibold text-[#c5f6ff] transition-colors hover:border-[#6ff2ff] hover:bg-[#173045] disabled:opacity-45"
                >
                  {glyph}
                </button>
              ))}
            </div>
          </div>
        );

      case 'final_sigils':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Align the three monumental golden door seals to reveal the truth behind The Last Room.
            </p>
            {(
              [
                ['upperLeft', 'Upper Left Medallion'],
                ['upperRight', 'Upper Right Medallion'],
                ['center', 'Central Awakening Seal'],
              ] as const
            ).map(([slot, label]) => (
              <div
                key={slot}
                className="flex items-center justify-between gap-3 rounded-lg border border-[#d4a259]/35 bg-[#141922] px-4 py-3"
              >
                <div>
                  <div className="text-xs text-[#9aa5b8]">{label}</div>
                  <div className="font-display text-sm font-semibold text-[#f5d285]">
                    {SEAL_OPTIONS[seals[slot]]}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDialClick();
                    setFeedback('');
                    setSeals((prev) => ({
                      ...prev,
                      [slot]: (prev[slot] + 1) % SEAL_OPTIONS.length,
                    }));
                  }}
                  className="rounded-md border border-[#d4a259]/45 bg-[#202736] px-3.5 py-2 text-xs font-medium text-[#f5d285] hover:bg-[#2c3549]"
                >
                  Cycle Seal
                </button>
              </div>
            ))}
          </div>
        );

      case 'conservatory_prism':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Turn the three botanical fountain valves to channel moonlight through the Sun-Glass Prism.
            </p>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  ['sun', 'Sun Valve'],
                  ['rain', 'Rain Valve'],
                  ['moon', 'Moon Valve'],
                ] as const
              ).map(([key, label]) => (
                <div
                  key={key}
                  className="flex flex-col items-center gap-2 rounded-lg border border-[#4bf5d8]/35 bg-[#0f1d24] p-3"
                >
                  <span className="text-xs text-[#9ac6d4]">{label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onDialClick();
                      setFeedback('');
                      setValves((prev) => ({ ...prev, [key]: (prev[key] + 1) % 6 }));
                    }}
                    className="flex h-8 w-10 items-center justify-center rounded bg-[#182d36] text-[#7bfae2] hover:bg-[#213e4a]"
                  >
                    <ChevronUp className="h-4 w-4" />
                  </button>
                  <span className="font-mono-tabular text-2xl font-semibold text-[#7bfae2]">
                    {valves[key]}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onDialClick();
                      setFeedback('');
                      setValves((prev) => ({ ...prev, [key]: (prev[key] + 5) % 6 }));
                    }}
                    className="flex h-8 w-10 items-center justify-center rounded bg-[#182d36] text-[#7bfae2] hover:bg-[#213e4a]"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'belfry_chimes':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Pull the bronze bell ropes in exact harmonic order to lift the belfry portcullis.
            </p>
            <div className="flex items-center justify-between rounded-lg border border-[#d4a259]/30 bg-[#131822] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#f3cf85]">
                {[0, 1, 2, 3].map((slot) => (
                  <span
                    key={slot}
                    className="rounded border border-[#d4a259]/25 bg-[#090d14] px-2 py-1 text-[11px]"
                  >
                    {bellSeq[slot] ?? '—'}
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  onDialClick();
                  setBellSeq([]);
                }}
                aria-label="Clear chime sequence"
                className="rounded p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {BELFRY_BELLS.map((bell) => (
                <button
                  key={bell}
                  type="button"
                  disabled={bellSeq.length >= 4}
                  onClick={() => {
                    onDialClick();
                    setFeedback('');
                    setBellSeq((prev) => (prev.length < 4 ? [...prev, bell] : prev));
                  }}
                  className="rounded-lg border border-[#d4a259]/35 bg-[#19202e] px-3 py-3 font-display text-sm font-semibold text-[#f3ebd8] transition-colors hover:border-[#f0c576] hover:bg-[#242e42] disabled:opacity-45"
                >
                  {bell}
                </button>
              ))}
            </div>
          </div>
        );

      case 'mirror_angles':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Rotate the three gilded mirrors to bounce the silver beam onto the gallery door seal.
            </p>
            {(
              [
                ['m1', 'Mirror I (West Wall)'],
                ['m2', 'Mirror II (East Wall)'],
                ['m3', 'Mirror III (North Pedestal)'],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-[#78ecff]/30 bg-[#121926] px-4 py-3"
              >
                <div>
                  <div className="text-xs text-[#9aa5b8]">{label}</div>
                  <div className="font-mono-tabular text-base font-semibold text-[#9ef2ff]">
                    {MIRROR_ANGLES[mirrors[key]]}°
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDialClick();
                    setFeedback('');
                    setMirrors((prev) => ({
                      ...prev,
                      [key]: (prev[key] + 1) % MIRROR_ANGLES.length,
                    }));
                  }}
                  className="rounded-md border border-[#78ecff]/40 bg-[#162738] px-3.5 py-2 text-xs font-medium text-[#c5f6ff] hover:bg-[#1f3850]"
                >
                  Rotate +45°
                </button>
              </div>
            ))}
          </div>
        );

      case 'orrery_alignment':
        return (
          <div className="space-y-5">
            <p className="text-sm text-[#b9c2cf]">
              Align the three rotating brass rings of the planetary orrery to the midnight transit.
            </p>
            {(
              [
                ['inner', 'Inner Celestial Ring'],
                ['middle', 'Middle Celestial Ring'],
                ['outer', 'Outer Celestial Ring'],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="flex items-center justify-between rounded-lg border border-[#d4a259]/35 bg-[#121826] px-4 py-3"
              >
                <div>
                  <div className="text-xs text-[#9aa5b8]">{label}</div>
                  <div className="font-display text-sm font-semibold text-[#f5d285]">
                    {ORRERY_BODIES[orrery[key]]}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onDialClick();
                    setFeedback('');
                    setOrrery((prev) => ({
                      ...prev,
                      [key]: (prev[key] + 1) % ORRERY_BODIES.length,
                    }));
                  }}
                  className="rounded-md border border-[#d4a259]/45 bg-[#1c2538] px-3.5 py-2 text-xs font-medium text-[#f5d285] hover:bg-[#28344e]"
                >
                  Rotate Ring
                </button>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-4">
      <div className="mansion-scroll max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#d4a259]/35 bg-[#0c111b] p-5 sm:p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2.5">
            {solvedFinalSeals ? (
              <Unlock className="h-5 w-5 text-[#e7be72]" />
            ) : (
              <Lock className="h-5 w-5 text-[#d4a259]" />
            )}
            <h2 className="font-display text-lg font-semibold text-[#f3ebd8]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close puzzle"
            className="rounded-lg p-1.5 text-[#9aa5b8] hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {requiredItemName && !solvedFinalSeals && (
          <div
            className={`mb-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
              hasRequiredItem
                ? 'border-emerald-500/35 bg-emerald-950/50 text-emerald-200'
                : 'border-amber-500/35 bg-amber-950/50 text-amber-200'
            }`}
          >
            <KeyRound className="h-4 w-4 shrink-0" />
            <span>
              {hasRequiredItem
                ? `${requiredItemName} ready — mechanism engaged.`
                : `Requires ${requiredItemName} from this room before unlocking.`}
            </span>
          </div>
        )}

        {renderBody()}

        {!solvedFinalSeals && canRevealSolution && solutionText && (
          <div className="mt-4 rounded-lg border border-[#f3cf85]/40 bg-[#1f180c] px-3.5 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-[#f3cf85]">
                <Crown className="h-3.5 w-3.5" />
                Premium Answer Helper
              </span>
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="rounded border border-[#f3cf85]/45 bg-[#2e220e] px-2.5 py-1 text-[11px] font-semibold text-[#ffe29e] hover:bg-[#3e2e13]"
              >
                {showSolution ? 'Hide' : 'Reveal Answer'}
              </button>
            </div>
            {showSolution && (
              <div className="mt-2 rounded bg-[#0c0f17] px-3 py-1.5 font-mono-tabular font-bold text-[#ffe29e]">
                {solutionText}
              </div>
            )}
          </div>
        )}

        {feedback && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-950/45 px-3.5 py-2.5 text-xs text-red-200">
            {feedback}
          </p>
        )}

        {!solvedFinalSeals && (
          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-[#c8d0dc] hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className="rounded-lg bg-[#d4a259] px-5 py-2 text-sm font-semibold text-[#090d14] transition-colors hover:bg-[#e5b86e]"
            >
              Unlock Mechanism
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
