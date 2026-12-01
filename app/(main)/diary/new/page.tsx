'use client'

import { useState, useTransition, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createDiaryEntry } from './actions'

const LCK_TEAMS = [
  'T1', 'Gen.G', 'KT Rolster', 'DRX', 'Nongshim RedForce',
  'Hanwha Life Esports', 'Liiv SANDBOX', 'BNK FearX', 'OK BRION', 'Dplus KIA',
]

const inputStyle: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,.07)',
  border: '1px solid rgba(255,255,255,.2)',
  color: '#FFFFFF',
  fontSize: 14,
  padding: '12px 14px',
  outline: 'none',
}

const labelStyle: React.CSSProperties = {
  fontSize: 10,
  letterSpacing: '.1em',
  color: '#B9B2F5',
  marginBottom: 8,
  display: 'block',
}

export default function NewDiaryPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const supabase = createClient()

  const [matchDate, setMatchDate] = useState('')
  const [homeTeam, setHomeTeam] = useState('')
  const [awayTeam, setAwayTeam] = useState('')
  const [cheeringTeam, setCheeringTeam] = useState('')
  const [venue, setVenue] = useState('')
  const [seat, setSeat] = useState('')
  const [result, setResult] = useState<'win' | 'lose'>('win')

  // 세트 평가
  const [setEnabled, setSetEnabled] = useState(false)
  const [totalSets, setTotalSets] = useState(3)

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

  const awayTeamOptions = LCK_TEAMS.filter(t => t !== homeTeam)
  const cheeringOptions = homeTeam && awayTeam ? [homeTeam, awayTeam] : []

  function handleHomeTeamChange(team: string) {
    setHomeTeam(team)
    if (awayTeam === team) setAwayTeam('')
    setCheeringTeam('')
  }

  function handleTicketFile(file: File) {
    setTicketFile(file)
    setTicketPreview(URL.createObjectURL(file))
  }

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

  function handlePhotosAdd(files: FileList) {
    const newFiles = Array.from(files)
    setPhotos(prev => [...prev, ...newFiles])
    setPhotoPreviews(prev => [...prev, ...newFiles.map(f => URL.createObjectURL(f))])
  }

  function removePhoto(index: number) {
    setPhotos(prev => prev.filter((_, i) => i !== index))
    setPhotoPreviews(prev => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const photoUrls: string[] = []
      for (const file of photos) {
        const ext = file.name.split('.').pop() ?? 'jpg'
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`
        const { error } = await supabase.storage.from('diary-photos').upload(path, file)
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
    <div style={{ padding: '56px 20px 32px' }}>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex items-center justify-center font-unbounded font-black text-white"
          style={{ width: 40, height: 40, border: '1.5px solid rgba(255,255,255,.3)', fontSize: 16 }}
        >
          ←
        </button>
        <span className="font-unbounded font-black text-white" style={{ fontSize: 14, letterSpacing: '.06em' }}>
          NEW LOG
        </span>
        <div style={{ width: 40 }} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* ── 티켓 스캔 ── */}
        <div>
          <p className="font-unbounded font-black" style={{ ...labelStyle }}>TICKET SCAN</p>
          {ticketPreview ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ticketPreview} alt="티켓" className="w-full object-contain" style={{ maxHeight: 180, background: 'rgba(255,255,255,.06)' }} />
              <button
                type="button"
                onClick={() => { setTicketFile(null); setTicketPreview(null) }}
                className="absolute top-2 right-2 flex items-center justify-center font-unbounded font-black"
                style={{ width: 24, height: 24, background: 'rgba(0,0,0,.7)', color: '#fff', fontSize: 10 }}
              >✕</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <button type="button" onClick={() => ticketCameraRef.current?.click()}
                className="flex-1 flex flex-col items-center gap-2 font-unbounded font-black"
                style={{ border: '1px dashed rgba(255,255,255,.25)', padding: '20px 0', color: '#B9B2F5', fontSize: 10, letterSpacing: '.08em' }}
              >
                <CameraIcon />CAMERA
              </button>
              <button type="button" onClick={() => ticketInputRef.current?.click()}
                className="flex-1 flex flex-col items-center gap-2 font-unbounded font-black"
                style={{ border: '1px dashed rgba(255,255,255,.25)', padding: '20px 0', color: '#B9B2F5', fontSize: 10, letterSpacing: '.08em' }}
              >
                <GalleryIcon />GALLERY
              </button>
            </div>
          )}
          <input ref={ticketCameraRef} type="file" accept="image/*" capture="environment" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />
          <input ref={ticketInputRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />
          {ticketFile && (
            <button type="button" onClick={handleOcr} disabled={ocrLoading}
              className="w-full font-unbounded font-black mt-3"
              style={{ background: '#FFFFFF', color: '#0B0B0F', fontSize: 12, letterSpacing: '.08em', height: 44, opacity: ocrLoading ? .5 : 1 }}
            >
              {ocrLoading ? 'SCANNING...' : 'AUTO SCAN'}
            </button>
          )}
        </div>

        {/* ── 경기 정보 ── */}
        <div className="space-y-4">
          <p className="font-unbounded font-black" style={{ ...labelStyle }}>MATCH INFO</p>

          <div>
            <label style={{ ...labelStyle, fontSize: 9 }}>DATE <span style={{ color: '#C9C3F5' }}>*</span></label>
            <input type="date" name="match_date" required value={matchDate}
              onChange={e => setMatchDate(e.target.value)}
              style={{ ...inputStyle, colorScheme: 'dark' }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label style={{ ...labelStyle, fontSize: 9 }}>HOME <span style={{ color: '#C9C3F5' }}>*</span></label>
              <select name="home_team" required value={homeTeam}
                onChange={e => handleHomeTeamChange(e.target.value)}
                style={{ ...inputStyle }}
              >
                <option value="" disabled style={{ background: '#1A1438' }}>선택</option>
                {LCK_TEAMS.map(t => <option key={t} value={t} style={{ background: '#1A1438' }}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{ ...labelStyle, fontSize: 9 }}>AWAY <span style={{ color: '#C9C3F5' }}>*</span></label>
              <select name="away_team" required value={awayTeam}
                onChange={e => { setAwayTeam(e.target.value); setCheeringTeam('') }}
                style={{ ...inputStyle }}
              >
                <option value="" disabled style={{ background: '#1A1438' }}>선택</option>
                {awayTeamOptions.map(t => <option key={t} value={t} style={{ background: '#1A1438' }}>{t}</option>)}
              </select>
            </div>
          </div>

          {cheeringOptions.length > 0 && (
            <div>
              <label style={{ ...labelStyle, fontSize: 9 }}>CHEERING FOR</label>
              <div className="flex gap-2">
                {cheeringOptions.map(t => (
                  <button key={t} type="button"
                    onClick={() => setCheeringTeam(t === cheeringTeam ? '' : t)}
                    className="flex-1 font-unbounded font-black"
                    style={{
                      height: 44, fontSize: 11, letterSpacing: '.04em',
                      border: cheeringTeam === t ? 'none' : '1px solid rgba(255,255,255,.25)',
                      background: cheeringTeam === t ? '#C9C3F5' : 'transparent',
                      color: cheeringTeam === t ? '#1A1438' : '#FFFFFF',
                    }}
                  >{t}</button>
                ))}
              </div>
              <input type="hidden" name="cheering_team" value={cheeringTeam} />
            </div>
          )}
        </div>

        {/* ── 경기장 / 좌석 ── */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label style={{ ...labelStyle, fontSize: 9 }}>VENUE</label>
            <input type="text" name="venue" placeholder="예) 롤파크" value={venue}
              onChange={e => setVenue(e.target.value)}
              style={{ ...inputStyle }} className="placeholder:text-white/25"
            />
          </div>
          <div>
            <label style={{ ...labelStyle, fontSize: 9 }}>SEAT</label>
            <input type="text" name="seat" placeholder="예) A구역 1열" value={seat}
              onChange={e => setSeat(e.target.value)}
              style={{ ...inputStyle }} className="placeholder:text-white/25"
            />
          </div>
        </div>

        {/* ── 경기 결과 ── */}
        <div>
          <p className="font-unbounded font-black" style={{ ...labelStyle }}>RESULT</p>
          <div className="grid grid-cols-2 gap-2">
            {(['win', 'lose'] as const).map(v => (
              <button key={v} type="button" onClick={() => setResult(v)}
                className="font-unbounded font-black"
                style={{
                  height: 52, fontSize: 14, letterSpacing: '.08em',
                  background: result === v ? (v === 'win' ? '#C9C3F5' : '#FF7A7A') : 'transparent',
                  color: result === v ? '#1A1438' : 'rgba(255,255,255,.4)',
                  border: result === v ? 'none' : '1px solid rgba(255,255,255,.2)',
                }}
              >
                {v === 'win' ? 'WIN' : 'LOSE'}
              </button>
            ))}
          </div>
          <input type="hidden" name="result" value={result} />
        </div>

        {/* ── 사진 ── */}
        <div>
          <p className="font-unbounded font-black" style={{ ...labelStyle }}>PHOTOS</p>
          {photoPreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-1 mb-3">
              {photoPreviews.map((src, i) => (
                <div key={i} className="relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 flex items-center justify-center font-unbounded font-black"
                    style={{ width: 20, height: 20, background: 'rgba(0,0,0,.7)', color: '#fff', fontSize: 9 }}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <button type="button" onClick={() => photoCameraRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 font-unbounded font-black"
              style={{ border: '1px dashed rgba(255,255,255,.25)', height: 44, color: '#B9B2F5', fontSize: 10, letterSpacing: '.08em' }}
            >
              <CameraIcon size={16} />CAMERA
            </button>
            <button type="button" onClick={() => photoInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 font-unbounded font-black"
              style={{ border: '1px dashed rgba(255,255,255,.25)', height: 44, color: '#B9B2F5', fontSize: 10, letterSpacing: '.08em' }}
            >
              <GalleryIcon size={16} />ADD
            </button>
          </div>
          <input ref={photoCameraRef} type="file" accept="image/*" capture="environment" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
          <input ref={photoInputRef} type="file" accept="image/*" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
        </div>

        {/* ── 세트별 평가 ── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="font-unbounded font-black" style={{ ...labelStyle, marginBottom: 0 }}>SET REVIEW</p>
            <div className="flex items-center gap-3">
              {setEnabled && (
                <>
                  <button type="button" onClick={() => setTotalSets(n => Math.max(1, n - 1))}
                    className="font-unbounded font-black text-white/50"
                    style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,.2)', fontSize: 16 }}
                  >−</button>
                  <span className="font-unbounded font-black" style={{ fontSize: 11, color: '#C9C3F5' }}>{totalSets}SET</span>
                  <button type="button" onClick={() => setTotalSets(n => Math.min(5, n + 1))}
                    className="font-unbounded font-black text-white/50"
                    style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,.2)', fontSize: 16 }}
                  >+</button>
                </>
              )}
              {/* 토글 */}
              <button type="button" onClick={() => setSetEnabled(v => !v)}
                style={{
                  width: 44, height: 24,
                  background: setEnabled ? '#C9C3F5' : 'rgba(255,255,255,.15)',
                  borderRadius: 999,
                  position: 'relative',
                  transition: 'background .2s',
                  flexShrink: 0,
                }}
              >
                <span style={{
                  position: 'absolute',
                  top: 3, left: setEnabled ? 23 : 3,
                  width: 18, height: 18,
                  background: setEnabled ? '#1A1438' : '#FFFFFF',
                  borderRadius: '50%',
                  transition: 'left .2s',
                }} />
              </button>
            </div>
          </div>

          {Array.from({ length: 5 }, (_, i) => i + 1).map(n => (
            setEnabled && n <= totalSets ? (
              <div key={n} className="mb-3">
                <label style={{ ...labelStyle, fontSize: 9 }}>SET {n}</label>
                <textarea name={`set${n}_review`} rows={2}
                  placeholder={`${n}세트 메모`}
                  style={{ ...inputStyle, resize: 'none' }}
                  className="placeholder:text-white/25"
                />
              </div>
            ) : (
              <input key={n} type="hidden" name={`set${n}_review`} value="" />
            )
          ))}
        </div>

        {/* ── 전체 후기 ── */}
        <div>
          <label className="font-unbounded font-black" style={{ ...labelStyle }}>REVIEW</label>
          <textarea name="review" rows={4}
            placeholder="오늘 직관 어땠나요?"
            style={{ ...inputStyle, resize: 'none' }}
            className="placeholder:text-white/25"
          />
        </div>

        {/* ── 나만의 MVP ── */}
        <div>
          <label className="font-unbounded font-black" style={{ ...labelStyle }}>MY MVP</label>
          <input type="text" name="my_mvp" placeholder="오늘의 MVP는?"
            style={{ ...inputStyle }}
            className="placeholder:text-white/25"
          />
        </div>

        {/* ── 저장 ── */}
        <button type="submit" disabled={isPending}
          className="w-full font-unbounded font-black"
          style={{ background: '#FFFFFF', color: '#0B0B0F', fontSize: 13, letterSpacing: '.08em', height: 56, opacity: isPending ? .5 : 1 }}
        >
          {isPending ? 'SAVING...' : 'SAVE'}
        </button>
      </form>
    </div>
  )
}

function CameraIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

function GalleryIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  )
}
