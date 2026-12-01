'use client'

import { useState, useTransition, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { createDiaryEntry } from './actions'

const TEAMS = [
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

const label9: React.CSSProperties = {
  fontSize: 9, letterSpacing: '.12em', color: '#B9B2F5',
  fontFamily: 'var(--font-unbounded)', fontWeight: 900,
  display: 'block', marginBottom: 10,
}

const darkInput: React.CSSProperties = {
  width: '100%',
  background: 'rgba(255,255,255,.07)',
  border: '1px solid rgba(255,255,255,.2)',
  color: '#FFFFFF',
  fontSize: 14,
  padding: '12px 14px',
  outline: 'none',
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
  const [setEnabled, setSetEnabled] = useState(false)
  const [totalSets, setTotalSets] = useState(3)

  const [ticketFile, setTicketFile] = useState<File | null>(null)
  const [ticketPreview, setTicketPreview] = useState<string | null>(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const ticketInputRef = useRef<HTMLInputElement>(null)
  const ticketCameraRef = useRef<HTMLInputElement>(null)

  const [photos, setPhotos] = useState<File[]>([])
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([])
  const photoInputRef = useRef<HTMLInputElement>(null)
  const photoCameraRef = useRef<HTMLInputElement>(null)

  const cheeringOptions = homeTeam && awayTeam ? [homeTeam, awayTeam] : []

  const [year, month, day] = matchDate ? matchDate.split('-') : ['', '', '']

  function handleHomeTeamChange(full: string) {
    setHomeTeam(full)
    if (awayTeam === full) setAwayTeam('')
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
      if (data.home_team) {
        const found = TEAMS.find(t => t.full === data.home_team || t.short === data.home_team)
        if (found) setHomeTeam(found.full)
      }
      if (data.away_team) {
        const found = TEAMS.find(t => t.full === data.away_team || t.short === data.away_team)
        if (found) setAwayTeam(found.full)
      }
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

  function removePhoto(i: number) {
    setPhotos(prev => prev.filter((_, idx) => idx !== i))
    setPhotoPreviews(prev => prev.filter((_, idx) => idx !== i))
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
    <div style={{ padding: '56px 20px 40px' }}>
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={() => router.back()}
          className="flex items-center justify-center font-unbounded font-black text-white"
          style={{ width: 40, height: 40, border: '1.5px solid rgba(255,255,255,.3)', fontSize: 16 }}
        >←</button>
        <span className="font-unbounded font-black text-white" style={{ fontSize: 14, letterSpacing: '.06em' }}>NEW LOG</span>
        <div style={{ width: 40 }} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* ── 티켓 스캔 (티켓 모양) ── */}
        <div>
          <span style={label9}>TICKET SCAN</span>
          <div
            style={{
              WebkitMask: `
                radial-gradient(circle at 0 50%, transparent 12px, #000 12.5px) left/51% 100% no-repeat,
                radial-gradient(circle at 100% 50%, transparent 12px, #000 12.5px) right/51% 100% no-repeat
              `,
              mask: `
                radial-gradient(circle at 0 50%, transparent 12px, #000 12.5px) left/51% 100% no-repeat,
                radial-gradient(circle at 100% 50%, transparent 12px, #000 12.5px) right/51% 100% no-repeat
              `,
              background: 'rgba(255,255,255,.07)',
            }}
          >
            <div style={{ padding: '20px 28px' }}>
              {/* 티켓 상단 헤더줄 */}
              <div className="flex justify-between items-center" style={{ marginBottom: 14 }}>
                <span className="font-unbounded font-black" style={{ fontSize: 8, letterSpacing: '.14em', color: '#C9C3F5' }}>LCK · TICKET</span>
                <span style={{ fontSize: 8, color: 'rgba(255,255,255,.3)', letterSpacing: '.08em' }}>AUTO OCR</span>
              </div>

              {/* 스캔 영역 */}
              {ticketPreview ? (
                <div className="relative" style={{ marginBottom: 14 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ticketPreview} alt="티켓" style={{ width: '100%', maxHeight: 160, objectFit: 'contain', background: 'rgba(255,255,255,.04)' }} />
                  <button type="button" onClick={() => { setTicketFile(null); setTicketPreview(null) }}
                    className="absolute top-2 right-2 flex items-center justify-center font-unbounded font-black"
                    style={{ width: 22, height: 22, background: 'rgba(0,0,0,.8)', color: '#fff', fontSize: 9 }}
                  >✕</button>
                </div>
              ) : (
                <div style={{ border: '1px dashed rgba(255,255,255,.22)', padding: '20px 12px', marginBottom: 14 }}>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => ticketCameraRef.current?.click()}
                      className="flex-1 flex flex-col items-center gap-1.5 font-unbounded font-black"
                      style={{ color: '#B9B2F5', fontSize: 9, letterSpacing: '.1em', paddingTop: 4, paddingBottom: 4 }}
                    >
                      <CameraIcon /><span>CAMERA</span>
                    </button>
                    <div style={{ width: 1, background: 'rgba(255,255,255,.12)', alignSelf: 'stretch' }} />
                    <button type="button" onClick={() => ticketInputRef.current?.click()}
                      className="flex-1 flex flex-col items-center gap-1.5 font-unbounded font-black"
                      style={{ color: '#B9B2F5', fontSize: 9, letterSpacing: '.1em', paddingTop: 4, paddingBottom: 4 }}
                    >
                      <GalleryIcon /><span>GALLERY</span>
                    </button>
                  </div>
                </div>
              )}

              {/* 티켓 하단 장식줄 */}
              <div className="flex flex-col gap-[5px]">
                {[100, 60, 80, 45].map((w, i) => (
                  <div key={i} style={{ height: 2, width: `${w}%`, background: 'rgba(255,255,255,.1)' }} />
                ))}
              </div>
            </div>
          </div>

          <input ref={ticketCameraRef} type="file" accept="image/*" capture="environment" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />
          <input ref={ticketInputRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && handleTicketFile(e.target.files[0])} />

          {ticketFile && (
            <button type="button" onClick={handleOcr} disabled={ocrLoading}
              className="w-full font-unbounded font-black mt-2"
              style={{ background: '#C9C3F5', color: '#1A1438', fontSize: 11, letterSpacing: '.1em', height: 44, opacity: ocrLoading ? .5 : 1 }}
            >
              {ocrLoading ? 'SCANNING...' : 'AUTO SCAN'}
            </button>
          )}
        </div>

        {/* ── 날짜 (커스텀 디스플레이) ── */}
        <div>
          <span style={label9}>DATE <span style={{ color: '#C9C3F5' }}>✱</span></span>
          <div style={{ position: 'relative' }}>
            <div style={{ background: 'rgba(255,255,255,.07)', border: '1px solid rgba(255,255,255,.2)', padding: '18px 20px' }}>
              {matchDate ? (
                <div className="flex items-end gap-4">
                  <div>
                    <span className="font-unbounded font-black" style={{ fontSize: 36, color: '#FFFFFF', lineHeight: 1 }}>{day}</span>
                    <span style={{ fontSize: 8, letterSpacing: '.1em', color: '#B9B2F5', display: 'block', marginTop: 6 }}>DAY</span>
                  </div>
                  <span style={{ fontSize: 20, color: 'rgba(255,255,255,.25)', marginBottom: 16 }}>·</span>
                  <div>
                    <span className="font-unbounded font-black" style={{ fontSize: 22, color: '#C9C3F5', lineHeight: 1 }}>{month}</span>
                    <span style={{ fontSize: 8, letterSpacing: '.1em', color: '#B9B2F5', display: 'block', marginTop: 6 }}>MON</span>
                  </div>
                  <span style={{ fontSize: 20, color: 'rgba(255,255,255,.25)', marginBottom: 16 }}>·</span>
                  <div>
                    <span className="font-unbounded font-black" style={{ fontSize: 22, color: '#C9C3F5', lineHeight: 1 }}>{year}</span>
                    <span style={{ fontSize: 8, letterSpacing: '.1em', color: '#B9B2F5', display: 'block', marginTop: 6 }}>YEAR</span>
                  </div>
                </div>
              ) : (
                <span className="font-noto" style={{ fontSize: 14, color: 'rgba(255,255,255,.25)' }}>날짜를 선택하세요</span>
              )}
            </div>
            <input type="date" name="match_date" required value={matchDate}
              onChange={e => setMatchDate(e.target.value)}
              style={{ position: 'absolute', inset: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }}
            />
          </div>
        </div>

        {/* ── 팀 선택 ── */}
        <div>
          <span style={label9}>HOME TEAM <span style={{ color: '#C9C3F5' }}>✱</span></span>
          <div className="grid grid-cols-5 gap-1.5" style={{ marginBottom: 20 }}>
            {TEAMS.map(({ short, full }) => (
              <button key={full} type="button" onClick={() => handleHomeTeamChange(full)}
                className="font-unbounded font-black"
                style={{
                  height: 44, fontSize: 10, letterSpacing: '.04em',
                  background: homeTeam === full ? '#C9C3F5' : 'rgba(255,255,255,.07)',
                  color: homeTeam === full ? '#1A1438' : '#FFFFFF',
                  border: homeTeam === full ? 'none' : '1px solid rgba(255,255,255,.18)',
                }}
              >{short}</button>
            ))}
          </div>
          <input type="hidden" name="home_team" value={homeTeam} required />

          <span style={label9}>AWAY TEAM <span style={{ color: '#C9C3F5' }}>✱</span></span>
          <div className="grid grid-cols-5 gap-1.5">
            {TEAMS.map(({ short, full }) => {
              const disabled = full === homeTeam
              const selected = awayTeam === full
              return (
                <button key={full} type="button"
                  onClick={() => { if (!disabled) { setAwayTeam(full); setCheeringTeam('') } }}
                  className="font-unbounded font-black"
                  style={{
                    height: 44, fontSize: 10, letterSpacing: '.04em',
                    background: selected ? '#C9C3F5' : 'rgba(255,255,255,.07)',
                    color: selected ? '#1A1438' : disabled ? 'rgba(255,255,255,.2)' : '#FFFFFF',
                    border: selected ? 'none' : '1px solid rgba(255,255,255,.18)',
                    opacity: disabled ? .35 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                  }}
                >{short}</button>
              )
            })}
          </div>
          <input type="hidden" name="away_team" value={awayTeam} required />
        </div>

        {/* 응원팀 */}
        {cheeringOptions.length > 0 && (
          <div>
            <span style={label9}>CHEERING FOR</span>
            <div className="flex gap-2">
              {cheeringOptions.map(full => {
                const short = TEAMS.find(t => t.full === full)?.short ?? full
                return (
                  <button key={full} type="button"
                    onClick={() => setCheeringTeam(full === cheeringTeam ? '' : full)}
                    className="flex-1 font-unbounded font-black"
                    style={{
                      height: 48, fontSize: 12, letterSpacing: '.06em',
                      background: cheeringTeam === full ? '#C9C3F5' : 'transparent',
                      color: cheeringTeam === full ? '#1A1438' : '#FFFFFF',
                      border: cheeringTeam === full ? 'none' : '1px solid rgba(255,255,255,.25)',
                    }}
                  >{short}</button>
                )
              })}
            </div>
            <input type="hidden" name="cheering_team" value={cheeringTeam} />
          </div>
        )}

        {/* ── 경기장 / 좌석 ── */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label style={label9}>VENUE</label>
            <input type="text" name="venue" placeholder="예) 롤파크" value={venue}
              onChange={e => setVenue(e.target.value)}
              style={darkInput} className="placeholder:text-white/25"
            />
          </div>
          <div>
            <label style={label9}>SEAT</label>
            <input type="text" name="seat" placeholder="예) A1열" value={seat}
              onChange={e => setSeat(e.target.value)}
              style={darkInput} className="placeholder:text-white/25"
            />
          </div>
        </div>

        {/* ── 결과 ── */}
        <div>
          <span style={label9}>RESULT</span>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setResult('win')}
              className="font-unbounded font-black"
              style={{
                height: 56, fontSize: 16, letterSpacing: '.1em',
                background: result === 'win' ? '#C9C3F5' : 'transparent',
                color: result === 'win' ? '#1A1438' : 'rgba(255,255,255,.35)',
                border: result === 'win' ? 'none' : '1px solid rgba(255,255,255,.2)',
              }}
            >WIN</button>
            <button type="button" onClick={() => setResult('lose')}
              className="font-unbounded font-black"
              style={{
                height: 56, fontSize: 16, letterSpacing: '.1em',
                background: result === 'lose' ? '#C8102E' : 'transparent',
                color: result === 'lose' ? '#FFFFFF' : 'rgba(255,255,255,.35)',
                border: result === 'lose' ? 'none' : '1px solid rgba(255,255,255,.2)',
              }}
            >LOSE</button>
          </div>
          <input type="hidden" name="result" value={result} />
        </div>

        {/* ── 사진 ── */}
        <div>
          <span style={label9}>PHOTOS</span>
          {photoPreviews.length > 0 && (
            <div className="grid grid-cols-3 gap-1 mb-3">
              {photoPreviews.map((src, i) => (
                <div key={i} className="relative aspect-square">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => removePhoto(i)}
                    className="absolute top-1 right-1 flex items-center justify-center font-unbounded font-black"
                    style={{ width: 20, height: 20, background: 'rgba(0,0,0,.8)', color: '#fff', fontSize: 9 }}
                  >✕</button>
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            {[
              { ref: photoCameraRef, capture: true, label: 'CAMERA', icon: <CameraIcon size={16} /> },
              { ref: photoInputRef,  capture: false, label: 'ADD',    icon: <GalleryIcon size={16} /> },
            ].map(({ ref, capture, label, icon }) => (
              <button key={label} type="button" onClick={() => ref.current?.click()}
                className="flex-1 flex items-center justify-center gap-2 font-unbounded font-black"
                style={{ border: '1px dashed rgba(255,255,255,.25)', height: 44, color: '#B9B2F5', fontSize: 10, letterSpacing: '.1em' }}
              >{icon}{label}</button>
            ))}
          </div>
          <input ref={photoCameraRef} type="file" accept="image/*" capture="environment" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
          <input ref={photoInputRef} type="file" accept="image/*" multiple className="hidden"
            onChange={e => e.target.files && handlePhotosAdd(e.target.files)} />
        </div>

        {/* ── 세트별 평가 (토글) ── */}
        <div>
          <div className="flex items-center justify-between" style={{ marginBottom: setEnabled ? 16 : 0 }}>
            <span style={label9} className="!mb-0">SET REVIEW</span>
            <div className="flex items-center gap-3">
              {setEnabled && (
                <>
                  <button type="button" onClick={() => setTotalSets(n => Math.max(1, n - 1))}
                    className="font-unbounded font-black"
                    style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,.2)', color: 'rgba(255,255,255,.5)', fontSize: 16 }}
                  >−</button>
                  <span className="font-unbounded font-black" style={{ fontSize: 11, color: '#C9C3F5', minWidth: 36, textAlign: 'center' }}>{totalSets}SET</span>
                  <button type="button" onClick={() => setTotalSets(n => Math.min(5, n + 1))}
                    className="font-unbounded font-black"
                    style={{ width: 28, height: 28, border: '1px solid rgba(255,255,255,.2)', color: 'rgba(255,255,255,.5)', fontSize: 16 }}
                  >+</button>
                </>
              )}
              <button type="button" onClick={() => setSetEnabled(v => !v)}
                style={{
                  width: 44, height: 24, borderRadius: 999,
                  background: setEnabled ? '#C9C3F5' : 'rgba(255,255,255,.18)',
                  position: 'relative', transition: 'background .2s', flexShrink: 0,
                }}
              >
                <span style={{
                  position: 'absolute', top: 3,
                  left: setEnabled ? 23 : 3,
                  width: 18, height: 18, borderRadius: '50%',
                  background: setEnabled ? '#1A1438' : '#FFFFFF',
                  transition: 'left .2s',
                }} />
              </button>
            </div>
          </div>
          {[1,2,3,4,5].map(n =>
            setEnabled && n <= totalSets ? (
              <div key={n} style={{ marginBottom: 12 }}>
                <label style={{ ...label9, fontSize: 8 }}>SET {n}</label>
                <textarea name={`set${n}_review`} rows={2} placeholder={`${n}세트 메모`}
                  style={{ ...darkInput, resize: 'none' }} className="placeholder:text-white/25"
                />
              </div>
            ) : (
              <input key={n} type="hidden" name={`set${n}_review`} value="" />
            )
          )}
        </div>

        {/* ── 후기 ── */}
        <div>
          <label style={label9}>REVIEW</label>
          <textarea name="review" rows={4} placeholder="오늘 직관 어땠나요?"
            style={{ ...darkInput, resize: 'none' }} className="placeholder:text-white/25"
          />
        </div>

        {/* ── MVP ── */}
        <div>
          <label style={label9}>MY MVP</label>
          <input type="text" name="my_mvp" placeholder="오늘의 MVP는?"
            style={darkInput} className="placeholder:text-white/25"
          />
        </div>

        {/* ── 저장 ── */}
        <button type="submit" disabled={isPending}
          className="w-full font-unbounded font-black"
          style={{ background: '#FFFFFF', color: '#0B0B0F', fontSize: 13, letterSpacing: '.1em', height: 56, opacity: isPending ? .5 : 1 }}
        >{isPending ? 'SAVING...' : 'SAVE'}</button>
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
