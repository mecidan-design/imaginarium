import React from 'react'

/* ─────────────────────────────────────────
   ORIGINAL CREATURES
───────────────────────────────────────── */

export function PillBug({ className = '', size = 64, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg
      width={size} height={size * 0.7} viewBox="0 0 90 63"
      fill="none" xmlns="http://www.w3.org/2000/svg"
      className={className} style={style} aria-hidden="true"
    >
      <ellipse cx="15" cy="35" rx="14" ry="18" fill="#D97706" opacity="0.7"/>
      <ellipse cx="30" cy="30" rx="14" ry="20" fill="#F59E0B" opacity="0.8"/>
      <ellipse cx="45" cy="28" rx="14" ry="21" fill="#FBBF24" opacity="0.85"/>
      <ellipse cx="60" cy="30" rx="14" ry="20" fill="#F59E0B" opacity="0.8"/>
      <ellipse cx="75" cy="35" rx="14" ry="18" fill="#D97706" opacity="0.7"/>
      <circle cx="82" cy="28" r="11" fill="#92400E" opacity="0.8"/>
      <circle cx="85" cy="24" r="3" fill="white"/>
      <circle cx="86" cy="24" r="1.5" fill="#1A0E06"/>
      <line x1="82" y1="18" x2="88" y2="8" stroke="#92400E" strokeWidth="2" strokeLinecap="round"/>
      <line x1="80" y1="18" x2="84" y2="7" stroke="#92400E" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="88" cy="7" r="2" fill="#92400E"/>
      <circle cx="84" cy="6" r="2" fill="#92400E"/>
      {[15, 30, 45, 60].map((x, i) => (
        <g key={i}>
          <line x1={x + 2} y1="50" x2={x - 4} y2="60" stroke="#92400E" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
          <line x1={x - 2} y1="50" x2={x + 6} y2="60" stroke="#92400E" strokeWidth="2" strokeLinecap="round" opacity="0.7"/>
        </g>
      ))}
    </svg>
  )
}

export function WobblyStar({ className = '', color = '#F59E0B', style }: { className?: string; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      <path d="M16 2 L19 11 L29 11 L21 17 L24 27 L16 21 L8 27 L11 17 L3 11 L13 11 Z" fill={color} opacity="0.8"/>
    </svg>
  )
}

export function Cog({ className = '', size = 40, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      <circle cx="20" cy="20" r="6" fill="#92400E" opacity="0.25"/>
      <path d="M20 4 L22 8 L26 6 L26 10 L30 10 L28 14 L32 16 L30 20 L32 24 L28 26 L30 30 L26 30 L26 34 L22 32 L20 36 L18 32 L14 34 L14 30 L10 30 L12 26 L8 24 L10 20 L8 16 L12 14 L10 10 L14 10 L14 6 L18 8 Z" fill="#D97706" opacity="0.3"/>
      <circle cx="20" cy="20" r="4" fill="none" stroke="#92400E" strokeWidth="2" opacity="0.3"/>
    </svg>
  )
}

export function Sparkle({ className = '', color = '#F59E0B', style }: { className?: string; color?: string; style?: React.CSSProperties }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      <path d="M12 2 L13 10 L20 8 L14 13 L18 20 L12 15 L6 20 L10 13 L4 8 L11 10 Z" fill={color} opacity="0.9"/>
    </svg>
  )
}

export function BlobDecor({ className = '', color = 'rgba(245,158,11,0.12)' }: { className?: string; color?: string }) {
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <path d="M40,80 C60,20 140,20 160,80 C180,140 140,180 100,180 C60,180 20,140 40,80 Z" fill={color}/>
    </svg>
  )
}

/* ─────────────────────────────────────────
   FANTASTIC WHIMSICAL CREATURES
───────────────────────────────────────── */

