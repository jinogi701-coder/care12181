// 배경 음악: 앱 전체에서 하나의 음악을 반복 재생한다.
// - 켜짐/꺼짐과 음량은 학생 기기(localStorage)에 저장해 다음에 열어도 그대로다.
// - 브라우저는 사용자가 화면을 한 번 누르기 전에는 소리를 막으므로, 첫 누름에 재생을 시작한다.
import { useSyncExternalStore } from 'react'
import { INTRO_AUDIO } from '../data/intro'

const STORAGE_KEY = 'influenza-guardian:sound:v1'
const DEFAULT_VOLUME = 0.4

export interface SoundState {
  on: boolean
  volume: number // 0 ~ 1
  /** 브라우저가 재생을 허락해서 실제로 재생을 시작했는지 */
  unlocked: boolean
}

function load(): SoundState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Partial<SoundState>
    return {
      on: saved.on ?? true,
      volume: typeof saved.volume === 'number' ? Math.min(1, Math.max(0, saved.volume)) : DEFAULT_VOLUME,
      unlocked: false,
    }
  } catch {
    return { on: true, volume: DEFAULT_VOLUME, unlocked: false }
  }
}

let state: SoundState = load()
const listeners = new Set<() => void>()
let audio: HTMLAudioElement | null = null
/** 나레이션이 나오는 동안 배경 음악을 작게 줄인다 */
let ducked = false
const DUCK_RATIO = 0.2

export function setMusicDucked(on: boolean) {
  ducked = on
  if (audio) audio.volume = state.volume * (ducked ? DUCK_RATIO : 1)
}

function getAudio() {
  if (!audio) {
    audio = new Audio(INTRO_AUDIO)
    audio.loop = true
    audio.preload = 'auto'
  }
  return audio
}

function set(next: Partial<SoundState>) {
  state = { ...state, ...next }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ on: state.on, volume: state.volume }))
  } catch {
    // 저장이 안 돼도 소리 조절은 계속 된다.
  }
  apply()
  listeners.forEach((l) => l())
}

function apply() {
  const a = getAudio()
  a.volume = state.volume * (ducked ? DUCK_RATIO : 1)
  const shouldPlay = state.on && state.volume > 0 && state.unlocked
  if (shouldPlay && a.paused) a.play().catch(() => {})
  if (!shouldPlay && !a.paused) a.pause()
}

/**
 * 사용자가 누른 순간에 불러야 한다(브라우저 소리 허락 조건).
 * 처음부터(0초) 재생하고, 실제로 재생이 시작되면 true를 돌려준다.
 */
export async function startMusic(fromBeginning = false): Promise<boolean> {
  const a = getAudio()
  if (fromBeginning) a.currentTime = 0
  state = { ...state, unlocked: true }
  listeners.forEach((l) => l())
  if (!state.on || state.volume === 0) return false
  a.volume = state.volume * (ducked ? DUCK_RATIO : 1)
  try {
    await a.play()
    return true
  } catch {
    return false
  }
}

/** 지금 음악이 몇 초째 재생 중인지 (반복될 때마다 0부터 다시) */
export function musicTime() {
  return audio && !audio.paused ? audio.currentTime : null
}

export const sound = {
  toggle: () => set({ on: !state.on, volume: !state.on && state.volume === 0 ? DEFAULT_VOLUME : state.volume }),
  setVolume: (volume: number) => set({ volume, on: volume > 0 }),
}

export function useSound(): SoundState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}

// 첫 화면을 건너뛰는 등 어떤 경로로 들어와도, 처음 누르는 순간 음악을 시작한다.
if (typeof window !== 'undefined') {
  const unlock = () => {
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    if (!state.unlocked) void startMusic()
  }
  window.addEventListener('pointerdown', unlock)
  window.addEventListener('keydown', unlock)
}
