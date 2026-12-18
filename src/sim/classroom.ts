// 교실 전파 시뮬레이션 계산 규칙 (PRD 4.2)
// 실제 역학 수치가 아니라 "예방 수단을 켜면 왜 덜 퍼지는지"를 보여 주는 단순한 모형이다.
//
// 공정한 비교를 위해, 같은 교실(seed)에서는 "누가 누구에게 옮길 뻔했는지"를 정하는
// 주사위 값이 항상 같다. 그래서 예방 수단을 더 켜면 감염자는 절대 늘지 않는다.

export const ROWS = 5
export const COLS = 6
export const STUDENTS = ROWS * COLS
export const DAYS = 10

/** 처음 감염된 학생 자리 (가운데 쯤) */
export const FIRST_CASE = 2 * COLS + 2

/** 바이러스가 몸에 들어오고 남에게 옮기기 시작할 때까지 걸리는 날 */
const LATENT_DAYS = 1
/** 남에게 옮길 수 있는 날 수 */
const INFECTIOUS_DAYS = 4

/** 하루 동안 옆자리 친구에게 침방울로 옮길 확률 */
const P_NEAR = 0.3
/** 대각선 자리 친구에게 옮길 확률 */
const P_DIAGONAL = 0.15
/** 아픈 친구 1명 때문에 손·책상·문손잡이를 거쳐 교실 누구에게나 옮길 확률 */
const P_HAND = 0.02

/** 예방 수단의 효과 (옮길 확률에 곱하는 값, 작을수록 효과가 크다) */
const MASK_DROPLET = 0.3
const WASH_HAND = 0.25
const WASH_DROPLET = 0.85
/** 예방접종으로 면역이 생긴 학생 비율 */
const VACCINE_PROTECTED = 0.6

export interface Measures {
  mask: boolean
  wash: boolean
  vaccine: boolean
  stayHome: boolean
}

export type Status =
  | 'healthy' // 건강
  | 'protected' // 예방접종으로 보호됨
  | 'incubating' // 바이러스가 들어왔지만 아직 증상 없음
  | 'sick' // 아프면서 교실에 있음 (옮길 수 있음)
  | 'home' // 아파서 집에서 쉼 (교실 친구에게 옮기지 않음)
  | 'recovered' // 다 나음

export interface DayState {
  day: number
  statuses: Status[]
  /** 지금까지 감염된 학생 수 (처음 학생 포함) */
  infected: number
}

// seed와 숫자들로 0~1 사이의 "정해진 주사위 값"을 만든다.
function dice(seed: number, ...parts: number[]): number {
  let h = seed >>> 0
  for (const p of parts) {
    h = Math.imul(h ^ (p + 0x9e3779b9), 0x85ebca6b)
    h ^= h >>> 13
    h = Math.imul(h, 0xc2b2ae35)
    h ^= h >>> 16
  }
  return (h >>> 0) / 4294967296
}

function neighbours(i: number): { j: number; p: number }[] {
  const r = Math.floor(i / COLS)
  const c = i % COLS
  const list: { j: number; p: number }[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const rr = r + dr
      const cc = c + dc
      if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue
      list.push({ j: rr * COLS + cc, p: dr !== 0 && dc !== 0 ? P_DIAGONAL : P_NEAR })
    }
  }
  return list
}

/** 0일째(시작)부터 DAYS일째까지 날마다의 교실 모습을 계산한다. */
export function simulate(seed: number, m: Measures): DayState[] {
  // 감염된 날 (-1 = 감염 안 됨)
  const infectedOn = new Array<number>(STUDENTS).fill(-1)
  const isProtected = Array.from(
    { length: STUDENTS },
    (_, i) => m.vaccine && i !== FIRST_CASE && dice(seed, 1, i) < VACCINE_PROTECTED,
  )
  infectedOn[FIRST_CASE] = 0

  const statusOf = (i: number, day: number): Status => {
    if (isProtected[i]) return 'protected'
    const since = infectedOn[i]
    if (since < 0) return 'healthy'
    const age = day - since
    if (age < LATENT_DAYS) return 'incubating'
    if (age >= LATENT_DAYS + INFECTIOUS_DAYS) return 'recovered'
    // 등교 중지: 증상이 나타난 첫날만 교실에 있고, 다음 날부터 집에서 쉰다.
    if (m.stayHome && age > LATENT_DAYS) return 'home'
    return 'sick'
  }

  const snapshot = (day: number): DayState => ({
    day,
    statuses: Array.from({ length: STUDENTS }, (_, i) => statusOf(i, day)),
    infected: infectedOn.filter((d) => d >= 0).length,
  })

  const droplet = (m.mask ? MASK_DROPLET : 1) * (m.wash ? WASH_DROPLET : 1)
  const hand = P_HAND * (m.wash ? WASH_HAND : 1)

  const days: DayState[] = [snapshot(0)]
  for (let day = 1; day <= DAYS; day++) {
    // 어제 교실에서 옮길 수 있던 학생들
    const sources = Array.from({ length: STUDENTS }, (_, i) => i).filter((i) => statusOf(i, day - 1) === 'sick')
    const pHandAll = 1 - Math.pow(1 - hand, sources.length)
    for (let t = 0; t < STUDENTS; t++) {
      if (infectedOn[t] >= 0 || isProtected[t]) continue
      let caught = dice(seed, 2, day, t) < pHandAll
      for (const s of sources) {
        if (caught) break
        const near = neighbours(s).find((n) => n.j === t)
        if (near && dice(seed, 3, day, s, t) < near.p * droplet) caught = true
      }
      if (caught) infectedOn[t] = day
    }
    days.push(snapshot(day))
  }
  return days
}

const ALL_MEASURES: (keyof Measures)[] = ['mask', 'wash', 'vaccine', 'stayHome']

function measuresFrom(bits: number): Measures {
  return {
    mask: !!(bits & 1),
    wash: !!(bits & 2),
    vaccine: !!(bits & 4),
    stayHome: !!(bits & 8),
  }
}

/**
 * 수업에 쓰기 좋은 교실(seed)인지 확인한다.
 * - 아무것도 안 하면 반 이상이 감염된다 (차이가 눈에 띄도록).
 * - 예방 수단을 하나 더 켰을 때 감염자가 늘어나는 경우가 없다.
 *   (아주 드물게 감염 날짜가 바뀌면서 생길 수 있는데, 학생이 헷갈리지 않도록 그런 교실은 빼 둔다.)
 */
export function isGoodClassroom(seed: number): boolean {
  const results = Array.from({ length: 16 }, (_, bits) => simulate(seed, measuresFrom(bits)).at(-1)!.infected)
  if (results[0] < STUDENTS / 2) return false
  for (let bits = 0; bits < 16; bits++) {
    for (let b = 0; b < ALL_MEASURES.length; b++) {
      const more = bits | (1 << b)
      if (more !== bits && results[more] > results[bits]) return false
    }
  }
  return true
}

/** 새 교실을 고른다. */
export function pickClassroomSeed(): number {
  for (let tries = 0; tries < 200; tries++) {
    const seed = Math.floor(Math.random() * 1_000_000_000)
    if (isGoodClassroom(seed)) return seed
  }
  return 7919 // 확인해 둔 교실
}
