import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DiaryEntry } from '@/types/diary'
import Link from 'next/link'

export default async function DiaryPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: entries } = await supabase
    .from('diary_entries')
    .select('*')
    .eq('user_id', user.id)
    .order('match_date', { ascending: false })

  return (
    <div style={{ padding: '56px 20px 24px' }}>
      <div className="flex items-center justify-between mb-6">
        <span className="font-unbounded font-black text-white" style={{ fontSize: 22, letterSpacing: '.04em' }}>
          MY LOG
        </span>
        <Link
          href="/diary/new"
          className="font-unbounded font-black"
          style={{
            fontSize: 11,
            letterSpacing: '.1em',
            color: '#B9B2F5',
            border: '1.5px solid #B9B2F5',
            padding: '8px 14px',
          }}
        >
          + NEW
        </Link>
      </div>

      {!entries || entries.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {entries.map((entry: DiaryEntry) => (
            <TicketCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="font-unbounded font-black" style={{ fontSize: 10, letterSpacing: '.12em', color: '#B9B2F5', marginBottom: 12 }}>
        NO RECORDS YET
      </p>
      <p className="font-noto" style={{ fontSize: 14, color: '#B9B2F5', marginBottom: 24 }}>
        티켓을 스캔해서 첫 기록을 남겨보세요
      </p>
      <Link
        href="/scan"
        className="font-unbounded font-black"
        style={{
          fontSize: 13,
          background: '#FFFFFF',
          color: '#0B0B0F',
          height: 52,
          padding: '0 28px',
          display: 'inline-flex',
          alignItems: 'center',
        }}
      >
        티켓 스캔
      </Link>
    </div>
  )
}

function TicketCard({ entry }: { entry: DiaryEntry }) {
  const [year, month, day] = entry.match_date.split('-')
  const isWin = entry.result === 'win'

  const bodyStyle: React.CSSProperties = isWin
    ? { background: '#C9C3F5', color: '#1A1438' }
    : { background: 'transparent', color: '#FFFFFF', border: '1.5px solid rgba(255,255,255,.32)' }

  const stubBg = isWin ? '#B0A8F0' : 'rgba(255,255,255,.06)'

  return (
    <Link href={`/diary/${entry.id}`}>
      <div
        className="flex overflow-hidden"
        style={{
          height: 128,
          WebkitMask: `
            radial-gradient(circle at 72% 0,   transparent 10px, #000 10.5px) top/100% 51% no-repeat,
            radial-gradient(circle at 72% 100%, transparent 10px, #000 10.5px) bottom/100% 51% no-repeat
          `,
          mask: `
            radial-gradient(circle at 72% 0,   transparent 10px, #000 10.5px) top/100% 51% no-repeat,
            radial-gradient(circle at 72% 100%, transparent 10px, #000 10.5px) bottom/100% 51% no-repeat
          `,
        }}
      >
        {/* 본체 72% */}
        <div className="flex flex-col justify-between" style={{ ...bodyStyle, flex: '0 0 72%', padding: '14px 16px' }}>
          <div>
            <p className="font-unbounded font-bold" style={{ fontSize: 10, letterSpacing: '.12em', opacity: .7 }}>
              {year}.{month}.{day}
            </p>
            <p className="font-unbounded font-black" style={{ fontSize: 20, marginTop: 4, letterSpacing: '.02em' }}>
              {entry.home_team} <span style={{ opacity: .5 }}>vs</span> {entry.away_team}
            </p>
          </div>
          <div className="flex gap-4">
            {entry.cheering_team && (
              <span className="font-noto font-bold" style={{ fontSize: 12, opacity: .7 }}>
                응원 {entry.cheering_team}
              </span>
            )}
            {entry.seat && (
              <span className="font-noto" style={{ fontSize: 12, opacity: .6 }}>{entry.seat}</span>
            )}
          </div>
        </div>

        {/* 절취선 */}
        <div
          style={{
            flex: '0 0 2px',
            background: `repeating-linear-gradient(to bottom, ${isWin ? 'rgba(26,20,56,.3)' : 'rgba(255,255,255,.25)'} 0, ${isWin ? 'rgba(26,20,56,.3)' : 'rgba(255,255,255,.25)'} 4px, transparent 4px, transparent 8px)`,
          }}
        />

        {/* 스텁 28% */}
        <div
          className="flex flex-col items-center justify-center gap-2"
          style={{ background: stubBg, flex: 1, padding: '10px 8px' }}
        >
          <span
            className="font-unbounded font-black"
            style={{ fontSize: 16, color: isWin ? '#1A1438' : '#FFFFFF', letterSpacing: '.06em' }}
          >
            {isWin ? 'WIN' : 'LOSE'}
          </span>
          {/* 장식 줄무늬 */}
          <div className="flex flex-col gap-[3px] w-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                style={{
                  height: 2,
                  background: isWin ? 'rgba(26,20,56,.2)' : 'rgba(255,255,255,.18)',
                  width: i % 3 === 0 ? '100%' : i % 3 === 1 ? '70%' : '50%',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </Link>
  )
}
