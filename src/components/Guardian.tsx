// 안내 캐릭터 "지킴이": 마스크 쓴 중학생 (PRD 6장).
// public/guardian.png (Google Flow로 만든 1:1 지킴이 단독 그림)가 있으면 그 그림을 쓰고,
// 아직 없으면 😷 얼굴로 대신한다.
import { useEffect, useState, type ReactNode } from 'react'

const GUARDIAN_SRC = '/guardian.png'

// 그림 파일이 있는지 한 번만 확인해 두고 모든 지킴이가 같이 쓴다.
let guardianExists: Promise<boolean> | null = null
function checkGuardian() {
  guardianExists ??= new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = GUARDIAN_SRC
  })
  return guardianExists
}

export function GuardianAvatar({ size = 88 }: { size?: number }) {
  const [hasImage, setHasImage] = useState(false)
  useEffect(() => {
    let alive = true
    checkGuardian().then((ok) => alive && setHasImage(ok))
    return () => {
      alive = false
    }
  }, [])

  return (
    <div
      role="img"
      aria-label="지킴이"
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full border-[3px] border-ink bg-butter"
      style={{ width: size, height: size, fontSize: size * 0.55 }}
    >
      {hasImage ? (
        <img src={GUARDIAN_SRC} alt="" className="size-full object-cover" draggable={false} />
      ) : (
        <span aria-hidden>😷</span>
      )}
    </div>
  )
}

// 지킴이 얼굴 + 말풍선
export function GuardianSays({ children, size = 80 }: { children: ReactNode; size?: number }) {
  return (
    <div className="flex items-center gap-3">
      <GuardianAvatar size={size} />
      <div className="relative rounded-3xl border-[3px] border-ink bg-white px-5 py-3 text-lg font-semibold leading-snug sm:text-xl">
        {/* 말풍선 꼬리 */}
        <span
          aria-hidden
          className="absolute -left-[9px] top-1/2 size-4 -translate-y-1/2 rotate-45 border-b-[3px] border-l-[3px] border-ink bg-white"
        />
        <p className="relative">
          <b className="mr-1 text-tangerine">지킴이</b>
          {children}
        </p>
      </div>
    </div>
  )
}
