import {
    useEffect,
    useMemo,
    useRef,
    useState,
    type CSSProperties,
    type MouseEvent as ReactMouseEvent,
} from 'react'
import { useNavigate } from 'react-router-dom'
import {
    translations,
    LINKS,
    ASSETS,
    CV_FILES,
    type Lang,
    type TabId,
    type ProjectItem,
    type ProjectCategory,
} from './data'
import './App.css'

const GitHubIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 .5C5.7.5.5 5.7.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.2.8-.5v-1.7c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17 4.7 18 5 18 5c.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.5-2.7 5.5-5.3 5.8.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.5 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.7 18.3.5 12 .5z" />
  </svg>
)

const LinkedInIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.97 0 1.78-.77 1.78-1.73V1.73C24 .77 23.19 0 22.22 0z" />
  </svg>
)

const MailIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m2 7 10 6 10-6" />
  </svg>
)

const FileIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6" />
    <path d="M8 13h8M8 17h5" />
  </svg>
)

const GlobeIcon = () => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <circle cx="12" cy="12" r="9" />
    <path d="M3 12h18" />
    <path d="M12 3a15 15 0 0 1 0 18" />
    <path d="M12 3a15 15 0 0 0 0 18" />
  </svg>
)

const ExternalIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <path d="M15 3h6v6M10 14 21 3" />
  </svg>
)

const CodeIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
  </svg>
)

const ArrowIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const CloseIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round">
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

const CheckIcon = () => (
  <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 6 9 17l-5-5" />
  </svg>
)

const GamepadIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 11h4M8 9v4M15 12h.01M18 10h.01" />
    <rect x="2" y="6" width="20" height="12" rx="4" />
  </svg>
)

const VideoIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m22 8-6 4 6 4V8z" />
    <rect x="2" y="6" width="14" height="12" rx="2" />
  </svg>
)

function ProjectCard({
                         p,
                         onOpen,
                         cta,
                         categoryLabel,
                     }: {
    p: ProjectItem
    onOpen: () => void
    cta: string
    categoryLabel: string
}) {
    return (
        <article className="project-card">
            <button type="button" className="project-card-hit" onClick={onOpen}>
                <div className={`project-cover ${!p.cover ? 'project-cover-empty' : ''}`}>
                    {p.cover ? (
                        <img src={p.cover} alt={p.title} loading="lazy" />
                    ) : (
                        <div className="project-placeholder">
                            <span className="placeholder-symbol">✦</span>
                            <span>NO PREVIEW</span>
                        </div>
                    )}

                    <span className="project-number">{p.n}</span>
                    <span className="project-type">{categoryLabel}</span>
                </div>

                <div className="project-content">
                    <div className="project-title-row">
                        <h3 className="project-title">{p.title}</h3>
                        <span className="project-status">
              <span />
              ONLINE
            </span>
                    </div>

                    <p className="project-desc">{p.desc}</p>

                    <div className="tech-row">
                        {p.tech.map((tech) => (
                            <span className="tech" key={tech}>
                {tech}
              </span>
                        ))}
                    </div>

                    <span className="project-cta">
            {cta}
                        <ArrowIcon />
          </span>
                </div>
            </button>
        </article>
    )
}

const BriefcaseIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
)

const GradCapIcon = () => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 10 12 5 2 10l10 5 10-5z" />
    <path d="M6 12v5c0 1 2.5 3 6 3s6-2 6-3v-5" />
  </svg>
)

const ChevronIcon = () => (
  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="m6 9 6 6 6-6" />
  </svg>
)

function CvDownload({ t }: { t: (typeof translations)[Lang] }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  return (
    <div className="cv-menu" ref={ref}>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <FileIcon /> {t.contact.cvLabel} <ChevronIcon />
      </button>
      {open && (
        <div className="cv-menu-list" role="menu">
          <a href={CV_FILES.es} download role="menuitem" onClick={() => setOpen(false)}>
            {t.cv.es}
          </a>
          <a href={CV_FILES.en} download role="menuitem" onClick={() => setOpen(false)}>
            {t.cv.en}
          </a>
        </div>
      )}
    </div>
  )
}