/* Winged Pill Bug — rolly polly with fairy wings */
export function WingedPillBug({ className = '', size = 110, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size * 0.88} viewBox="0 0 120 106" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      {/* Left fairy wing */}
      <ellipse cx="36" cy="30" rx="28" ry="13" fill="rgba(167,243,208,0.55)" stroke="#6EE7B7" strokeWidth="1.5" transform="rotate(-28 36 30)"/>
      <line x1="36" y1="42" x2="16" y2="16" stroke="#6EE7B7" strokeWidth="0.8" opacity="0.5"/>
      <line x1="36" y1="42" x2="30" y2="10" stroke="#6EE7B7" strokeWidth="0.8" opacity="0.4"/>
      {/* Right fairy wing */}
      <ellipse cx="74" cy="30" rx="28" ry="13" fill="rgba(167,243,208,0.55)" stroke="#6EE7B7" strokeWidth="1.5" transform="rotate(28 74 30)"/>
      <line x1="74" y1="42" x2="94" y2="16" stroke="#6EE7B7" strokeWidth="0.8" opacity="0.5"/>
      <line x1="74" y1="42" x2="80" y2="10" stroke="#6EE7B7" strokeWidth="0.8" opacity="0.4"/>
      {/* Body segments */}
      <ellipse cx="20" cy="70" rx="14" ry="17" fill="#D97706" opacity="0.82"/>
      <ellipse cx="40" cy="64" rx="15" ry="19" fill="#F59E0B" opacity="0.88"/>
      <ellipse cx="62" cy="61" rx="16" ry="21" fill="#FBBF24" opacity="0.92"/>
      <ellipse cx="84" cy="64" rx="15" ry="19" fill="#F59E0B" opacity="0.88"/>
      {/* Segment shine */}
      <ellipse cx="62" cy="55" rx="7" ry="4" fill="white" opacity="0.18"/>
      {/* Head */}
      <circle cx="102" cy="64" r="14" fill="#92400E" opacity="0.88"/>
      <circle cx="102" cy="58" rx="7" ry="5" fill="white" opacity="0.1"/>
      {/* Eyes */}
      <circle cx="106" cy="59" r="4.5" fill="white"/>
      <circle cx="107" cy="59" r="2.5" fill="#1A0E06"/>
      <circle cx="106" cy="58" r="1" fill="white" opacity="0.75"/>
      {/* Smile */}
      <path d="M 99 68 Q 103 72 107 68" stroke="#FDE68A" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.6"/>
      {/* Antennae */}
      <path d="M 96 51 Q 100 37 106 30" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M 100 50 Q 105 36 108 32" stroke="#92400E" strokeWidth="2" fill="none" strokeLinecap="round"/>
      <circle cx="106" cy="29" r="3" fill="#D97706"/>
      <circle cx="108" cy="31" r="3" fill="#D97706"/>
      {/* Legs */}
      {[24, 44, 66, 88].map((x, i) => (
        <g key={i}>
          <line x1={x - 3} y1="84" x2={x - 9} y2="98" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
          <line x1={x + 5} y1="83" x2={x + 11} y2="98" stroke="#92400E" strokeWidth="1.5" strokeLinecap="round" opacity="0.6"/>
        </g>
      ))}
    </svg>
  )
}

/* Tiny Dragon — plump, friendly, slightly eccentric */
export function TinyDragon({ className = '', size = 100, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size * 0.92} viewBox="0 0 100 92" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      {/* Left wing */}
      <path d="M 28 50 C 8 22 -2 32 14 52" fill="rgba(253,186,116,0.6)" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M 28 50 L 5 28" stroke="#D97706" strokeWidth="0.8" opacity="0.45"/>
      <path d="M 28 50 L 10 40" stroke="#D97706" strokeWidth="0.8" opacity="0.35"/>
      {/* Right wing */}
      <path d="M 58 50 C 78 22 90 32 74 52" fill="rgba(253,186,116,0.6)" stroke="#D97706" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M 58 50 L 82 28" stroke="#D97706" strokeWidth="0.8" opacity="0.45"/>
      <path d="M 58 50 L 78 40" stroke="#D97706" strokeWidth="0.8" opacity="0.35"/>
      {/* Body */}
      <ellipse cx="43" cy="65" rx="23" ry="19" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5"/>
      {/* Belly */}
      <ellipse cx="43" cy="68" rx="14" ry="12" fill="#FDE68A" opacity="0.75"/>
      {/* Back spines */}
      <polygon points="34,46 37,39 40,46" fill="#E8640A" opacity="0.8"/>
      <polygon points="42,44 45,37 48,44" fill="#E8640A" opacity="0.8"/>
      <polygon points="50,45 53,38 56,45" fill="#E8640A" opacity="0.8"/>
      {/* Neck */}
      <ellipse cx="62" cy="54" rx="11" ry="9" fill="#FBBF24" stroke="#D97706" strokeWidth="1.5"/>
      {/* Head */}
      <ellipse cx="74" cy="46" rx="15" ry="13" fill="#F59E0B" stroke="#D97706" strokeWidth="1.5"/>
      {/* Head shine */}
      <ellipse cx="70" cy="41" rx="5" ry="3" fill="white" opacity="0.18"/>
      {/* Snout */}
      <ellipse cx="85" cy="49" rx="7" ry="5" fill="#FDE68A" stroke="#D97706" strokeWidth="1"/>
      {/* Nostril */}
      <circle cx="86" cy="50" r="1.5" fill="#D97706" opacity="0.55"/>
      {/* Eye */}
      <circle cx="72" cy="41" r="4.5" fill="white"/>
      <circle cx="73" cy="41" r="3" fill="#1A0E06"/>
      <circle cx="71.5" cy="40" r="1" fill="white" opacity="0.8"/>
      {/* Tail */}
      <path d="M 20 76 C 6 78 2 87 9 90" stroke="#D97706" strokeWidth="3" strokeLinecap="round" fill="none"/>
      <polygon points="9,90 4,85 10,83" fill="#D97706"/>
      {/* Tiny flame */}
      <ellipse cx="94" cy="46" rx="5.5" ry="3.5" fill="#E8640A" opacity="0.85" transform="rotate(20 94 46)"/>
      <ellipse cx="97" cy="44" rx="3.5" ry="2.5" fill="#FCD34D" opacity="0.9" transform="rotate(15 97 44)"/>
    </svg>
  )
}

