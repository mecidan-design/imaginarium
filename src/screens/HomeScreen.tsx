import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import {
  ImaginariumMachine, PillBug, WobblyStar, Sparkle, Cog,
  WingedPillBug, TinyDragon, WobblyOwl, FlyingFish,
} from '../components/Decorations'

export function HomeScreen() {
  const navigate = useNavigate()

  return (
    <Layout hideNav={false}>
      <div className="relative flex flex-col items-center min-h-full overflow-hidden px-4 pt-6 pb-2 select-none">

        {/* ── Atmospheric blobs ── */}
        <div className="absolute top-0 left-0 w-56 h-56 rounded-full bg-amber-100 opacity-40 -translate-x-1/2 -translate-y-1/3 pointer-events-none" />
        <div className="absolute top-8 right-0 w-44 h-44 rounded-full bg-teal-100 opacity-25 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-28 left-2 w-36 h-36 rounded-full bg-violet-100 opacity-25 pointer-events-none" />
        <div className="absolute bottom-36 right-2 w-40 h-40 rounded-full bg-emerald-100 opacity-25 pointer-events-none" />

        {/* ── Prominent hero creatures ── */}
        <div className="animate-bob absolute top-10 left-0 pointer-events-none" style={{ opacity: 0.28, animationDelay: '0s' }}>
          <TinyDragon size={82} />
        </div>
        <div className="animate-float absolute top-6 right-0 pointer-events-none" style={{ opacity: 0.26, animationDelay: '0.5s' }}>
          <WobblyOwl size={70} style={{ transform: 'scaleX(-1)' }} />
        </div>
        <div className="animate-drift absolute top-52 left-0 pointer-events-none" style={{ opacity: 0.22, animationDelay: '1s' }}>
          <FlyingFish size={72} />
        </div>
        <div className="animate-float absolute bottom-52 right-0 pointer-events-none" style={{ opacity: 0.25, animationDelay: '0.8s' }}>
          <WingedPillBug size={78} style={{ transform: 'scaleX(-1)' }} />
        </div>

        {/* ── Small decorations ── */}
        <WobblyStar className="absolute top-20 left-8 animate-spin-slow opacity-45" color="#F59E0B" />
        <Sparkle   className="absolute top-28 right-10 animate-float opacity-55" color="#E8640A" />
        <Cog       className="absolute top-4 right-20 animate-spin-slow opacity-25" size={34} />
        <WobblyStar className="absolute bottom-44 right-4 animate-bounce-slow opacity-35" color="#7C3AED" />
        <Sparkle   className="absolute bottom-48 left-8 animate-float opacity-45" color="#5C9E5F" />
        <WobblyStar className="absolute top-44 right-6 opacity-25" color="#E8640A" />

        {/* ── Main content ── */}
        <div className="relative z-10 flex flex-col items-center w-full max-w-sm gap-0">

          {/* Machine illustration */}
          <div className="animate-float drop-shadow-lg">
            <ImaginariumMachine />
          </div>

          {/* Title block */}
          <div className="text-center -mt-1">
            {/* Decorative label */}
            <div className="inline-flex items-center gap-2 bg-machine-orange/10 border border-machine-orange/25 rounded-full px-4 py-1 mb-2">
              <span className="text-machine-orange text-xs font-body font-extrabold uppercase tracking-widest">
                ✦ Mr TeacherDan's ✦
              </span>
            </div>

            <h1 className="font-display leading-none text-ink" style={{ fontSize: 'clamp(2.8rem, 11vw, 3.8rem)' }}>
              Imaginarium
            </h1>
            <h1 className="font-display leading-none -mt-1" style={{ fontSize: 'clamp(2.8rem, 11vw, 3.8rem)', color: '#E8640A' }}>
              Machine
            </h1>

            <p className="font-body text-ink-muted text-sm mt-2 leading-snug">
              A creative storytelling game<br />
              for all English learners
            </p>
          </div>

          {/* CTA buttons */}
          <div className="flex flex-col w-full gap-3 mt-6">
            <button
              onClick={() => navigate('/modes')}
              className="btn-primary w-full text-xl py-4 shadow-warm-lg"
            >
              🎲 Start Playing!
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => navigate('/library')} className="btn-secondary py-3 text-base">
                📚 Cards
              </button>
              <button onClick={() => navigate('/rules')} className="btn-secondary py-3 text-base">
                📜 Rules
              </button>
            </div>

            <button
              onClick={() => navigate('/sessions')}
              className="btn-secondary w-full py-3 text-sm text-ink-muted"
            >
              📂 Saved Stories
            </button>
          </div>

          {/* Pill bug parade */}
          <div className="flex items-end gap-2 mt-5" style={{ opacity: 0.55 }}>
            <PillBug size={48} className="animate-bounce-slow" style={{ animationDelay: '0ms' }} />
            <PillBug size={40} className="animate-bounce-slow" style={{ animationDelay: '180ms' }} />
            <PillBug size={44} className="animate-bounce-slow" style={{ animationDelay: '360ms' }} />
          </div>

        </div>
      </div>
    </Layout>
  )
}
