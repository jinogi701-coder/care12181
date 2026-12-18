// 진행 상황 저장과 단계 해금.
// 학생 기기의 브라우저(localStorage)에만 저장하며, 이름 등 개인정보는 저장하지 않는다.

import { useCallback, useEffect, useState } from 'react'
import { STAGES, type StageId } from './data/stages'

const STORAGE_KEY = 'influenza-guardian:progress:v1'

export interface Progress {
  completed: StageId[]
}

const EMPTY: Progress = { completed: [] }

function load(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY
    const parsed = JSON.parse(raw) as Partial<Progress>
    const valid = new Set(STAGES.map((s) => s.id))
    const completed = (parsed.completed ?? []).filter((id): id is StageId => valid.has(id as StageId))
    return { completed }
  } catch {
    // 저장 공간을 쓸 수 없거나 내용이 깨졌으면 처음부터 시작한다.
    return EMPTY
  }
}

function save(progress: Progress) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // 시크릿 모드 등에서 저장이 안 돼도 수업은 계속할 수 있게 둔다.
  }
}

export function useProgress() {
  const [progress, setProgress] = useState<Progress>(load)

  useEffect(() => save(progress), [progress])

  const isCompleted = useCallback((id: StageId) => progress.completed.includes(id), [progress])

  // 첫 단계는 항상 열려 있고, 그 다음부터는 바로 앞 단계를 끝내야 열린다.
  const isUnlocked = useCallback(
    (id: StageId) => {
      const index = STAGES.findIndex((s) => s.id === id)
      return index === 0 || progress.completed.includes(STAGES[index - 1].id)
    },
    [progress],
  )

  const complete = useCallback((id: StageId) => {
    setProgress((p) => (p.completed.includes(id) ? p : { completed: [...p.completed, id] }))
  }, [])

  const reset = useCallback(() => setProgress(EMPTY), [])

  // 지금 해야 할 단계: 열려 있지만 아직 끝내지 않은 첫 단계. 모두 끝냈으면 null.
  const current = STAGES.find((s) => isUnlocked(s.id) && !isCompleted(s.id)) ?? null

  return { progress, isCompleted, isUnlocked, complete, reset, current }
}
