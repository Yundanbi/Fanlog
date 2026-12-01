'use client'

import { useState, useTransition } from 'react'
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

const LCK_PLAYERS = [
  'Faker', 'Zeus', 'Oner', 'Gumayusi', 'Keria',
  'Chovy', 'Peyz', 'Delight', 'Kiin', 'Lehends',
  'BeryL', 'Aiming', 'Bdd', 'Doran', 'Cuzz',
  'ShowMaker', 'Canyon', 'Ruler', 'Viper', 'Deft',
  'Peanut', 'Zeka', 'Kingen', 'Ucal', 'Life',
  'Effort', 'Dove', 'DnDn', 'Fate', 'Hoya',
  'Morgan', 'Kellin', 'Sylvie', 'Deokdam', 'Peter',
]

export default function OnboardingPage() {
  const [isPending, startTransition] = useTransition()
  const [selectedTeams, setSelectedTeams] = useState<string[]>([])
  const [selectedPlayers, setSelectedPlayers] = useState<string[]>([])
  const [step, setStep] = useState<'teams' | 'players'>('teams')

  function toggleTeam(full: string) {
    setSelectedTeams(prev =>
      prev.includes(full) ? prev.filter(t => t !== full) : [...prev, full]
    )
  }

  function togglePlayer(name: string) {
    setSelectedPlayers(prev =>
      prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]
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
      <div className="mb-8">
        <span className="font-unbounded font-black text-white" style={{ fontSize: 11, letterSpacing: '.12em', color: '#C9C3F5', display: 'block', marginBottom: 10 }}>
          FANLOG SETUP
        </span>
        <h1 className="font-unbounded font-black text-white" style={{ fontSize: 22, lineHeight: 1.2 }}>
          {step === 'teams' ? '응원하는\n팀을 선택하세요' : '좋아하는\n선수를 선택하세요'}
        </h1>
        <p className="font-noto" style={{ fontSize: 13, color: '#B9B2F5', marginTop: 8 }}>
          중복 선택 가능 · 나중에 마이페이지에서 변경 가능
        </p>
      </div>

      {/* 스텝 인디케이터 */}
      <div className="flex gap-2 mb-8">
        {(['teams', 'players'] as const).map((s, i) => (
          <div key={s} style={{
            height: 3,
            flex: 1,
            background: step === s || (s === 'teams' && step === 'players')
              ? '#C9C3F5' : 'rgba(255,255,255,.18)',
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
                  className="font-unbounded font-black"
                  style={{
                    height: 52, fontSize: 10, letterSpacing: '.04em',
                    background: selected ? '#C9C3F5' : 'rgba(255,255,255,.07)',
                    color: selected ? '#1A1438' : '#FFFFFF',
                    border: selected ? 'none' : '1px solid rgba(255,255,255,.18)',
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', gap: 2,
                  }}
                >
                  <span>{short}</span>
                  {selected && <span style={{ fontSize: 7, opacity: .7 }}>✓</span>}
                </button>
              )
            })}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('players')}
              className="font-noto font-bold"
              style={{ flex: 1, height: 52, border: '1px solid rgba(255,255,255,.25)', color: 'rgba(255,255,255,.4)', fontSize: 13 }}
            >
              건너뛰기
            </button>
            <button type="button" onClick={() => setStep('players')}
              className="font-unbounded font-black"
              style={{ flex: 2, height: 52, background: '#FFFFFF', color: '#0B0B0F', fontSize: 12, letterSpacing: '.08em' }}
            >
              NEXT →
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 mb-8">
            {LCK_PLAYERS.map(name => {
              const selected = selectedPlayers.includes(name)
              return (
                <button key={name} type="button" onClick={() => togglePlayer(name)}
                  className="font-unbounded font-black"
                  style={{
                    height: 36, padding: '0 14px', fontSize: 11, letterSpacing: '.04em',
                    background: selected ? '#C9C3F5' : 'rgba(255,255,255,.07)',
                    color: selected ? '#1A1438' : '#FFFFFF',
                    border: selected ? 'none' : '1px solid rgba(255,255,255,.18)',
                  }}
                >{name}</button>
              )
            })}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={() => setStep('teams')}
              className="font-unbounded font-black"
              style={{ width: 52, height: 52, border: '1px solid rgba(255,255,255,.25)', color: 'rgba(255,255,255,.5)', fontSize: 16 }}
            >←</button>
            <button type="button" onClick={handleSubmit} disabled={isPending}
              className="font-unbounded font-black flex-1"
              style={{ height: 52, background: '#FFFFFF', color: '#0B0B0F', fontSize: 12, letterSpacing: '.08em', opacity: isPending ? .5 : 1 }}
            >
              {isPending ? 'SAVING...' : 'START FANLOG'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
