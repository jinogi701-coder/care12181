// 수업 2단계 교실 전파 실험 (PRD 4.2)
// 예방 수단을 켜고 끄며 10일 동안 바이러스가 교실에 퍼지는 모습을 비교한다.
// 실험을 1번 이상 하면 다음 단계가 열린다.
import { useEffect, useMemo, useState } from 'react'
import { GuardianSays } from '../components/Guardian'
import {
  COLS,
  DAYS,
  STUDENTS,
  pickClassroomSeed,
  simulate,
  type DayState,
  type Measures,
  type Status,
} from '../sim/classroom'

interface Props {
  number: number
  alreadyDone: boolean
  onComplete: () => void
  onBack: () => void
}

const DAY_MS = 700 // 하루가 지나가는 시간

const MEASURES: { key: keyof Measures; emoji: string; label: string; help: string }[] = [
  { key: 'mask', emoji: '😷', label: '마스크 쓰기', help: '침방울이 덜 튀어요' },
  { key: 'wash', emoji: '🧼', label: '손 씻기', help: '손으로 옮는 것을 막아요' },
  { key: 'vaccine', emoji: '💉', label: '예방접종', help: '면역이 생긴 친구는 안 걸려요' },
  { key: 'stayHome', emoji: '🏠', label: '아프면 집에서 쉬기', help: '아픈 친구가 교실에 오지 않아요' },
]

const SEAT: Record<Status, { emoji: string; label: string; className: string }> = {
  healthy: { emoji: '🙂', label: '건강해요', className: 'bg-white' },
  protected: { emoji: '🛡️', label: '접종으로 보호', className: 'bg-sky-soft/60' },
  incubating: { emoji: '😶', label: '바이러스가 들어옴 (아직 증상 없음)', className: 'bg-[#efe3f7]' },
  sick: { emoji: '🤒', label: '아파요 (옮길 수 있어요)', className: 'bg-peach' },
  home: { emoji: '🏠', label: '집에서 쉬어요', className: 'bg-paper-dark border-dashed' },
  recovered: { emoji: '😌', label: '다 나았어요', className: 'bg-[#e3f2c8]' },
}

const NO_MEASURES: Measures = { mask: false, wash: false, vaccine: false, stayHome: false }

interface Run {
  id: number
  measures: Measures
  infected: number
}

function onCount(m: Measures) {
  return MEASURES.filter((x) => m[x.key]).length
}

