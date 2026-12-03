import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { CV_FILES, EDUCATION, LINKS, NAME, PROJECTS, KEY_STACK, SHOT_SIZE, SKILLS, TONES, WORK, screenshotUrl, type Layer, type Project, type YearMonth } from './data'
import { LOCALES, messages, type Locale, type Messages } from './i18n'
import type { StackScene } from './stackScene'

/** Scroll distance, in px, that each project stays open in the Work index: about one screen. */
const stepFor = (vh: number) => Math.max(480, Math.round(vh * 0.9))

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const pad2 = (n: number) => String(n).padStart(2, '0')

const SNIPPET_API = "export async function getProjects() {\n  const res = await fetch('/api/projects')\n  return res.json()\n}"
const SNIPPET_SQL = 'SELECT name, stack\nFROM projects\nWHERE featured = true;'

function formatYearMonth({ y, m }: YearMonth, locale: Locale) {
  const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(y, m, 1))
  return `${month.replace('.', '').toUpperCase()} ${y}`
}

/**
 * Geometry of the scroll-driven project index. The list is sticky inside a taller track, so it stays
 * pinned while the page scrolls and every project gets one step of scroll. Open panels have a fixed
 * height, so the list is the same height whichever project is open and nothing below it ever jumps.
 */
function listGeometry(list: HTMLElement, vh: number) {
  const items = list.querySelectorAll<HTMLElement>('.pitem')
  const rows: number[] = []
  let panel = 0
  items.forEach((it) => {
    rows.push(it.querySelector<HTMLElement>('.prow')!.offsetHeight + 1)
    panel = Math.max(panel, it.querySelector<HTMLElement>('.pinner')!.offsetHeight)
  })
  const n = items.length
  const height = rows.reduce((a, b) => a + b, 1) + panel
  const fits = height <= vh - 32
  // pinned position of the list: centred when it fits; otherwise it slides so the open project is in view
  const base = fits ? Math.round((vh - height) / 2) : 16
  const topFor = (i: number) => {
    if (fits || i < 0) return base
    const centre = rows.slice(0, i + 1).reduce((a, b) => a + b, 1) + panel / 2
    return Math.round(clamp(vh / 2 - centre, vh - height - 16, 16))
  }
  return { n, height, step: stepFor(vh), base, topFor }
}

