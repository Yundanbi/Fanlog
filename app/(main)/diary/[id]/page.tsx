'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { DiaryEntry } from '@/types/diary'
import Image from 'next/image'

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
      <div className="flex items-center justify-center h-dvh">
        <div className="w-5 h-5 border border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="flex flex-col items-center justify-center h-dvh gap-4">
        <p className="font-noto text-white/60" style={{ fontSize: 14 }}>기록을 찾을 수 없어요</p>
        <button onClick={() => router.back()} className="font-unbounded font-black text-white/80" style={{ fontSize: 11, letterSpacing: '.1em' }}>
          ← BACK
        </button>
      </div>
    )
  }

  const [year, month, day] = entry.match_date.split('-')
  const isWin = entry.result === 'win'

  const setReviews = [
    entry.set1_review,
    entry.set2_review,
    entry.set3_review,
    entry.set4_review,
    entry.set5_review,
  ].filter(Boolean) as string[]

  return (
    <div style={{ paddingBottom: 24 }}>
      {/* 상단 accent/dark 카드 */}
      <div
        className="relative overflow-hidden"
        style={{
          background: isWin ? '#C9C3F5' : 'transparent',
          border: isWin ? 'none' : '1px solid rgba(255,255,255,.32)',
          margin: '56px 20px 0',
          padding: '28px 24px 24px',
        }}
      >
        {isWin && (
          <>
            <div className="absolute pointer-events-none" style={{ width: 60, height: 200, background: 'rgba(255,255,255,.38)', transform: 'rotate(24deg)', top: -60, right: 60 }} />
            <div className="absolute pointer-events-none" style={{ width: 30, height: 200, background: 'rgba(255,255,255,.18)', transform: 'rotate(24deg)', top: -60, right: 110 }} />
          </>
        )}

        {/* 뒤로 + 삭제 */}
        <div className="flex justify-between mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center justify-center font-unbounded font-black"
            style={{
              width: 44, height: 44,
              border: `1.5px solid ${isWin ? 'rgba(26,20,56,.4)' : 'rgba(255,255,255,.4)'}`,
              color: isWin ? '#1A1438' : '#FFFFFF',
              fontSize: 16,
            }}
          >
            ←
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="font-unbounded font-bold"
            style={{ fontSize: 10, letterSpacing: '.1em', color: isWin ? 'rgba(26,20,56,.5)' : 'rgba(255,255,255,.4)' }}
          >
            DELETE
          </button>
        </div>

        {/* 날짜 라벨 */}
        <p className="font-unbounded font-bold" style={{ fontSize: 10, letterSpacing: '.12em', color: isWin ? '#1A1438' : '#B9B2F5', opacity: .7 }}>
          {year}.{month}.{day}
        </p>

        {/* 팀 */}
        <p className="font-unbounded font-black" style={{ fontSize: 22, color: isWin ? '#1A1438' : '#FFFFFF', marginTop: 6, letterSpacing: '.02em' }}>
          {entry.home_team}
          <span style={{ opacity: .4, margin: '0 8px' }}>vs</span>
          {entry.away_team}
        </p>

        {/* 승패 */}
        <div className="flex items-center gap-3 mt-4">
          <span
            className="font-unbounded font-black"
            style={{ fontSize: 32, color: isWin ? '#1A1438' : '#FFFFFF' }}
          >
            {isWin ? 'WIN' : 'LOSE'}
          </span>
        </div>

        {/* 장소·좌석 */}
        {(entry.venue || entry.seat) && (
          <p className="font-noto" style={{ fontSize: 12, color: isWin ? '#1A1438' : '#B9B2F5', marginTop: 8, opacity: .8 }}>
            {entry.venue}{entry.venue && entry.seat ? ' · ' : ''}{entry.seat}
          </p>
        )}
        {entry.cheering_team && (
          <p className="font-noto font-bold" style={{ fontSize: 12, color: isWin ? '#1A1438' : '#C9C3F5', marginTop: 4 }}>
            응원팀 {entry.cheering_team}
          </p>
        )}
      </div>

      <div style={{ padding: '20px 20px 0', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* 사진 */}
        {entry.photos && entry.photos.length > 0 && (
          <Section label="PHOTOS">
            <div className="grid grid-cols-3 gap-1">
              {entry.photos.map((url, i) => (
                <div key={i} className="relative aspect-square" style={{ background: 'rgba(255,255,255,.09)' }}>
                  <Image src={url} alt={`사진 ${i + 1}`} fill className="object-cover" />
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* 세트별 메모 */}
        {setReviews.length > 0 && (
          <Section label="SET MEMO">
            <div className="space-y-2">
              {setReviews.map((review, i) => (
                <div key={i} style={{ borderTop: '1px solid rgba(255,255,255,.32)', paddingTop: 12 }}>
                  <p className="font-unbounded font-bold" style={{ fontSize: 10, letterSpacing: '.12em', color: '#B9B2F5', marginBottom: 6 }}>
                    SET {i + 1}
                  </p>
                  <p className="font-noto" style={{ fontSize: 14, color: '#FFFFFF' }}>{review}</p>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* 후기 */}
        {entry.review && (
          <Section label="REVIEW">
            <p className="font-noto" style={{ fontSize: 14, color: '#FFFFFF', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {entry.review}
            </p>
          </Section>
        )}

        {/* MVP */}
        {entry.my_mvp && (
          <Section label="MY MVP">
            <div className="flex items-center gap-3">
              <span style={{ fontSize: 28 }}>🏆</span>
              <span className="font-unbounded font-black" style={{ fontSize: 22, color: '#C9C3F5' }}>
                {entry.my_mvp}
              </span>
            </div>
          </Section>
        )}
      </div>
    </div>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="font-unbounded font-bold" style={{ fontSize: 10, letterSpacing: '.12em', color: '#B9B2F5', marginBottom: 12 }}>
        {label}
      </p>
      {children}
    </div>
  )
}
