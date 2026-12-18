// 시작 화면 (PRD 4.0) = 앱을 열면 가장 먼저 나오는 화면
// 히어로 그림: public/hero.webp (1733×907, "인플루엔자 예방이 중요해요!" 그림. 오픈그래프 원본 design/og-original.webp와 같은 그림)
// 그림 안에 제목이 그려져 있으므로 글자를 따로 얹지 않고, 그림을 가리지 않도록 진짜 시작 버튼은 그림 아래에 둔다.
// 이전 그림(게임 메뉴 그림)은 design/hero-original.webp에 보관.
// 그림 파일이 없으면 글자로 된 시작 화면을 대신 보여 준다.
import { useEffect, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { GuardianSays } from '../components/Guardian'

const HERO_SRC = '/hero.webp'
const HERO_RATIO = 1733 / 907

/** 그림 아래 버튼 줄과 왼쪽 아래 소리 조절기가 차지하는 높이 */
const BELOW_HERO = '10rem'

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
      <main className="flex h-full flex-col items-center justify-center gap-[2vh] overflow-hidden bg-[#fdf3e3] pb-16">
        {/* 그림 비율을 지키면서, 아래 버튼 자리를 남기고 화면에 최대한 크게 */}
        <img
          src={HERO_SRC}
          alt="보건교사가 학생들에게 '인플루엔자 예방이 중요해요! 우리 모두 함께 예방해요!'라고 말하며 마스크 착용, 손 씻기, 예방접종, 기침 예절을 알려 주는 그림"
          className="block select-none shadow-[0_6px_24px_rgba(91,58,30,0.18)]"
          style={{ width: `min(100vw, calc((100dvh - ${BELOW_HERO}) * ${HERO_RATIO}))`, aspectRatio: `${HERO_RATIO}` }}
          draggable={false}
        />

        <div className="flex flex-wrap items-center justify-center gap-3 px-4">
          <button type="button" className="sketch-btn sketch-yellow px-12 py-3 text-3xl" onClick={onStart}>
            ▶ {hasProgress ? '이어서 하기' : '게임 시작하기'}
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
