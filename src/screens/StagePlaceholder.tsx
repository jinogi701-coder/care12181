// 임시 활동 화면. 3~7단계 개발에서 단계별 실제 활동 화면으로 하나씩 바꾼다.
import { GuardianSays } from '../components/Guardian'
import type { Stage } from '../data/stages'

interface Props {
  stage: Stage
  number: number
  onComplete: () => void
  onBack: () => void
}

export function StagePlaceholder({ stage, number, onComplete, onBack }: Props) {
  return (
    <main className="min-h-full bg-paper px-4 pb-28 pt-5 sm:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <header className="flex flex-wrap items-center gap-4">
          <button type="button" className="sketch-btn sketch-paper px-5 text-lg" onClick={onBack}>
            ← 단계 지도
          </button>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {number}단계 {stage.emoji} {stage.title}
          </h1>
        </header>

        <GuardianSays>{stage.description}</GuardianSays>

        <div className="rounded-3xl border-4 border-dashed border-peach bg-white/70 p-8 text-center text-xl">
          이 활동은 다음 개발 단계에서 만들어요.
        </div>

        {/* 개발 중 확인용 버튼: 단계 해금이 잘 되는지 확인할 때 쓴다. 배포판(npm run build)에는 나오지 않는다. */}
        {import.meta.env.DEV && (
          <button type="button" className="sketch-btn sketch-sky self-center px-8 text-xl" onClick={onComplete}>
            (개발용) 이 단계 완료하기
          </button>
        )}
      </div>
    </main>
  )
}
