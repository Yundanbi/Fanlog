'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const tabs = [
  {
    href: '/home',
    label: '홈',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <path strokeLinecap="square" strokeLinejoin="miter" d="M3 12L12 3l9 9" />
        <path strokeLinecap="square" strokeLinejoin="miter" d="M5 10v9h5v-5h4v5h5v-9" />
      </svg>
    ),
  },
  {
    href: '/diary',
    label: '기록',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <rect x="3" y="3" width="18" height="18" strokeLinecap="square" />
        <line x1="3" y1="9" x2="21" y2="9" />
        <line x1="9" y1="9" x2="9" y2="21" />
      </svg>
    ),
  },
  {
    href: '/scan',
    label: 'SCAN',
    icon: (_active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <rect x="3" y="7" width="4" height="10" />
        <rect x="10" y="5" width="2" height="14" />
        <rect x="15" y="7" width="2" height="10" />
        <rect x="20" y="6" width="1" height="12" />
      </svg>
    ),
    isScan: true,
  },
  {
    href: '/stats',
    label: '통계',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <line x1="12" y1="20" x2="12" y2="10" strokeLinecap="square" />
        <line x1="6"  y1="20" x2="6"  y2="4"  strokeLinecap="square" />
        <line x1="18" y1="20" x2="18" y2="14" strokeLinecap="square" />
      </svg>
    ),
  },
  {
    href: '/mypage',
    label: 'MY',
    icon: (active: boolean) => (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
        <circle cx="12" cy="8" r="4" strokeLinecap="square" />
        <path strokeLinecap="square" d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
      </svg>
    ),
  },
]

export default function TabBar() {
  const pathname = usePathname()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around"
      style={{ height: 84, background: '#0B0818', borderTop: '1px solid rgba(255,255,255,.12)' }}
    >
      {tabs.map(({ href, label, icon, isScan }) => {
        const active = pathname === href || (href === '/diary' && pathname.startsWith('/diary'))
        if (isScan) {
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center justify-center gap-0.5"
              style={{ minWidth: 44 }}
            >
              <div
                className="flex items-center justify-center font-unbounded font-black text-[#0B0B0F]"
                style={{
                  width: 56,
                  height: 52,
                  background: '#FFFFFF',
                  color: '#0B0B0F',
                }}
              >
                {icon(false)}
              </div>
              <span
                className="font-unbounded font-black"
                style={{ fontSize: 10, letterSpacing: '.12em', color: '#FFFFFF' }}
              >
                {label}
              </span>
            </Link>
          )
        }
        return (
          <Link
            key={href}
            href={href}
            className="flex flex-col items-center justify-center gap-1 pb-1"
            style={{ minWidth: 44, color: active ? '#C9C3F5' : '#B9B2F5' }}
          >
            {icon(active)}
            <span
              className="font-unbounded font-bold"
              style={{ fontSize: 10, letterSpacing: '.12em' }}
            >
              {label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}
