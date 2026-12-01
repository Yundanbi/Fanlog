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
    <div className="px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">직관 기록</h2>
        <Link
          href="/diary/new"
          className="bg-black text-white text-sm px-4 py-2 rounded-xl hover:bg-gray-800 transition"
        >
          + 기록 추가
        </Link>
      </div>

      {!entries || entries.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-3">
          {entries.map((entry: DiaryEntry) => (
            <DiaryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-gray-800 mb-1">아직 기록이 없어요</h3>
      <p className="text-sm text-gray-400 mb-6">첫 직관 기록을 남겨보세요</p>
      <Link
        href="/diary/new"
        className="bg-black text-white text-sm px-6 py-2.5 rounded-xl hover:bg-gray-800 transition"
      >
        첫 직관 기록 남기기
      </Link>
    </div>
  )
}

function DiaryCard({ entry }: { entry: DiaryEntry }) {
  const [year, month, day] = entry.match_date.split('-')
  const formattedDate = `${year}.${month}.${day}`

  const resultStyle = {
    win: { label: '승리', className: 'bg-blue-50 text-blue-600' },
    lose: { label: '패배', className: 'bg-red-50 text-red-500' },
    unknown: { label: '미정', className: 'bg-gray-100 text-gray-400' },
  }

  const result = entry.result ? resultStyle[entry.result] : resultStyle.unknown

  return (
    <Link href={`/diary/${entry.id}`}>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 active:scale-[0.99] transition">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-400">{formattedDate}</span>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${result.className}`}>
            {result.label}
          </span>
        </div>
        <p className="font-semibold text-gray-900">
          {entry.home_team} vs {entry.away_team}
        </p>
        {entry.cheering_team && (
          <p className="text-xs text-gray-400 mt-0.5">응원팀: {entry.cheering_team}</p>
        )}
        {entry.venue && (
          <p className="text-xs text-gray-400 mt-0.5">{entry.venue}{entry.seat ? ` · ${entry.seat}` : ''}</p>
        )}
        {entry.review && (
          <p className="text-sm text-gray-500 mt-2 line-clamp-2">{entry.review}</p>
        )}
      </div>
    </Link>
  )
}
