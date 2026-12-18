// 시작 화면 (PRD 4.0)
// 히어로 그림: public/hero.jpg (Google Flow로 만든 손그림 2D 일러스트, 원본은 design/hero-original.png)
// 그림 위쪽 45%는 비어 있는 크림색 바탕이므로 그 위에 제목과 버튼을 올린다.
// 그림 파일이 아직 없으면 "그림이 들어갈 자리"를 대신 보여 준다.
import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { GuardianSays } from '../components/Guardian'

const HERO_SRC = '/hero.jpg'

function useImageExists(src: string) {
  const [exists, setExists] = useState<boolean | null>(null)
  useEffect(() => {
    const img = new Image()
    img.onload = () => setExists(true)
    img.onerror = () => setExists(false)
    img.src = src
  }, [src])
  return exists
}

interface Props {
  hasProgress: boolean
  onStart: () => void
  onReset: () => void
}

export function StartScreen({ hasProgress, onStart, onReset }: Props) {
  const hasHero = useImageExists(HERO_SRC)
  const [confirming, setConfirming] = useState(false)

  return (
    <main
      className="relative h-full overflow-hidden bg-paper bg-cover bg-bottom"
      style={hasHero ? { backgroundImage: `url('${HERO_SRC}')` } : undefined}
    >
      {hasHero === false && <HeroPlaceholder />}

      <div className="absolute left-1/2 top-[5%] flex w-[min(92%,42rem)] -translate-x-1/2 flex-col items-center gap-4 text-center">
        <p className="rounded-full border-2 border-ink bg-white/80 px-4 py-1 text-lg font-bold">
          중학교 보건 · 감염병 예방
        </p>
        <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
          인플루엔자 <span className="text-tangerine">지킴이</span>
        </h1>

        <GuardianSays size={64}>
          안녕! 오늘은 독감을 막는 방법을 5단계로 배워 볼 거야. 끝까지 하면 지킴이 배지를 줄게!
        </GuardianSays>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
          <button type="button" className="sketch-btn sketch-yellow px-14 py-3 text-3xl" onClick={onStart}>
            {hasProgress ? '이어서 하기' : '시작하기'}
          </button>
          {hasProgress && (
            <button type="button" className="sketch-btn sketch-paper px-6 py-2 text-xl" onClick={() => setConfirming(true)}>
              처음부터 다시 하기
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <ConfirmDialog
          message={'지금까지 한 활동 기록이 모두 지워져요.\n처음부터 다시 할까요?'}
          confirmLabel="다시 하기"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            setConfirming(false)
            onReset()
          }}
        />
      )}
    </main>
  )
}

// 히어로 그림을 넣기 전까지 보여 주는 자리 표시
function HeroPlaceholder() {
  return (
    <div className="absolute inset-x-[6%] bottom-[5%] top-[58%] flex flex-col items-center justify-center gap-2 rounded-[2rem] border-4 border-dashed border-peach bg-paper-dark/60 text-center">
      <p aria-hidden className="text-5xl sm:text-6xl">
        😷 🧼 💉 🛡️ 🦠
      </p>
      <p className="text-lg font-semibold text-ink/70">히어로 그림이 들어갈 자리예요 (public/hero.jpg)</p>
    </div>
  )
}
