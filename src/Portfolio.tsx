import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { Link } from 'react-router-dom'
import { CV_FILES, EDUCATION, LINKS, NAME, PROJECTS, SKILLS, TONES, WORK, type Layer, type YearMonth } from './data'
import { LOCALES, messages, type Locale } from './i18n'
import type { StackScene } from './stackScene'

/** Scroll distance, in px, that each project stays open in the Work index. */
const STEP = 420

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
 * Geometry of the scroll-driven project index. The list sits in a taller track and drifts down while
 * the page scrolls, so every project gets STEP px of scroll. Open panels have a fixed height, so the
 * list is the same height whichever project is open and nothing below it ever jumps.
 */
function listGeometry(list: HTMLElement, vh: number) {
  const items = list.querySelectorAll<HTMLElement>('.pitem')
  let head = 0
  let panel = 0
  items.forEach((it) => {
    head += it.querySelector<HTMLElement>('.prow')!.offsetHeight + 1
    panel = Math.max(panel, it.querySelector<HTMLElement>('.pinner')!.offsetHeight)
  })
  const n = items.length
  const h = head + panel
  const pad = Math.round(vh * 0.35)
  const range = Math.max(n * STEP, h + pad)
  return { n, pad, range, extra: range - h - pad }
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

export default function Portfolio({ locale }: { locale: Locale }) {
  const t = messages[locale]

  const [focusLayer, setFocusLayer] = useState<Layer | null>(null)
  const [hoverLayer, setHoverLayer] = useState<Layer | null>(null)
  const [active, setActive] = useState(-1)
  const [hoverProject, setHoverProject] = useState<number | null>(null)
  const [filter, setFilter] = useState<Layer | 'all'>('all')
  const [sent, setSent] = useState(false)

  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLElement>(null)
  const hostRef = useRef<HTMLDivElement>(null)
  const annoRef = useRef<HTMLDivElement>(null)
  const workRef = useRef<HTMLElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const markRef = useRef<HTMLDivElement>(null)
  const previewRef = useRef<HTMLDivElement>(null)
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

  // deep link: /en#contact
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])

  // one animation loop for parallax, the 3D scene, the project index and the hover preview
  useEffect(() => {
    const ptr = { x: 0, y: 0, cx: -9999, cy: -9999 }
    const prev = { x: 0, y: 0 }
    let lastExtra = -1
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
        if (g.extra !== lastExtra) {
          lastExtra = g.extra
          track.style.paddingBottom = `${g.extra}px`
        }
        const pos = (vh / 2 - track.getBoundingClientRect().top + g.pad) / g.range
        list.style.transform = `translate3d(0,${Math.round(clamp(pos, 0, 1) * g.extra)}px,0)`
        // above the list everything is closed; past the end the last one stays open
        const idx = pos < 0 ? -1 : Math.min(g.n - 1, Math.floor(pos * g.n))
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

  // clicking a row scrolls so the middle of the screen lands in that project's zone
  const goToProject = (i: number) => {
    const list = listRef.current
    const mark = markRef.current
    if (!list || !mark) return
    const g = listGeometry(list, innerHeight)
    mark.style.top = `${Math.round(((i + 0.5) * g.range) / g.n - g.pad)}px`
    mark.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'center' })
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
  const origin = location.origin

  return (
    <>
      <title>{t.meta.title}</title>
      <meta name="description" content={t.meta.description} />
      {LOCALES.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${origin}/${l}`} />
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
              <div className="status mono">
                <span className="pulse dot" style={{ background: TONES.data }} />
                {t.status}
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
              <div ref={markRef} className="track__mark" aria-hidden="true" />
              <ol ref={listRef} className="plist">
                {PROJECTS.map((p, i) => {
                  const open = active === i
                  const copy = t.projects[p.id]
                  return (
                    <li key={p.id} className="pitem" data-open={open}>
                      <button
                        type="button"
                        className="prow"
                        aria-expanded={open}
                        onClick={() => goToProject(i)}
                        onMouseEnter={() => setHoverProject(i)}
                        onMouseLeave={() => setHoverProject(null)}
                      >
                        <span className="mono prow__num">{pad2(i + 1)}</span>
                        <span className="prow__main">
                          <span className="pname">{p.name}</span>
                          <span className="mono prow__type" style={{ color: p.tone }}>
                            {t.types[p.kind]}
                          </span>
                        </span>
                        <span className="pmeta mono">{p.stack.join(' · ')}</span>
                        <svg className="parrow" aria-hidden="true" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                          <path d="M12 5v14" />
                          <path d="M5 12h14" />
                        </svg>
                      </button>
                      <div className="ppanel" aria-hidden={!open} inert={!open}>
                        <div className="pclip">
                          <div className="pinner">
                            <div className="pinner__media">
                              {p.image ? <img src={p.image} alt={copy.alt ?? p.name} className="shot" loading="lazy" /> : <Placeholder label={p.name} />}
                            </div>
                            <div className="pinner__body">
                              <p className="pinner__desc">{copy.desc}</p>
                              {copy.bullets.length > 0 && (
                                <ul className="bullets">
                                  {copy.bullets.map((b) => (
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
                                {p.stack.map((s) => (
                                  <span key={s} className="tag">
                                    {s}
                                  </span>
                                ))}
                              </div>
                              <div className="row">
                                {p.live && (
                                  <a href={p.live} target="_blank" rel="noopener" className="btn btn--ghost btn--sm">
                                    {t.live} ↗
                                  </a>
                                )}
                                {p.code && (
                                  <a href={p.code} target="_blank" rel="noopener" className="btn btn--ghost btn--sm">
                                    {t.code} ↗
                                  </a>
                                )}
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

            {/* cursor-following preview: image + name */}
            <div ref={previewRef} className="preview" aria-hidden="true">
              <div className="preview__media">{hp.image ? <img src={hp.image} alt="" className="shot" /> : <Placeholder label={hp.name} />}</div>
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
            <ol className="timeline">
              {WORK.map((w, i) => (
                <li key={i} className="reveal timeline__item">
                  <span aria-hidden="true" className={`timeline__dot${w.to ? '' : ' timeline__dot--now pulse'}`} />
                  <span className="mono timeline__date">
                    {formatYearMonth(w.from, locale)} — {w.to ? formatYearMonth(w.to, locale) : t.now}
                  </span>
                  <h3>{t.workRoles[i]}</h3>
                  <span className="timeline__org timeline__org--work">{w.org}</span>
                </li>
              ))}
              {EDUCATION.map((ed, i) => (
                <li key={ed.org} className="reveal timeline__item">
                  <span aria-hidden="true" className="timeline__dot" />
                  <span className="mono timeline__date">
                    {ed.from} — {ed.to}
                  </span>
                  <h3>{t.eduRoles[i]}</h3>
                  <span className="timeline__org">{ed.org}</span>
                </li>
              ))}
            </ol>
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
