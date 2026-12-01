// LCK 팀 이름 → 정규 이름 매핑
const TEAM_ALIASES: Record<string, string> = {
  'T1': 'T1', '티원': 'T1', 'SKT': 'T1',
  'GEN.G': 'Gen.G', 'GENG': 'Gen.G', '젠지': 'Gen.G', 'GEN': 'Gen.G',
  'KT ROLSTER': 'KT Rolster', 'KT': 'KT Rolster', '케이티': 'KT Rolster',
  'DRX': 'DRX', '디알엑스': 'DRX',
  'NONGSHIM': 'Nongshim RedForce', 'NONGSHIM REDFORCE': 'Nongshim RedForce', '농심': 'Nongshim RedForce', 'NS': 'Nongshim RedForce',
  'HANWHA': 'Hanwha Life Esports', 'HANWHA LIFE': 'Hanwha Life Esports', '한화': 'Hanwha Life Esports', '한화생명': 'Hanwha Life Esports', 'HLE': 'Hanwha Life Esports',
  'LIIV': 'Liiv SANDBOX', 'LIIV SANDBOX': 'Liiv SANDBOX', 'LSB': 'Liiv SANDBOX', '리브': 'Liiv SANDBOX',
  'BNK': 'BNK FearX', 'BNK FEARX': 'BNK FearX', 'FEARX': 'BNK FearX', '피어엑스': 'BNK FearX',
  'OK BRION': 'OK BRION', 'BRION': 'OK BRION', '브리온': 'OK BRION',
  'DPLUS': 'Dplus KIA', 'DPLUS KIA': 'Dplus KIA', 'DK': 'Dplus KIA', '디플러스': 'Dplus KIA',
}

function findTeam(text: string): string | null {
  const upper = text.toUpperCase()
  for (const [alias, canonical] of Object.entries(TEAM_ALIASES)) {
    if (upper.includes(alias.toUpperCase())) return canonical
  }
  return null
}

function parseTicketText(text: string) {
  const result: Record<string, string | null> = {
    match_date: null,
    home_team: null,
    away_team: null,
    venue: null,
    seat: null,
  }

  // 날짜 추출: YYYY년 MM월 DD일 or YYYY.MM.DD or YYYY/MM/DD
  const dateMatch = text.match(/(\d{4})[년.\-\/][\s]?(\d{1,2})[월.\-\/][\s]?(\d{1,2})/)
  if (dateMatch) {
    result.match_date = `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}-${dateMatch[3].padStart(2, '0')}`
  }

  // 팀 추출: "팀A vs 팀B" 또는 "팀A VS 팀B" 패턴
  const vsMatch = text.match(/(.{2,20})\s+[Vv][Ss]\.?\s+(.{2,20})/)
  if (vsMatch) {
    const team1 = findTeam(vsMatch[1])
    const team2 = findTeam(vsMatch[2])
    if (team1) result.home_team = team1
    if (team2) result.away_team = team2
  }

  // vs 패턴이 없을 경우 전체 텍스트에서 팀 검색
  if (!result.home_team || !result.away_team) {
    const foundTeams: string[] = []
    for (const [alias, canonical] of Object.entries(TEAM_ALIASES)) {
      if (text.toUpperCase().includes(alias.toUpperCase()) && !foundTeams.includes(canonical)) {
        foundTeams.push(canonical)
      }
      if (foundTeams.length === 2) break
    }
    if (!result.home_team && foundTeams[0]) result.home_team = foundTeams[0]
    if (!result.away_team && foundTeams[1]) result.away_team = foundTeams[1]
  }

  // 경기장 추출
  if (/롤파크|LoL Park|LCK Arena/i.test(text)) {
    result.venue = '롤파크'
  }

  // 좌석 추출: "A구역", "1층", "블록" 등 패턴
  const seatMatch = text.match(/([A-Za-z가-힣]\s*구역[^\n]*|[0-9]+열\s*[0-9]+번|블록[^\n]*)/)
  if (seatMatch) {
    result.seat = seatMatch[0].trim().replace(/\s+/g, ' ')
  }

  return result
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const image = formData.get('image') as File

    if (!image) {
      return Response.json({ error: '이미지가 없습니다' }, { status: 400 })
    }

    const bytes = await image.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')

    // Google Cloud Vision API 호출
    const visionRes = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${process.env.GOOGLE_VISION_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content: base64 },
            features: [{ type: 'TEXT_DETECTION' }],
          }],
        }),
      }
    )

    const visionData = await visionRes.json()

    if (visionData.error) {
      return Response.json({ error: visionData.error.message }, { status: 400 })
    }

    const detectedText: string = visionData.responses?.[0]?.textAnnotations?.[0]?.description ?? ''

    if (!detectedText) {
      return Response.json({ error: '텍스트를 인식하지 못했습니다' }, { status: 422 })
    }

    const result = parseTicketText(detectedText)
    return Response.json(result)
  } catch (error) {
    console.error('OCR error:', error)
    return Response.json({ error: 'OCR 처리 중 오류가 발생했습니다' }, { status: 500 })
  }
}
