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
  photos: string[]
  set1_review: string | null
  set2_review: string | null
  set3_review: string | null
  set4_review: string | null
  set5_review: string | null
  created_at: string
}
