// 화면 안내 대본(src/data/guides.ts)과 개념 카드 나레이션 대본(src/data/narration.ts)을
// AI Studio에 붙여 넣기 좋은 문서(design/narration-script.md)로 만든다.
// 실행: node design/make-narration-script.mts
import { writeFileSync } from 'node:fs'
import { CARDS } from '../src/data/cards.ts'
import { GUIDES } from '../src/data/guides.ts'
import { NARRATION, NARRATION_STYLE } from '../src/data/narration.ts'

const GUIDE_NAMES: Record<string, string> = {
  start: '시작 화면',
  map: '단계 지도',
  cards: '1단계 개념 카드',
  simulation: '2단계 교실 전파 실험',
  order: '3단계 예방수칙 순서 맞추기',
  situation: '4단계 이럴 땐 어떻게?',
  final: '5단계 마무리 퀴즈',
}

const tick = '`'
let md = `# 화면 안내·개념 카드 나레이션 대본 (Google AI Studio용)

## 만드는 방법
1. Google AI Studio의 **Generate speech**(모델: Gemini TTS)를 연다.
2. **Style instructions**(말투 지시)에 아래 "말투"를 붙여 넣고, 첫 화면 음성과 **같은 목소리(Voice)**를 고른다. 모두 같은 목소리로 만든다.
3. 대본을 하나씩 붙여 넣고 실행 → 다운로드한다.
4. 받은 파일 이름을 아래 **파일 이름**으로 바꿔 넣는다: 화면 안내는 ${tick}public/guide/${tick}, 개념 카드는 ${tick}public/narration/${tick}. (다운로드 폴더에 두고 Claude에게 말해도 된다.)

## 말투 (Style instructions)
${NARRATION_STYLE}

# A. 화면 안내 (화면이 바뀔 때마다 나오는 안내, ${Object.keys(GUIDES).length}개)

`
Object.entries(GUIDES).forEach(([id, text], i) => {
  md += `## A${i + 1}. ${GUIDE_NAMES[id] ?? id}\n- 파일 이름: ${tick}${id}.wav${tick} → public/guide/\n\n${text}\n\n`
})

md += `# B. 개념 카드 나레이션 (카드의 "🔊 들어 보기", ${CARDS.length}개)\n\n`
CARDS.forEach((card, i) => {
  md += `## B${i + 1}. ${card.emoji} ${card.title}\n- 파일 이름: ${tick}${card.id}.wav${tick} → public/narration/\n\n${NARRATION[card.id] ?? '(대본 없음)'}\n\n`
})

writeFileSync(new URL('./narration-script.md', import.meta.url), md)
console.log('design/narration-script.md 작성 완료')
