// 첫 화면: 배경 음악이 처음부터 나오면서 글자가 한 글자씩 타이핑된다.
// 태블릿·크롬북 브라우저는 사용자가 한 번 누르기 전에는 소리를 막으므로 "눌러서 시작"을 먼저 보여 준다.
// 글자는 음악의 재생 위치를 따라가므로, 음악이 늦게 시작해도 어긋나지 않는다.
// 음악은 첫 화면이 끝나도 멈추지 않고 배경 음악으로 계속 반복된다.
import { useEffect, useRef, useState } from 'react'
import { musicTime, startMusic } from '../audio/bgm'
import { GuardianAvatar } from '../components/Guardian'
import { INTRO_HOLD, INTRO_LINES, type IntroLine } from '../data/intro'

interface Props {
  onDone: () => void
}

const TOTAL = INTRO_LINES.at(-1)!.end

/** t초일 때 각 줄에서 보여 줄 글자 수 */
function visibleChars(line: IntroLine, t: number) {
  const chars = Array.from(line.text) // 한글·이모지를 한 글자씩 나눈다
  if (t <= line.start) return 0
  if (t >= line.end) return chars.length
  return Math.ceil(((t - line.start) / (line.end - line.start)) * chars.length)
}

export function IntroScreen({ onDone }: Props) {
  const [started, setStarted] = useState(false)
  const [t, setT] = useState(0)
  const doneRef = useRef(false)

  function finish() {
    if (doneRef.current) return
    doneRef.current = true
    onDone()
  }

  function start() {
    setStarted(true)
    void startMusic(true)
  }

  // 화면을 그릴 때마다 지금 시간을 읽어 글자 수를 맞춘다.
  // 음악이 꺼져 있거나 재생이 막히면 시계에 맞춰 타이핑한다.
  useEffect(() => {
    if (!started) return
    const clockStart = performance.now()
    let last = 0
    let frame = 0
    let timer = 0
    const tick = () => {
      const music = musicTime()
      let now = music ?? (performance.now() - clockStart) / 1000
      if (now < last - 0.3) now = TOTAL // 음악이 한 바퀴 돌아 처음으로 돌아갔으면 타이핑은 끝난 것
      last = Math.max(last, now)
      setT(last)
      if (last >= TOTAL) {
        timer = window.setTimeout(finish, INTRO_HOLD * 1000)
        return
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [started])

  const typing = INTRO_LINES.findIndex((line) => t < line.end) // 지금 타이핑 중인 줄 (-1 = 모두 끝남)

  return (
    <main className="relative flex h-full flex-col items-center justify-center gap-8 overflow-hidden bg-paper px-6 text-center">
      {!started ? (
        <button
          type="button"
          onClick={start}
          className="flex flex-col items-center gap-5 rounded-[2.5rem] p-6 active:scale-[0.98]"
          aria-label="눌러서 시작하기 (소리가 나와요)"
        >
          <GuardianAvatar size={140} />
          <span className="sketch-btn sketch-yellow inline-flex items-center px-12 py-3 text-3xl">▶ 눌러서 시작</span>
          <span className="text-lg opacity-70">🔊 소리가 나와요 (왼쪽 아래에서 끄거나 줄일 수 있어요)</span>
        </button>
      ) : (
        <>
          <GuardianAvatar size={140} />
          <div className="flex min-h-[9rem] flex-col items-center gap-3" aria-live="polite">
            {INTRO_LINES.map((line, i) => {
              const chars = Array.from(line.text)
              const n = visibleChars(line, t)
              if (n === 0 && i !== typing) return null
              return (
                <p
                  key={i}
                  className={i === 0 ? 'text-5xl font-black sm:text-7xl' : 'text-3xl font-extrabold text-tangerine sm:text-5xl'}
                >
                  {chars.slice(0, n).join('')}
                  {i === typing && (
                    <span
                      className="ml-1 inline-block w-[0.08em] animate-[caret_0.8s_steps(1)_infinite] bg-ink align-[-0.1em]"
                      style={{ height: '1em' }}
                    />
                  )}
                </p>
              )
            })}
          </div>
        </>
      )}

      <button type="button" onClick={finish} className="sketch-btn sketch-paper absolute bottom-6 right-6 px-5 text-lg">
        건너뛰기 ⏭
      </button>
    </main>
  )
}
