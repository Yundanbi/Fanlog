export type DiaryEntry = {
  id: string
  user_id: string
  match_date: string
  home_team: string
  away_team: string
  cheering_team: string | null
  venue: string | null
  seat: string | null
  review: string | null
  result: 'win' | 'lose' | 'unknown' | null
  my_mvp: string | null
  created_at: string
}
