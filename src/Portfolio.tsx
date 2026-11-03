import { useCallback, useEffect, useRef, useState, type MouseEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { CV_FILES, EDUCATION, LINKS, NAME, PARTICLE_COUNT, PROJECTS, ROLE, SKILLS, WORK, projectName, type YearMonth } from './data'
import { LOCALES, messages, type Locale, type Messages } from './i18n'
import type { FieldInput } from './particleField'
import ProjectModal from './ProjectModal'
import { blip, setSoundEnabled, unlockAudio } from './sound'

const IDS = ['home', 'projects', 'experience', 'skills', 'contact'] as const
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'].join()
const SCRAMBLE_CHARS = '!<>-_/[]{}=+*^?#ABCDEFXZ0123456789'
const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Text that decodes from random glyphs into `final`. */
function useScramble(final: string, dur: number, delay: number) {
  const [text, setText] = useState(final)
  useEffect(() => {
    if (reducedMotion()) return
    let raf = 0
    const timer = setTimeout(() => {
      const t0 = performance.now()
      const step = () => {
        const k = Math.min(1, (performance.now() - t0) / dur)
        const n = Math.floor(final.length * k)
        let s = final.slice(0, n)
        for (let i = n; i < final.length; i++) s += final[i] === ' ' ? ' ' : SCRAMBLE_CHARS[(Math.random() * SCRAMBLE_CHARS.length) | 0]
        setText(s)
        if (k < 1) raf = requestAnimationFrame(step)
      }
      step()
    }, delay)
    return () => {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
    }
  }, [final, dur, delay])
  return text
}

function formatYearMonth({ y, m }: YearMonth, locale: Locale) {
  const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(new Date(y, m, 1))
  return `${y} ${month.replace('.', '').toUpperCase()}`
}

function formatTenure(from: YearMonth, now: Date, t: Messages, locale: Locale) {
  const months = (now.getFullYear() - from.y) * 12 + (now.getMonth() - from.m)
  const plural = new Intl.PluralRules(locale)
  const part = (n: number, forms: { one: string; other: string }) =>
    n ? `${n} ${plural.select(n) === 'one' ? forms.one : forms.other}` : ''
  return [part(Math.floor(months / 12), t.y), part(months % 12, t.m)].filter(Boolean).join(' ').toUpperCase()
}

function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (el) scrollTo({ top: el.offsetTop - (id === 'home' ? 0 : 20), behavior: reducedMotion() ? 'auto' : 'smooth' })
}

const goTo = (id: string) => (e: MouseEvent) => {
  e.preventDefault()
  scrollToSection(id)
}

