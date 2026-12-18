// 단계 지도 (PRD 3장): 5단계를 길처럼 보여 주고, 잠긴 단계는 자물쇠로 표시한다.
import { GuardianSays } from '../components/Guardian'
import { STAGES, type Stage, type StageId } from '../data/stages'

interface Props {
  isCompleted: (id: StageId) => boolean
  isUnlocked: (id: StageId) => boolean
  current: Stage | null
  onOpen: (id: StageId) => void
  onHome: () => void
}

export function StageMap({ isCompleted, isUnlocked, current, onOpen, onHome }: Props) {
  const doneCount = STAGES.filter((s) => isCompleted(s.id)).length

  let message: string
  if (current === null) message = '모든 단계를 끝냈어! 정말 멋진 지킴이야. 결과 화면을 선생님께 보여 드리자.'
  else if (doneCount === 0) message = '첫 번째 단계부터 시작해 보자. 반짝이는 칸을 눌러 봐!'
  else message = `잘했어! 이제 ${STAGES.indexOf(current) + 1}단계 「${current.title}」 차례야.`

  return (
    <main className="min-h-full bg-paper px-4 pb-28 pt-5 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <button type="button" className="sketch-btn sketch-paper px-5 text-lg" onClick={onHome}>
            🏠 처음 화면
          </button>
          <div className="rounded-full border-2 border-ink bg-white px-5 py-2 text-lg font-bold">
            진행 {doneCount} / {STAGES.length}
          </div>
        </header>

        <GuardianSays>{message}</GuardianSays>

        {/* 진행 막대 */}
        <div className="h-4 overflow-hidden rounded-full border-2 border-ink bg-white" aria-hidden>
          <div className="h-full bg-butter transition-all" style={{ width: `${(doneCount / STAGES.length) * 100}%` }} />
        </div>

        <ol className="grid gap-4 lg:grid-cols-5">
          {STAGES.map((stage, i) => {
            const done = isCompleted(stage.id)
            const open = isUnlocked(stage.id)
            const isCurrent = current?.id === stage.id
            return (
              <li key={stage.id}>
                <button
                  type="button"
                  disabled={!open}
                  onClick={() => onOpen(stage.id)}
                  aria-label={`${i + 1}단계 ${stage.title}${done ? ', 완료' : open ? '' : ', 잠김'}`}
                  className={[
                    'flex h-full w-full items-center gap-4 rounded-3xl border-[3px] p-4 text-left transition lg:flex-col lg:text-center',
                    done && 'border-ink bg-[#eef7d6] shadow-[0_5px_0_var(--color-ink)]',
                    isCurrent &&
                      'animate-[pulse-ring_1.8s_ease-in-out_infinite] border-ink bg-white shadow-[0_5px_0_var(--color-ink)]',
                    !open && 'cursor-not-allowed border-dashed border-ink/40 bg-paper-dark text-ink/50',
                    open && 'active:translate-y-1 active:shadow-[0_1px_0_var(--color-ink)]',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                >
                  <span
                    className={[
                      'flex size-16 shrink-0 items-center justify-center rounded-full border-2 text-4xl',
                      done ? 'border-ink bg-[#cfe9a0]' : open ? 'border-ink bg-butter' : 'border-ink/30 bg-white/60 grayscale',
                    ].join(' ')}
                  >
                    {open ? stage.emoji : '🔒'}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-base font-bold opacity-70">
                      {i + 1}단계 · 약 {stage.minutes}분
                    </span>
                    <span className="text-xl font-extrabold">{stage.title}</span>
                    <span className="text-lg leading-snug opacity-80">{stage.description}</span>
                    <span
                      className={[
                        'mt-1 text-lg font-bold',
                        done ? 'text-[#5a8a1f]' : isCurrent ? 'text-tangerine' : '',
                      ].join(' ')}
                    >
                      {done ? '✅ 완료 (다시 보기)' : isCurrent ? '▶ 지금 할 차례' : '🔒 앞 단계를 끝내면 열려요'}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </main>
  )
}
