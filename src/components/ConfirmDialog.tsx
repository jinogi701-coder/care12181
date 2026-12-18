// 태블릿에서도 보기 좋은 확인 창 (브라우저 기본 confirm 대신 사용)
interface Props {
  message: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ message, confirmLabel, onConfirm, onCancel }: Props) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-6"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-3xl border-[3px] border-ink bg-paper p-7 text-center shadow-[0_6px_0_var(--color-ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="whitespace-pre-line text-xl font-semibold">{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" className="sketch-btn sketch-paper px-7 text-xl" onClick={onCancel}>
            아니요
          </button>
          <button type="button" className="sketch-btn sketch-peach px-7 text-xl" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
