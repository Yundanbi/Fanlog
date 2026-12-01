export const instant = false

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LogoutButton from '@/components/logout-button'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 h-14 flex items-center justify-between">
        <span className="text-lg font-bold text-gray-900">Fanlog</span>
        <LogoutButton />
      </header>
      <main className="max-w-lg mx-auto pb-10">
        {children}
      </main>
    </div>
  )
}
