import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // 온보딩 완료 여부 체크
  let hasProfile = true
  try {
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('id')
      .eq('id', user.id)
      .maybeSingle()
    hasProfile = !!profile
  } catch {
    // user_profiles 테이블 미생성 시 무시
  }
  if (!hasProfile) redirect('/onboarding')

  const { data: entries } = await supabase
    .from('diary_entries')
    .select('home_team, away_team, cheering_team, result, my_mvp')
    .eq('user_id', user.id)

  const total = entries?.length ?? 0
  const wins  = entries?.filter(e => e.result === 'win').length ?? 0
  const winRate = total > 0 ? Math.round((wins / total) * 100) : 0

  // 팀별 직관 횟수
  const teamCount: Record<string, number> = {}
  entries?.forEach(e => {
    const team = e.cheering_team || e.home_team
    if (team) teamCount[team] = (teamCount[team] ?? 0) + 1
  })
  const topTeams = Object.entries(teamCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
  const maxCount = topTeams[0]?.[1] ?? 1

  // MVP 1위
  const mvpCount: Record<string, number> = {}
  entries?.forEach(e => {
    if (e.my_mvp) mvpCount[e.my_mvp] = (mvpCount[e.my_mvp] ?? 0) + 1
  })
  const topMvp = Object.entries(mvpCount).sort((a, b) => b[1] - a[1])[0]

  return (
    <div style={{ padding: '56px 20px 24px' }} className="space-y-4">
      {/* 로고 + 시즌 */}
      <div className="flex items-center justify-between mb-6">
        <span className="font-unbounded font-black text-white" style={{ fontSize: 18, letterSpacing: '.04em' }}>
          FANLOG
        </span>
        <span
          className="font-unbounded font-bold"
          style={{
            fontSize: 10,
            letterSpacing: '.12em',
            color: '#C9C3F5',
            border: '1px solid #C9C3F5',
            padding: '4px 10px',
          }}
        >
          2025 LCK
        </span>
      </div>

      {/* accent 카드 — 직관 횟수 + 승률 */}
      <div
        className="relative overflow-hidden"
        style={{ background: '#C9C3F5', padding: '28px 24px' }}
      >
        {/* 사선 빛줄기 */}
        <div
          className="absolute pointer-events-none"
          style={{
            width: 60,
            height: 180,
            background: 'rgba(255,255,255,.38)',
            transform: 'rotate(24deg)',
            top: -40,
            right: 60,
          }}
        />
        <div
          className="absolute pointer-events-none"
          style={{
            width: 30,
            height: 180,
            background: 'rgba(255,255,255,.18)',
            transform: 'rotate(24deg)',
            top: -40,
            right: 110,
          }}
        />

        <p className="font-unbounded font-bold" style={{ fontSize: 9, letterSpacing: '.12em', color: '#1A1438', marginBottom: 14 }}>
          MY RECORD
        </p>
        <div className="flex gap-8">
          <div>
            <p className="font-unbounded font-black" style={{ fontSize: 26, color: '#1A1438', lineHeight: 1 }}>
              {total}
            </p>
            <p className="font-noto font-bold" style={{ fontSize: 11, color: '#1A1438', marginTop: 4 }}>
              총 직관
            </p>
          </div>
          <div>
            <p className="font-unbounded font-black" style={{ fontSize: 26, color: '#1A1438', lineHeight: 1 }}>
              {winRate}<span style={{ fontSize: 16 }}>%</span>
            </p>
            <p className="font-noto font-bold" style={{ fontSize: 11, color: '#1A1438', marginTop: 4 }}>
              직관 승률
            </p>
          </div>
        </div>
      </div>

      {/* 흰 카드 — TEAM LOG */}
      <div style={{ background: '#FFFFFF', padding: '24px' }}>
        <p className="font-unbounded font-black" style={{ fontSize: 9, letterSpacing: '.12em', color: '#555B70', marginBottom: 16 }}>
          TEAM LOG
        </p>
        {topTeams.length === 0 ? (
          <p className="font-noto" style={{ fontSize: 13, color: '#555B70' }}>아직 기록이 없어요</p>
        ) : (
          <div className="space-y-3">
            {topTeams.map(([team, count]) => (
              <div key={team}>
                <div className="flex justify-between mb-1">
                  <span className="font-unbounded font-black" style={{ fontSize: 11, color: '#0B0B0F' }}>{team}</span>
                  <span className="font-unbounded font-bold" style={{ fontSize: 11, color: '#4A3DB0' }}>{count}</span>
                </div>
                <div style={{ height: 4, background: '#DDE1EE' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${(count / maxCount) * 100}%`,
                      background: '#4A3DB0',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 흰 카드 — MY MVP */}
      {topMvp && (
        <div style={{ background: '#FFFFFF', padding: '24px' }}>
          <p className="font-unbounded font-black" style={{ fontSize: 9, letterSpacing: '.12em', color: '#555B70', marginBottom: 12 }}>
            MY MVP
          </p>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-unbounded font-black" style={{ fontSize: 18, color: '#0B0B0F' }}>{topMvp[0]}</p>
              <p className="font-noto" style={{ fontSize: 11, color: '#555B70', marginTop: 2 }}>{topMvp[1]}회 선정</p>
            </div>
            <span style={{ fontSize: 26 }}>🏆</span>
          </div>
        </div>
      )}

      {total === 0 && (
        <div className="text-center pt-8">
          <p className="font-noto" style={{ fontSize: 14, color: '#B9B2F5', marginBottom: 16 }}>
            첫 직관 기록을 남겨보세요
          </p>
          <Link
            href="/scan"
            className="inline-block font-unbounded font-black"
            style={{
              background: '#FFFFFF',
              color: '#0B0B0F',
              fontSize: 13,
              padding: '0 28px',
              height: 52,
              lineHeight: '52px',
            }}
          >
            티켓 스캔하기
          </Link>
        </div>
      )}
    </div>
  )
}