/* Wobbly Owl — round storybook owl with enormous eyes */
export function WobblyOwl({ className = '', size = 75, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size * 1.12} viewBox="0 0 72 80" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      {/* Wings */}
      <ellipse cx="11" cy="58" rx="11" ry="19" fill="#B45309" opacity="0.82" transform="rotate(-12 11 58)"/>
      <ellipse cx="61" cy="58" rx="11" ry="19" fill="#B45309" opacity="0.82" transform="rotate(12 61 58)"/>
      {/* Body */}
      <ellipse cx="36" cy="60" rx="24" ry="22" fill="#D97706" stroke="#92400E" strokeWidth="1.5"/>
      {/* Belly */}
      <ellipse cx="36" cy="63" rx="15" ry="15" fill="#FDE68A" opacity="0.72"/>
      {/* Head */}
      <circle cx="36" cy="30" r="22" fill="#F59E0B" stroke="#92400E" strokeWidth="1.5"/>
      {/* Head shine */}
      <ellipse cx="30" cy="21" rx="7" ry="4" fill="white" opacity="0.15"/>
      {/* Ear tufts */}
      <polygon points="20,12 15,2 26,11" fill="#92400E"/>
      <polygon points="52,12 57,2 46,11" fill="#92400E"/>
      {/* Facial disc */}
      <ellipse cx="36" cy="30" rx="17" ry="15" fill="#FDE68A" opacity="0.5"/>
      {/* Left eye */}
      <circle cx="24" cy="28" r="9" fill="white" stroke="#92400E" strokeWidth="1.5"/>
      <circle cx="24" cy="28" r="6" fill="#F59E0B"/>
      <circle cx="24" cy="28" r="3.5" fill="#1A0E06"/>
      <circle cx="22" cy="26" r="1.3" fill="white" opacity="0.85"/>
      {/* Right eye */}
      <circle cx="48" cy="28" r="9" fill="white" stroke="#92400E" strokeWidth="1.5"/>
      <circle cx="48" cy="28" r="6" fill="#F59E0B"/>
      <circle cx="48" cy="28" r="3.5" fill="#1A0E06"/>
      <circle cx="46" cy="26" r="1.3" fill="white" opacity="0.85"/>
      {/* Beak */}
      <polygon points="36,35 31,43 41,43" fill="#E8640A" stroke="#D97706" strokeWidth="0.75"/>
      {/* Feet */}
      <path d="M 26 80 L 22 75 M 26 80 L 26 75 M 26 80 L 30 75" stroke="#92400E" strokeWidth="2" strokeLinecap="round"/>
      <path d="M 46 80 L 42 75 M 46 80 L 46 75 M 46 80 L 50 75" stroke="#92400E" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  )
}

