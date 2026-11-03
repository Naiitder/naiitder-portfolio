import { useEffect, useRef } from 'react'
import { PROJECTS, projectName } from './data'
import type { Messages } from './i18n'

interface Props {
  index: number
  t: Messages
  onClose: () => void
  onStep: (delta: number) => void
}

export default function ProjectModal({ index, t, onClose, onStep }: Props) {
  const p = PROJECTS[index]
  const name = projectName(p, t)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Lock page scroll, move focus in, restore it on close.
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [])

  const total = String(PROJECTS.length).padStart(2, '0')

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="corner corner--tl corner--cyan corner--lg" />
        <div className="corner corner--br corner--amber corner--lg" />
        <div className="modal__bar">
          <div className="modal__meta">
            <span className="amber">{p.id}</span>
            <span>/ {total}</span>
            <span className="tag">{p.tag}</span>
          </div>
          <div className="modal__actions">
            <button type="button" className="icon-btn" onClick={() => onStep(-1)} aria-label={t.aria.prev}>
              ←
            </button>
            <button type="button" className="icon-btn" onClick={() => onStep(1)} aria-label={t.aria.next}>
              →
            </button>
            <button
              ref={closeRef}
              type="button"
              className="icon-btn icon-btn--amber"
              onClick={onClose}
              aria-label={t.aria.close}
            >
              ESC ✕
            </button>
          </div>
        </div>
        <div className="modal__body">
          <div className="modal__media">
            {p.cover ? (
              <img className="shot shot--wide" src={p.cover} alt={name} />
            ) : (
              <div className="shot shot--wide">
                <span className="shot__label">
                  {t.trailer} · {name}
                </span>
              </div>
            )}
            <div className="modal__thumbs">
              <div className="shot shot--thumb" />
              <div className="shot shot--thumb" />
              <div className="shot shot--thumb" />
            </div>
          </div>
          <div className="modal__info">
            <div>
              <div className="mono-label">{t.types[p.kind]}</div>
              <h3 id="modal-title" className="modal__title">
                {name}
              </h3>
            </div>
            <p className="modal__desc">{p.key ? t.projects[p.key] : t.descPh}</p>
            <div className="modal__stack">
              <div className="mono-label amber">{t.stackLbl}</div>
              <div className="chips">
                {p.stack.map((s) => (
                  <span key={s} className="chip chip--lg">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            {(p.live || p.code) && (
              <div className="modal__links">
                {p.live && (
                  <a className="btn btn--primary btn--sm" href={p.live} target="_blank" rel="noopener">
                    {p.kind === 'game' ? t.play : t.open} ↗
                  </a>
                )}
                {p.code && (
                  <a className="btn btn--ghost btn--sm" href={p.code} target="_blank" rel="noopener">
                    {t.code} ↗
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
