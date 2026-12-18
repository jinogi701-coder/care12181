// 화면 안내 말풍선 (오른쪽 아래).
// - 화면이 바뀌면 그 화면의 안내 음성(public/guide/<id>.wav)이 나오고, 말에 맞춰 글자가 한 글자씩 타이핑된다.
//   글자 진행 = 음성 재생 위치 ÷ 음성 길이 (음성이 늦게 시작하거나 멈칫해도 어긋나지 않는다).
// - 음성 파일이 없거나 브라우저가 소리를 막으면(처음 누르기 전) 소리 없이 시계에 맞춰 타이핑한다.
// - 화면의 다른 버튼을 누르면 안내를 바로 멈추고 작은 "🔊 안내 다시 듣기" 버튼으로 접힌다.
// - 안내가 끝나도 몇 초 뒤 접혀서 화면을 가리지 않는다.
// - 배경 음악이 켜져 있으면 안내가 나오는 동안 작게 줄인다.
import { useEffect, useRef, useState } from 'react'
import { setMusicDucked } from '../audio/bgm'
import { GUIDES, type GuideId } from '../data/guides'
import { GuardianAvatar } from './Guardian'

const guideSrc = (id: GuideId) => `/guide/${id}.wav`
const CHARS_PER_SEC = 7 // 음성이 없을 때 타이핑 빠르기
const COLLAPSE_AFTER = 4000 // 다 읽고 나서 접힐 때까지 (ms)

// 음성 파일이 있는지 한 번만 확인한다. (개발 서버는 없는 파일에도 index.html을 주므로 종류까지 본다)
const checked = new Map<GuideId, Promise<boolean>>()
function hasGuideAudio(id: GuideId) {
  let p = checked.get(id)
  if (!p) {
    p = fetch(guideSrc(id), { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
      .catch(() => false)
    checked.set(id, p)
  }
  return p
}

export function ScreenGuide({ id }: { id: GuideId }) {
  const text = GUIDES[id]
  const chars = Array.from(text)
  const [shown, setShown] = useState(0) // 보이는 글자 수
  const [open, setOpen] = useState(true) // 말풍선이 펼쳐져 있는지
  const [run, setRun] = useState(0) // "다시 듣기"를 누를 때마다 1씩 늘려 처음부터 다시 재생
  const stopRef = useRef<() => void>(() => {})
  const boxRef = useRef<HTMLDivElement>(null)

  // 재생 + 타이핑
  useEffect(() => {
    let alive = true
    let frame = 0
    let timer = 0
    let audio: HTMLAudioElement | null = null
    setShown(0)
    setOpen(true)

    const finish = () => {
      setShown(chars.length)
      setMusicDucked(false)
      timer = window.setTimeout(() => alive && setOpen(false), COLLAPSE_AFTER)
    }

    const typeByClock = () => {
      const start = performance.now()
      const tick = () => {
        if (!alive) return
        const n = Math.ceil(((performance.now() - start) / 1000) * CHARS_PER_SEC)
        if (n >= chars.length) return finish()
        setShown(n)
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    const typeByAudio = (a: HTMLAudioElement) => {
      const tick = () => {
        if (!alive) return
        if (a.ended) return finish()
        if (a.duration > 0) setShown(Math.ceil((a.currentTime / a.duration) * chars.length))
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    hasGuideAudio(id).then((ok) => {
      if (!alive) return
      if (!ok) return typeByClock()
      audio = new Audio(guideSrc(id))
      setMusicDucked(true)
      audio
        .play()
        .then(() => alive && audio && typeByAudio(audio))
        .catch(() => {
          // 처음 누르기 전이라 소리가 막혔다 → 글자만
          setMusicDucked(false)
          if (alive) typeByClock()
        })
    })

    const stop = () => {
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(timer)
      if (audio) audio.pause()
      setMusicDucked(false)
    }
    stopRef.current = () => {
      stop()
      setShown(chars.length)
      setOpen(false)
    }
    return stop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, run])

  // 화면의 다른 버튼을 누르면 안내를 멈춘다
  useEffect(() => {
    const onPress = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ') return
      const target = e.target as Element | null
      if (!target?.closest('button, a, input, [role="button"]')) return
      if (boxRef.current?.contains(target)) return
      stopRef.current()
    }
    window.addEventListener('pointerdown', onPress, true)
    window.addEventListener('keydown', onPress, true)
    return () => {
      window.removeEventListener('pointerdown', onPress, true)
      window.removeEventListener('keydown', onPress, true)
    }
  }, [])

  const typing = shown < chars.length

  return (
    <div ref={boxRef} className="pointer-events-none fixed bottom-24 right-3 z-40 flex justify-end sm:right-5">
      {open ? (
        <div className="pointer-events-auto flex max-w-[min(26rem,calc(100vw-1.5rem))] items-end gap-2 animate-[card-in-right_0.3s_ease-out]">
          <div className="relative rounded-3xl border-[3px] border-ink bg-white px-4 py-3 shadow-[0_5px_0_var(--color-ink)]">
            <p className="text-lg font-semibold leading-snug" aria-live="polite">
              {chars.slice(0, shown).join('')}
              {typing && (
                <span
                  className="ml-0.5 inline-block w-[0.08em] animate-[caret_0.8s_steps(1)_infinite] bg-ink align-[-0.1em]"
                  style={{ height: '1em' }}
                />
              )}
              {/* 자리 잡기용: 다 나온 글의 크기만큼 미리 공간을 잡아 말풍선이 출렁이지 않게 한다 */}
              <span className="invisible" aria-hidden>
                {chars.slice(shown).join('')}
              </span>
            </p>
            <button
              type="button"
              onClick={() => stopRef.current()}
              className="absolute -right-2 -top-3 rounded-full border-2 border-ink bg-paper px-2 text-sm font-bold"
              aria-label="안내 닫기"
            >
              ✕
            </button>
          </div>
          <GuardianAvatar size={56} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRun((r) => r + 1)}
          className="sketch-btn sketch-paper pointer-events-auto px-4 py-1.5 text-base"
        >
          🔊 안내 다시 듣기
        </button>
      )}
    </div>
  )
}
