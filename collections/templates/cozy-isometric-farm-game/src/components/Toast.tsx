import type { Notice } from '../game/engine'

export function Toast({ notice }: { notice: Notice | null }) {
  return (
    <div className="toast-region" role="status" aria-live="polite" aria-atomic="true">
      {notice && (
        <div key={notice.id} className={`toast toast--${notice.tone}`}>
          <span className="toast-dot" aria-hidden="true" />
          <span className="toast-text">{notice.text}</span>
        </div>
      )}
    </div>
  )
}