/* Flying Fish — fish with bird wings, sky-blue */
export function FlyingFish({ className = '', size = 95, style }: { className?: string; size?: number; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size * 0.68} viewBox="0 0 100 68" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} style={style} aria-hidden="true">
      {/* Tail fin */}
      <path d="M 18 34 L 4 20 L 4 48 Z" fill="#0284C7" stroke="#0369A1" strokeWidth="1" opacity="0.88"/>
      {/* Body */}
      <ellipse cx="52" cy="34" rx="34" ry="20" fill="#38BDF8" stroke="#0284C7" strokeWidth="1.5"/>
      {/* Belly shine */}
      <ellipse cx="52" cy="37" rx="22" ry="12" fill="#BAE6FD" opacity="0.55"/>
      {/* Top wing */}
      <path d="M 30 18 Q 42 -4 72 13 Q 57 18 34 21 Z" fill="rgba(186,230,253,0.72)" stroke="#7DD3FC" strokeWidth="1.5"/>
      <path d="M 34 21 L 52 4" stroke="#7DD3FC" strokeWidth="0.8" opacity="0.5"/>
      <path d="M 34 21 L 65 8" stroke="#7DD3FC" strokeWidth="0.8" opacity="0.4"/>
      {/* Bottom wing */}
      <path d="M 30 50 Q 42 72 72 55 Q 57 50 34 47 Z" fill="rgba(186,230,253,0.72)" stroke="#7DD3FC" strokeWidth="1.5"/>
      <path d="M 34 47 L 52 64" stroke="#7DD3FC" strokeWidth="0.8" opacity="0.5"/>
      {/* Dorsal fin */}
      <path d="M 55 14 Q 64 4 70 14" stroke="#0284C7" strokeWidth="1.5" fill="#38BDF8" opacity="0.8"/>
      {/* Scales */}
      <path d="M 52 24 Q 58 30 52 36" stroke="#0369A1" strokeWidth="1" fill="none" opacity="0.35"/>
      <path d="M 40 26 Q 46 32 40 38" stroke="#0369A1" strokeWidth="1" fill="none" opacity="0.35"/>
      {/* Eye */}
      <circle cx="74" cy="28" r="6" fill="white"/>
      <circle cx="75" cy="28" r="4" fill="#0C4A6E"/>
      <circle cx="73" cy="27" r="1.4" fill="white" opacity="0.85"/>
      {/* Smile */}
      <path d="M 73 35 Q 78 38 82 35" stroke="#0369A1" strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.45"/>
    </svg>
  )
}

