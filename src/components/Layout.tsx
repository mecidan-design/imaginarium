import React, { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CEFR_LEVEL_ORDER } from '../config/theme'
import { useGame } from '../context/GameContext'

const NAV_ITEMS = [
  { path: '/', emoji: '🏠', label: 'Home' },
  { path: '/modes', emoji: '🎲', label: 'Modes' },
  { path: '/library', emoji: '🃏', label: 'Deck' },
  { path: '/sessions', emoji: '📖', label: 'Stories' },
  { path: '/rules', emoji: '📜', label: 'Rules' },
  { path: '/teacher', emoji: '🍎', label: 'Teacher' },
]

interface LayoutProps {
  children: ReactNode
  hideNav?: boolean
  wide?: boolean
  className?: string
}

export function Layout({ children, hideNav = false, wide = false, className = '' }: LayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentSession, cefrLevel, setCefrLevel, soundEnabled, toggleSound } = useGame()

  return (
    <div className={`min-h-screen bg-storybook flex flex-col relative ${className}`}>
      {/* Desktop & Tablet Storybook Header */}
      {!hideNav && (
        <header className="sticky top-0 z-40 bg-paper-50/90 backdrop-blur-md border-b border-paper-200/90 shadow-sm">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2">
            {/* Brand mark */}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2 group text-left min-w-0"
            >
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-deck-starter to-machine-orange text-white flex items-center justify-center text-lg shadow-sm group-hover:rotate-6 transition-transform flex-shrink-0">
                ✨
              </span>
              <div className="leading-none min-w-0">
                <p className="text-[0.62rem] font-body font-extrabold uppercase tracking-widest text-machine-orange truncate">
                  Mr TeacherDan&apos;s
                </p>
                <p className="font-display text-base sm:text-lg text-ink truncate">
                  Imaginarium Machine
                </p>
              </div>
            </button>

            {/* Primary Nav (desktop) */}
            <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
              {NAV_ITEMS.map(item => {
                const isActive =
                  item.path === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.path)
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => navigate(item.path)}
                    className={`px-3 py-1.5 rounded-full text-xs font-body font-extrabold flex items-center gap-1.5 transition-all ${
                      isActive
                        ? 'bg-ink text-paper-50 shadow-sm'
                        : 'text-ink-light hover:bg-paper-200/70'
                    }`}
                  >
                    <span>{item.emoji}</span>
                    <span>{item.label}</span>
                  </button>
                )
              })}
              {currentSession && location.pathname !== '/play' && (
                <button
                  type="button"
                  onClick={() => navigate('/play')}
                  className="ml-1 px-3 py-1.5 rounded-full text-xs font-body font-extrabold bg-machine-orange text-white hover:brightness-105 transition-all shadow-sm"
                >
                  ✏️ Resume Table
                </button>
              )}
            </nav>

            {/* Right controls: CEFR Level Pill + Sound Toggle */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <div
                className="inline-flex items-center rounded-full bg-paper-100 border border-paper-300 p-0.5"
                role="group"
                aria-label="English CEFR Level"
                title="Evaluation & feedback English level"
              >
                {CEFR_LEVEL_ORDER.map(lvl => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCefrLevel(lvl)}
                    className={`px-2 py-0.5 rounded-full text-[0.68rem] font-body font-extrabold transition-all ${
                      cefrLevel === lvl
                        ? 'bg-deck-starter text-white shadow-sm'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={toggleSound}
                className="w-8 h-8 rounded-full bg-paper-100 border border-paper-300 flex items-center justify-center text-sm hover:bg-paper-200 transition-colors"
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                title={soundEnabled ? 'Sound effects ON' : 'Sound effects OFF'}
              >
                {soundEnabled ? '🔊' : '🔇'}
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Main Content */}
      <main
        className={`relative z-10 flex-1 flex flex-col w-full mx-auto ${
          wide ? 'max-w-7xl' : 'max-w-5xl'
        } ${hideNav ? '' : 'pb-20 md:pb-6'}`}
      >
        {children}
      </main>

      {/* Permanent Mandatory Signature Footer — always visible on every screen */}
      <footer className={`site-footer ${hideNav ? '' : 'mb-16 md:mb-0'}`}>
        <a
          href="https://mecidan-design.github.io/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Created by Prof. Dan Mecikovsky
        </a>
      </footer>

      {/* Mobile Bottom Navigation */}
      {!hideNav && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-paper-50/95 backdrop-blur-md border-t-2 border-paper-200 px-1.5 py-1.5 flex items-center justify-around shadow-lg"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 4px) + 4px)' }}
          aria-label="Mobile navigation"
        >
          {NAV_ITEMS.slice(0, 5).map(item => {
            const isActive =
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-2xl text-[0.68rem] font-body font-extrabold transition-all ${
                  isActive ? 'bg-ink text-paper-50' : 'text-ink-muted'
                }`}
              >
                <span className="text-base leading-none">{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            )
          })}
          {currentSession && location.pathname !== '/play' && (
            <button
              type="button"
              onClick={() => navigate('/play')}
              className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-2xl text-[0.68rem] font-body font-extrabold bg-machine-orange text-white"
            >
              <span className="text-base leading-none">✏️</span>
              <span>Play</span>
            </button>
          )}
        </nav>
      )}
    </div>
  )
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  onBack?: () => void
  right?: ReactNode
}

export function PageHeader({ title, subtitle, onBack, right }: PageHeaderProps) {
  return (
    <div className="flex items-start sm:items-center justify-between gap-3 px-4 sm:px-6 pt-5 pb-3 flex-wrap">
      <div className="flex items-center gap-3 min-w-0">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-paper-50 border-2 border-paper-200 flex items-center justify-center text-ink hover:bg-paper-100 transition-colors flex-shrink-0 shadow-sm active:scale-95"
            aria-label="Go back"
          >
            ←
          </button>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl text-ink leading-tight truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-ink-muted mt-0.5 font-body leading-snug">{subtitle}</p>
          )}
        </div>
      </div>
      {right && <div className="flex items-center gap-2 flex-wrap">{right}</div>}
    </div>
  )
}
