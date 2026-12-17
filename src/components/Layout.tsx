import React, { ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { BackgroundDoodles } from './Decorations'

const NAV_ITEMS = [
  { path: '/',        emoji: '🏠', label: 'Home'    },
  { path: '/modes',   emoji: '🎲', label: 'Play'    },
  { path: '/library', emoji: '📚', label: 'Cards'   },
  { path: '/rules',   emoji: '📜', label: 'Rules'   },
  { path: '/teacher', emoji: '🍎', label: 'Teacher' },
]

interface LayoutProps {
  children: ReactNode
  hideNav?: boolean
  className?: string
}

export function Layout({ children, hideNav = false, className = '' }: LayoutProps) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <div className={`min-h-screen bg-paper flex flex-col relative overflow-hidden ${className}`}>
      <BackgroundDoodles />

      <main className={`relative z-10 flex-1 flex flex-col ${hideNav ? '' : 'pb-[5.5rem]'}`}>
        {children}
      </main>

      {!hideNav && (
        <nav className="nav-bar flex-col gap-0 pt-1" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 4px) + 4px)' }}>
          {/* Footer credit line */}
          <p
            className="w-full text-center text-ink-muted/40 font-body leading-none mb-1 px-2 truncate"
            style={{ fontSize: '0.64rem', fontWeight: 700, letterSpacing: '0.02em' }}
          >
            ✦ A Dan M. Mecikovsky creation™ · © 2026 ✦
          </p>
          {/* Nav items */}
          <div className="flex items-center justify-around w-full">
            {NAV_ITEMS.map(item => {
              const isActive = item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <span className="text-xl leading-none">{item.emoji}</span>
                  <span className="text-[0.75rem]">{item.label}</span>
                </button>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}

interface PageHeaderProps {
  title: string
  subtitle?: string
  subtitleClassName?: string
  onBack?: () => void
  right?: ReactNode
}

export function PageHeader({ title, subtitle, subtitleClassName, onBack, right }: PageHeaderProps) {
  return (
    <div className="flex items-center gap-3 px-4 pt-5 pb-3">
      {onBack && (
        <button
          onClick={onBack}
          className="w-10 h-10 rounded-full bg-white border-2 border-paper-200 flex items-center justify-center text-ink hover:bg-paper-100 transition-colors flex-shrink-0 shadow-sm active:scale-95"
          aria-label="Go back"
        >
          ←
        </button>
      )}
      <div className="flex-1 min-w-0">
        <h1 className="font-display text-2xl text-ink leading-tight truncate">{title}</h1>
        {subtitle && (
          <p className={subtitleClassName ?? 'text-sm text-ink-muted mt-0.5 font-body'}>
            {subtitle}
          </p>
        )}
      </div>
      {right && <div className="flex-shrink-0">{right}</div>}
    </div>
  )
}
