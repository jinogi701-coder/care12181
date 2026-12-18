// 시작 화면 (PRD 4.0)
// 히어로 그림: public/hero.webp (1536×1024, 원본은 design/hero-original.webp)
// 그림 안에 제목·말풍선·"게임 시작하기" 버튼이 이미 그려져 있으므로 글자를 따로 얹지 않는다.
// 대신 그림 속 "게임 시작하기" 버튼 자리에 투명한 진짜 버튼을 겹쳐서, 누르면 실제로 시작되게 한다.
// 그림 파일이 없으면 글자로 된 시작 화면을 대신 보여 준다.
import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { GuardianSays } from '../components/Guardian'

const HERO_SRC = '/hero.webp'
const HERO_RATIO = 1536 / 1024

/**
 * 그림 속 "게임 시작하기" 버튼의 자리 (그림 크기에 대한 %).
 * 그림을 바꾸면 이 값도 새 그림에 맞춰 다시 재야 한다.
 */
const START_BUTTON_AREA = { left: 39.5, top: 77.5, width: 36, height: 14 }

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

  const dialog = confirming && (
    <ConfirmDialog
      message={'지금까지 한 활동 기록이 모두 지워져요.\n처음부터 다시 할까요?'}
      confirmLabel="다시 하기"
      onCancel={() => setConfirming(false)}
      onConfirm={() => {
        setConfirming(false)
        onReset()
      }}
    />
  )

  if (hasHero === null) return <main className="h-full bg-paper" />

  if (hasHero) {
    return (
      <main className="flex h-full flex-col items-center justify-center gap-6 overflow-hidden bg-[#e8f1f8]">
        {/* 그림 비율(3:2)을 지키면서 화면에 꽉 차게. 위의 버튼들은 그림과 함께 커지고 작아진다 */}
        <div
          className="relative"
          style={{ width: `min(100vw, ${HERO_RATIO * 100}dvh)`, aspectRatio: `${HERO_RATIO}` }}
        >
          <img
            src={HERO_SRC}
            alt="보건교사 선생님이 '함께해요! 감염병 예방 퀴즈! 우리의 건강을 지켜요!'라고 말하며 인플루엔자 예방, 손 씻기, 마스크 착용, 실내 환기, 예방접종 활동을 소개하는 그림"
            className="absolute inset-0 size-full select-none"
            draggable={false}
          />

          {/* 그림 속 "게임 시작하기" 버튼 위에 겹친 진짜 버튼 */}
          <button
            type="button"
            onClick={onStart}
            aria-label={hasProgress ? '이어서 하기' : '게임 시작하기'}
            className="hero-hotspot absolute rounded-[999px]"
            style={{
              left: `${START_BUTTON_AREA.left}%`,
              top: `${START_BUTTON_AREA.top}%`,
              width: `${START_BUTTON_AREA.width}%`,
              height: `${START_BUTTON_AREA.height}%`,
            }}
          >
            {hasProgress && (
              <span className="absolute -top-3 right-4 rounded-full border-2 border-ink bg-white px-3 py-0.5 text-[clamp(0.75rem,1.6vw,1.1rem)] font-black text-ink">
                이어서 하기
              </span>
            )}
          </button>

          {/* 기록이 있을 때만: 왼쪽 위(하트 자리)에 "처음부터 다시 하기" */}
          {hasProgress && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="sketch-btn sketch-paper absolute left-[1.5%] top-[2%] px-[1.2em] text-[clamp(0.8rem,1.6vw,1.15rem)]"
            >
              처음부터 다시 하기
            </button>
          )}
        </div>

        {/* 세로 화면에서는 그림이 작아지므로, 그림 아래에 손가락으로 누르기 쉬운 큰 버튼을 하나 더 둔다 */}
        <div className="hidden flex-col items-center gap-3 pb-20 portrait:flex">
          <button type="button" className="sketch-btn sketch-yellow px-12 py-3 text-3xl" onClick={onStart}>
            ▶ {hasProgress ? '이어서 하기' : '게임 시작하기'}
          </button>
        </div>
        {dialog}
      </main>
    )
  }

  // 그림이 없을 때의 글자 시작 화면
  return (
    <main className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden bg-paper px-4 text-center">
      <p className="rounded-full border-2 border-ink bg-white/80 px-4 py-1 text-lg font-bold">중학교 보건 · 감염병 예방</p>
      <h1 className="text-4xl font-black tracking-tight sm:text-6xl">
        인플루엔자 <span className="text-tangerine">지킴이</span>
      </h1>
      <GuardianSays size={64}>안녕! 오늘은 독감을 막는 방법을 5단계로 배워 볼 거야. 끝까지 하면 지킴이 배지를 줄게!</GuardianSays>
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
      {dialog}
    </main>
  )
}
