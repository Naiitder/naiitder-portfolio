import { useRef, useState } from 'react'
import type { Lang } from './data'

const skills = [
  {
    name: 'Unity',
    icon: '◈',
    group: 'engine',
    labelES: 'Desarrollo de videojuegos',
    labelEN: 'Game development',
    descES:
      'Mi motor para construir videojuegos. Lo he utilizado en un puzzle isométrico por turnos y en un juego de supervivencia 2D.',
    descEN:
      'My engine for building games. I’ve used it for an isometric turn-based puzzle and a 2D survival game.',
    projects: ['Michi-Mechanika', 'Siege of Shadows'],
    tags: ['2D / 3D', 'Gameplay', 'C#'],
  },
  {
    name: 'C#',
    icon: 'C#',
    group: 'code',
    labelES: 'Programación de gameplay',
    labelEN: 'Gameplay programming',
    descES:
      'El lenguaje con el que programo la lógica de mis proyectos en Unity: reglas de juego, interacción y comportamiento.',
    descEN:
      'The language I use for the logic of my Unity projects: game rules, interaction and behavior.',
    projects: ['Michi-Mechanika', 'Siege of Shadows'],
    tags: ['Unity', 'Gameplay', 'OOP'],
  },
  {
    name: 'C++',
    icon: 'C++',
    group: 'code',
    labelES: 'Programación gráfica',
    labelEN: 'Graphics programming',
    descES:
      'Lo utilizo para desarrollar mi motor gráfico 3D y comprender los sistemas que hacen posible el renderizado.',
    descEN:
      'I use it to build my own 3D graphics engine and understand the systems that make rendering possible.',
    projects: ['Motor gráfico / Graphics engine'],
    tags: ['3D', 'Graphics', 'Engine'],
  },
  {
    name: 'Unreal Engine',
    icon: 'U',
    group: 'engine',
    labelES: 'Motores y entornos 3D',
    labelEN: 'Engines and 3D environments',
    descES:
      'Forma parte de mi conjunto de herramientas para explorar el desarrollo de videojuegos y entornos interactivos.',
    descEN:
      'Part of my toolkit for exploring game development and interactive environments.',
    projects: [],
    tags: ['3D', 'Game engine'],
  },
  {
    name: 'Godot',
    icon: 'GD',
    group: 'engine',
    labelES: 'Desarrollo con motores',
    labelEN: 'Engine development',
    descES:
      'Un motor de mi stack para seguir explorando distintas formas de construir experiencias de juego.',
    descEN:
      'An engine in my stack for exploring different ways to build game experiences.',
    projects: [],
    tags: ['Game engine', '2D / 3D'],
  },
  {
    name: 'Three.js',
    icon: '△',
    group: 'graphics',
    labelES: 'Experiencias 3D en la web',
    labelEN: '3D experiences on the web',
    descES:
      'Geometría, iluminación, shaders e interacción en el navegador. El portal de este portfolio está hecho con Three.js.',
    descEN:
      'Geometry, lighting, shaders and interaction in the browser. The portal in this portfolio is built with Three.js.',
    projects: ['Este portfolio / This portfolio'],
    tags: ['WebGL', 'Shaders', 'Interaction'],
  },
  {
    name: 'Babylon.js',
    icon: '⬡',
    group: 'graphics',
    labelES: 'Aplicaciones 3D interactivas',
    labelEN: 'Interactive 3D applications',
    descES:
      'Lo he aplicado al configurador de muebles 3D, donde el usuario puede diseñar y modificar objetos en tiempo real.',
    descEN:
      'I’ve used it in a 3D furniture configurator where users can design and modify objects in real time.',
    projects: ['Carpentry project'],
    tags: ['3D', 'Real-time', 'Web'],
  },
  {
    name: 'Git',
    icon: '⑂',
    group: 'tools',
    labelES: 'Control de versiones',
    labelEN: 'Version control',
    descES:
      'Organización del código y seguimiento de cambios a lo largo del desarrollo de mis proyectos.',
    descEN:
      'Code organization and tracking changes throughout the development of my projects.',
    projects: [],
    tags: ['Version control', 'GitHub'],
  },
  {
    name: 'React',
    icon: '⚛',
    group: 'tools',
    labelES: 'Interfaces e interacción',
    labelEN: 'Interfaces and interaction',
    descES:
      'Construyo interfaces que conectan a las personas con experiencias interactivas, como este portfolio y el configurador 3D.',
    descEN:
      'I build interfaces connecting people to interactive experiences, including this portfolio and the 3D configurator.',
    projects: ['Este portfolio / This portfolio', 'Carpentry project'],
    tags: ['TypeScript', 'UI', 'Web'],
  },
]

