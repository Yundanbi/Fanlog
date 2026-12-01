import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TabBar from '@/components/tab-bar'

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-dvh">
      <main className="max-w-[430px] mx-auto pb-[84px]">
        {children}
      </main>
      <TabBar />
    </div>
  )
}
