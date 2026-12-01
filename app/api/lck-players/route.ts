import { NextResponse } from 'next/server'

// Leaguepedia Cargo API — 공개 무료 API
// 팀 약칭 → full name 매핑
const SHORT_TO_FULL: Record<string, string> = {
  'T1':  'T1',
  'GEN': 'Gen.G',
  'KT':  'KT Rolster',
  'DRX': 'DRX',
  'NS':  'Nongshim RedForce',
  'HLE': 'Hanwha Life Esports',
  'LSB': 'Liiv SANDBOX',
  'BNK': 'BNK FearX',
  'BRN': 'OK BRION',
  'DK':  'Dplus KIA',
}

const LCK_SHORTS = Object.keys(SHORT_TO_FULL)

export async function GET() {
  try {
    const where = `Players.IsRetired="0" AND Players.Team IN (${LCK_SHORTS.map(t => `"${t}"`).join(',')})`
    const url = new URL('https://lol.fandom.com/api.php')
    url.searchParams.set('action', 'cargoquery')
    url.searchParams.set('tables', 'Players')
    url.searchParams.set('fields', 'Players.ID,Players.Team,Players.Image,Players.Role')
    url.searchParams.set('where', where)
    url.searchParams.set('limit', '100')
    url.searchParams.set('format', 'json')

    const res = await fetch(url.toString(), {
      next: { revalidate: 3600 }, // 1시간 캐시
    })
    const data = await res.json()

    const players = (data.cargoquery ?? [])
      .map((item: { title: Record<string, string> }) => ({
        id: item.title.ID,
        team: SHORT_TO_FULL[item.title.Team] ?? item.title.Team,
        teamShort: item.title.Team,
        photo: item.title.Image
          ? `https://lol.fandom.com/wiki/Special:FilePath/${encodeURIComponent(item.title.Image)}`
          : null,
        role: item.title.Role,
      }))
      .filter((p: { id: string }) => !!p.id)

    return NextResponse.json(players)
  } catch {
    return NextResponse.json([])
  }
}