type ProjectFilter = 'all' | 'web' | 'mobile' | 'game'

const getProjectCategory = (project: ProjectItem): ProjectCategory => {
    if (project.category) return project.category

    if (project.n.startsWith('G')) return 'game'
    if (project.tech.includes('Flutter')) return 'mobile'

    return 'web'
}

function App({ lang }: { lang: Lang }) {
    const [tab, setTab] = useState<TabId>('home')
    const [filter, setFilter] = useState<ProjectFilter>('all')
    const [openedProject, setOpenedProject] = useState<ProjectItem | null>(null)
    const [menuOpen, setMenuOpen] = useState(false)

    const modalCloseRef = useRef<HTMLButtonElement>(null)
    const navigate = useNavigate()

    const t = translations[lang]
    const isES = lang === 'es'
    const year = new Date().getFullYear()

    const allProjects = useMemo(
        () => [...t.projects.items, ...t.projects.games.items],
        [t.projects.items, t.projects.games.items],
    )

    const filteredProjects = useMemo(() => {
        if (filter === 'all') return allProjects

        return allProjects.filter(
            (project) => getProjectCategory(project) === filter,
        )
    }, [allProjects, filter])

    const currentTabIndex = t.tabs.findIndex((item) => item.id === tab)
    const progress = Math.round(
        ((currentTabIndex + 1) / t.tabs.length) * 100,
    )

    const particles = useMemo(
        () =>
            Array.from({ length: 26 }, (_, index) => ({
                x: (index * 37) % 100,
                y: (index * 61) % 100,
                size: 1 + (index % 3),
                delay: (index % 8) * 0.7,
            })),
        [],
    )

    const toggleLang = () => {
        navigate(isES ? '/en' : '/es')
    }

    const changeTab = (nextTab: TabId) => {
        setTab(nextTab)
        setMenuOpen(false)
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const updatePointer = (event: ReactMouseEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect()

        event.currentTarget.style.setProperty(
            '--pointer-x',
            `${event.clientX - rect.left}px`,
        )

        event.currentTarget.style.setProperty(
            '--pointer-y',
            `${event.clientY - rect.top}px`,
        )
    }

    useEffect(() => {
        if (!openedProject) return

        modalCloseRef.current?.focus()
        document.body.style.overflow = 'hidden'

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpenedProject(null)
            }
        }

        document.addEventListener('keydown', onKeyDown)

        return () => {
            document.removeEventListener('keydown', onKeyDown)
            document.body.style.overflow = ''
        }
    }, [openedProject])

    useEffect(() => {
        const onKeyboardNavigation = (event: KeyboardEvent) => {
            if (openedProject) return

            const number = Number(event.key)

            if (number >= 1 && number <= t.tabs.length) {
                const selectedTab = t.tabs[number - 1]

                if (selectedTab) {
                    changeTab(selectedTab.id)
                }
            }
        }

        document.addEventListener('keydown', onKeyboardNavigation)

        return () => {
            document.removeEventListener('keydown', onKeyboardNavigation)
        }
    }, [openedProject, t.tabs])

    return (
        <div className="app" onMouseMove={updatePointer}>
            <div className="bg" aria-hidden="true">
                <div className="grid-floor" />
                <div className="scanlines" />

                <div className="blob blob-1" />
                <div className="blob blob-2" />
                <div className="blob blob-3" />

                {particles.map((particle, index) => (
                    <span
                        key={index}
                        className="particle"
                        style={
                            {
                                left: `${particle.x}%`,
                                top: `${particle.y}%`,
                                width: `${particle.size}px`,
                                height: `${particle.size}px`,
                                animationDelay: `${particle.delay}s`,
                            } as CSSProperties
                        }
                    />
                ))}
            </div>

            <header className="nav">
                <button
                    type="button"
                    className="nav-brand"
                    onClick={() => changeTab('home')}
                >
                    <span className="nav-logo">RJ</span>

                    <span className="nav-brand-copy">
            <strong>RAÚL JUNQUERA</strong>
            <small>GAME DEV // FULL STACK</small>
          </span>
                </button>

                <div className="nav-status">
                    <span className="online-dot" />
                    <span>ONLINE</span>
                    <b>LVL. 02</b>
                </div>

                <button
                    type="button"
                    className="menu-toggle"
                    aria-label={isES ? 'Abrir menú' : 'Open menu'}
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((value) => !value)}
                >
                    <span />
                    <span />
                    <span />
                </button>

                <div className={`nav-tabs ${menuOpen ? 'open' : ''}`}>
                    {t.tabs.map((item, index) => (
                        <button
                            type="button"
                            key={item.id}
                            className={item.id === tab ? 'tab active' : 'tab'}
                            onClick={() => changeTab(item.id)}
                        >
                            <span className="tab-number">0{index + 1}</span>
                            {item.label}
                        </button>
                    ))}
                </div>

                <button type="button" className="lang-btn" onClick={toggleLang}>
                    <GlobeIcon />
                    {isES ? 'EN' : 'ES'}
                </button>
            </header>

            <div className="progress-line" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
            </div>

            <main>
                {tab === 'home' && (
                    <section className="section home-section">
                        <div className="home-layout">
                            <div className="hero-copy">
                                <div className="hero-kicker">
                                    <span className="kicker-mark">▶</span>
                                    PLAYER 01 / PORTFOLIO.EXE
                                </div>

                                <div className="hero-greeting">{t.hero.greeting}</div>

                                <h1 className="hero-name">
                                    <span>{t.hero.name.split(' ')[0]}</span>
                                    <em>{t.hero.name.split(' ').slice(1).join(' ')}</em>
                                </h1>

                                <div className="hero-role">
                                    <span />
                                    {t.hero.role}
                                </div>

                                <p className="hero-tagline">{t.hero.tagline}</p>

                                <div className="hero-actions">
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() => changeTab('projects')}
                                    >
                                        {t.hero.ctaProjects}
                                        <ArrowIcon />
                                    </button>

                                    <CvDownload t={t} />
                                </div>

                                <div className="hero-info-grid">
                                    <div>
                                        <small>CLASS</small>
                                        <strong>FULL STACK DEV</strong>
                                    </div>

                                    <div>
                                        <small>MAIN ENGINE</small>
                                        <strong>REACT // UNITY</strong>
                                    </div>

                                    <div>
                                        <small>STATUS</small>
                                        <strong className="highlight-text">AVAILABLE</strong>
                                    </div>
                                </div>

                                <div className="hero-socials">
                                    <a
                                        href={LINKS.github}
                                        aria-label="GitHub"
                                        className="social"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <GitHubIcon />
                                    </a>

                                    <a
                                        href={LINKS.linkedin}
                                        aria-label="LinkedIn"
                                        className="social"
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        <LinkedInIcon />
                                    </a>

                                    <a
                                        href={`mailto:${LINKS.email}`}
                                        aria-label="Email"
                                        className="social"
                                    >
                                        <MailIcon />
                                    </a>
                                </div>
                            </div>

                            <div className="hero-console">
                                <div className="console-window">
                                    <div className="console-topbar">
                    <span>
                      <i />
                      <i />
                      <i />
                    </span>

                                        <b>PLAYER_STATUS.EXE</b>
                                        <small>BUILD 2025</small>
                                    </div>

                                    <div className="console-content">
                                        <div className="console-label">PLAYER PROFILE</div>

                                        <div className="console-avatar">
                                            <div className="avatar-ring" />
                                            <img src={ASSETS.photo} alt="Raúl Junquera" />

                                            <span className="avatar-corner top-left" />
                                            <span className="avatar-corner top-right" />
                                            <span className="avatar-corner bottom-left" />
                                            <span className="avatar-corner bottom-right" />
                                        </div>

                                        <div className="console-name">
                                            <strong>RAÚL JUNQUERA</strong>
                                            <span>DEVELOPER // CREATOR</span>
                                        </div>

                                        <div className="console-bars">
                                            <div className="console-stat">
                                                <span>CODE</span>
                                                <div>
                                                    <i style={{ width: '88%' }} />
                                                </div>
                                                <b>88</b>
                                            </div>

                                            <div className="console-stat">
                                                <span>DESIGN</span>
                                                <div>
                                                    <i style={{ width: '76%' }} />
                                                </div>
                                                <b>76</b>
                                            </div>

                                            <div className="console-stat">
                                                <span>GAME DEV</span>
                                                <div>
                                                    <i style={{ width: '82%' }} />
                                                </div>
                                                <b>82</b>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="floating-chip chip-react">
                                    <span />
                                    REACT
                                </div>

                                <div className="floating-chip chip-unity">
                                    <span />
                                    UNITY
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {tab === 'about' && (
                    <section className="section">
                        <div className="section-heading">
                            <div className="eyebrow">
                                <span />
                                ABOUT // PLAYER DATA
                            </div>

                            <h2 className="h-section">{t.about.title}</h2>
                        </div>

                        <div className="about-layout">
                            <div className="about-card">
                                <div className="panel-label">MISSION_BRIEFING.TXT</div>

                                <div className="about-paras">
                                    {t.about.paragraphs.map((paragraph, index) => (
                                        <p key={index}>{paragraph}</p>
                                    ))}
                                </div>

                                <div className="about-terminal-line">
                                    <span>›</span>
                                    {isES
                                        ? 'Construyendo experiencias digitales, una línea de código cada vez.'
                                        : 'Building digital experiences, one line of code at a time.'}
                                </div>
                            </div>

                            <div className="stats-grid">
                                {t.about.stats.map((stat, index) => (
                                    <div className="stat-card" key={index}>
                                        <span className="stat-index">0{index + 1}</span>
                                        <strong>{stat.num}</strong>
                                        <small>{stat.label}</small>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {tab === 'projects' && (
                    <section className="section projects-section">
                        <div className="section-heading">
                            <div className="eyebrow">
                                <span />
                                {t.projects.eyebrow} // SELECT MISSION
                            </div>

                            <h2 className="h-section">{t.projects.title}</h2>
                            <p className="lead">{t.projects.subtitle}</p>
                        </div>

                        <div className="project-toolbar">
                            <div className="project-filters" role="tablist">
                                {(['all', 'web', 'mobile', 'game'] as ProjectFilter[]).map(
                                    (item) => (
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={filter === item}
                                            className={
                                                filter === item ? 'filter-btn active' : 'filter-btn'
                                            }
                                            key={item}
                                            onClick={() => setFilter(item)}
                                        >
                                            {t.projects.filters[item]}
                                        </button>
                                    ),
                                )}
                            </div>

                            <span className="mission-count">
                {String(filteredProjects.length).padStart(2, '0')}{' '}
                                {isES ? 'MISIONES' : 'MISSIONS'}
              </span>
                        </div>

                        <div className="mission-grid">
                            {filteredProjects.map((project) => {
                                const category = getProjectCategory(project)

                                return (
                                    <ProjectCard
                                        key={project.n}
                                        p={project}
                                        cta={t.projects.detailsCta}
                                        categoryLabel={t.projects.filters[category]}
                                        onOpen={() => setOpenedProject(project)}
                                    />
                                )
                            })}
                        </div>

                        {(filter === 'all' || filter === 'game') && (
                            <div className="games-banner">
                                <div className="games-banner-icon">
                                    <GamepadIcon size={28} />
                                </div>

                                <div>
                  <span className="panel-label">
                    EXTRA CONTENT // GAME DEV
                  </span>
                                    <h3>{t.projects.games.title}</h3>
                                    <p>{t.projects.games.subtitle}</p>
                                </div>

                                <div className="games-banner-actions">
                                    <a
                                        href={LINKS.itch}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-ghost"
                                    >
                                        <GamepadIcon />
                                        {t.projects.games.itchLabel}
                                    </a>

                                    <a
                                        href={LINKS.vimeo}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="btn btn-ghost"
                                    >
                                        <VideoIcon />
                                        {t.projects.games.portfolioLabel}
                                    </a>
                                </div>
                            </div>
                        )}
                    </section>
                )}

                {tab === 'skills' && (
                    <section className="section">
                        <div className="section-heading">
                            <div className="eyebrow">
                                <span />
                                LOADOUT // TECHNOLOGIES
                            </div>

                            <h2 className="h-section">{t.skills.title}</h2>
                            <p className="lead">{t.skills.subtitle}</p>
                        </div>

                        <div className="skill-grid">
                            {t.skills.groups.map((group, index) => {
                                const progressValue = Math.min(94, 56 + group.items.length * 5)

                                return (
                                    <article className="skill-card" key={group.title}>
                                        <div className="skill-card-top">
                      <span className="skill-index">
                        {String(index + 1).padStart(2, '0')}
                      </span>

                                            <span className="skill-level">
                        {isES ? 'NIVEL' : 'LEVEL'} {index + 2}
                      </span>
                                        </div>

                                        <h3>{group.title}</h3>

                                        <div className="skill-progress">
                                            <span style={{ width: `${progressValue}%` }} />
                                        </div>

                                        <div className="chips">
                                            {group.items.map((item) => (
                                                <span className="chip" key={item}>
                          {item}
                        </span>
                                            ))}
                                        </div>
                                    </article>
                                )
                            })}
                        </div>
                    </section>
                )}

                {tab === 'experience' && (
                    <section className="section">
                        <div className="section-heading">
                            <div className="eyebrow">
                                <span />
                                PLAYER JOURNEY // EXPERIENCE
                            </div>

                            <h2 className="h-section">{t.experience.title}</h2>
                        </div>

                        <div className="experience-block">
                            <div className="experience-title">
                <span className="experience-icon">
                  <BriefcaseIcon />
                </span>
                                <h3>{t.experience.workLabel}</h3>
                            </div>

                            <div className="timeline">
                                {t.experience.work.map((experience, index) => (
                                    <article className="timeline-item" key={index}>
                                        <div className="timeline-marker">
                                            <span />
                                        </div>

                                        <div className="timeline-content">
                      <span className="timeline-year">
                        {experience.year}
                      </span>
                                            <h3>{experience.role}</h3>
                                            <strong>{experience.company}</strong>
                                            <p>{experience.desc}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div className="experience-block">
                            <div className="experience-title">
                <span className="experience-icon education">
                  <GradCapIcon />
                </span>
                                <h3>{t.experience.eduLabel}</h3>
                            </div>

                            <div className="timeline">
                                {t.experience.education.map((education, index) => (
                                    <article className="timeline-item" key={index}>
                                        <div className="timeline-marker education">
                                            <span />
                                        </div>

                                        <div className="timeline-content">
                      <span className="timeline-year">
                        {education.year}
                      </span>
                                            <h3>{education.role}</h3>
                                            <strong>{education.company}</strong>
                                            <p>{education.desc}</p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </section>
                )}

                {tab === 'contact' && (
                    <section className="section contact-section">
                        <div className="contact-panel">
                            <div className="eyebrow">
                                <span />
                                CONTACT // NEW MISSION
                            </div>

                            <h2 className="h-contact">{t.contact.title}</h2>
                            <p className="contact-lead">{t.contact.lead}</p>

                            <div className="contact-actions">
                                <a
                                    href={`mailto:${LINKS.email}`}
                                    className="btn btn-primary btn-primary-lg"
                                >
                                    <MailIcon size={19} />
                                    {t.contact.emailLabel}
                                </a>

                                <CvDownload t={t} />
                            </div>

                            <div className="contact-divider">
                                <span />
                                {t.contact.connect}
                                <span />
                            </div>

                            <div className="contact-socials">
                                <a
                                    href={LINKS.github}
                                    aria-label="GitHub"
                                    className="social social-lg"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <GitHubIcon size={22} />
                                </a>

                                <a
                                    href={LINKS.linkedin}
                                    aria-label="LinkedIn"
                                    className="social social-lg"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    <LinkedInIcon size={22} />
                                </a>

                                <a
                                    href={`mailto:${LINKS.email}`}
                                    aria-label="Email"
                                    className="social social-lg"
                                >
                                    <MailIcon size={22} />
                                </a>
                            </div>
                        </div>
                    </section>
                )}
            </main>

            {openedProject && (
                <div
                    className="modal-overlay"
                    onClick={() => setOpenedProject(null)}
                >
                    <div
                        className="modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="modal-title"
                        onClick={(event) => event.stopPropagation()}
                    >
                        <button
                            ref={modalCloseRef}
                            type="button"
                            className="modal-close"
                            aria-label={isES ? 'Cerrar ventana' : 'Close window'}
                            onClick={() => setOpenedProject(null)}
                        >
                            <CloseIcon />
                        </button>

                        <div className="modal-cover">
                            {openedProject.cover ? (
                                <img
                                    src={openedProject.cover}
                                    alt={openedProject.title}
                                />
                            ) : (
                                <div className="project-placeholder">
                                    <span className="placeholder-symbol">✦</span>
                                    <span>NO PREVIEW</span>
                                </div>
                            )}
                        </div>

                        <div className="modal-body">
                            <span className="modal-number">{openedProject.n}</span>

                            <h2 id="modal-title" className="modal-title">
                                {openedProject.title}
                            </h2>

                            <div className="tech-row modal-tech">
                                {openedProject.tech.map((tech) => (
                                    <span className="tech" key={tech}>
                    {tech}
                  </span>
                                ))}
                            </div>

                            <div className="modal-section">
                                <h3 className="modal-label">
                                    {t.projects.aboutLabel}
                                </h3>
                                <p className="modal-about">
                                    {openedProject.longDesc ?? openedProject.desc}
                                </p>
                            </div>

                            {openedProject.features &&
                                openedProject.features.length > 0 && (
                                    <div className="modal-section">
                                        <h3 className="modal-label">
                                            {t.projects.featuresLabel}
                                        </h3>

                                        <div className="modal-features">
                                            {openedProject.features.map((feature) => (
                                                <div className="modal-feature" key={feature}>
                          <span className="modal-feature-icon">
                            <CheckIcon />
                          </span>
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            {openedProject.gallery &&
                                openedProject.gallery.length > 0 && (
                                    <div className="modal-section">
                                        <h3 className="modal-label">
                                            {t.projects.galleryLabel}
                                        </h3>

                                        <div className="modal-gallery">
                                            {openedProject.gallery.map((image, index) => (
                                                <div className="modal-shot" key={image}>
                                                    <img
                                                        src={image}
                                                        alt={`${openedProject.title} ${
                                                            index + 1
                                                        }`}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            {openedProject.video && (
                                <div className="modal-section">
                                    <h3 className="modal-label">
                                        {t.projects.videoLabel}
                                    </h3>

                                    <div className="modal-video">
                                        <video
                                            src={openedProject.video}
                                            poster={openedProject.cover}
                                            controls
                                        />
                                    </div>
                                </div>
                            )}

                            {(openedProject.links?.demo ||
                                openedProject.links?.code ||
                                openedProject.links?.project) && (
                                <div className="modal-actions">
                                    {openedProject.links.demo && (
                                        <a
                                            href={openedProject.links.demo}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-primary"
                                        >
                                            <ExternalIcon />
                                            {t.projects.demo}
                                        </a>
                                    )}

                                    {openedProject.links.code && (
                                        <a
                                            href={openedProject.links.code}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-ghost"
                                        >
                                            <CodeIcon />
                                            {t.projects.code}
                                        </a>
                                    )}

                                    {openedProject.links.project && (
                                        <a
                                            href={openedProject.links.project}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-ghost"
                                        >
                                            <ArrowIcon />
                                            {t.projects.project}
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <footer>
                <span>© {year} Raúl Junquera Abellán</span>
                <span>PLAYER 01 // END OF TRANSMISSION</span>
            </footer>
        </div>
    )
}

export default App