function tilt(e: ReactPointerEvent<HTMLElement>) {
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  const y = (e.clientY - r.top) / r.height
  el.style.setProperty('--gx', `${x * 100}%`)
  el.style.setProperty('--gy', `${y * 100}%`)
  if (!reducedMotion()) el.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 7}deg) translateY(-4px)`
}
const untilt = (e: ReactPointerEvent<HTMLElement>) => {
  e.currentTarget.style.transform = ''
}
const tiltProps = { onPointerMove: tilt, onPointerLeave: untilt }

function Placeholder({ label }: { label: string }) {
  return (
    <div className="shot shot--empty">
      <span className="mono">{label}</span>
    </div>
  )
}

/** Brand logos (Simple Icons paths, 24×24 viewBox) for the link buttons. */
const BRAND_ICONS = {
  github:
    'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  apple:
    'M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701',
  googlePlay:
    'M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z',
}

/** External links of a project: live app, GitHub, app stores (brand names are not translated). */
function ProjectLinks({ project: p, t }: { project: Project; t: Messages }) {
  const links: [string | undefined, string, string?][] = [
    [p.live, t.live],
    [p.github, 'GitHub', BRAND_ICONS.github],
    [p.appStore, 'App Store', BRAND_ICONS.apple],
    [p.playStore, 'Google Play', BRAND_ICONS.googlePlay],
  ]
  return links.map(
    ([href, label, icon]) =>
      href && (
        <a key={label} href={href} target="_blank" rel="noopener" className="btn btn--ghost btn--sm">
          {icon && (
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d={icon} />
            </svg>
          )}
          {label} ↗
        </a>
      ),
  )
}

/** Horizontal, swipeable strip of a project's screenshots with previous/next buttons. */
function Carousel({ project, locale, t, onOpen }: { project: Project; locale: Locale; t: Messages; onOpen: (index: number) => void }) {
  const trackRef = useRef<HTMLUListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: false })
  const alts = t.projects[project.id].shots ?? []

  const onScroll = () => {
    const el = trackRef.current
    if (!el) return
    setEdges({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 })
  }
  // one screenshot per click; scroll-snap aligns it
  const go = (dir: 1 | -1) => {
    const el = trackRef.current
    const item = el?.firstElementChild as HTMLElement | null
    if (!el || !item) return
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    el.scrollBy({ left: dir * (item.offsetWidth + gap), behavior: reducedMotion() ? 'auto' : 'smooth' })
  }

  return (
    <div className="carousel">
      <ul ref={trackRef} className="carousel__track" tabIndex={0} aria-label={project.name} onScroll={onScroll}>
        {project.screenshots!.map((stem, i) => (
          <li key={stem}>
            <button type="button" className="carousel__shot" aria-haspopup="dialog" onClick={() => onOpen(i)}>
              <img src={screenshotUrl(project, locale, stem)} alt={alts[i] ?? ''} width={SHOT_SIZE.w} height={SHOT_SIZE.h} loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="carousel__btn carousel__btn--prev" aria-label={t.prevShot} disabled={edges.start} onClick={() => go(-1)}>
        ‹
      </button>
      <button type="button" className="carousel__btn carousel__btn--next" aria-label={t.nextShot} disabled={edges.end} onClick={() => go(1)}>
        ›
      </button>
    </div>
  )
}

export default function Portfolio({ locale }: { locale: Locale }) {
  const t = messages[locale]

  const [focusLayer, setFocusLayer] = useState<Layer | null>(null)
  const [hoverLayer, setHoverLayer] = useState<Layer | null>(null)
  const [active, setActive] = useState(-1)
  const [hoverProject, setHoverProject] = useState<number | null>(null)
  const [filter, setFilter] = useState<Layer | 'all'>('all')
  const [sent, setSent] = useState(false)
  const [detail, setDetail] = useState<Project | null>(null)
  const [zoom, setZoom] = useState<{ project: Project; index: number } | null>(null)

  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const annoRef = useRef<HTMLDivElement>(null)
  const workRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const detailRef = useRef<HTMLDialogElement>(null)
  const zoomRef = useRef<HTMLDialogElement>(null)
  const sceneRef = useRef<StackScene | null>(null)

  // values the animation loop reads without restarting
  const activeRef = useRef(active)
  const hoverProjectRef = useRef(hoverProject)
  activeRef.current = active
  hoverProjectRef.current = hoverProject

  // three.js scene, loaded lazily so the rest of the page paints first
  useEffect(() => {
    let dead = false
    let scene: StackScene | null = null
    import('./stackScene').then(({ createStackScene }) => {
      if (dead || !hostRef.current) return
      try {
        scene = createStackScene(hostRef.current, {
          onPick: (k) => setFocusLayer((prev) => (k && prev !== k ? k : null)),
          onHover: setHoverLayer,
        })
        sceneRef.current = scene
      } catch {
        // No WebGL: the hero keeps its text column and an empty scene box.
      }
    })
    return () => {
      dead = true
      scene?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => sceneRef.current?.setFocus(focusLayer), [focusLayer])

  // reveal on enter, reset on leave, so it replays in both scroll directions
  useEffect(() => {
    const root = rootRef.current
    if (!root || !('IntersectionObserver' in window)) return
    root.classList.add('js-reveal')
    const io = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle('in', en.isIntersecting)), { threshold: 0.08 })
    root.querySelectorAll('.reveal').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  // deep link: /en#contact. Wait two frames so the animation loop has sized the project track first.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (!id) return
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }))
    })
    return () => cancelAnimationFrame(raf)
  }, [])

  // one animation loop for parallax, the 3D scene, the project index and the hover preview
  useEffect(() => {
    const ptr = { x: 0, y: 0, cx: -9999, cy: -9999 }
    const prev = { x: 0, y: 0 }
    let lastLayout = ''
    let lastTop = NaN
    const onPointer = (e: PointerEvent) => {
      ptr.x = (e.clientX / innerWidth - 0.5) * 2
      ptr.y = (e.clientY / innerHeight - 0.5) * 2
      ptr.cx = e.clientX
      ptr.cy = e.clientY
    }
    addEventListener('pointermove', onPointer, { passive: true })

    const tick = (now: number) => {
      const k = reducedMotion() ? 0 : 1
      const vh = innerHeight
      const root = rootRef.current
      if (!root) return

      // DOM parallax: offset by the parent's distance from the viewport centre
      root.querySelectorAll<HTMLElement>('[data-speed]').forEach((el) => {
        const sp = Number(el.dataset.speed) || 0
        const r = el.parentElement!.getBoundingClientRect()
        const c = r.top + r.height / 2 - vh / 2
        el.style.transform = `translate3d(${ptr.x * sp * -30 * k}px,${c * sp * k}px,0)`
      })
      const top = root.getBoundingClientRect().top
      if (gridRef.current) gridRef.current.style.backgroundPosition = `${ptr.x * -10 * k}px ${-top * 0.5 * k + ptr.y * -10 * k}px`

      // hero scene + annotation card next to the active layer
      const hr = heroRef.current?.getBoundingClientRect()
      const progress = hr ? clamp(-hr.top / (hr.height || 1), 0, 1) : 0
      const scene = sceneRef.current
      const anno = annoRef.current
      if (scene && hr && hr.bottom > 0) {
        const a = scene.frame(now, { px: ptr.x, py: ptr.y, progress, strength: k })
        if (anno) {
          if (a) {
            const left = a.x + 18 + 250 > a.w ? a.x - 268 : a.x + 18
            const topA = clamp(a.y - 60, 0, a.h - 150)
            anno.style.transform = `translate(${Math.max(0, left)}px,${topA}px)`
            anno.style.opacity = '1'
          } else anno.style.opacity = '0'
        }
      }

      // project index: the scroll position picks the open project
      const list = listRef.current
      const track = trackRef.current
      if (list && track) {
        const g = listGeometry(list, vh)
        const layout = `${g.n}|${g.height}|${g.step}|${g.base}`
        if (layout !== lastLayout) {
          lastLayout = layout
          // a sticky child only travels inside its parent's content box, so grow the track with height
          track.style.minHeight = `${g.height + (g.n - 1) * g.step}px`
          // one scroll-snap point per project: scrolled there, the list is pinned with that project open
          track.querySelectorAll<HTMLElement>('.track__mark').forEach((m, i) => {
            m.style.top = `${i * g.step}px`
            m.style.scrollMarginTop = `${g.base}px`
          })
        }
        const s = g.base - track.getBoundingClientRect().top
        // until the list is nearly pinned everything is closed; past the end the last one stays open
        const idx = s < -g.step / 2 ? -1 : clamp(Math.round(s / g.step), 0, g.n - 1)
        const top = g.topFor(idx)
        if (top !== lastTop) {
          lastTop = top
          list.style.top = `${top}px`
        }
        if (idx !== activeRef.current) {
          activeRef.current = idx
          setActive(idx)
        }
      }

      // cursor-following preview for closed projects
      const preview = previewRef.current
      const work = workRef.current
      if (preview && work) {
        const wr = work.getBoundingClientRect()
        const tx = ptr.cx - wr.left + 24
        const ty = ptr.cy - wr.top - 105
        prev.x += (tx - prev.x) * 0.18
        prev.y += (ty - prev.y) * 0.18
        const rot = clamp((tx - prev.x) * 0.04, -6, 6) * k
        preview.style.transform = `translate(${prev.x}px,${prev.y}px) rotate(${rot}deg)`
        const hp = hoverProjectRef.current
        preview.style.opacity = hp !== null && hp !== activeRef.current ? '1' : '0'
      }
    }

    let raf = 0
    // reschedule first, so one bad frame never stops the loop
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      try {
        tick(now)
      } catch (err) {
        console.error(err)
      }
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('pointermove', onPointer)
    }
  }, [])

  // clicking a row scrolls to that project's snap point
  const goToProject = (i: number) => {
    const mark = trackRef.current?.querySelectorAll<HTMLElement>('.track__mark')[i]
    mark?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }

  // a screenshot enlarged on its own; opens above the detail dialog when called from there
  const openZoom = (project: Project, index: number) => {
    setZoom({ project, index })
    zoomRef.current?.showModal()
  }
  const stepZoom = (dir: 1 | -1) =>
    setZoom((z) => z && { ...z, index: (z.index + dir + z.project.screenshots!.length) % z.project.screenshots!.length })

  const openDetail = (p: Project) => {
    setDetail(p)
    detailRef.current?.showModal()
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const from = String(f.get('name'))
    const subject = encodeURIComponent('Portfolio · ' + from)
    const body = encodeURIComponent(`${f.get('msg')}\n\n— ${from} (${f.get('email')})`)
    open(`mailto:${LINKS.email}?subject=${subject}&body=${body}`)
    setSent(true)
    setTimeout(() => setSent(false), 3000)
    form.reset()
  }

  const annoKey = hoverLayer ?? focusLayer ?? 'client'
  const anno = t.layers[annoKey]
  const hp = PROJECTS[hoverProject ?? 0]
  const more = detail && t.projects[detail.id].more
  const origin = location.origin

  return (
    <>
      <title>{t.meta.title}</title>
      <meta name="description" content={t.meta.description} />
      {LOCALES.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${origin}${import.meta.env.BASE_URL}${l}`} />
      ))}

      <div ref={rootRef} className="page">
        <div ref={gridRef} className="page__grid" aria-hidden="true" />

        <header className="header wrap">
          <a href="#top" className="logo mono">
            raul<span style={{ color: TONES.client }}>.</span>junquera<span style={{ color: TONES.api }}>/</span>
          </a>
          <nav aria-label={t.nav.label} className="header__nav">
            <a href="#work">{t.nav.work}</a>
            <a href="#experience">{t.nav.experience}</a>
            <a href="#stack">{t.nav.stack}</a>
            <a href="#contact">{t.nav.contact}</a>
          </nav>
          <div className="header__actions">
            <nav aria-label={t.langLabel} className="lang mono">
              {LOCALES.map((l) => (
                <Link key={l} to={`/${l}`} hrefLang={l} aria-current={l === locale ? 'true' : undefined} className="lang__item">
                  {l.toUpperCase()}
                </Link>
              ))}
            </nav>
            <a href={CV_FILES[locale]} target="_blank" rel="noopener" className="btn btn--ghost btn--sm">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v12" />
                <path d="m7 10 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
              {t.cv}
            </a>
          </div>
        </header>

        <main>
          {/* HERO: text left, 3D scene in its own column right */}
          <section id="top" ref={heroRef} className="hero wrap">
            <div data-speed="-0.12" className="hero__text">
              <div className="hero__id">
                <img
                    src={`${import.meta.env.BASE_URL}images/avatar.webp`}
                    alt={NAME}
                    width={64}
                    height={64}
                    className="avatar"
                />
                <div className="status mono">
                  <span className="pulse dot" style={{ background: TONES.data }} />
                  {t.status}
                </div>
              </div>
              <h1 className="hero__title">
                {NAME.split(' ').slice(0, 2).join(' ')}
                <br />
                <span style={{ color: TONES.client }}>Full Stack</span> {t.role}
              </h1>
              <p className="hero__sub">{t.heroSub}</p>
              <div className="row">
                <a href="#work" className="btn btn--primary">
                  {t.ctaWork}
                </a>
                <a href="#contact" className="btn btn--ghost">
                  {t.ctaContact}
                </a>
              </div>
            </div>

            <div className="scene">
              <div ref={hostRef} className="scene__host" />
              <div ref={annoRef} className="anno" aria-hidden="true">
                <span className="mono anno__key" style={{ color: TONES[annoKey] }}>
                  {annoKey}/
                </span>
                <span className="anno__title">{anno.title}</span>
                <span className="anno__text">{anno.text}</span>
                <span className="mono anno__tech">{anno.tech}</span>
              </div>
              <div className="scene__hint mono" aria-hidden="true">
                {t.sceneHint}
              </div>
            </div>
          </section>

          {/* WORK: project index, opened by scroll position */}
          <section id="work" ref={workRef} className="section section--col wrap">
            <div aria-hidden="true" className="deco deco--num deco--right">
              <div data-speed="0.35">01</div>
            </div>
            <div aria-hidden="true" className="deco deco--code" style={{ left: -20, top: 520 }}>
              <div data-speed="-0.25" className="mono">
                {SNIPPET_API}
              </div>
            </div>

            <div className="reveal section__head">
              <div className="section__titles">
                <span className="kicker mono">01 / {t.workKicker}</span>
                <h2>{t.workTitle}</h2>
              </div>
              <p className="section__sub">{t.workSub}</p>
            </div>

            <div ref={trackRef} className="track">
              {PROJECTS.map((p) => (
                <div key={p.id} className="track__mark" aria-hidden="true" />
              ))}
              <ol ref={listRef} className="plist">
                {PROJECTS.map((p, i) => {
                  const open = active === i
                  const copy = t.projects[p.id]
                  // without explicit bullets, the panel lists the labels of the full write-up's highlights
                  const bullets = copy.bullets.length ? copy.bullets : (copy.more?.highlights.map(([label]) => label) ?? [])
                  return (
                    <li key={p.id} className="pitem" data-open={open}>
                      <button
                        type="button"
                        className="prow"
                        aria-expanded={open}
                        aria-haspopup={open && copy.more ? 'dialog' : undefined}
                        // the open project's row opens its full write-up; any other row scrolls to its project
                        onClick={() => (open && copy.more ? openDetail(p) : goToProject(i))}
                        onMouseEnter={() => setHoverProject(i)}
                        onMouseLeave={() => setHoverProject(null)}
                      >
                        <span className="mono prow__num">{pad2(i + 1)}</span>
                        <span className="prow__main">
                          <span className="pname">
                            {p.icon && <img src={p.icon} alt="" className="picon" />}
                            {p.name}
                          </span>
                          <span className="mono prow__type" style={{ color: p.tone }}>
                            {t.types[p.kind]}
                          </span>
                        </span>
                        <span className="pmeta mono">{p.stack.slice(0, KEY_STACK).join(' · ')}</span>
                        <svg className="parrow" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                          <path d="M12 5v14" />
                          <path d="M5 12h14" />
                        </svg>
                      </button>
                      <div className="ppanel" aria-hidden={!open} inert={!open}>
                        <div className="pclip">
                          {/* a click anywhere on the open panel, outside its own controls, opens the full write-up;
                              keyboard users reach it through the row and the "more details" button */}
                          <div
                            className="pinner"
                            data-clickable={copy.more ? true : undefined}
                            onClick={(e) => copy.more && !(e.target as Element).closest('button, a') && openDetail(p)}
                          >
                            <div className="pinner__media">
                              {p.screenshots ? (
                                <Carousel project={p} locale={locale} t={t} onOpen={(n) => openZoom(p, n)} />
                              ) : p.image ? (
                                <img src={p.image} alt={copy.alt ?? p.name} className="shot" loading="lazy" />
                              ) : (
                                <Placeholder label={p.name} />
                              )}
                            </div>
                            <div className="pinner__body">
                              <p className="pinner__desc">{copy.desc}</p>
                              {bullets.length > 0 && (
                                <ul className={copy.bullets.length ? 'bullets' : 'bullets bullets--cols'}>
                                  {bullets.map((b) => (
                                    <li key={b}>
                                      <span className="mono" style={{ color: TONES.api }}>
                                        →
                                      </span>
                                      {b}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              <div className="tags mono">
                                {p.stack.slice(0, KEY_STACK).map((s) => (
                                  <span key={s} className="tag">
                                    {s}
                                  </span>
                                ))}
                              </div>
                              <div className="row">
                                {copy.more && (
                                  <button type="button" className="btn btn--ghost btn--sm" aria-haspopup="dialog" onClick={() => openDetail(p)}>
                                    {t.moreDetails}
                                  </button>
                                )}
                                <ProjectLinks project={p} t={t} />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>

            {/* full project write-up; native modal dialog handles focus trap and Esc */}
            <dialog
              ref={detailRef}
              className="detail"
              aria-labelledby="detail-title"
              onClose={() => setDetail(null)}
              onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
            >
              {detail && more && (
                <div className="detail__inner">
                  <header className="detail__head">
                    <span className="mono prow__type" style={{ color: detail.tone }}>
                      {t.types[detail.kind]}
                    </span>
                    <h3 id="detail-title" className="detail__title">
                      {detail.icon && <img src={detail.icon} alt="" className="picon" />}
                      {detail.name}
                    </h3>
                  </header>
                  <p className="pinner__desc">{more.intro}</p>
                  {detail.screenshots && (
                    <div className="detail__shots">
                      <Carousel project={detail} locale={locale} t={t} onOpen={(n) => openZoom(detail, n)} />
                    </div>
                  )}
                  <h4 className="mono detail__heading">{more.heading}</h4>
                  <ul className="bullets">
                    {more.highlights.map(([label, text]) => (
                      <li key={label}>
                        <span className="mono" style={{ color: TONES.api }}>
                          →
                        </span>
                        <span>
                          <strong className="detail__label">{label}:</strong> {text}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="tags mono">
                    {detail.stack.map((s) => (
                      <span key={s} className="tag">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="row">
                    <ProjectLinks project={detail} t={t} />
                    <form method="dialog">
                      <button className="btn btn--ghost btn--sm">{t.close}</button>
                    </form>
                  </div>
                </div>
              )}
            </dialog>

            {/* one screenshot enlarged; arrows step through the project's screenshots */}
            <dialog
              ref={zoomRef}
              className="zoom"
              aria-label={zoom?.project.name}
              onClose={() => setZoom(null)}
              onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') stepZoom(-1)
                if (e.key === 'ArrowRight') stepZoom(1)
              }}
            >
              {zoom && (
                <>
                  <img
                    src={screenshotUrl(zoom.project, locale, zoom.project.screenshots![zoom.index])}
                    alt={t.projects[zoom.project.id].shots?.[zoom.index] ?? ''}
                    width={SHOT_SIZE.w}
                    height={SHOT_SIZE.h}
                    className="zoom__img"
                  />
                  <span className="mono zoom__count" aria-live="polite">
                    {zoom.index + 1} / {zoom.project.screenshots!.length}
                  </span>
                  <button type="button" className="carousel__btn zoom__btn zoom__btn--prev" aria-label={t.prevShot} onClick={() => stepZoom(-1)}>
                    ‹
                  </button>
                  <button type="button" className="carousel__btn zoom__btn zoom__btn--next" aria-label={t.nextShot} onClick={() => stepZoom(1)}>
                    ›
                  </button>
                  <form method="dialog">
                    <button className="carousel__btn zoom__close" aria-label={t.close}>
                      ×
                    </button>
                  </form>
                </>
              )}
            </dialog>

            {/* cursor-following preview: image + name */}
            <div ref={previewRef} className="preview" aria-hidden="true">
              <div className="preview__media">
                {hp.screenshots ? (
                  <div className="preview__shots">
                    {hp.screenshots.slice(0, 3).map((stem) => (
                      <img key={stem} src={screenshotUrl(hp, locale, stem)} alt="" />
                    ))}
                  </div>
                ) : hp.image ? (
                  <img src={hp.image} alt="" className="shot" />
                ) : (
                  <Placeholder label={hp.name} />
                )}
              </div>
              <div className="preview__foot">
                <span className="preview__titles">
                  <span className="preview__name">{hp.name}</span>
                  <span className="mono preview__type" style={{ color: hp.tone }}>
                    {t.types[hp.kind]}
                  </span>
                </span>
                <span className="mono preview__num">{pad2((hoverProject ?? 0) + 1)}</span>
              </div>
            </div>
          </section>

          {/* EXPERIENCE */}
          <section id="experience" className="section section--split wrap">
            <div aria-hidden="true" className="deco deco--num deco--left">
              <div data-speed="0.35">02</div>
            </div>
            <div aria-hidden="true" className="deco deco--code" style={{ right: 24, top: 360 }}>
              <div data-speed="-0.3" className="mono">
                {SNIPPET_SQL}
              </div>
            </div>
            <div className="reveal section__titles section__aside">
              <span className="kicker mono">02 / {t.expKicker}</span>
              <h2>{t.expTitle}</h2>
            </div>
            <div className="exp">
              <div className="exp__group">
                <h3 className="reveal mono exp__label">{t.expWork}</h3>
                <ol className="timeline">
                  {WORK.map((w, i) => (
                    <li key={i} className="reveal timeline__item">
                      <span aria-hidden="true" className={`timeline__dot${w.to ? '' : ' timeline__dot--now pulse'}`} />
                      <span className="mono timeline__date">
                        {formatYearMonth(w.from, locale)} — {w.to ? formatYearMonth(w.to, locale) : t.now}
                      </span>
                      <h4>{t.workRoles[i]}</h4>
                      <span className="timeline__org timeline__org--work">{w.org}</span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="exp__group">
                <h3 className="reveal mono exp__label">{t.expEdu}</h3>
                <ol className="timeline">
                  {EDUCATION.map((ed, i) => (
                    <li key={ed.org} className="reveal timeline__item">
                      <span aria-hidden="true" className="timeline__dot" />
                      <span className="mono timeline__date">
                        {ed.from} — {ed.to}
                      </span>
                      <h4>{t.eduRoles[i]}</h4>
                      <span className="timeline__org">{ed.org}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* STACK */}
          <section id="stack" className="section section--col wrap">
            <div aria-hidden="true" className="deco deco--num deco--right">
              <div data-speed="0.35">03</div>
            </div>
            <div className="reveal section__head">
              <div className="section__titles">
                <span className="kicker mono">03 / {t.stackKicker}</span>
                <h2>{t.stackTitle}</h2>
              </div>
              <div role="group" aria-label={t.filterLabel} className="filters mono">
                {(['all', 'client', 'api', 'data'] as const).map((f) => {
                  const tone = f === 'all' ? TONES.client : TONES[f]
                  return (
                    <button
                      key={f}
                      type="button"
                      className="chip"
                      aria-pressed={filter === f}
                      onClick={() => setFilter(f)}
                      style={{ '--tone': tone } as CSSProperties}
                    >
                      {f === 'all' ? t.all : f === 'data' ? 'tools/' : `${f}/`}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="groups">
              {SKILLS.map((g) => {
                const dim = filter !== 'all' && filter !== g.key
                const lit = filter !== 'all' && filter === g.key
                return (
                  <div
                    key={g.key}
                    className="card tilt reveal group"
                    data-dim={dim}
                    style={lit ? ({ borderColor: TONES[g.key as Layer] } as CSSProperties) : undefined}
                    {...tiltProps}
                  >
                    <span className="glow" />
                    <div className="group__head">
                      <h3>{t.groups[g.key]}</h3>
                      <span className="mono group__path">{g.path}</span>
                    </div>
                    <div className="tags mono">
                      {(g.items === 'spoken' ? t.spoken : g.items).map((s) => (
                        <span key={s} className="skill">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* CONTACT */}
          <section id="contact" className="section section--split section--last wrap">
            <div aria-hidden="true" className="deco deco--num deco--left">
              <div data-speed="0.35">04</div>
            </div>
            <div className="reveal contact__intro">
              <span className="kicker mono">04 / {t.contactKicker}</span>
              <h2>{t.contactTitle}</h2>
              <p className="contact__sub">{t.contactSub}</p>
              <div className="contact__links">
                <a href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
                <a href={LINKS.linkedin} target="_blank" rel="noopener">
                  LinkedIn ↗
                </a>
                <a href={LINKS.github} target="_blank" rel="noopener">
                  GitHub ↗
                </a>
              </div>
            </div>
            <form className="card tilt reveal form" onSubmit={submit} {...tiltProps}>
              <span className="glow" />
              <label className="field">
                <span className="mono">{t.fName}</span>
                <input name="name" required autoComplete="name" />
              </label>
              <label className="field">
                <span className="mono">{t.fEmail}</span>
                <input name="email" type="email" required autoComplete="email" />
              </label>
              <label className="field">
                <span className="mono">{t.fMsg}</span>
                <textarea name="msg" rows={5} required />
              </label>
              <button type="submit" className="btn btn--primary">
                {sent ? t.sent : t.send}
              </button>
            </form>
          </section>
        </main>

        <footer className="footer wrap mono">
          <span>
            © {new Date().getFullYear()} {NAME}
          </span>
          <span>React · TypeScript · three.js</span>
        </footer>
      </div>
    </>
  )
}
