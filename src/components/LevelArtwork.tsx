import React from 'react';
import type { LevelConfig } from '../types/game';

interface LevelArtworkProps {
  level: LevelConfig;
  className?: string;
}

export const LevelArtwork: React.FC<LevelArtworkProps> = ({ level, className = '' }) => {
  if (level.referenceImage) {
    return (
      <img
        src={level.referenceImage}
        alt={`Level ${level.id}: ${level.title}`}
        referrerPolicy="no-referrer"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  switch (level.illustrationKey) {
    case 'conservatory':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="c-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d2230" />
              <stop offset="65%" stopColor="#12303c" />
              <stop offset="100%" stopColor="#09161f" />
            </linearGradient>
            <radialGradient id="c-glow" cx="50%" cy="58%" r="40%">
              <stop offset="0%" stopColor="#4bf5d8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#09161f" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#c-bg)" />
          <rect width="320" height="200" fill="url(#c-glow)" />
          <path d="M25 180 Q160 -20 295 180" fill="none" stroke="#2c4952" strokeWidth="4" />
          <path d="M60 180 Q160 15 260 180" fill="none" stroke="#2c4952" strokeWidth="3" />
          <path d="M105 180 Q160 55 215 180" fill="none" stroke="#2c4952" strokeWidth="2.5" />
          <line x1="160" y1="22" x2="160" y2="180" stroke="#2c4952" strokeWidth="2" />
          <ellipse cx="160" cy="156" rx="46" ry="12" fill="#1b3a47" stroke="#53c9de" strokeWidth="1.5" />
          <rect x="152" y="114" width="16" height="40" fill="#2d4c57" />
          <polygon points="160,86 172,110 160,122 148,110" fill="#7bfae2" />
          <circle cx="62" cy="144" r="14" fill="#174d44" opacity="0.85" />
          <circle cx="258" cy="144" r="14" fill="#174d44" opacity="0.85" />
          <circle cx="76" cy="136" r="4" fill="#5fffe0" />
          <circle cx="244" cy="136" r="4" fill="#5fffe0" />
        </svg>
      );

    case 'belfry':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="b-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0f1829" />
              <stop offset="100%" stopColor="#1b140f" />
            </linearGradient>
            <radialGradient id="b-moon" cx="50%" cy="32%" r="48%">
              <stop offset="0%" stopColor="#8cc4ff" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0f1829" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#b-bg)" />
          <rect width="320" height="200" fill="url(#b-moon)" />
          <rect x="0" y="34" width="320" height="12" fill="#3a2516" />
          <path d="M72 46 L94 46 L104 106 L62 106 Z" fill="#a87d38" />
          <path d="M138 46 L182 46 L198 128 L122 128 Z" fill="#c9994a" />
          <path d="M226 46 L248 46 L258 106 L216 106 Z" fill="#9a7030" />
          <line x1="83" y1="106" x2="83" y2="190" stroke="#bba276" strokeWidth="2" />
          <line x1="160" y1="128" x2="160" y2="190" stroke="#d4b988" strokeWidth="2.5" />
          <line x1="237" y1="106" x2="237" y2="190" stroke="#bba276" strokeWidth="2" />
        </svg>
      );

    case 'mirrors':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="m-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1d111a" />
              <stop offset="100%" stopColor="#0e0c14" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#m-bg)" />
          <rect x="26" y="28" width="54" height="132" rx="4" fill="#2a3d52" stroke="#d4a448" strokeWidth="4" />
          <rect x="240" y="28" width="54" height="132" rx="4" fill="#2a3d52" stroke="#d4a448" strokeWidth="4" />
          <rect x="122" y="42" width="76" height="118" rx="4" fill="#182230" stroke="#e4b962" strokeWidth="3" />
          <line x1="53" y1="95" x2="160" y2="124" stroke="#78ecff" strokeWidth="2.5" opacity="0.85" />
          <line x1="160" y1="124" x2="267" y2="95" stroke="#78ecff" strokeWidth="2.5" opacity="0.85" />
          <circle cx="160" cy="124" r="10" fill="#a8f5ff" />
        </svg>
      );

    case 'cellar':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cl-bg" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#3b1620" />
              <stop offset="100%" stopColor="#12090d" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#cl-bg)" />
          <path d="M24 185 Q160 10 296 185" fill="none" stroke="#6e3638" strokeWidth="10" />
          <ellipse cx="78" cy="138" rx="28" ry="38" fill="#4f291c" stroke="#99643d" strokeWidth="3" />
          <ellipse cx="242" cy="138" rx="28" ry="38" fill="#4f291c" stroke="#99643d" strokeWidth="3" />
          <rect x="128" y="88" width="64" height="90" rx="30" fill="#1c1116" stroke="#c98451" strokeWidth="3" />
          <circle cx="160" cy="70" r="12" fill="#ff7a5c" opacity="0.7" />
        </svg>
      );

    case 'crypt':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cr-bg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#153238" />
              <stop offset="100%" stopColor="#081014" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#cr-bg)" />
          <rect x="40" y="25" width="24" height="165" fill="#1d2b30" />
          <rect x="256" y="25" width="24" height="165" fill="#1d2b30" />
          <circle cx="160" cy="100" r="46" fill="#0d2229" stroke="#3ed6c9" strokeWidth="4" />
          <circle cx="160" cy="100" r="30" fill="none" stroke="#79f7ec" strokeWidth="2" strokeDasharray="6 4" />
          <rect x="115" y="156" width="90" height="26" fill="#233338" stroke="#4c737c" strokeWidth="2" />
        </svg>
      );

    case 'clockwork':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="cw-bg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#382510" />
              <stop offset="100%" stopColor="#120d08" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#cw-bg)" />
          <circle cx="88" cy="96" r="42" fill="none" stroke="#c8923d" strokeWidth="6" strokeDasharray="10 6" />
          <circle cx="232" cy="104" r="38" fill="none" stroke="#a67229" strokeWidth="6" strokeDasharray="10 6" />
          <circle cx="160" cy="100" r="52" fill="#1b140c" stroke="#e5b86e" strokeWidth="4" />
          <line x1="160" y1="100" x2="140" y2="74" stroke="#f5d285" strokeWidth="4" strokeLinecap="round" />
          <line x1="160" y1="100" x2="188" y2="112" stroke="#d49e45" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'apothecary':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="ap-bg" cx="50%" cy="52%" r="60%">
              <stop offset="0%" stopColor="#1d3b32" />
              <stop offset="60%" stopColor="#1f1530" />
              <stop offset="100%" stopColor="#0a0c14" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#ap-bg)" />
          <rect x="34" y="138" width="252" height="14" fill="#2a2433" />
          <path d="M84 138 L92 92 L108 92 L116 138 Z" fill="#34f5c5" opacity="0.82" />
          <path d="M142 138 L152 78 L168 78 L178 138 Z" fill="#c084fc" opacity="0.82" />
          <path d="M204 138 L212 96 L228 96 L236 138 Z" fill="#f59e0b" opacity="0.85" />
          <circle cx="160" cy="54" r="10" fill="#7dfce0" opacity="0.55" />
        </svg>
      );

    case 'catacombs':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="ct-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1826" />
              <stop offset="65%" stopColor="#112b3c" />
              <stop offset="100%" stopColor="#07121c" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#ct-bg)" />
          <path d="M40 165 Q160 22 280 165" fill="none" stroke="#2c4f63" strokeWidth="8" />
          <rect x="0" y="150" width="320" height="50" fill="#0d3b4d" opacity="0.7" />
          <polygon points="160,74 176,106 160,126 144,106" fill="#5fffe0" />
          <ellipse cx="160" cy="158" rx="68" ry="10" fill="none" stroke="#66ecff" strokeWidth="2" opacity="0.7" />
        </svg>
      );

    case 'storm_belfry':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sb-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#191638" />
              <stop offset="100%" stopColor="#0b0c18" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#sb-bg)" />
          <polyline points="215,12 188,62 206,64 174,122" fill="none" stroke="#b3d4ff" strokeWidth="3" />
          <rect x="0" y="32" width="320" height="10" fill="#29243d" />
          <path d="M76 42 L102 42 L114 112 L64 112 Z" fill="#8b7ab8" />
          <path d="M138 42 L182 42 L198 128 L122 128 Z" fill="#b79df0" />
          <path d="M218 42 L244 42 L256 112 L206 112 Z" fill="#7a68a6" />
        </svg>
      );

    case 'obsidian_mirrors':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="om-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#140c24" />
              <stop offset="100%" stopColor="#090c14" />
            </linearGradient>
          </defs>
          <rect width="320" height="200" fill="url(#om-bg)" />
          <rect x="28" y="26" width="52" height="138" fill="#181c2e" stroke="#c084fc" strokeWidth="3" />
          <rect x="240" y="26" width="52" height="138" fill="#181c2e" stroke="#c084fc" strokeWidth="3" />
          <rect x="124" y="38" width="72" height="124" fill="#101322" stroke="#66ecff" strokeWidth="3" />
          <line x1="54" y1="88" x2="160" y2="128" stroke="#e879f9" strokeWidth="3" />
          <line x1="160" y1="128" x2="266" y2="88" stroke="#66ecff" strokeWidth="3" />
        </svg>
      );

    case 'astral_sanctum':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="as-bg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="#261b4d" />
              <stop offset="100%" stopColor="#070a16" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#as-bg)" />
          <circle cx="160" cy="100" r="64" fill="none" stroke="#d4a259" strokeWidth="3" />
          <circle cx="160" cy="100" r="42" fill="none" stroke="#c084fc" strokeWidth="2" strokeDasharray="6 5" />
          <polygon points="160,52 174,88 212,100 174,112 160,148 146,112 108,100 146,88" fill="#f3cf85" opacity="0.85" />
        </svg>
      );

    case 'shadow_vault':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="sv-bg" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#2e2114" />
              <stop offset="100%" stopColor="#090a0f" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#sv-bg)" />
          <rect x="92" y="26" width="136" height="154" rx="8" fill="#141620" stroke="#d4a259" strokeWidth="4" />
          <circle cx="160" cy="102" r="36" fill="none" stroke="#e5b86e" strokeWidth="4" />
          <line x1="124" y1="102" x2="196" y2="102" stroke="#d4a259" strokeWidth="3" />
          <line x1="160" y1="66" x2="160" y2="138" stroke="#d4a259" strokeWidth="3" />
          <circle cx="52" cy="84" r="10" fill="#ffad42" opacity="0.8" />
          <circle cx="268" cy="84" r="10" fill="#ffad42" opacity="0.8" />
        </svg>
      );

    case 'midnight_throne':
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="mt-bg" cx="50%" cy="42%" r="68%">
              <stop offset="0%" stopColor="#422a5e" />
              <stop offset="55%" stopColor="#1b1530" />
              <stop offset="100%" stopColor="#060710" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#mt-bg)" />
          <ellipse cx="160" cy="96" rx="108" ry="30" fill="none" stroke="#f3cf85" strokeWidth="2.5" />
          <ellipse cx="160" cy="96" rx="70" ry="20" fill="none" stroke="#c084fc" strokeWidth="2" />
          <polygon points="160,26 178,76 160,96 142,76" fill="#ffd97d" />
          <rect x="130" y="114" width="60" height="68" fill="#181226" stroke="#d4a259" strokeWidth="3" />
          <circle cx="160" cy="96" r="14" fill="#fff0b8" />
        </svg>
      );

    case 'observatory':
    default:
      return (
        <svg viewBox="0 0 320 200" className={`h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
          <defs>
            <radialGradient id="o-bg" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#1a2f52" />
              <stop offset="100%" stopColor="#070c17" />
            </radialGradient>
          </defs>
          <rect width="320" height="200" fill="url(#o-bg)" />
          <circle cx="48" cy="36" r="1.5" fill="#fff4cf" />
          <circle cx="96" cy="24" r="1.2" fill="#9ed8ff" />
          <circle cx="220" cy="30" r="1.6" fill="#fff4cf" />
          <circle cx="272" cy="48" r="1.3" fill="#9ed8ff" />
          <circle cx="188" cy="18" r="1.2" fill="#fff" />
          <ellipse cx="160" cy="108" rx="92" ry="26" fill="none" stroke="#d4a448" strokeWidth="2" />
          <ellipse cx="160" cy="108" rx="60" ry="18" fill="none" stroke="#e6ba63" strokeWidth="2" />
          <ellipse cx="160" cy="108" rx="32" ry="10" fill="none" stroke="#f5d285" strokeWidth="2" />
          <circle cx="160" cy="108" r="14" fill="#ffd97d" />
          <circle cx="220" cy="108" r="6" fill="#7be4ff" />
          <circle cx="110" cy="118" r="5" fill="#f0b65e" />
          <path d="M10 198 Q160 -12 310 198" fill="none" stroke="#8a6830" strokeWidth="3" opacity="0.6" />
        </svg>
      );
  }
};
