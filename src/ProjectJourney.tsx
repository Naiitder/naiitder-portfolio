import { useEffect, useRef, useState } from 'react'
import type { Lang, ProjectItem } from './data'
import ProjectMedia from './ProjectMedia'
import './ProjectJourney.css'

export default function ProjectJourney({
  projects,
  lang,
  paused,
  onOpen,
}: {
  projects: ProjectItem[]
  lang: Lang
  paused: boolean
  onOpen: (project: ProjectItem) => void
}) {
  const es = lang === 'es'
  const [filter, setFilter] = useState('all')
  const gallery = useRef<HTMLDivElement>(null)
  const filters = [
    { id: 'all', label: es ? 'Todos' : 'All' },
    { id: 'game', label: es ? 'Videojuegos & 3D' : 'Games & 3D' },
    { id: 'web', label: 'Web' },
    { id: 'mobile', label: es ? 'Aplicaciones' : 'Apps' },
  ]
  const visible = projects.filter(
    (p) => filter === 'all' || p.category === filter,
  )

  useEffect(() => {
    const root = gallery.current!
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const animations = new Set<Animation>()
    const cards = Array.from(
      root.querySelectorAll<HTMLElement>('.project-slot'),
    )
    // Replay on re-entry, keeping content visible when motion is disabled.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          if (
            !paused &&
            !motion.matches &&
            !entry.target.contains(document.activeElement)
          ) {
            const card = entry.target.querySelector('.project-card')!
            const animation = card.animate(
              [
                { opacity: 0, transform: 'translateY(90px) scale(.94)' },
                { opacity: 1, transform: 'translateY(0) scale(1)' },
              ],
              {
                duration: 1100,
                delay: (cards.indexOf(entry.target as HTMLElement) % 2) * 150,
                easing: 'cubic-bezier(.16, 1, .3, 1)',
                fill: 'backwards',
              },
            )
            animations.add(animation)
            animation.onfinish = () => animations.delete(animation)
          }
        })
      },
      { threshold: 0.08 },
    )
    cards.forEach((card) => observer.observe(card))
    let frame = 0
    const paint = () => {
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect()
        const distance =
          (window.innerHeight / 2 - rect.top - rect.height / 2) /
          window.innerHeight
        card.style.setProperty(
          '--media-y',
          `${paused || motion.matches ? 0 : Math.max(-16, Math.min(16, distance * 28))}px`,
        )
      })
      frame = 0
    }
    const update = () => {
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const cancel = () => {
      animations.forEach((animation) => animation.cancel())
      animations.clear()
    }
    const preferenceChanged = () => {
      cancel()
      update()
    }
    root.addEventListener('focusin', cancel)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    motion.addEventListener('change', preferenceChanged)
    paint()
    return () => {
      observer.disconnect()
      cancel()
      cancelAnimationFrame(frame)
      root.removeEventListener('focusin', cancel)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      motion.removeEventListener('change', preferenceChanged)
    }
  }, [filter, paused, lang])

  return (
    <div className="section project-library">
      <div className="library-toolbar">
        <div
          className="project-filters"
          role="group"
          aria-label={es ? 'Filtrar proyectos' : 'Filter projects'}
        >
          {filters.map((item) => (
            <button
              key={item.id}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
              <span>
                {projects
                  .filter((p) => item.id === 'all' || p.category === item.id)
                  .length.toString()
                  .padStart(2, '0')}
              </span>
            </button>
          ))}
        </div>
        <span className="library-count" aria-live="polite">
          {visible.length.toString().padStart(2, '0')} /{' '}
          {projects.length.toString().padStart(2, '0')}
        </span>
      </div>
      <div className="project-grid" ref={gallery}>
        {visible.map((p) => (
          <div className="project-slot" key={p.n}>
            <article
              className={`project-card project-card-${p.category}`}
              id={`project-${p.n}`}
            >
              <button
                className="project-cover-button"
                onClick={() => onOpen(p)}
                aria-label={`${es ? 'Ver proyecto' : 'View project'} ${p.title}`}
              >
                <ProjectMedia project={p} lang={lang} />
                <span className="cover-index">PROJECT / {p.n}</span>
                <span className="cover-open" aria-hidden="true">
                  ↗
                </span>
              </button>
              <div className="project-card-body">
                <div className="project-category">
                  <i />
                  {filters.find((f) => f.id === p.category)?.label}
                  <span>{p.tech[0]}</span>
                </div>
                <h3>
                  <button onClick={() => onOpen(p)}>{p.title}</button>
                </h3>
                <p>{p.desc}</p>
                <div className="tags">
                  {p.tech.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>
                <button
                  className="project-detail-link"
                  onClick={() => onOpen(p)}
                >
                  {es ? 'Explorar proyecto' : 'Explore project'}{' '}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
            </article>
          </div>
        ))}
      </div>
    </div>
  )
}