export function SimulationStage({ number, alreadyDone, onComplete, onBack }: Props) {
  const [seed, setSeed] = useState(pickClassroomSeed)
  const [measures, setMeasures] = useState<Measures>(NO_MEASURES)
  const [days, setDays] = useState<DayState[] | null>(null) // 실행 중이거나 끝난 실험
  const [pending, setPending] = useState<Omit<Run, 'id'> | null>(null) // 끝나면 기록할 결과
  const [day, setDay] = useState(0)
  const [runs, setRuns] = useState<Run[]>([])

  const running = days !== null && day < DAYS
  const preview = useMemo(() => simulate(seed, measures)[0], [seed, measures])
  const shown = days ? days[day] : preview

  // 하루씩 넘기기
  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => setDay((d) => d + 1), DAY_MS)
    return () => clearTimeout(timer)
  }, [running, day])

  // 실험이 끝나면 결과 기록에 더한다 (최근 6개까지)
  useEffect(() => {
    if (!pending || day !== DAYS) return
    setRuns((r) => [...r, { ...pending, id: (r.at(-1)?.id ?? 0) + 1 }].slice(-6))
    setPending(null)
  }, [pending, day])

  function start() {
    const result = simulate(seed, measures)
    setDays(result)
    setDay(0)
    setPending({ measures, infected: result[DAYS].infected })
  }

  function toggle(key: keyof Measures) {
    if (running) return
    setMeasures((m) => ({ ...m, [key]: !m[key] }))
    setDays(null) // 조건을 바꾸면 교실을 처음 모습으로
  }

  function newClassroom() {
    setSeed(pickClassroomSeed())
    setDays(null)
    setPending(null)
    setRuns([])
  }

  const last = runs.at(-1)
  const baseline = runs.find((r) => onCount(r.measures) === 0)

  let message: string
  if (running) message = `${day}일째… 바이러스가 어떻게 퍼지는지 지켜봐!`
  else if (!last) message = '먼저 아무것도 켜지 않고 실험해 봐. 바이러스가 얼마나 퍼질까?'
  else if (onCount(last.measures) === 0)
    message = `${last.infected}명이나 걸렸어! 이번엔 예방 수단을 켜고 다시 실험해 보자.`
  else if (onCount(last.measures) === MEASURES.length)
    message = `모두 켜니까 ${last.infected}명뿐이야! 여러 방법을 함께 쓰면 가장 잘 막을 수 있어.`
  else if (baseline)
    message = `아무것도 안 했을 때 ${baseline.infected}명 → 이번엔 ${last.infected}명! 다른 방법도 더 켜 볼까?`
  else message = `${last.infected}명이 걸렸어. 아무것도 켜지 않았을 때와도 비교해 봐!`

  return (
    <main className="min-h-full bg-paper px-4 pb-28 pt-5 sm:px-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-5">
        <header className="flex flex-wrap items-center gap-4">
          <button type="button" className="sketch-btn sketch-paper px-5 text-lg" onClick={onBack} disabled={running}>
            ← 단계 지도
          </button>
          <h1 className="text-2xl font-extrabold sm:text-3xl">{number}단계 🦠 교실 전파 실험</h1>
        </header>

        <GuardianSays>{message}</GuardianSays>

        <div className="grid gap-5 lg:grid-cols-[1fr_20rem]">
          {/* 교실 */}
          <section className="flex flex-col gap-3 rounded-[2rem] border-[3px] border-ink bg-white p-4 shadow-[0_6px_0_var(--color-ink)] sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xl font-bold">
              <span>📅 {shown.day}일째 / {DAYS}일</span>
              <span>
                감염된 학생 <span className="text-2xl text-[#c0561a]">{shown.infected}</span>명 / {STUDENTS}명
              </span>
            </div>
            <div className="rounded-xl border-2 border-ink bg-[#4f6f52] py-1 text-center text-lg font-bold text-white">칠판</div>
            <div
              className="mx-auto grid w-full max-w-[26rem] gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
              aria-label="교실 자리"
            >
              {shown.statuses.map((status, i) => (
                <div
                  key={i}
                  title={SEAT[status].label}
                  aria-label={`${i + 1}번 자리: ${SEAT[status].label}`}
                  className={[
                    'flex aspect-square items-center justify-center rounded-xl border-2 border-ink text-2xl transition-colors duration-300 sm:text-4xl',
                    SEAT[status].className,
                  ].join(' ')}
                >
                  {SEAT[status].emoji}
                </div>
              ))}
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-base">
              {Object.values(SEAT).map((s) => (
                <li key={s.label}>
                  {s.emoji} {s.label}
                </li>
              ))}
            </ul>
          </section>

          {/* 예방 수단 + 실행 */}
          <section className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold">예방 수단 고르기</h2>
            {MEASURES.map((m) => (
              <button
                key={m.key}
                type="button"
                role="switch"
                aria-checked={measures[m.key]}
                disabled={running}
                onClick={() => toggle(m.key)}
                className={[
                  'flex items-center gap-3 rounded-2xl border-[3px] border-ink p-3 text-left transition',
                  measures[m.key] ? 'bg-butter shadow-[0_4px_0_var(--color-ink)]' : 'bg-white',
                  running ? 'opacity-60' : 'active:translate-y-0.5',
                ].join(' ')}
              >
                <span className="text-3xl" aria-hidden>
                  {m.emoji}
                </span>
                <span className="flex-1">
                  <span className="block text-lg font-bold">{m.label}</span>
                  <span className="block text-base opacity-75">{m.help}</span>
                </span>
                <span className="text-lg font-black">{measures[m.key] ? '켜짐' : '꺼짐'}</span>
              </button>
            ))}

            {running ? (
              <button type="button" className="sketch-btn sketch-paper py-2 text-2xl" onClick={() => setDay(DAYS)}>
                ⏩ 결과 바로 보기
              </button>
            ) : (
              <button type="button" className="sketch-btn sketch-yellow py-2 text-2xl" onClick={start}>
                ▶ {days ? '다시 실험하기' : '실험 시작'}
              </button>
            )}
          </section>
        </div>

        {/* 실험 결과 비교 */}
        {runs.length > 0 && (
          <section className="flex flex-col gap-3 rounded-[2rem] border-[3px] border-ink bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-extrabold">📊 실험 결과 비교</h2>
              <button type="button" className="sketch-btn sketch-paper px-4 text-base" onClick={newClassroom} disabled={running}>
                🔄 다른 교실에서 해 보기
              </button>
            </div>
            <ol className="flex flex-col gap-2">
              {runs.map((r) => (
                <li key={r.id} className="grid grid-cols-[6.5rem_1fr_3.5rem] items-center gap-2 sm:grid-cols-[9rem_1fr_4rem]">
                  <span className="text-xl" aria-label={describe(r.measures)}>
                    {onCount(r.measures) === 0 ? '🚫 없음' : MEASURES.filter((m) => r.measures[m.key]).map((m) => m.emoji).join('')}
                  </span>
                  <span className="h-7 overflow-hidden rounded-full border-2 border-ink bg-paper">
                    <span
                      className={['block h-full', r === last ? 'bg-tangerine' : 'bg-peach'].join(' ')}
                      style={{ width: `${(r.infected / STUDENTS) * 100}%` }}
                    />
                  </span>
                  <span className="text-right text-xl font-black">{r.infected}명</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="text-center text-base opacity-70">
          ※ 이 실험은 원리를 보여 주는 모형이에요. 실제 감염 숫자와는 달라요. 같은 교실에서는 같은 조건이면 같은 결과가 나와요.
        </p>

        {runs.length > 0 && !running && (
          <div className="flex flex-col items-center gap-3 rounded-3xl border-[3px] border-ink bg-[#eef7d6] p-5 text-center">
            <p className="text-xl font-bold">
              {alreadyDone ? '복습 끝! 더 실험해 봐도 좋아요.' : '실험을 해 봤어요! 여러 조건을 더 비교해 본 뒤 다음 단계로 가도 좋아요.'}
            </p>
            <button type="button" className="sketch-btn sketch-yellow px-10 py-2 text-2xl" onClick={onComplete}>
              {alreadyDone ? '단계 지도로' : '실험 끝! 다음 단계로 ✅'}
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

function describe(m: Measures) {
  const on = MEASURES.filter((x) => m[x.key]).map((x) => x.label)
  return on.length ? on.join(', ') : '예방 수단 없음'
}
