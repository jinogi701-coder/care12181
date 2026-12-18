// 화면 왼쪽 아래에 늘 떠 있는 배경 음악 조절기: 켜기·끄기 버튼 + 음량 막대
import type { CSSProperties } from 'react'
import { sound, useSound } from '../audio/bgm'

export function SoundControl() {
  const { on, volume } = useSound()
  const percent = Math.round(volume * 100)
  const playing = on && volume > 0

  return (
    <div className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border-[3px] border-ink bg-white/95 py-1 pl-1 pr-4 shadow-[0_4px_0_var(--color-ink)]">
      <button
        type="button"
        onClick={sound.toggle}
        aria-label={playing ? '배경 음악 끄기' : '배경 음악 켜기'}
        aria-pressed={playing}
        className={[
          'flex size-12 items-center justify-center rounded-full border-2 border-ink text-2xl active:scale-95',
          playing ? 'bg-butter' : 'bg-paper-dark',
        ].join(' ')}
      >
        {playing ? '🔊' : '🔇'}
      </button>
      <label className="flex items-center gap-2">
        <span className="sr-only">배경 음악 음량</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={playing ? percent : 0}
          onChange={(e) => sound.setVolume(Number(e.target.value) / 100)}
          className="volume-slider w-24 sm:w-32"
          style={{ '--fill': `${playing ? percent : 0}%` } as CSSProperties}
        />
        <span className="w-11 text-right text-base font-bold tabular-nums">{playing ? `${percent}%` : '끔'}</span>
      </label>
    </div>
  )
}
