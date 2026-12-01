'use client'

import { useState, useTransition, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createDiaryEntry } from './actions'

const LCK_TEAMS = [
  'T1', 'Gen.G', 'KT Rolster', 'DRX', 'Nongshim RedForce',
  'Hanwha Life Esports', 'Liiv SANDBOX', 'BNK FearX', 'OK BRION', 'Dplus KIA',
]

export default function NewDiaryPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const supabase = createClient()

  // 경기 정보 (OCR 자동 입력 or 수동)
  const [matchDate, setMatchDate] = useState('')
  const [homeTeam, setHomeTeam] = useState('')
  const [awayTeam, setAwayTeam] = useState('')
  const [cheeringTeam, setCheeringTeam] = useState('')
  const [venue, setVenue] = useState('')
  const [seat, setSeat] = useState('')
  const [result, setResult] = useState('win')
  const [totalSets, setTotalSets] = useState(1)

  // 티켓 OCR
  const [ticketFile, setTicketFile] = useState<File | null>(null)
  const [ticketPreview, setTicketPreview] = useState<string | null>(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const ticketInputRef = useRef<HTMLInputElement>(null)
  const ticketCameraRef = useRef<HTMLInputElement>(null)

  // 사진
  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const photoInputRef = useRef<HTMLInputElement>(null)
  const photoCameraRef = useRef<HTMLInputElement>(null)

  // 팀 필터
  const awayTeamOptions = LCK_TEAMS.filter(t => t !== homeTeam)
  const cheeringOptions = homeTeam && awayTeam ? [homeTeam, awayTeam] : []

  function handleHomeTeamChange(team: string) {
    setHomeTeam(team)
    if (awayTeam === team) setAwayTeam('')
    setCheeringTeam('')
  }

  function handleAwayTeamChange(team: string) {
    setAwayTeam(team)
    setCheeringTeam('')
  }

  // 티켓 파일 선택
  function handleTicketFile(file: File) {
    setTicketFile(file)
    setTicketPreview(URL.createObjectURL(file))
  }

  // OCR 실행
  async function handleOcr() {
    if (!ticketFile) return
    setOcrLoading(true)
    try {
      const fd = new FormData()
      fd.append('image', ticketFile)
      const res = await fetch('/api/ocr', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.match_date) setMatchDate(data.match_date)
      if (data.home_team && LCK_TEAMS.includes(data.home_team)) setHomeTeam(data.home_team)
      if (data.away_team && LCK_TEAMS.includes(data.away_team)) setAwayTeam(data.away_team)
      if (data.venue) setVenue(data.venue)
      if (data.seat) setSeat(data.seat)
    } catch {
      alert('OCR 인식에 실패했습니다. 직접 입력해주세요.')
    } finally {
      setOcrLoading(false)
    }
  }

  // 사진 추가
  function handlePhotosAdd(files: FileList) {
    const newFiles = Array.from(files)
    setPhotos(prev => [...prev, ...newFiles])
    setPhotoPreviews(prev => [
      ...prev,
      ...newFiles.map(f => URL.createObjectURL(f)),
    ])
  }

  function removePhoto(index: number) {
    setPhotos(prev => prev.filter((_, i) => i !== index))
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index))
  }

  // 폼 제출
  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      // Supabase Storage에 사진 업로드
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const photoUrls: string[] = []
      for (const file of photos) {
        const ext = file.name.split('.').pop() ?? 'jpg'
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`
        const { error } = await supabase.storage
          .from('diary-photos')
          .upload(path, file)
        if (!error) {
          const { data } = supabase.storage.from('diary-photos').getPublicUrl(path)
          photoUrls.push(data.publicUrl)
        }
      }

      formData.set('photos', JSON.stringify(photoUrls))
      await createDiaryEntry(formData)
    })
  }

  return (
    <div className="px-4 py-6">
      {/* 헤더 */}
      <div className="flex items-center gap-3 mb-6">
        <button type="button" onClick={() => router.back()} className="text-gray-500">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-xl font-bold text-gray-900">직관 기록 추가</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* ── 티켓 스캔 ── */}
        <section className="bg-gray-50 rounded-2xl p-4 space-y-3">
          <p className="text-sm font-semibold text-gray-700">티켓 스캔 (자동 입력)</p>

          {ticketPreview ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ticketPreview} alt="티켓" className="w-full max-h-48 object-contain rounded-xl bg-white" />
              <button
                type="button"
                onClick={() => { setTicketFile(null); setTicketPreview(null) }}
                className="absolute top-2 right-2 bg-black/60 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
              >✕</button>
            </div>
          ) : (
            <div className="flex gap-2">
              {/* 카메라 촬영 */}
              <button
                type="button"
                onClick={() => ticketCameraRef.current?.click()}
                className="flex-1 flex flex-col items-center gap-1.5 border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-400 hover:border-gray-400 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-xs">촬영</span>
              </button>
              {/* 갤러리 선택 */}
              <button
                type="button"
                onClick={() => ticketInputRef.current?.click()}
                className="flex-1 flex flex-col items-center gap-1.5 border-2 border-dashed border-gray-300 rounded-xl py-4 text-gray-400 hover:border-gray-400 transition"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs">갤러리</span>
              </button>
            </div>
          )}

          <input ref={ticketCameraRef} type="file" accept="image/*" capture="environment" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />
          <input ref={ticketInputRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />

          {ticketFile && (
            <button
              type="button"
              onClick={handleOcr}
              disabled={ocrLoading}
              className="w-full bg-black text-white py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
            >
              {ocrLoading ? '인식 중...' : '티켓 자동 인식'}
            </button>
          )}
        </section>

        {/* ── 경기 정보 ── */}
        <section className="space-y-4">
          <p className="text-sm font-semibold text-gray-700">경기 정보</p>

          {/* 경기 날짜 */}
          <div className="space-y-1.5">
            <label className="text-sm text-gray-600">경기 날짜 <span className="text-red-400">*</span></label>
            <input
              type="date" name="match_date" required
              value={matchDate} onChange={e => setMatchDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>

          {/* 홈팀 / 어웨이팀 */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600">홈팀 <span className="text-red-400">*</span></label>
              <select
                name="home_team" required value={homeTeam}
                onChange={e => handleHomeTeamChange(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
              >
                <option value="" disabled>선택</option>
                {LCK_TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600">어웨이팀 <span className="text-red-400">*</span></label>
              <select
                name="away_team" required value={awayTeam}
                onChange={e => handleAwayTeamChange(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
              >
                <option value="" disabled>선택</option>
                {awayTeamOptions.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </div>

          {/* 응원팀 */}
          {cheeringOptions.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-sm text-gray-600">응원팀</label>
              <div className="flex gap-2">
                {cheeringOptions.map(t => (
                  <button
                    key={t} type="button"
                    onClick={() => setCheeringTeam(t === cheeringTeam ? '' : t)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition ${
                      cheeringTeam === t
                        ? 'bg-black text-white border-black'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input type="hidden" name="cheering_team" value={cheeringTeam} />
            </div>
          )}
        </section>

        {/* ── 경기장 / 좌석 ── */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-sm text-gray-600">경기장</label>
            <input
              type="text" name="venue" placeholder="예) 롤파크"
              value={venue} onChange={e => setVenue(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm text-gray-600">좌석</label>
            <input
              type="text" name="seat" placeholder="예) A구역 1열"
              value={seat} onChange={e => setSeat(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>

        {/* ── 경기 결과 ── */}
        <div className="space-y-2">
          <label className="text-sm font-semibold text-gray-700">경기 결과</label>
          <div className="grid grid-cols-2 gap-2">
            {[{ value: 'win', label: '승리' }, { value: 'lose', label: '패배' }].map(({ value, label }) => (
              <button
                key={value} type="button"
                onClick={() => setResult(value)}
                className={`py-3 rounded-xl text-sm font-semibold border transition ${
                  result === value
                    ? value === 'win'
                      ? 'bg-blue-500 text-white border-blue-500'
                      : 'bg-red-500 text-white border-red-500'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <input type="hidden" name="result" value={result} />
        </div>

        {/* ── 사진 ── */}
        <section className="space-y-3">
          <p className="text-sm font-semibold text-gray-700">사진</p>

          {photoPreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {photoPreviews.map((src, i) => (
                <div key={i} className="relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="w-full h-full object-cover rounded-xl" />
                  <button
                    type="button" onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                  >✕</button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button" onClick={() => photoCameraRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-400 hover:border-gray-400 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              </svg>
              촬영
            </button>
            <button
              type="button" onClick={() => photoInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl py-3 text-sm text-gray-400 hover:border-gray-400 transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
              추가
            </button>
          </div>

          <input ref={photoCameraRef} type="file" accept="image/*" capture="environment" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
          <input ref={photoInputRef} type="file" accept="image/*" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
        </section>

        {/* ── 세트별 평가 ── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">세트별 평가</p>
            <div className="flex items-center gap-2">
              {totalSets > 1 && (
                <button
                  type="button"
                  onClick={() => setTotalSets(n => n - 1)}
                  className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-lg hover:bg-gray-200 transition"
                >−</button>
              )}
              <span className="text-xs text-gray-400">{totalSets}세트</span>
              {totalSets < 5 && (
                <button
                  type="button"
                  onClick={() => setTotalSets(n => n + 1)}
                  className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-lg hover:bg-gray-200 transition"
                >+</button>
              )}
            </div>
          </div>
          {Array.from({ length: 5 }, (_, i) => i + 1).map(n => (
            n <= totalSets ? (
              <div key={n} className="space-y-1.5">
                <label className="text-sm text-gray-600">{n}세트</label>
                <textarea
                  name={`set${n}_review`} rows={2}
                  placeholder={`${n}세트 어땠나요?`}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />
              </div>
            ) : (
              <input key={n} type="hidden" name={`set${n}_review`} value="" />
            )
          ))}
        </section>

        {/* ── 전체 후기 ── */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-gray-700">전체 후기</label>
          <textarea
            name="review" rows={4}
            placeholder="오늘 직관 어땠나요?"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
          />
        </div>

        {/* ── 나만의 MVP ── */}
        <div className="space-y-1.5">
          <label className="text-sm font-semibold text-gray-700">나만의 MVP</label>
          <input
            type="text" name="my_mvp" placeholder="오늘의 MVP는?"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* ── 저장 ── */}
        <button
          type="submit" disabled={isPending}
          className="w-full bg-black text-white py-4 rounded-xl text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition"
        >
          {isPending ? '저장 중...' : '저장하기'}
        </button>
      </form>
    </div>
  )
}
