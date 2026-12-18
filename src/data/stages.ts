// 수업 5단계 목록. 순서대로 하나씩 열린다 (PRD 3장).
// 단계 이름·설명·시간을 고치려면 이 파일만 바꾸면 된다.

export type StageId = 'cards' | 'simulation' | 'order' | 'situation' | 'final'

export interface Stage {
  id: StageId
  emoji: string
  title: string
  description: string
  minutes: number
}

export const STAGES: Stage[] = [
  {
    id: 'cards',
    emoji: '🃏',
    title: '개념 카드',
    description: '인플루엔자가 무엇인지, 감기와 어떻게 다른지 알아봐요.',
    minutes: 8,
  },
  {
    id: 'simulation',
    emoji: '🦠',
    title: '교실 전파 실험',
    description: '바이러스가 교실에 어떻게 퍼지는지 직접 실험해요.',
    minutes: 10,
  },
  {
    id: 'order',
    emoji: '🧼',
    title: '예방수칙 순서 맞추기',
    description: '손 씻기 6단계와 기침 예절을 순서대로 맞춰요.',
    minutes: 7,
  },
  {
    id: 'situation',
    emoji: '🤔',
    title: '이럴 땐 어떻게?',
    description: '생활 속 상황에서 올바른 행동을 골라요.',
    minutes: 8,
  },
  {
    id: 'final',
    emoji: '✅',
    title: '마무리 퀴즈',
    description: '10문제를 풀고 나의 지킴이 배지를 받아요.',
    minutes: 7,
  },
]
