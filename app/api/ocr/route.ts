import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic()

const LCK_TEAMS = [
  'T1', 'Gen.G', 'KT Rolster', 'DRX', 'Nongshim RedForce',
  'Hanwha Life Esports', 'Liiv SANDBOX', 'BNK FearX', 'OK BRION', 'Dplus KIA',
]

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const image = formData.get('image') as File

    if (!image) {
      return Response.json({ error: '이미지가 없습니다' }, { status: 400 })
    }

    const bytes = await image.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const mediaType = image.type as 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 500,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: { type: 'base64', media_type: mediaType, data: base64 },
            },
            {
              type: 'text',
              text: `이 LCK 경기 티켓 이미지에서 아래 정보를 추출해 JSON만 반환하세요. 추가 설명 없이 JSON만.

LCK 팀 목록: ${LCK_TEAMS.join(', ')}

{
  "match_date": "YYYY-MM-DD 형식, 없으면 null",
  "home_team": "홈팀 (위 팀 목록 중 하나), 없으면 null",
  "away_team": "어웨이팀 (위 팀 목록 중 하나), 없으면 null",
  "venue": "경기장 이름, 없으면 null",
  "seat": "좌석 정보, 없으면 null"
}`,
            },
          ],
        },
      ],
    })

    const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
    const data = JSON.parse(text.trim())
    return Response.json(data)
  } catch (error) {
    console.error('OCR error:', error)
    return Response.json({ error: 'OCR 처리 중 오류가 발생했습니다' }, { status: 500 })
  }
}
