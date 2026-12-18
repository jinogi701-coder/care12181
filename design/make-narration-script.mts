// 나레이션 대본(src/data/narration.ts)을 AI Studio에 붙여 넣기 좋은 문서(design/narration-script.md)로 만든다.
// 실행: node design/make-narration-script.mts
import { writeFileSync } from 'node:fs'
import { CARDS } from '../src/data/cards.ts'
import { NARRATION, NARRATION_STYLE } from '../src/data/narration.ts'

let md = `# 개념 카드 나레이션 대본 (Google AI Studio용)

## 만드는 방법
1. Google AI Studio의 **Generate speech**(모델: Gemini TTS)를 연다.
2. **Style instructions**(말투 지시)에 아래 "말투"를 붙여 넣고, 목소리(Voice)를 하나 고른다. 9개 모두 **같은 목소리**로 만든다.
3. 카드마다 대본을 붙여 넣고 실행 → 다운로드한다.
4. 받은 파일 이름을 아래 **파일 이름**으로 바꿔 \`public/narration/\` 폴더에 넣는다. (다운로드 폴더에 두고 Claude에게 말해도 된다.)

## 말투 (Style instructions)
${NARRATION_STYLE}

`
CARDS.forEach((card, i) => {
  md += `## ${i + 1}. ${card.emoji} ${card.title}\n- 파일 이름: \`${card.id}.wav\`\n\n${NARRATION[card.id] ?? '(대본 없음)'}\n\n`
})
writeFileSync(new URL('./narration-script.md', import.meta.url), md)
console.log('design/narration-script.md 작성 완료')
