'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DiaryEntry } from '@/types/diary'
import Image from 'next/image'
import Link from 'next/link'

export default function DiaryDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [entry, setEntry] = useState<DiaryEntry | null>(null)
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.replace('/login'); return }

      const { data } = await supabase
        .from('diary_entries')
        .select('*')
        .eq('id', id)
        .eq('user_id', user.id)
        .single()

      setEntry(data)
      setLoading(false)
    }
    load()
  }, [id, router])

  async function handleDelete() {
    if (!confirm('이 기록을 삭제할까요?')) return
    setDeleting(true)
    const supabase = createClient()
    await supabase.from('diary_entries').delete().eq('id', id)
    router.replace('/diary')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-black rounded-full animate-spin" />
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-center px-4">
        <p className="text-gray-500 mb-4">기록을 찾을 수 없어요</p>
        <Link href="/diary" className="text-sm text-black underline">목록으로 돌아가기</Link>
      </div>
    )
  }

  const [year, month, day] = entry.match_date.split('-')
  const formattedDate = `${year}년 ${month}월 ${day}일`

  const resultMap = {
    win: { label: '승리', className: 'bg-blue-50 text-blue-600' },
    lose: { label: '패배', className: 'bg-red-50 text-red-500' },
    unknown: { label: '미정', className: 'bg-gray-100 text-gray-400' },
  }
  const result = entry.result ? resultMap[entry.result] : resultMap.unknown

  const setReviews = [
    entry.set1_review,
    entry.set2_review,
    entry.set3_review,
    entry.set4_review,
    entry.set5_review,
  ].filter(Boolean)

  return (
    <div className="px-4 py-6 space-y-5">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <button onClick={() => router.back()} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 transition">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          뒤로
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="text-sm text-red-400 hover:text-red-600 transition disabled:opacity-50"
        >
          삭제
        </button>
      </div>

      {/* 경기 기본 정보 */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-400">{formattedDate}</span>
          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${result.className}`}>
            {result.label}
          </span>
        </div>
        <h2 className="text-xl font-bold text-gray-900">
          {entry.home_team} vs {entry.away_team}
        </h2>
        {entry.cheering_team && (
          <p className="text-sm text-gray-500">응원팀: <span className="font-medium text-gray-700">{entry.cheering_team}</span></p>
        )}
        {(entry.venue || entry.seat) && (
          <p className="text-sm text-gray-500">
            {entry.venue}{entry.venue && entry.seat ? ' · ' : ''}{entry.seat}
          </p>
        )}
      </div>

      {/* 사진 */}
      {entry.photos && entry.photos.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">사진</h3>
          <div className="grid grid-cols-3 gap-1.5">
            {entry.photos.map((url, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-gray-100">
                <Image src={url} alt={`사진 ${i + 1}`} fill className="object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 세트별 평가 */}
      {setReviews.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">세트별 메모</h3>
          <div className="space-y-2">
            {setReviews.map((review, i) => (
              <div key={i} className="bg-white rounded-xl p-3.5 border border-gray-100 shadow-sm">
                <span className="text-xs font-medium text-gray-400 mb-1 block">{i + 1}세트</span>
                <p className="text-sm text-gray-700">{review}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 전체 후기 */}
      {entry.review && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">후기</h3>
          <div className="bg-white rounded-xl p-3.5 border border-gray-100 shadow-sm">
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{entry.review}</p>
          </div>
        </div>
      )}

      {/* 나만의 MVP */}
      {entry.my_mvp && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-2">나만의 MVP</h3>
          <div className="bg-yellow-50 border border-yellow-100 rounded-xl p-3.5 flex items-center gap-2">
            <span className="text-lg">🏆</span>
            <span className="font-semibold text-gray-800">{entry.my_mvp}</span>
          </div>
        </div>
      )}
    </div>
  )
}
