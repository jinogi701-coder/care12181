// 개념 카드 나레이션 재생.
// 음성 파일은 public/narration/<카드 id>.wav. 파일이 있는 카드에만 "들어 보기" 버튼을 보여 준다.
// 나레이션이 나오는 동안 배경 음악은 작게 줄였다가, 끝나면 되돌린다.
import { useEffect, useState } from 'react'
import { setMusicDucked } from './bgm'

export const narrationSrc = (id: string) => `/narration/${id}.wav`

// 파일이 있는지 한 번만 확인해 기억한다. (개발 서버는 없는 파일에도 index.html을 주므로 종류까지 본다)
const checked = new Map<string, Promise<boolean>>()
function hasNarration(id: string) {
  let p = checked.get(id)
  if (!p) {
    p = fetch(narrationSrc(id), { method: 'HEAD' })
      .then((r) => r.ok && (r.headers.get('content-type') ?? '').startsWith('audio'))
      .catch(() => false)
    checked.set(id, p)
  }
  return p
}

let current: HTMLAudioElement | null = null

function stopCurrent() {
  if (current) {
    current.pause()
    current.onended = null
    current = null
  }
  setMusicDucked(false)
}

/** 카드 하나의 나레이션: 파일이 있는지, 재생 중인지, 재생/멈춤 */
export function useNarration(id: string) {
  const [available, setAvailable] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    let alive = true
    setAvailable(false)
    hasNarration(id).then((ok) => alive && setAvailable(ok))
    return () => {
      alive = false
      // 카드를 넘기거나 화면을 나가면 멈춘다
      stopCurrent()
      setPlaying(false)
    }
  }, [id])

  function toggle() {
    if (playing) {
      stopCurrent()
      setPlaying(false)
      return
    }
    stopCurrent()
    const a = new Audio(narrationSrc(id))
    current = a
    a.onended = () => {
      if (current === a) stopCurrent()
      setPlaying(false)
    }
    setMusicDucked(true)
    setPlaying(true)
    a.play().catch(() => {
      stopCurrent()
      setPlaying(false)
    })
  }

  return { available, playing, toggle }
}
