'use client'

import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const supabase = createClient()

  async function loginWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  async function loginWithKakao() {
    await supabase.auth.signInWithOAuth({
      provider: 'kakao',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5">
      {/* 로고 */}
      <div className="mb-16 text-center">
        <h1 className="font-unbounded font-black text-white" style={{ fontSize: 36, letterSpacing: '.04em', lineHeight: 1 }}>
          FANLOG
        </h1>
        <p className="font-noto text-white/50 mt-3" style={{ fontSize: 13 }}>
          나의 LCK 직관 기록을 모아보세요
        </p>
      </div>

      <div className="w-full" style={{ maxWidth: 350 }}>
        {/* Google 로그인 */}
        <button
          onClick={loginWithGoogle}
          className="flex w-full items-center justify-center gap-3 font-unbounded font-black"
          style={{
            height: 52,
            background: '#FFFFFF',
            color: '#0B0B0F',
            fontSize: 13,
            letterSpacing: '.06em',
            marginBottom: 12,
          }}
        >
          <GoogleIcon />
          GOOGLE
        </button>

        {/* 카카오 로그인 */}
        <button
          onClick={loginWithKakao}
          className="flex w-full items-center justify-center gap-3 font-unbounded font-black"
          style={{
            height: 52,
            background: '#FEE500',
            color: '#0B0B0F',
            fontSize: 13,
            letterSpacing: '.06em',
          }}
        >
          <KakaoIcon />
          KAKAO
        </button>
      </div>

      <p className="font-noto text-center mt-10" style={{ fontSize: 12, color: 'rgba(255,255,255,.3)' }}>
        로그인하면 개인 직관 기록이 안전하게 저장됩니다
      </p>
    </main>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  )
}

function KakaoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path fillRule="evenodd" clipRule="evenodd" d="M9 1.5C4.858 1.5 1.5 4.134 1.5 7.38c0 2.07 1.372 3.888 3.444 4.932l-.878 3.274a.188.188 0 0 0 .288.202L8.49 13.14c.167.015.336.023.51.023 4.142 0 7.5-2.634 7.5-5.883C16.5 4.134 13.142 1.5 9 1.5Z" fill="#191919"/>
    </svg>
  )
}
