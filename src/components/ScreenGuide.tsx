// 지킴이 안내 말풍선.
// - 화면 안내: 오른쪽 아래에 떠 있다 (App.tsx). 개념 카드: 카드 아래에 붙어서 카드마다 설명한다 (CardStage.tsx, inline).
// - 안내 음성(src)이 있으면 음성이 나오고, 말에 맞춰 글자가 한 글자씩 타이핑된다.
//   글자 진행 = 지금까지 말한 양 ÷ 전체 말한 양 (문장 사이 쉬는 동안은 타이핑도 쉰다. 음성이 늦게 시작해도 어긋나지 않는다).
// - 음성 파일이 없거나 브라우저가 소리를 막으면(처음 누르기 전) 소리 없이 시계에 맞춰 타이핑한다.
// - 화면의 다른 버튼을 누르면 안내를 바로 멈추고 작은 "🔊 안내 다시 듣기" 버튼으로 접힌다.
// - 안내 음성이 나오는 동안 배경 음악은 작게 줄였다가 되돌린다.
// - 떠 있는 안내는 다 읽고 몇 초 뒤 접혀서 화면을 가리지 않는다. 카드 설명(inline)은 다 읽어도 글을 남겨 둔다.
import { useEffect, useRef, useState } from 'react'
import { setMusicDucked } from '../audio/bgm'
import { GuardianAvatar } from './Guardian'

const CHARS_PER_SEC = 7 // 음성이 없을 때 타이핑 빠르기
const COLLAPSE_AFTER = 4000 // 다 읽고 나서 접힐 때까지 (ms)

// 음성 파일이 있는지 한 번만 확인한다. (개발 서버는 없는 파일에도 index.html을 주므로 종류까지 본다)
const checked = new Map<string, Promise<boolean>>()
function hasGuideAudio(src: string) {
  let p = checked.get(src)
  if (!p) {
    p = fetch(src, { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
      .catch(() => false)
    checked.set(src, p)
  }
  return p
}

interface Props {
  text: string
  /** 안내 음성 파일 주소 (없으면 글자만) */
  src: string
  /** true면 화면에 떠 있지 않고 놓인 자리에 붙는다 (개념 카드 설명) */
  inline?: boolean
  /** 끝까지 다 읽었을 때 (버튼으로 멈추면 부르지 않는다) */
  onDone?: () => void
}

/**
 * 음성에서 말하는 구간을 찾아, "t초까지 말한 양 ÷ 전체 말한 양"을 돌려주는 함수를 만든다.
 * 그래서 문장 사이 쉬는 동안에는 타이핑도 잠깐 멈춰, 글자가 말과 더 잘 맞는다.
 * 분석이 안 되면 null → 재생 위치 ÷ 전체 길이로 대신한다.
 */
const speechMaps = new Map<string, Promise<((t: number) => number) | null>>()
function speechMap(src: string) {
  let p = speechMaps.get(src)
  if (!p) {
    p = fetch(src)
      .then((r) => r.arrayBuffer())
      .then((buf) => new OfflineAudioContext(1, 1, 24000).decodeAudioData(buf))
      .then((audio) => {
        const data = audio.getChannelData(0)
        const frame = Math.round(audio.sampleRate * 0.02) // 20ms씩
        const voiced: boolean[] = []
        for (let i = 0; i + frame <= data.length; i += frame) {
          let sum = 0
          for (let j = 0; j < frame; j++) sum += data[i + j] * data[i + j]
          voiced.push(Math.sqrt(sum / frame) > 0.009)
        }
        // 누적: before[k] = k번째 조각 전까지 말한 조각 수
        const before = [0]
        voiced.forEach((v, k) => before.push(before[k] + (v ? 1 : 0)))
        const total = before[voiced.length] || 1
        return (t: number) => {
          const k = Math.min(voiced.length, Math.max(0, Math.floor(t / 0.02)))
          return before[k] / total
        }
      })
      .catch(() => null)
    speechMaps.set(src, p)
  }
  return p
}

export function ScreenGuide({ text, src, inline = false, onDone }: Props) {
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone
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
      if (onDoneRef.current) timer = window.setTimeout(() => alive && onDoneRef.current?.(), 600)
      else if (!inline) timer = window.setTimeout(() => alive && setOpen(false), COLLAPSE_AFTER)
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

    const typeByAudio = (a: HTMLAudioElement, said: ((t: number) => number) | null) => {
      const tick = () => {
        if (!alive) return
        if (a.ended) return finish()
        const fraction = said ? said(a.currentTime) : a.duration > 0 ? a.currentTime / a.duration : 0
        setShown(Math.ceil(fraction * chars.length))
        frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    hasGuideAudio(src).then(async (ok) => {
      if (!alive) return
      if (!ok) return typeByClock()
      const said = await speechMap(src)
      if (!alive) return
      audio = new Audio(src)
      setMusicDucked(true) // 안내 음성이 나오는 동안 배경 음악을 작게
      audio
        .play()
        .then(() => alive && audio && typeByAudio(audio, said))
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
  }, [src, text, run])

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

  const replay = (
    <button type="button" onClick={() => setRun((r) => r + 1)} className="sketch-btn sketch-paper pointer-events-auto px-4 py-1.5 text-base">
      🔊 {inline ? '설명 다시 듣기' : '안내 다시 듣기'}
    </button>
  )

  const caret = typing && (
    <span className="ml-0.5 inline-block w-[0.08em] animate-[caret_0.8s_steps(1)_infinite] bg-ink align-[-0.1em]" style={{ height: '1em' }} />
  )
  // 자리 잡기용: 아직 안 나온 글자만큼 공간을 미리 잡아 말풍선이 출렁이지 않게 한다
  const rest = (
    <span className="invisible" aria-hidden>
      {chars.slice(shown).join('')}
    </span>
  )

  // 개념 카드 설명: 카드 바로 아래, 화면 흐름 안에 놓인다
  if (inline) {
    return (
      <div ref={boxRef} className="flex items-start gap-3">
        <GuardianAvatar size={56} />
        <div className="flex flex-1 flex-col items-start gap-2">
          <div className="w-full rounded-3xl border-[3px] border-ink bg-white px-4 py-3 shadow-[0_4px_0_var(--color-ink)]">
            <p className="text-lg font-semibold leading-relaxed" aria-live="polite">
              {chars.slice(0, shown).join('')}
              {caret}
              {rest}
            </p>
          </div>
          {!typing && replay}
        </div>
      </div>
    )
  }

  return (
    <div ref={boxRef} className="pointer-events-none fixed bottom-6 right-3 z-40 flex justify-end sm:right-5">
      {open ? (
        <div className="pointer-events-auto flex max-w-[min(26rem,calc(100vw-1.5rem))] items-end gap-2 animate-[card-in-right_0.3s_ease-out]">
          <div className="relative rounded-3xl border-[3px] border-ink bg-white px-4 py-3 shadow-[0_5px_0_var(--color-ink)]">
            <p className="text-lg font-semibold leading-snug" aria-live="polite">
              {chars.slice(0, shown).join('')}
              {caret}
              {rest}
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
        replay
      )}
    </div>
  )
}
