'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export async function createDiaryEntry(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { error } = await supabase.from('diary_entries').insert({
    user_id: user.id,
    match_date: formData.get('match_date') as string,
    home_team: formData.get('home_team') as string,
    away_team: formData.get('away_team') as string,
    cheering_team: (formData.get('cheering_team') as string) || null,
    venue: (formData.get('venue') as string) || null,
    seat: (formData.get('seat') as string) || null,
    result: (formData.get('result') as string) || 'unknown',
    review: (formData.get('review') as string) || null,
    my_mvp: (formData.get('my_mvp') as string) || null,
  })

  if (error) throw new Error(error.message)

  redirect('/diary')
}
