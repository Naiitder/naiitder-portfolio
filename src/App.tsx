import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ASSETS,
  CV_FILES,
  LINKS,
  translations,
  type Lang,
  type ProjectItem,
} from './data'
import ProjectJourney from './ProjectJourney'
import SkillsPanel from './SkillsPanel'
import ProjectMedia from './ProjectMedia'
import './App.css'

const World = lazy(() => import('./World'))
const Arrow = ({ diagonal = false }: { diagonal?: boolean }) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    aria-hidden="true"
  >
    <path d={diagonal ? 'M6 18 18 6M6 6h12v12' : 'M4 12h15m-6-6 6 6-6 6'} />
  </svg>
)
function ProjectDialog({
  project,
  lang,
  onClose,
}: {
  project: ProjectItem
  lang: Lang
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const t = translations[lang]
  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dialog.close()
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [])
  return (
    <dialog
      ref={ref}
      className="project-dialog"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      aria-labelledby="dialog-title"
    >
      <div className="dialog-inner">
        <button
          className="close-dialog"
          onClick={onClose}
          aria-label={lang === 'es' ? 'Cerrar proyecto' : 'Close project'}
          autoFocus
        >
          ×
        </button>
        <div className="dialog-art">
          <ProjectMedia project={project} lang={lang} />
        </div>
        <div className="dialog-copy">
          <span className="eyebrow">PROJECT FILE / {project.n}</span>
          <h2 id="dialog-title">{project.title}</h2>
          <div className="tags">
            {project.tech.map((tech) => (
              <span key={tech}>{tech}</span>
            ))}
          </div>
          <p>{project.longDesc || project.desc}</p>
          {project.features?.length && (
            <ul>
              {project.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          )}
          {project.gallery && (
            <div className="gallery">
              {project.gallery.map((src) => (
                <img src={src} key={src} alt={project.title} loading="lazy" />
              ))}
            </div>
          )}
          {project.video && <video controls src={project.video} />}
          <div className="dialog-actions">
            {project.links?.project && (
              <a
                className="button primary"
                href={project.links.project}
                target="_blank"
                rel="noreferrer"
              >
                {t.projects.project}
                <Arrow diagonal />
              </a>
            )}
            {project.links?.demo &&
              project.links.demo !== project.links.code && (
                <a
                  className="button primary"
                  href={project.links.demo}
                  target="_blank"
                  rel="noreferrer"
                >
                  {t.projects.demo}
                  <Arrow diagonal />
                </a>
              )}
            {project.links?.code && (
              <a
                className="button primary"
                href={project.links.code}
                target="_blank"
                rel="noreferrer"
              >
                {t.projects.code}
                <Arrow diagonal />
              </a>
            )}
            {!Object.values(project.links || {}).some(Boolean) && (
              <a
                className="button primary"
                href={`mailto:${LINKS.email}?subject=${encodeURIComponent(project.title)}`}
              >
                {lang === 'es'
                  ? 'Pregúntame por el proyecto'
                  : 'Ask me about this project'}
                <Arrow />
              </a>
            )}
          </div>
        </div>
      </div>
    </dialog>
  )
}

export default function App({ lang }: { lang: Lang }) {
  const es = lang === 'es'
  const t = translations[lang]
  const [project, setProject] = useState<ProjectItem | null>(null)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('home')
  const [wireframe, setWireframe] = useState(false)
  const [paused, setPaused] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const progress = useRef<HTMLDivElement>(null)
  const allProjects = [...t.projects.games.items, ...t.projects.items]
  const nav = [
    { id: 'projects', name: es ? 'Proyectos' : 'Projects' },
    { id: 'skills', name: es ? 'Habilidades' : 'Skills' },
    { id: 'about', name: es ? 'Perfil' : 'Profile' },
    { id: 'career', name: es ? 'Trayectoria' : 'Background' },
    { id: 'contact', name: es ? 'Contacto' : 'Contact' },
  ]

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = 'Raúl Junquera | Game Developer'
  }, [lang])

  useEffect(() => {
    const anchor = window.location.hash.slice(1)
    const frame = requestAnimationFrame(() => {
      if (anchor)
        document.getElementById(anchor)?.scrollIntoView({ behavior: 'instant' })
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    let frame = 0
    const update = () => {
      if (frame) return
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight
        progress.current?.style.setProperty(
          'transform',
          `scaleX(${max > 0 ? window.scrollY / max : 0})`,
        )
        document.documentElement.style.setProperty(
          '--scroll-y',
          `${Math.min(window.scrollY, window.innerHeight)}px`,
        )
        const sections = Array.from(
          document.querySelectorAll<HTMLElement>('main > section[id]'),
        )
        const current = sections
          .filter(
            (section) =>
              section.getBoundingClientRect().top <= window.innerHeight * 0.4,
          )
          .at(-1)
        if (current) setActive(current.id)
        frame = 0
      })
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      window.removeEventListener('scroll', update)
      cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    if (!menu) return
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenu(false)
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menu])

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2600)
    return () => clearTimeout(timer)
  }, [copied])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email)
      setCopied(true)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className={paused ? 'portfolio motion-paused' : 'portfolio'}>
      <a className="skip-link" href="#projects">
        {es ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <header className="header">
        <a className="brand" href="#home" aria-label="Raúl Junquera — Home">
          <span className="brand-mark">
            RJ<span>_</span>
          </span>
          <span className="brand-name">
            RAÚL JUNQUERA<small>GAME DEVELOPER</small>
          </span>
        </a>
        <nav
          className={menu ? 'navigation open' : 'navigation'}
          aria-label={es ? 'Navegación principal' : 'Main navigation'}
        >
          {nav.map((n, i) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className={active === n.id ? 'active' : ''}
              aria-current={active === n.id ? 'location' : undefined}
              onClick={() => setMenu(false)}
            >
              <small>0{i + 1}</small>
              {n.name}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <Link
            className="language"
            to={es ? '/en' : '/es'}
            aria-label={es ? 'Switch to English' : 'Cambiar a español'}
          >
            {es ? 'ES' : 'EN'}
            <span>⌄</span>
          </Link>
          <a
            className="github-link"
            href={LINKS.github}
            target="_blank"
            rel="noreferrer"
          >
            GITHUB <Arrow diagonal />
          </a>
          <button
            className="menu-toggle"
            onClick={() => setMenu(!menu)}
            aria-expanded={menu}
            aria-label={es ? 'Abrir navegación' : 'Open navigation'}
          >
            {menu ? '×' : '☰'}
          </button>
        </div>
        <div className="reading-progress" ref={progress} />
      </header>
      <main>
        <section id="home" className="hero">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-stars" aria-hidden="true" />
          <div className="hero-topline">
            <span>
              <i className="status-dot" />
              {es
                ? 'DISPONIBLE PARA NUEVAS AVENTURAS'
                : 'AVAILABLE FOR NEW ADVENTURES'}
            </span>
            <span>PLAYER_01 // PORTFOLIO {new Date().getFullYear()}</span>
          </div>
          <div className="hero-content">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="bracket">[</span>{' '}
                {es
                  ? 'DEL PRIMER PIXEL AL ÚLTIMO NIVEL'
                  : 'FROM THE FIRST PIXEL TO THE LAST LEVEL'}{' '}
                <span className="bracket">]</span>
              </div>
              <h1>
                GAME
                <br />
                <span>DEVELOPER</span>
                <i>_</i>
              </h1>
              <div className="hero-identity">
                <span className="crosshair">+</span>RAÚL JUNQUERA <span>/</span>{' '}
                <small>UNITY · C# · C++</small>
              </div>
              <p>
                {es
                  ? 'Programo mecánicas. Construyo mundos. Creo experiencias que dan ganas de seguir jugando.'
                  : 'I code mechanics. I build worlds. I create experiences that make you want to keep playing.'}
              </p>
              <div className="hero-cta">
                <a className="button primary" href="#projects">
                  <span>▶</span>
                  {es ? 'ENTRAR EN LOS PROYECTOS' : 'ENTER THE PROJECTS'}
                  <Arrow />
                </a>
                <a className="text-link" href={CV_FILES[lang]} download>
                  CV <span>↓</span>
                </a>
              </div>
              <div className="hero-loadout">
                <span>01 / GAMEPLAY</span>
                <span>02 / 3D & GRAPHICS</span>
                <span>03 / INTERACTION</span>
              </div>
            </div>
            <div className="world-wrap">
              <span className="world-corner corner-tl" />
              <span className="world-corner corner-br" />
              <div className="world-label">
                <span>
                  <i className="status-dot" /> REALTIME WORLD
                </span>
                <span>SCENE_00</span>
              </div>
              <Suspense
                fallback={
                  <div className="world-loading">
                    LOADING WORLD<span>■■■□□</span>
                  </div>
                }
              >
                <World wireframe={wireframe} paused={paused} lang={lang} />
              </Suspense>
              <div className="world-caption">
                <span>THE GATEWAY</span>
                <small>
                  {es
                    ? 'Todo empieza al cruzar el portal.'
                    : 'Everything begins beyond the portal.'}
                </small>
              </div>
              <div className="world-bottom">
                <span>
                  ↔{' '}
                  {es ? 'ARRASTRA / USA LAS FLECHAS' : 'DRAG / USE ARROW KEYS'}
                </span>
                <div>
                  <button
                    onClick={() => setWireframe(!wireframe)}
                    aria-pressed={wireframe}
                    aria-label={es ? 'Ver estructura 3D' : 'Show wireframe'}
                    title="Wireframe"
                  >
                    ◇
                  </button>
                  <button
                    onClick={() => setPaused(!paused)}
                    aria-pressed={paused}
                    aria-label={
                      paused
                        ? es
                          ? 'Reanudar animación'
                          : 'Resume animation'
                        : es
                          ? 'Pausar animación'
                          : 'Pause animation'
                    }
                  >
                    {paused ? '▶' : 'Ⅱ'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          <div className="hero-bottom">
            <span>BUILD. PLAY. ITERATE.</span>
            <span className="hero-version">
              V.02 <i /> READY
            </span>
          </div>
        </section>

        <section id="projects" className="projects-section" tabIndex={-1}>
          <div className="section project-intro reveal">
            <div className="eyebrow">01 / SELECT YOUR WORLD</div>
            <div className="section-heading">
              <h2>
                {es ? 'PROYECTOS' : 'WORLDS'}
                <br />
                <span>{es ? 'EN JUEGO.' : 'IN PLAY.'}</span>
              </h2>
              <p>
                {es
                  ? 'Videojuegos, gráficos 3D y aplicaciones. Explora mis proyectos y descubre el código detrás de cada experiencia.'
                  : 'Games, 3D graphics and apps. Explore my projects and discover the code behind each experience.'}
              </p>
            </div>
          </div>
          <ProjectJourney
            projects={allProjects}
            lang={lang}
            paused={paused}
            onOpen={setProject}
          />
        </section>

        <section id="skills" className="section skills-section">
          <div className="eyebrow reveal">02 / CHARACTER SKILLS</div>
          <div className="section-heading reveal">
            <h2>
              {es ? 'HABILIDADES' : 'SKILLS'}
              <br />
              <span>{es ? 'EQUIPADAS.' : 'EQUIPPED.'}</span>
            </h2>
            <p>
              {es
                ? 'Selecciona una habilidad para ver qué hago con ella y en qué proyectos la he aplicado.'
                : 'Select a skill to see how I use it and which projects put it into practice.'}
            </p>
          </div>
          <SkillsPanel lang={lang} />
        </section>

        <section id="about" className="section about-section">
          <div className="profile-card reveal">
            <div className="profile-top">
              <span>PLAYER PROFILE</span>
              <span>01</span>
            </div>
            <div className="portrait-frame">
              <img
                src={ASSETS.photo}
                alt="Raúl Junquera Abellán"
                loading="lazy"
              />
              <div className="portrait-grid" />
            </div>
            <div className="profile-name">
              <strong>RAÚL JUNQUERA</strong>
              <span>CLASS / GAME DEVELOPER</span>
            </div>
            <div className="profile-traits">
              <span>CURIOUS</span>
              <span>CREATIVE</span>
              <span>BUILDER</span>
            </div>
          </div>
          <div className="about-copy reveal">
            <div className="eyebrow">03 / BEHIND THE PLAYER</div>
            <h2>
              {es ? 'JUGADOR POR PASIÓN.' : 'PLAYER BY PASSION.'}
              <br />
              <span>
                {es ? 'CREADOR POR NATURALEZA.' : 'CREATOR BY NATURE.'}
              </span>
            </h2>
            <p className="about-lead">
              {es
                ? 'Siempre he querido saber qué hay detrás de un buen juego. Ahora lo construyo.'
                : 'I’ve always wanted to know what makes a great game work. Now I build it.'}
            </p>
            <p>
              {es
                ? 'Soy Raúl, desarrollador con formación en animación 3D y videojuegos. Trabajo con Unity y C#, exploro los gráficos con C++ y llevo la interacción al navegador con Three.js.'
                : 'I’m Raúl, a developer with a background in 3D animation and games. I work with Unity and C#, explore graphics with C++, and bring interaction to the browser with Three.js.'}
            </p>
            <p>
              {es
                ? 'Mi experiencia profesional en desarrollo full stack me ayuda a conectar la experiencia del jugador con los sistemas que la hacen posible.'
                : 'My professional full stack experience helps me connect the player experience with the systems that make it possible.'}
            </p>
            <a className="text-link" href={CV_FILES[lang]} download>
              {es ? 'DESCARGAR FICHA / CV' : 'DOWNLOAD PROFILE / CV'} ↓
            </a>
          </div>
        </section>

        <section id="career" className="section career-section">
          <div className="eyebrow reveal">04 / PROGRESSION LOG</div>
          <div className="section-heading reveal">
            <h2>
              {es ? 'CADA ETAPA' : 'EVERY CHAPTER'}
              <br />
              <span>{es ? 'SUMA EXPERIENCIA.' : 'ADDS EXPERIENCE.'}</span>
            </h2>
          </div>
          <div className="career-columns">
            <div className="career-track reveal">
              <div className="career-track-title">
                <span className="track-icon">⌘</span>
                <div>
                  <small>PROFESSIONAL PATH</small>
                  <h3>{es ? 'Experiencia laboral' : 'Work experience'}</h3>
                </div>
              </div>
              {t.experience.work.map((e) => (
                <article className="career-entry" key={e.company}>
                  <span className="career-date">{e.year}</span>
                  <h4>{e.role}</h4>
                  <strong>{e.company}</strong>
                  <p>{e.desc}</p>
                </article>
              ))}
            </div>
            <div className="career-track education-track reveal">
              <div className="career-track-title">
                <span className="track-icon">⌂</span>
                <div>
                  <small>LEARNING PATH</small>
                  <h3>
                    {es ? 'Estudios y formación' : 'Education & training'}
                  </h3>
                </div>
              </div>
              {t.experience.education.map((e) => (
                <article className="career-entry" key={e.company}>
                  <span className="career-date">{e.year}</span>
                  <h4>{e.role}</h4>
                  <strong>{e.company}</strong>
                  <p>{e.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="contact-section">
          <div className="contact-grid" aria-hidden="true" />
          <div className="section contact-content reveal">
            <div className="eyebrow">05 / MULTIPLAYER MODE</div>
            <span className="contact-plus" aria-hidden="true">
              +
            </span>
            <h2>
              {es ? 'EL SIGUIENTE NIVEL' : 'THE NEXT LEVEL'}
              <br />
              <span>{es ? 'LO CREAMOS JUNTOS.' : 'WE BUILD TOGETHER.'}</span>
            </h2>
            <p>
              {es
                ? '¿Un nuevo juego? ¿Un equipo al que unirme? Estoy listo para la siguiente partida.'
                : 'A new game? A team to join? I’m ready for the next adventure.'}
            </p>
            <div className="contact-email">
              <a href={`mailto:${LINKS.email}`}>
                {LINKS.email}
                <Arrow diagonal />
              </a>
              <button
                onClick={copyEmail}
                aria-label={
                  es ? 'Copiar correo electrónico' : 'Copy email address'
                }
              >
                {copied ? '✓' : '▢'}
              </button>
            </div>
            <span className="copy-status" role="status">
              {copied
                ? es
                  ? 'Correo copiado'
                  : 'Email copied'
                : copyError
                  ? es
                    ? 'Selecciona el correo de arriba para copiarlo.'
                    : 'Select the email above to copy it.'
                  : ''}
            </span>
            <div className="contact-socials">
              {[
                { name: 'GitHub', href: LINKS.github },
                { name: 'itch.io', href: LINKS.itch },
                { name: 'LinkedIn', href: LINKS.linkedin },
              ].map((s) => (
                <a href={s.href} key={s.name} target="_blank" rel="noreferrer">
                  {s.name}
                  <Arrow diagonal />
                </a>
              ))}
              <a href={CV_FILES[lang]} download>
                CV ↓
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <span>
          RJ<span className="accent">_</span> © {new Date().getFullYear()}
        </span>
        <span>MADE TO BE EXPLORED.</span>
        <a href="#home">{es ? 'VOLVER AL INICIO' : 'BACK TO START'} ↑</a>
      </footer>
      {project && (
        <ProjectDialog
          project={project}
          lang={lang}
          onClose={() => setProject(null)}
        />
      )}
    </div>
  )
}
