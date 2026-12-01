'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function saveOnboarding(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const favoriteTeams = formData.getAll('favorite_teams') as string[]
  const favoritePlayers = formData.getAll('favorite_players') as string[]

  await supabase.from('user_profiles').upsert({
    id: user.id,
    favorite_teams: favoriteTeams,
    favorite_players: favoritePlayers,
  })

  redirect('/home')
}
