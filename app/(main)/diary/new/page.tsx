'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { createDiaryEntry } from './actions'

const LCK_TEAMS = [
  'T1', 'Gen.G', 'KT Rolster', 'DRX', 'Nongshim RedForce',
  'Hanwha Life Esports', 'Liiv SANDBOX', 'BNK FearX', 'OK BRION', 'Dplus KIA',
]

export default function NewDiaryPage() {
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    startTransition(async () => {
      await createDiaryEntry(formData)
    })
  }

  return (
    <div className="px-4 py-6">
      {/* 상단 헤더 */}
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-gray-500 hover:text-gray-800 transition"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-xl font-bold text-gray-900">직관 기록 추가</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* 경기 날짜 */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">
            경기 날짜 <span className="text-red-400">*</span>
          </label>
          <input
            type="date"
            name="match_date"
            required
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* 홈팀 / 어웨이팀 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              홈팀 <span className="text-red-400">*</span>
            </label>
            <select
              name="home_team"
              required
              defaultValue=""
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
            >
              <option value="" disabled>선택</option>
              {LCK_TEAMS.map((team) => (
                <option key={team} value={team}>{team}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              어웨이팀 <span className="text-red-400">*</span>
            </label>
            <select
              name="away_team"
              required
              defaultValue=""
              className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
            >
              <option value="" disabled>선택</option>
              {LCK_TEAMS.map((team) => (
                <option key={team} value={team}>{team}</option>
              ))}
            </select>
          </div>
        </div>

        {/* 응원팀 */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">응원팀</label>
          <select
            name="cheering_team"
            defaultValue=""
            className="w-full border border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
          >
            <option value="">선택 안 함</option>
            {LCK_TEAMS.map((team) => (
              <option key={team} value={team}>{team}</option>
            ))}
          </select>
        </div>

        {/* 경기장 / 좌석 */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">경기장</label>
            <input
              type="text"
              name="venue"
              placeholder="예) 롤파크"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">좌석</label>
            <input
              type="text"
              name="seat"
              placeholder="예) A구역 1열"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>

        {/* 경기 결과 */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">경기 결과</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'win', label: '승리' },
              { value: 'lose', label: '패배' },
              { value: 'unknown', label: '미정' },
            ].map(({ value, label }) => (
              <label key={value} className="cursor-pointer">
                <input type="radio" name="result" value={value} className="peer hidden" defaultChecked={value === 'unknown'} />
                <div className="text-center border border-gray-200 rounded-xl py-2.5 text-sm font-medium text-gray-500 peer-checked:border-black peer-checked:text-black peer-checked:bg-black peer-checked:text-white transition">
                  {label}
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* 후기 */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">후기</label>
          <textarea
            name="review"
            rows={4}
            placeholder="오늘 직관 어땠나요?"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
          />
        </div>

        {/* 나만의 MVP */}
        <div className="space-y-1.5">
          <label className="text-sm font-medium text-gray-700">나만의 MVP</label>
          <input
            type="text"
            name="my_mvp"
            placeholder="오늘의 MVP는?"
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* 저장 버튼 */}
        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-black text-white py-3.5 rounded-xl text-sm font-semibold hover:bg-gray-800 disabled:opacity-50 transition mt-2"
        >
          {isPending ? '저장 중...' : '저장하기'}
        </button>
      </form>
    </div>
  )
}
