// 수업 1단계 개념 카드 학습 (PRD 4.1)
// 이전/다음 버튼, 화면 밀기(스와이프), 키보드 ←→로 카드를 넘긴다.
// 모든 카드를 한 번씩 보면 "다 봤어요" 버튼이 나타나고, 누르면 다음 단계가 열린다.
import { useEffect, useRef, useState } from 'react'
import { GuardianSays } from '../components/Guardian'
import { CARDS, type ConceptCard } from '../data/cards'
import { ScreenGuide } from '../components/ScreenGuide'
import { GUIDES } from '../data/guides'
import { NARRATION } from '../data/narration'

interface Props {
  number: number
  alreadyDone: boolean
  onComplete: () => void
  onBack: () => void
}

const SWIPE_DISTANCE = 60 // 이만큼(px) 이상 밀면 카드를 넘긴다

export function CardStage({ number, alreadyDone, onComplete, onBack }: Props) {
  const [index, setIndex] = useState(0)
  const [direction, setDirection] = useState<'next' | 'prev'>('next')
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]))
  // 처음 들어오면 1단계 안내("1단계, 개념 카드예요…")를 먼저 하고, 끝나면 1번 카드 설명으로 이어진다
  const [introDone, setIntroDone] = useState(false)
  const swipeStart = useRef<number | null>(null)

  const allSeen = seen.size === CARDS.length
  const isFirst = index === 0
  const isLast = index === CARDS.length - 1

  function go(to: number) {
    if (to < 0 || to >= CARDS.length || to === index) return
    setDirection(to > index ? 'next' : 'prev')
    setIndex(to)
    setIntroDone(true) // 다른 카드로 넘어가면 첫 안내는 끝난 것으로 본다
    setSeen((s) => new Set(s).add(to))
  }

  // 키보드 ←→ (크롬북용)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') go(index + 1)
      if (e.key === 'ArrowLeft') go(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const card = CARDS[index]

  return (
    <main className="min-h-full bg-paper px-4 pb-28 pt-5 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="sketch-btn sketch-paper px-5 text-lg" onClick={onBack}>
            ← 단계 지도
          </button>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{number}단계 🃏 개념 카드</h1>
          <div className="rounded-full border-2 border-ink bg-white px-4 py-1.5 text-lg font-bold">
            {index + 1} / {CARDS.length}
          </div>
        </header>

        {/* 카드 위치 점: 지금 카드는 주황, 본 카드는 노랑, 안 본 카드는 흰색. 눌러서 바로 갈 수 있다 */}
        <nav aria-label="카드 목록" className="flex flex-wrap justify-center gap-1">
          {CARDS.map((c, i) => (
            <button
              key={c.id}
              type="button"
              aria-label={`${i + 1}번 카드: ${c.title}${seen.has(i) ? '' : ' (아직 안 봄)'}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className="flex size-9 items-center justify-center"
            >
              <span
                className={[
                  'block rounded-full border-2 border-ink transition-all',
                  i === index ? 'h-4 w-8 bg-tangerine' : seen.has(i) ? 'size-4 bg-butter' : 'size-4 bg-white',
                ].join(' ')}
              />
            </button>
          ))}
        </nav>

        <div
          className="touch-pan-y"
          onPointerDown={(e) => (swipeStart.current = e.clientX)}
          onPointerUp={(e) => {
            if (swipeStart.current === null) return
            const dx = e.clientX - swipeStart.current
            swipeStart.current = null
            if (dx <= -SWIPE_DISTANCE) go(index + 1)
            if (dx >= SWIPE_DISTANCE) go(index - 1)
          }}
          onPointerCancel={() => (swipeStart.current = null)}
        >
          <CardView key={card.id} card={card} direction={direction} />
        </div>

        {/* 지킴이가 카드마다 설명한다 (음성: public/narration/<카드 id>.wav). 다음·이전 등 버튼을 누르면 멈춘다 */}
        {!introDone && index === 0 ? (
          <ScreenGuide key="intro" inline text={GUIDES.cards} src="/guide/cards.wav" onDone={() => setIntroDone(true)} />
        ) : (
          <ScreenGuide key={card.id} inline text={NARRATION[card.id] ?? card.lines.join(' ')} src={`/narration/${card.id}.wav`} />
        )}

        <div className="flex items-center justify-between gap-3">
          <button type="button" className="sketch-btn sketch-paper px-6 text-xl" disabled={isFirst} onClick={() => go(index - 1)}>
            ◀ 이전
          </button>
          {!isLast && (
            <button type="button" className="sketch-btn sketch-yellow px-8 text-xl" onClick={() => go(index + 1)}>
              다음 ▶
            </button>
          )}
          {isLast && !allSeen && (
            <p className="text-right text-lg font-semibold">아직 안 본 카드가 있어요. 흰 점을 눌러 봐요!</p>
          )}
        </div>

        {allSeen && (
          <div className="flex flex-col items-center gap-3 rounded-3xl border-[3px] border-ink bg-[#eef7d6] p-5 text-center">
            <GuardianSays size={64}>
              {alreadyDone
                ? '복습 끝! 다시 봐도 잘 기억하고 있지?'
                : '카드를 모두 봤어! 이제 바이러스가 어떻게 퍼지는지 실험하러 가자.'}
            </GuardianSays>
            <button type="button" className="sketch-btn sketch-yellow px-10 py-2 text-2xl" onClick={onComplete}>
              {alreadyDone ? '단계 지도로' : '다 봤어요! ✅'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

function CardView({ card, direction }: { card: ConceptCard; direction: 'next' | 'prev' }) {
  return (
    <article
      className={[
        'flex flex-col gap-4 rounded-[2rem] border-[3px] border-ink bg-white p-6 shadow-[0_6px_0_var(--color-ink)] sm:p-8',
        direction === 'next' ? 'animate-[card-in-right_0.3s_ease-out]' : 'animate-[card-in-left_0.3s_ease-out]',
      ].join(' ')}
    >
      <div className="flex items-center gap-4">
        <span
          aria-hidden
          className="flex size-20 shrink-0 items-center justify-center rounded-3xl border-2 border-ink bg-butter text-5xl"
        >
          {card.emoji}
        </span>
        <h2 className="text-2xl font-extrabold sm:text-3xl">{card.title}</h2>
      </div>

      <ul className="flex flex-col gap-2">
        {card.lines.map((line) => (
          <li key={line} className="flex gap-2 text-xl leading-relaxed">
            <span aria-hidden className="text-tangerine">
              ●
            </span>
            <span>{line}</span>
          </li>
        ))}
      </ul>

      {card.compare && (
        <div className="overflow-hidden rounded-2xl border-2 border-ink">
          <table className="w-full table-fixed text-center text-lg">
            <thead>
              <tr>
                <th className="w-[28%] bg-paper-dark p-2">구분</th>
                <th className="bg-sky-soft p-2 whitespace-nowrap">🤧 감기</th>
                <th className="bg-peach p-2 whitespace-nowrap">🤒 독감</th>
              </tr>
            </thead>
            <tbody>
              {card.compare.map((row) => (
                <tr key={row.label} className="border-t-2 border-ink/15">
                  <th className="bg-paper p-2 font-bold">{row.label}</th>
                  <td className="p-2">{row.cold}</td>
                  <td className="p-2 font-bold text-[#c0561a]">{row.flu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {card.terms && (
        <dl className="flex flex-col gap-1 rounded-2xl border-2 border-dashed border-peach bg-paper p-4 text-lg">
          {card.terms.map((t) => (
            <div key={t.word}>
              <dt className="inline font-bold text-[#c0561a]">📖 {t.word}: </dt>
              <dd className="inline">{t.meaning}</dd>
            </div>
          ))}
        </dl>
      )}

      {card.tip && (
        <p className="rounded-2xl bg-butter/40 p-4 text-lg font-semibold">💬 지킴이 한마디: {card.tip}</p>
      )}
    </article>
  )
}