function tilt(e: MouseEvent<HTMLElement>) {
  if (reducedMotion()) return
  const el = e.currentTarget
  const r = el.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5
  const y = (e.clientY - r.top) / r.height - 0.5
  el.style.transition = 'transform .08s linear, border-color .25s'
  el.style.transform = `perspective(900px) rotateX(${(-y * 12).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg) scale(1.02)`
  const g = el.querySelector<HTMLElement>('[data-glare]')
  if (g) {
    g.style.opacity = '1'
    g.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, oklch(var(--c) / 0.18), transparent 55%)`
  }
}

function untilt(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget
  el.style.transition = 'transform .5s cubic-bezier(.2,.7,.2,1), border-color .25s'
  el.style.transform = ''
  const g = el.querySelector<HTMLElement>('[data-glare]')
  if (g) g.style.opacity = '0'
}

export default function Portfolio({ locale }: { locale: Locale }) {
  const t = messages[locale]
  const [active, setActive] = useState(0)
  const [sound, setSound] = useState(true)
  const [god, setGod] = useState(false)
  const [toast, setToast] = useState<'on' | 'off' | null>(null)
  const [modal, setModal] = useState<number | null>(null)
  const [sent, setSent] = useState(false)
  const [now] = useState(() => new Date())
  const name = useScramble(NAME, 1100, 0)
  const role = useScramble(ROLE, 700, 500)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const xpRef = useRef<HTMLDivElement>(null)
  const xpTxtRef = useRef<HTMLSpanElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const dotRef = useRef<HTMLDivElement>(null)
  const coordRef = useRef<HTMLSpanElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const field = useRef<FieldInput>({ p: 0, nx: 0, ny: 0, mouseIn: false, god: false, still: false })
  const paintRef = useRef<((god: boolean) => void) | null>(null)
  const modalRef = useRef<number | null>(null)

  useEffect(() => setSoundEnabled(sound), [sound])
  useEffect(() => {
    modalRef.current = modal
  }, [modal])
  useEffect(() => {
    field.current.god = god
    paintRef.current?.(god)
  }, [god])

  const stepModal = useCallback((d: number) => {
    setModal((m) => (m === null ? m : (m + d + PROJECTS.length) % PROJECTS.length))
    blip(900, 0.05, 'square', 0.02)
  }, [])
  const closeModal = useCallback(() => setModal(null), [])
  const openModal = (i: number) => {
    setModal(i)
    blip(660, 0.14, 'triangle', 0.04)
  }

  // Three.js background, loaded as a separate chunk so content paints first.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    field.current.still = reducedMotion()
    const count = innerWidth < 700 ? PARTICLE_COUNT / 2 : PARTICLE_COUNT
    let disposed = false
    let dispose: (() => void) | undefined
    import('./particleField')
      .then(({ createParticleField }) => {
        if (disposed) return
        const handle = createParticleField(canvas, field.current, count)
        paintRef.current = handle.paint
        dispose = handle.dispose
      })
      .catch(() => {
        // No WebGL: page works without the background.
      })
    return () => {
      disposed = true
      paintRef.current = null
      dispose?.()
    }
  }, [])

  // Scroll-driven effects: XP bar, active section, parallax, hero fade.
  useEffect(() => {
    let current = 0
    const speedEls = document.querySelectorAll<HTMLElement>('[data-speed]')
    const fadeEls = document.querySelectorAll<HTMLElement>('[data-fade]')
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? Math.min(1, scrollY / max) : 0
      field.current.p = p
      if (xpRef.current) xpRef.current.style.width = (p * 100).toFixed(1) + '%'
      if (xpTxtRef.current) xpTxtRef.current.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%'
      let a = 0
      IDS.forEach((id, i) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.45) a = i
      })
      if (a !== current) {
        current = a
        setActive(a)
        blip(300 + a * 120, 0.12, 'sine', 0.03)
      }
      if (!reducedMotion()) {
        speedEls.forEach((el) => {
          const r = el.parentElement!.getBoundingClientRect()
          const c = r.top + r.height / 2 - innerHeight / 2
          el.style.transform = `translate3d(0,${(-c * parseFloat(el.dataset.speed!)).toFixed(1)}px,0)`
        })
      }
      const f = Math.max(0, 1 - scrollY / (innerHeight * 0.7))
      fadeEls.forEach((el) => (el.style.opacity = String(f)))
      if (canvasRef.current) canvasRef.current.style.opacity = String(1 - 0.7 * Math.min(1, scrollY / innerHeight))
    }
    addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', onScroll)
    onScroll()
    return () => {
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', onScroll)
    }
  }, [])

  // Pointer, custom cursor, hover/click blips, keyboard (modal + Konami).
  useEffect(() => {
    let mx = innerWidth / 2
    let my = innerHeight / 2
    let lastHover: Element | null = null
    let keys: string[] = []
    let toastTimer = 0
    let cursorRaf = 0

    const onMove = (e: PointerEvent) => {
      mx = e.clientX
      my = e.clientY
      field.current.mouseIn = true
      field.current.nx = (e.clientX / innerWidth) * 2 - 1
      field.current.ny = -(e.clientY / innerHeight) * 2 + 1
      if (dotRef.current) dotRef.current.style.transform = `translate(${mx}px,${my}px)`
      if (coordRef.current) coordRef.current.textContent = `X${String(mx).padStart(4, '0')} Y${String(my).padStart(4, '0')}`
    }
    const onLeave = () => {
      field.current.mouseIn = false
    }
    const onOver = (e: Event) => {
      const target = (e.target as Element).closest?.('a,button,input,textarea,[data-hover]') ?? null
      const r = ringRef.current
      if (r) {
        const s = target ? 56 : 34
        r.style.width = r.style.height = s + 'px'
        r.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`
        r.style.borderColor = target ? 'oklch(var(--a))' : 'oklch(var(--c))'
      }
      if (target && target !== lastHover && target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA') blip(1200, 0.03, 'square', 0.015)
      lastHover = target
    }
    const onClick = (e: Event) => {
      if ((e.target as Element).closest?.('a,button')) blip(520, 0.09, 'triangle', 0.05)
    }
    const toggleGod = () => {
      const g = !field.current.god
      setGod(g)
      setToast(g ? 'on' : 'off')
      ;[523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.15, 'square', 0.035), i * 80))
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => setToast(null), 2600)
    }
    const onKey = (e: globalThis.KeyboardEvent) => {
      unlockAudio()
      if (modalRef.current !== null) {
        if (e.key === 'Escape') setModal(null)
        else if (e.key === 'ArrowRight') stepModal(1)
        else if (e.key === 'ArrowLeft') stepModal(-1)
      }
      keys = [...keys, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-10)
      if (keys.join() === KONAMI) {
        keys = []
        toggleGod()
      }
    }

    document.addEventListener('pointerdown', unlockAudio)
    addEventListener('pointermove', onMove)
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('click', onClick)
    addEventListener('keydown', onKey)

    const fine = matchMedia('(pointer:fine)').matches
    if (fine) {
      document.body.classList.add('custom-cursor')
      let rx = mx
      let ry = my
      const loop = () => {
        rx += (mx - rx) * 0.18
        ry += (my - ry) * 0.18
        if (ringRef.current) ringRef.current.style.transform = `translate(${rx}px,${ry}px) rotate(45deg)`
        cursorRaf = requestAnimationFrame(loop)
      }
      loop()
    }

    return () => {
      document.removeEventListener('pointerdown', unlockAudio)
      removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('click', onClick)
      removeEventListener('keydown', onKey)
      document.body.classList.remove('custom-cursor')
      cancelAnimationFrame(cursorRaf)
      clearTimeout(toastTimer)
    }
  }, [stepModal])

  // Reveal-on-scroll. Elements stay visible when motion is reduced.
  useEffect(() => {
    const root = mainRef.current
    if (!root || reducedMotion()) return
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return
          const el = en.target as HTMLElement
          el.style.opacity = '1'
          el.style.transform = 'none'
          io.unobserve(el)
        }),
      { threshold: 0.12 },
    )
    root.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el, i) => {
      if (el.getBoundingClientRect().top < innerHeight) return // already on screen
      el.style.opacity = '0'
      el.style.transform = 'translateY(40px)'
      el.style.transition = `opacity .8s ease ${(i % 3) * 0.08}s, transform .8s cubic-bezier(.2,.7,.2,1) ${(i % 3) * 0.08}s`
      io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Deep link like /es#projects.
  useEffect(() => {
    const id = location.hash.slice(1)
    if (id) scrollToSection(id)
  }, [])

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

  const onCardKey = (i: number) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openModal(i)
    }
  }

  const tenure = formatTenure(WORK[0].from, now, t, locale)
  const links = [
    { code: 'CH-01', label: 'Email', href: 'mailto:' + LINKS.email },
    { code: 'CH-02', label: 'LinkedIn', href: LINKS.linkedin },
    { code: 'CH-03', label: 'GitHub', href: LINKS.github },
    { code: 'CH-04', label: 'itch.io', href: LINKS.itch },
    { code: 'CH-05', label: t.cv, href: CV_FILES[locale] },
  ]
  const origin = location.origin

  return (
    <>
      <title>{t.meta.title}</title>
      <meta name="description" content={t.meta.description} />
      {LOCALES.map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${origin}/${l}`} />
      ))}

      <canvas ref={canvasRef} className="bg-canvas" aria-hidden="true" />
      <div className="fx-scanlines" />
      <div className="fx-vignette" />

      <div className="xp">
        <div ref={xpRef} className="xp__fill" />
      </div>

      <header className="header">
        <a href="#home" onClick={goTo('home')} className="brand">
          <span className="brand__diamond" />
          <span className="brand__name">RJA</span>
          <span className="muted">//</span>
          <span className="cyan">GAME_DEV</span>
        </a>
        <div className="header__right">
          <div className="hud">
            <span>LVL</span>
            <span className="amber">{String(active + 1).padStart(2, '0')}</span>
            <span>XP</span>
            <span ref={xpTxtRef} className="hud__xp" />
          </div>
          <nav className="hbtn lang" aria-label={t.aria.lang}>
            {LOCALES.map((l, i) => (
              <span key={l} className="lang__item">
                {i > 0 && <span aria-hidden="true">/</span>}
                <Link
                  to={`/${l}`}
                  hrefLang={l}
                  aria-current={l === locale ? 'true' : undefined}
                  className={l === locale ? 'cyan' : 'muted'}
                >
                  {l.toUpperCase()}
                </Link>
              </span>
            ))}
          </nav>
          <button type="button" className="hbtn" onClick={() => setSound((s) => !s)} aria-label={t.aria.sound} aria-pressed={sound}>
            {sound ? 'SND ▮▮▮' : 'SND ▯▯▯'}
          </button>
        </div>
      </header>

      <nav className="side-nav" aria-label={t.aria.sections}>
        {IDS.map((id, i) => (
          <a key={id} href={`#${id}`} onClick={goTo(id)} className={i === active ? 'is-active' : undefined}>
            <span className="side-nav__label">{t.nav[i].toUpperCase()}</span>
            <span>0{i + 1}</span>
            <span className="side-nav__line" />
          </a>
        ))}
      </nav>

      <main ref={mainRef} className="main">
        <section id="home" className="hero">
          <span />
          <div className="hero__corner hero__corner--tl" />
          <div className="hero__corner hero__corner--tr" />
          <div className="hero__corner hero__corner--bl" />
          <div className="hero__corner hero__corner--br" />

          <div data-fade="1" className="hero__main">
            <div className="hero__status">
              <span className="hero__led" />
              <span>{t.status}</span>
              <span className="hero__rule" />
              <span className="muted">PLAYER_01</span>
            </div>
            <h1 className="hero__name" aria-label={NAME}>
              {name}
            </h1>
            <div className="hero__role">
              <span className="hero__role-rule" />
              <span className="hero__role-text" aria-label={ROLE}>
                {role}
              </span>
              <span className="hero__caret" />
            </div>
            <p className="hero__sub">{t.heroSub}</p>
            <div className="hero__ctas">
              <a href="#projects" onClick={goTo('projects')} className="btn btn--primary">
                {t.ctaProjects} <span>→</span>
              </a>
              <a href="#contact" onClick={goTo('contact')} className="btn btn--ghost">
                {t.ctaContact}
              </a>
            </div>
          </div>

          <div data-fade="1" className="hero__foot">
            <div className="hero__stats">
              <div>
                <span>CLASS</span>
                <span className="fg">GAME DEVELOPER</span>
              </div>
              <div>
                <span>GUILD</span>
                <span className="fg">PROSOLID 3D</span>
              </div>
              <div>
                <span>CURSOR</span>
                <span ref={coordRef} className="cyan">
                  X0000 Y0000
                </span>
              </div>
            </div>
            <div className="hero__scroll" aria-hidden="true">
              <span>SCROLL</span>
              <span className="hero__scroll-line" />
            </div>
          </div>
        </section>

        <section id="projects" className="section">
          <div data-speed="0.35" className="section__num section__num--right" aria-hidden="true">
            02
          </div>
          <div className="section__inner">
            <div data-reveal="1" className="section__head section__head--split">
              <div>
                <div className="kicker">// 02 — {t.projKicker}</div>
                <h2 className="section__title">{t.projTitle}</h2>
              </div>
              <div className="mono-label">
                {String(PROJECTS.length).padStart(2, '0')} {t.entries}
              </div>
            </div>
            <div className="grid grid--projects">
              {PROJECTS.map((p, i) => {
                const pname = projectName(p, t)
                return (
                  <div key={p.id} data-reveal="1">
                    <article
                      className="card panel"
                      data-hover="1"
                      role="button"
                      tabIndex={0}
                      aria-label={`${pname} — ${t.details}`}
                      onClick={() => openModal(i)}
                      onKeyDown={onCardKey(i)}
                      onMouseMove={tilt}
                      onMouseLeave={untilt}
                    >
                      <div data-glare="1" className="card__glare" />
                      <div className="card__media">
                        {p.cover ? (
                          <img className="card__img" src={p.cover} alt="" loading="lazy" />
                        ) : (
                          <span className="shot__label">
                            {t.shot} · {pname}
                          </span>
                        )}
                        <span className="tag card__tag">{p.tag}</span>
                        <span className="card__id">{p.id}</span>
                      </div>
                      <div className="card__body">
                        <div className="mono-label">{t.types[p.kind]}</div>
                        <h3 className="card__title">{pname}</h3>
                        <div className="chips">
                          {p.stack.map((s) => (
                            <span key={s} className="chip">
                              {s}
                            </span>
                          ))}
                        </div>
                        <div className="card__more">{t.details} →</div>
                      </div>
                      <div className="corner corner--br corner--amber" />
                    </article>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section id="experience" className="section">
          <div data-speed="0.35" className="section__num section__num--left" aria-hidden="true">
            03
          </div>
          <div className="section__inner">
            <div data-reveal="1" className="section__head">
              <div className="kicker">// 03 — {t.expKicker}</div>
              <h2 className="section__title">{t.expTitle}</h2>
            </div>
            <div className="grid grid--timeline">
              <div>
                <div data-reveal="1" className="timeline__label">
                  ▸ {t.work}
                </div>
                {WORK.map((w, i) => (
                  <div key={i} data-reveal="1" className="timeline__item">
                    <span className="timeline__dot" />
                    <div className="timeline__card">
                      <div className="timeline__date">
                        <span>
                          {formatYearMonth(w.from, locale)} — {w.to ? formatYearMonth(w.to, locale) : t.now}
                        </span>
                        {!w.to && tenure && (
                          <span className="timeline__badge">
                            {t.active} · {tenure}
                          </span>
                        )}
                      </div>
                      <h3 className="timeline__role">{t.workRoles[i]}</h3>
                      <div className="timeline__org">{w.org}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div data-reveal="1" className="timeline__label">
                  ▸ {t.edu}
                </div>
                {EDUCATION.map((e, i) => (
                  <div key={i} data-reveal="1" className="timeline__item">
                    <span className="timeline__dot timeline__dot--amber" />
                    <div className="timeline__card">
                      <div className="timeline__date">
                        {e.from} — {e.to}
                      </div>
                      <h3 className="timeline__role timeline__role--sm">{t.eduRoles[i]}</h3>
                      <div className="timeline__org">{e.org}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="skills" className="section">
          <div data-speed="0.35" className="section__num section__num--right" aria-hidden="true">
            04
          </div>
          <div className="section__inner">
            <div data-reveal="1" className="section__head">
              <div className="kicker">// 04 — {t.skillKicker}</div>
              <h2 className="section__title">{t.skillTitle}</h2>
            </div>
            <div className="grid grid--skills">
              {SKILLS.map((items, i) => (
                <div key={i} data-reveal="1" className="panel skill">
                  <div className="corner corner--tl corner--cyan" />
                  <div className="skill__head">
                    <span className="amber">{t.groups[i]}</span>
                    <span>SK-0{i + 1}</span>
                  </div>
                  <div className="skill__items">
                    {(items === 'langs' ? t.langs : items).map((s) => (
                      <span key={s} data-hover="1" className="skill__item">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="section section--last">
          <div data-speed="0.35" className="section__num section__num--left" aria-hidden="true">
            05
          </div>
          <div className="section__inner">
            <div data-reveal="1" className="section__head">
              <div className="kicker">// 05 — {t.contactKicker}</div>
              <h2 className="section__title">{t.contactTitle}</h2>
            </div>
            <div className="grid grid--contact">
              <form data-reveal="1" onSubmit={submit} className="panel form">
                <label className="field">
                  {t.fName}
                  <input name="name" required autoComplete="name" />
                </label>
                <label className="field">
                  {t.fEmail}
                  <input name="email" type="email" required autoComplete="email" />
                </label>
                <label className="field">
                  {t.fMsg}
                  <textarea name="msg" rows={4} required />
                </label>
                <button type="submit" className="btn btn--primary form__submit">
                  {sent ? t.sent : t.send} <span>↗</span>
                </button>
              </form>
              <div data-reveal="1" className="links">
                {links.map((l) => (
                  <a key={l.code} href={l.href} target="_blank" rel="noopener" className="links__item">
                    <span className="links__main">
                      <span className="links__code">{l.code}</span>
                      <span className="links__label">{l.label}</span>
                    </span>
                    <span className="links__arrow">↗</span>
                  </a>
                ))}
              </div>
            </div>
            <footer className="footer">
              <span>© {now.getFullYear()} RAUL JUNQUERA ABELLAN</span>
              <span>{t.hint} ↑↑↓↓←→←→BA</span>
            </footer>
          </div>
        </section>
      </main>

      {toast && (
        <div className="toast" role="status">
          {toast === 'on' ? t.god : t.godOff}
        </div>
      )}

      {modal !== null && <ProjectModal index={modal} t={t} onClose={closeModal} onStep={stepModal} />}

      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </>
  )
}