export default function SkillsPanel({ lang }: { lang: Lang }) {
  const es = lang === 'es'
  const [group, setGroup] = useState('all')
  const [selected, setSelected] = useState('Unity')
  const inspector = useRef<HTMLDivElement>(null)
  const skill = skills.find((item) => item.name === selected)!
  const groups = [
    { id: 'all', label: es ? 'Todas' : 'All' },
    { id: 'engine', label: es ? 'Motores' : 'Engines' },
    { id: 'code', label: es ? 'Lenguajes' : 'Languages' },
    { id: 'graphics', label: es ? 'Gráficos 3D' : '3D graphics' },
    { id: 'tools', label: es ? 'Herramientas' : 'Tools' },
  ]
  return (
    <div className="skill-console">
      <div className="skill-inventory">
        <div className="console-bar">
          <span>SKILL INVENTORY</span>
          <span>09 {es ? 'HABILIDADES' : 'SKILLS'}</span>
        </div>
        <div
          className="skill-filters"
          role="group"
          aria-label={es ? 'Categorías de habilidades' : 'Skill categories'}
        >
          {groups.map((g) => (
            <button
              key={g.id}
              aria-pressed={group === g.id}
              onClick={() => {
                setGroup(g.id)
                const first = skills.find(
                  (s) => g.id === 'all' || s.group === g.id,
                )!
                setSelected(first.name)
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="skill-nodes">
          {skills
            .filter((s) => group === 'all' || s.group === group)
            .map((s) => (
              <button
                className={`skill-node ${selected === s.name ? 'equipped' : ''}`}
                key={s.name}
                onClick={() => {
                  setSelected(s.name)
                  if (matchMedia('(max-width: 800px)').matches) {
                    inspector.current?.scrollIntoView({
                      block: 'start',
                      behavior: matchMedia('(prefers-reduced-motion: reduce)')
                        .matches
                        ? 'instant'
                        : 'smooth',
                    })
                  }
                }}
                aria-controls="skill-details"
                aria-pressed={selected === s.name}
                aria-label={`${es ? 'Ver habilidad' : 'View skill'} ${s.name}`}
              >
                <span className={`skill-icon icon-${s.group}`}>{s.icon}</span>
                <strong>{s.name}</strong>
                <small>{groups.find((g) => g.id === s.group)?.label}</small>
                <i>+</i>
              </button>
            ))}
        </div>
        <p className="inventory-hint">
          ↳{' '}
          {es
            ? 'ELIGE UNA HABILIDAD PARA INSPECCIONARLA'
            : 'SELECT A SKILL TO INSPECT IT'}
        </p>
      </div>
      <div
        className="skill-inspector"
        id="skill-details"
        ref={inspector}
        aria-live="polite"
        aria-atomic="true"
      >
        <div className="inspector-heading">
          <span>SKILL DETAILS</span>
          <span>↗</span>
        </div>
        <div key={skill.name} className="inspector-content">
          <div className={`inspector-icon icon-${skill.group}`}>
            {skill.icon}
          </div>
          <span className="inspector-class">
            {es ? skill.labelES : skill.labelEN}
          </span>
          <h3>{skill.name}</h3>
          <p>{es ? skill.descES : skill.descEN}</p>
          <div className="tags">
            {skill.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
          <div className="skill-evidence">
            <span>
              {skill.projects.length
                ? es
                  ? 'APLICADA EN'
                  : 'USED IN'
                : es
                  ? 'EN MI CAJA DE HERRAMIENTAS'
                  : 'IN MY TOOLBOX'}
            </span>
            {skill.projects.map((p) => (
              <strong key={p}>
                <i />
                {p.includes(' / ') ? p.split(' / ')[es ? 0 : 1] : p}
              </strong>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