/* ─────────────────────────────────────────
   BACKGROUND DOODLES  — used in Layout
───────────────────────────────────────── */
export function BackgroundDoodles({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {/* Top-left — winged pill bug floating down */}
      <div className="animate-float" style={{ position: 'absolute', top: '1%', left: '-18px', opacity: 0.13 }}>
        <WingedPillBug size={88} />
      </div>

      {/* Top-right — tiny dragon drifting */}
      <div className="animate-bob" style={{ position: 'absolute', top: '4%', right: '-16px', opacity: 0.12 }}>
        <TinyDragon size={78} style={{ transform: 'scaleX(-1)' }} />
      </div>

      {/* Mid-left — flying fish gliding */}
      <div className="animate-drift" style={{ position: 'absolute', top: '36%', left: '-20px', opacity: 0.10 }}>
        <FlyingFish size={76} />
      </div>

      {/* Lower-right — wobbly owl */}
      <div className="animate-float-slow" style={{ position: 'absolute', bottom: '20%', right: '-12px', opacity: 0.11, animationDelay: '1.2s' }}>
        <WobblyOwl size={68} style={{ transform: 'scaleX(-1)' }} />
      </div>

      {/* Mid-right — another winged pill bug, tiny */}
      <div className="animate-bob" style={{ position: 'absolute', top: '62%', right: '-10px', opacity: 0.09, animationDelay: '2s' }}>
        <WingedPillBug size={56} />
      </div>

      {/* Cog top-right area */}
      <div className="animate-spin-slow" style={{ position: 'absolute', top: '18%', right: '6%', opacity: 0.08 }}>
        <Cog size={38} />
      </div>
      <div style={{ position: 'absolute', bottom: '38%', left: '5%', opacity: 0.07 }}>
        <Cog size={28} />
      </div>

      {/* Stars */}
      <div className="animate-wiggle" style={{ position: 'absolute', top: '28%', right: '9%', opacity: 0.11 }}>
        <WobblyStar color="#F59E0B" />
      </div>
      <div style={{ position: 'absolute', bottom: '14%', left: '9%', opacity: 0.09 }}>
        <WobblyStar color="#E8640A" />
      </div>
      <div style={{ position: 'absolute', top: '52%', right: '7%', opacity: 0.09 }}>
        <WobblyStar color="#7C3AED" />
      </div>

      {/* Sparkles */}
      <div style={{ position: 'absolute', top: '45%', left: '4%', opacity: 0.11 }}>
        <Sparkle color="#F59E0B" />
      </div>
      <div style={{ position: 'absolute', bottom: '28%', right: '5%', opacity: 0.10 }}>
        <Sparkle color="#E8640A" />
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────
   MACHINE ILLUSTRATION  — Home screen hero
───────────────────────────────────────── */
export function ImaginariumMachine({ className = '' }: { className?: string }) {
  return (
    <svg width="280" height="220" viewBox="0 0 280 220" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
      <rect x="40" y="60" width="200" height="130" rx="20" fill="#F5E5CC" stroke="#D97706" strokeWidth="3"/>
      <rect x="50" y="70" width="180" height="110" rx="14" fill="#FFF7EC" stroke="#EDCFA0" strokeWidth="1.5"/>
      <rect x="65" y="80" width="110" height="75" rx="10" fill="#2D1A0E" stroke="#92400E" strokeWidth="2"/>
      <rect x="70" y="85" width="100" height="65" rx="7" fill="#1A0E06"/>
      <rect x="78" y="93" width="32" height="45" rx="5" fill="#F59E0B" opacity="0.7"/>
      <rect x="116" y="93" width="32" height="45" rx="5" fill="#7C3AED" opacity="0.7"/>
      <circle cx="87" cy="102" r="3" fill="white" opacity="0.6"/>
      <circle cx="130" cy="115" r="2" fill="white" opacity="0.5"/>
      <circle cx="210" cy="95" r="12" fill="#E8640A" stroke="#C9540A" strokeWidth="2"/>
      <circle cx="210" cy="95" r="6" fill="#FF8C42"/>
      <circle cx="210" cy="125" r="8" fill="#5C9E5F" stroke="#4A8D4D" strokeWidth="2"/>
      <circle cx="210" cy="145" r="8" fill="#0EA5E9" stroke="#0284C7" strokeWidth="2"/>
      <rect x="75" y="163" width="90" height="12" rx="6" fill="#2D1A0E" stroke="#92400E" strokeWidth="1.5"/>
      <rect x="95" y="155" width="50" height="35" rx="6" fill="white" stroke="#D97706" strokeWidth="2" transform="rotate(-5 95 170)"/>
      <rect x="98" y="158" width="44" height="8" rx="3" fill="#F59E0B" opacity="0.5" transform="rotate(-5 98 162)"/>
      <path d="M100 60 L90 30 L190 30 L180 60 Z" fill="#F5E5CC" stroke="#D97706" strokeWidth="2.5"/>
      <rect x="115" y="20" width="50" height="16" rx="8" fill="#E8640A"/>
      <text x="140" y="32" textAnchor="middle" fontFamily="Fredoka One, cursive" fontSize="8" fill="white">CARDS IN</text>
      <g opacity="0.6" transform="translate(35,50) rotate(20)">
        <circle cx="10" cy="10" r="8" fill="none" stroke="#D97706" strokeWidth="2.5"/>
        <circle cx="10" cy="10" r="3" fill="#D97706"/>
        <line x1="10" y1="1" x2="10" y2="19" stroke="#D97706" strokeWidth="2"/>
        <line x1="1" y1="10" x2="19" y2="10" stroke="#D97706" strokeWidth="2"/>
        <line x1="4" y1="4" x2="16" y2="16" stroke="#D97706" strokeWidth="2"/>
        <line x1="16" y1="4" x2="4" y2="16" stroke="#D97706" strokeWidth="2"/>
      </g>
      <g opacity="0.4" transform="translate(232,48) rotate(-15)">
        <circle cx="10" cy="10" r="7" fill="none" stroke="#D97706" strokeWidth="2"/>
        <circle cx="10" cy="10" r="3" fill="#D97706"/>
        <line x1="10" y1="2" x2="10" y2="18" stroke="#D97706" strokeWidth="1.5"/>
        <line x1="2" y1="10" x2="18" y2="10" stroke="#D97706" strokeWidth="1.5"/>
      </g>
      <text x="25" y="110" fontSize="16" opacity="0.5">✨</text>
      <text x="248" y="80" fontSize="14" opacity="0.4">⭐</text>
      <text x="20" y="160" fontSize="12" opacity="0.35">💫</text>
      <text x="255" y="155" fontSize="18" opacity="0.45">✨</text>
    </svg>
  )
}

/* ─────────────────────────────────────────
   SECTION DIVIDER  — whimsical ruled line
───────────────────────────────────────── */
export function WhimsyDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 py-1 ${className}`} aria-hidden="true">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-paper-300 to-transparent" />
      <span className="text-paper-300 text-sm select-none">✦</span>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-paper-300 to-transparent" />
    </div>
  )
}
