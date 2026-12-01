'use client'

import { useState, useTransition, useEffect } from 'react'
import { saveOnboarding } from './actions'

const LCK_TEAMS = [
  { short: 'T1',  full: 'T1' },
  { short: 'GEN', full: 'Gen.G' },
  { short: 'KT',  full: 'KT Rolster' },
  { short: 'DRX', full: 'DRX' },
  { short: 'NS',  full: 'Nongshim RedForce' },
  { short: 'HLE', full: 'Hanwha Life Esports' },
  { short: 'LSB', full: 'Liiv SANDBOX' },
  { short: 'BNK', full: 'BNK FearX' },
  { short: 'BRN', full: 'OK BRION' },
  { short: 'DK',  full: 'Dplus KIA' },
]

type Player = {
  id: string
  team: string
  teamShort: string
  photo: string | null
  role: string
}

const ROLE_ORDER: Record<string, number> = { Top: 0, Jungle: 1, Mid: 2, Bot: 3, Support: 4 }

export default function OnboardingPage() {
  const [isPending, startTransition] = useTransition()
  const [selectedTeams, setSelectedTeams] = useState<string[]>([])
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([])
  const [step, setStep] = useState<'teams' | 'players'>('teams')
  const [players, setPlayers] = useState<Player[]>([])
  const [loadingPlayers, setLoadingPlayers] = useState(false)

  // 선수 데이터 불러오기
  useEffect(() => {
    setLoadingPlayers(true)
    fetch('/api/lck-players')
      .then(r => r.json())
      .then((data: Player[]) => setPlayers(data))
      .catch(() => setPlayers([]))
      .finally(() => setLoadingPlayers(false))
  }, [])

  // 선택된 팀의 선수만 필터링
  const filteredPlayers = selectedTeams.length > 0
    ? players
        .filter(p => selectedTeams.includes(p.team))
        .sort((a, b) => (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9))
    : players.sort((a, b) => (ROLE_ORDER[a.role] ?? 9) - (ROLE_ORDER[b.role] ?? 9))

  function toggleTeam(full: string) {
    setSelectedTeams(prev =>
      prev.includes(full) ? prev.filter(t => t !== full) : [...prev, full]
    )
  }

  function togglePlayer(id: string) {
    setSelectedPlayers(prev =>
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  function handleSubmit() {
    const formData = new FormData()
    selectedTeams.forEach(t => formData.append('favorite_teams', t))
    selectedPlayers.forEach(p => formData.append('favorite_players', p))
    startTransition(() => saveOnboarding(formData))
  }

  return (
    <div style={{ minHeight: '100dvh', padding: '60px 20px 40px' }}>
      {/* 헤더 */}
      <div className="mb-6">
        <span className="font-unbounded font-black" style={{ fontSize: 10, letterSpacing: '.14em', color: '#C9C3F5', display: 'block', marginBottom: 10 }}>
          FANLOG SETUP
        </span>
        <h1 className="font-unbounded font-black text-white" style={{ fontSize: 20, lineHeight: 1.3 }}>
          {step === 'teams' ? '응원하는\n팀을 선택하세요' : '좋아하는\n선수를 선택하세요'}
        </h1>
        <p className="font-noto" style={{ fontSize: 12, color: '#B9B2F5', marginTop: 8 }}>
          {step === 'teams'
            ? '중복 선택 가능 · 마이페이지에서 언제든 변경 가능'
            : selectedTeams.length > 0
              ? `${selectedTeams.map(t => LCK_TEAMS.find(x => x.full === t)?.short).join(', ')} 선수만 표시 중`
              : '모든 팀 선수 표시 중'}
        </p>
      </div>

      {/* 스텝 바 */}
      <div className="flex gap-2 mb-8">
        {(['teams', 'players'] as const).map(s => (
          <div key={s} style={{
            height: 3, flex: 1,
            background: s === 'teams' || step === 'players' ? '#C9C3F5' : 'rgba(255,255,255,.18)',
            transition: 'background .3s',
          }} />
        ))}
      </div>

      {step === 'teams' ? (
        <>
          <div className="grid grid-cols-5 gap-2 mb-8">
            {LCK_TEAMS.map(({ short, full }) => {
              const selected = selectedTeams.includes(full)
              return (
                <button key={full} type="button" onClick={() => toggleTeam(full)}
                  className="font-unbounded font-black flex flex-col items-center justify-center gap-1"
                  style={{
                    height: 56, fontSize: 10, letterSpacing: '.04em',
                    background: selected ? '#C9C3F5' : 'rgba(255,255,255,.07)',
                    color: selected ? '#1A1438' : '#FFFFFF',
                    border: selected ? 'none' : '1px solid rgba(255,255,255,.18)',
                  }}
                >
                  <span>{short}</span>
                  {selected && <span style={{ fontSize: 9, opacity: .6 }}>✓</span>}
                </button>
              )
            })}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('players')}
              className="font-noto"
              style={{ flex: 1, height: 52, border: '1px solid rgba(255,255,255,.2)', color: 'rgba(255,255,255,.35)', fontSize: 13 }}
            >건너뛰기</button>
            <button type="button" onClick={() => setStep('players')}
              className="font-unbounded font-black"
              style={{ flex: 2, height: 52, background: '#FFFFFF', color: '#0B0B0F', fontSize: 12, letterSpacing: '.08em' }}
            >NEXT →</button>
          </div>
        </>
      ) : (
        <>
          {loadingPlayers ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-5 h-5 border border-white/30 border-t-white rounded-full animate-spin" />
            </div>
          ) : filteredPlayers.length === 0 ? (
            <p className="font-noto text-center py-16" style={{ fontSize: 13, color: '#B9B2F5' }}>
              선수 데이터를 불러올 수 없어요
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-3 mb-8">
              {filteredPlayers.map(player => {
                const selected = selectedPlayers.includes(player.id)
                return (
                  <button key={player.id} type="button" onClick={() => togglePlayer(player.id)}
                    className="flex flex-col items-center gap-2"
                    style={{
                      padding: '12px 6px 10px',
                      background: selected ? 'rgba(201,195,245,.18)' : 'rgba(255,255,255,.05)',
                      border: selected ? '1.5px solid #C9C3F5' : '1px solid rgba(255,255,255,.12)',
                    }}
                  >
                    {/* 선수 사진 */}
                    <div style={{
                      width: 56, height: 56,
                      overflow: 'hidden',
                      background: 'rgba(255,255,255,.1)',
                      position: 'relative',
                    }}>
                      {player.photo ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={player.photo}
                          alt={player.id}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-unbounded font-black"
                          style={{ fontSize: 14, color: 'rgba(255,255,255,.3)' }}>
                          ?
                        </div>
                      )}
                      {selected && (
                        <div className="absolute inset-0 flex items-center justify-center"
                          style={{ background: 'rgba(201,195,245,.5)' }}>
                          <span style={{ fontSize: 20, color: '#1A1438' }}>✓</span>
                        </div>
                      )}
                    </div>

                    {/* 선수명 */}
                    <span className="font-unbounded font-black"
                      style={{ fontSize: 9, letterSpacing: '.04em', color: selected ? '#C9C3F5' : '#FFFFFF', textAlign: 'center', lineHeight: 1.3 }}>
                      {player.id}
                    </span>
                    <span className="font-noto" style={{ fontSize: 8, color: '#B9B2F5' }}>
                      {player.role}
                    </span>
                  </button>
                )
              })}
            </div>
          )}

          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('teams')}
              className="font-unbounded font-black"
              style={{ width: 52, height: 52, border: '1px solid rgba(255,255,255,.25)', color: 'rgba(255,255,255,.5)', fontSize: 16 }}
            >←</button>
            <button type="button" onClick={handleSubmit} disabled={isPending}
              className="font-unbounded font-black flex-1"
              style={{ height: 52, background: '#FFFFFF', color: '#0B0B0F', fontSize: 12, letterSpacing: '.08em', opacity: isPending ? .5 : 1 }}
            >{isPending ? 'SAVING...' : 'START FANLOG'}</button>
          </div>
        </>
      )}
    </div>
  )
}
