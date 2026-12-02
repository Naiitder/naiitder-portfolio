// Hero scene: the stack as three floating layers (client / api / data) with data packets
// travelling between them. Rendered into `host`; the page drives it once per frame via `frame()`.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, EdgesGeometry, Fog, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, Raycaster, Scene, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer } from 'three'
import { TONES, type Layer } from './data'

export interface SceneInput {
  /** Pointer position, -1..1 on each axis. */
  px: number
  py: number
  /** How far the hero has scrolled out of view, 0..1. */
  progress: number
  /** Parallax strength; 0 disables pointer/scroll motion. */
  strength: number
}

/** Screen position (inside `host`) of the active layer's right edge, for the HTML annotation. */
export interface Anchor {
  key: Layer
  x: number
  y: number
  w: number
  h: number
}

export interface StackScene {
  frame(now: number, input: SceneInput): Anchor | null
  setFocus(key: Layer | null): void
  dispose(): void
}

interface LayerObj {
  key: Layer
  baseY: number
  group: Group
  fill: Mesh<PlaneGeometry, MeshBasicMaterial>
  edges: LineSegments<EdgesGeometry, LineBasicMaterial>
  grid: Points<BufferGeometry, PointsMaterial>
  nodes: Mesh<SphereGeometry, MeshBasicMaterial>[]
  label: Sprite
  k: number
}

interface Link {
  a: Object3D
  b: Object3D
  /** Index of the upper layer this link starts from. */
  from: number
}

interface Packet {
  link: Link
  t: number
  speed: number
  up: boolean
  bright: boolean
}

const DEFS: { key: Layer; y: number; label: string }[] = [
  { key: 'client', y: 1.7, label: 'client/' },
  { key: 'api', y: 0, label: 'api/' },
  { key: 'data', y: -1.7, label: 'data/' },
]
const W = 4.6
const D = 3.0
const MAX_PACKETS = 80

function makeLabel(text: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 64
  const tex = new CanvasTexture(c)
  const draw = () => {
    const g = c.getContext('2d')
    if (!g) return
    g.clearRect(0, 0, 256, 64)
    g.font = '500 28px "JetBrains Mono", ui-monospace, monospace'
    g.fillStyle = color
    g.textBaseline = 'middle'
    g.fillText(text, 8, 32)
    tex.needsUpdate = true
  }
  draw()
  // redraw once the web font has loaded
  document.fonts?.ready.then(draw)
  const s = new Sprite(new SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  s.scale.set(1.3, 0.33, 1)
  return s
}

export function createStackScene(host: HTMLElement, opts: { onPick(k: Layer | null): void; onHover(k: Layer | null): void }): StackScene {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.className = 'scene__canvas'
  host.appendChild(renderer.domElement)

  const scene = new Scene()
  scene.fog = new Fog(0x0a0e14, 13, 24)
  const camera = new PerspectiveCamera(36, 1, 0.1, 100)
  const root = new Group()
  scene.add(root)

  const layers: LayerObj[] = []
  const pickables: Object3D[] = []

  for (const d of DEFS) {
    const g = new Group()
    const col = new Color(TONES[d.key])
    const planeGeo = new PlaneGeometry(W, D)
    const fill = new Mesh(
      planeGeo,
      new MeshBasicMaterial({ color: col, transparent: true, opacity: 0.04, side: DoubleSide, depthWrite: false }),
    )
    fill.rotation.x = -Math.PI / 2
    fill.userData.key = d.key
    const edges = new LineSegments(
      new EdgesGeometry(planeGeo),
      new LineBasicMaterial({ color: col, transparent: true, opacity: 0.8 }),
    )
    edges.rotation.x = -Math.PI / 2
    const dots: number[] = []
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 5; j++) dots.push(-W / 2 + (i / 8) * W, 0, -D / 2 + (j / 5) * D)
    const dg = new BufferGeometry()
    dg.setAttribute('position', new BufferAttribute(new Float32Array(dots), 3))
    const grid = new Points(dg, new PointsMaterial({ color: col, size: 0.025, transparent: true, opacity: 0.3 }))
    const nodes: LayerObj['nodes'] = []
    for (let n = 0; n < 4; n++) {
      const m = new Mesh(new SphereGeometry(0.06, 16, 12), new MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }))
      m.position.set(-W / 2 + 0.7 + (n / 3) * (W - 1.4) + (Math.random() - 0.5) * 0.4, 0, (Math.random() - 0.5) * (D - 1))
      g.add(m)
      nodes.push(m)
    }
    const label = makeLabel(d.label, TONES[d.key])
    label.position.set(-W / 2 + 0.6, 0.28, D / 2 - 0.1)
    g.add(fill, edges, grid, label)
    root.add(g)
    pickables.push(fill)
    layers.push({ key: d.key, baseY: d.y, group: g, fill, edges, grid, nodes, label, k: 1 })
  }

  const links: Link[] = []
  for (let li = 0; li < 2; li++) {
    layers[li].nodes.forEach((a, ai) => links.push({ a, b: layers[li + 1].nodes[(ai + li) % 4], from: li }))
  }
  const linkPos = new Float32Array(links.length * 6)
  const linkGeo = new BufferGeometry()
  linkGeo.setAttribute('position', new BufferAttribute(linkPos, 3))
  root.add(new LineSegments(linkGeo, new LineBasicMaterial({ color: 0x4a5870, transparent: true, opacity: 0.3 })))

  const pPos = new Float32Array(MAX_PACKETS * 3)
  const pCol = new Float32Array(MAX_PACKETS * 3)
  const pGeo = new BufferGeometry()
  pGeo.setAttribute('position', new BufferAttribute(pPos, 3))
  pGeo.setAttribute('color', new BufferAttribute(pCol, 3))
  root.add(
    new Points(
      pGeo,
      new PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.95, blending: AdditiveBlending, depthWrite: false }),
    ),
  )
  const packets: Packet[] = []
  const spawn = () => {
    if (packets.length >= MAX_PACKETS) return
    packets.push({ link: links[Math.floor(Math.random() * links.length)], t: 0, speed: 0.3 + Math.random() * 0.3, up: false, bright: false })
  }
  // a "request": bright packets run down to the data layer and come back up as a "response"
  const burst = () => {
    const top = links.filter((l) => l.from === 0)
    for (let b = 0; b < 12; b++) {
      if (packets.length >= MAX_PACKETS) packets.shift()
      packets.push({ link: top[b % top.length], t: -Math.random() * 0.5, speed: 1.2 + Math.random() * 0.5, up: false, bright: true })
    }
  }

  const dust: number[] = []
  for (let q = 0; q < 350; q++) dust.push((Math.random() - 0.5) * 24, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14 - 4)
  const dGeo = new BufferGeometry()
  dGeo.setAttribute('position', new BufferAttribute(new Float32Array(dust), 3))
  const dustPts = new Points(dGeo, new PointsMaterial({ color: 0x334258, size: 0.035, transparent: true, opacity: 0.7 }))
  scene.add(dustPts)

  const ray = new Raycaster()
  const ndc = new Vector2()
  let hovered: Layer | null = null
  let focus: Layer | null = null
  const pickAt = (e: PointerEvent | MouseEvent): Layer | null => {
    const r = renderer.domElement.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    ray.setFromCamera(ndc, camera)
    const hit = ray.intersectObjects(pickables, false)[0]
    return hit ? (hit.object.userData.key as Layer) : null
  }
  const onMove = (e: PointerEvent) => {
    const k = pickAt(e)
    renderer.domElement.style.cursor = k ? 'pointer' : 'default'
    if (k !== hovered) {
      hovered = k
      opts.onHover(k)
    }
  }
  const onLeave = () => {
    if (hovered) {
      hovered = null
      opts.onHover(null)
    }
  }
  const onClick = (e: MouseEvent) => opts.onPick(pickAt(e))
  renderer.domElement.addEventListener('pointermove', onMove)
  renderer.domElement.addEventListener('pointerleave', onLeave)
  renderer.domElement.addEventListener('click', onClick)

  const size = { w: 1, h: 1 }
  const resize = () => {
    size.w = host.clientWidth || 1
    size.h = host.clientHeight || 1
    renderer.setSize(size.w, size.h, false)
    camera.aspect = size.w / size.h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const cam = { x: 0, y: 4.2, z: 11.5 }
  const tmpA = new Vector3()
  const tmpB = new Vector3()
  const tmpC = new Vector3()
  let last = performance.now()
  let time = 0
  let nextBurst = 2.5

  const localPos = (o: Object3D, out: Vector3) => root.worldToLocal(o.getWorldPosition(out))

  function frame(now: number, input: SceneInput): Anchor | null {
    const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05)
    last = now
    time += dt
    const k = input.strength
    const p = input.progress
    const spread = 1 + p * 0.9

    const tx = input.px * 1.6 * k
    const ty = 4.2 - input.py * 1.1 * k + p * 2
    const tz = 11.5 + p * 2.5
    cam.x += (tx - cam.x) * 0.06
    cam.y += (ty - cam.y) * 0.06
    cam.z += (tz - cam.z) * 0.06
    camera.position.set(cam.x, cam.y, cam.z)
    camera.lookAt(0, -p * 0.8, 0)

    root.rotation.y = -0.5 + Math.sin(time * 0.15) * 0.1 + input.px * 0.12 * k + p * 0.7
    dustPts.position.set(-input.px * 0.5 * k, input.py * 0.3 * k + p * 1.5, 0)

    const active = hovered ?? focus
    layers.forEach((L, idx) => {
      L.group.position.y = L.baseY * spread + Math.sin(time * 0.8 + idx) * 0.05
      const target = active ? (L.key === active ? 1 : 0.2) : 1
      L.k += (target - L.k) * 0.12
      const hot = L.key === active ? 1 : 0
      L.fill.material.opacity += (0.03 + hot * 0.09 - L.fill.material.opacity) * 0.15
      L.edges.material.opacity = 0.8 * L.k
      L.grid.material.opacity = 0.3 * L.k
      L.label.material.opacity = L.k
      L.nodes.forEach((m, ni) => {
        m.material.opacity = L.k
        m.scale.setScalar(1 + Math.sin(time * 2 + ni) * 0.15 + hot * 0.5)
      })
    })

    links.forEach((l, i) => {
      localPos(l.a, tmpA)
      localPos(l.b, tmpB)
      linkPos.set([tmpA.x, tmpA.y, tmpA.z, tmpB.x, tmpB.y, tmpB.z], i * 6)
    })
    linkGeo.attributes.position.needsUpdate = true

    if (time > nextBurst) {
      burst()
      nextBurst = time + 5 + Math.random() * 2
    }
    if (Math.random() < 0.08) spawn()
    for (let i = packets.length - 1; i >= 0; i--) {
      const pk = packets[i]
      pk.t += pk.speed * dt
      if (pk.t < 1) continue
      const node = pk.up ? pk.link.a : pk.link.b
      const nextFrom = pk.up ? pk.link.from - 1 : pk.link.from + 1
      if (pk.bright && !pk.up && nextFrom > 1) {
        pk.up = true
        pk.t = 0
        continue
      }
      const cont = links.find((l) => l.from === nextFrom && (pk.up ? l.b === node : l.a === node))
      if (cont) {
        pk.link = cont
        pk.t = 0
      } else packets.splice(i, 1)
    }
    for (let j = 0; j < MAX_PACKETS; j++) {
      const pk = packets[j]
      if (!pk) {
        pPos.set([0, -999, 0], j * 3)
        continue
      }
      localPos(pk.link.a, tmpA)
      localPos(pk.link.b, tmpB)
      const tt = Math.max(0, Math.min(1, pk.up ? 1 - pk.t : pk.t))
      tmpA.lerp(tmpB, tt)
      pPos.set([tmpA.x, tmpA.y, tmpA.z], j * 3)
      pCol.set(pk.bright ? (pk.up ? [1, 0.62, 0.26] : [0.49, 0.71, 1]) : [0.3, 0.36, 0.45], j * 3)
    }
    pGeo.attributes.position.needsUpdate = true
    pGeo.attributes.color.needsUpdate = true

    renderer.render(scene, camera)

    if (!active) return null
    const A = layers.find((L) => L.key === active)!
    tmpC.set(W / 2, 0, 0)
    A.group.localToWorld(tmpC).project(camera)
    return { key: active, x: (tmpC.x * 0.5 + 0.5) * size.w, y: (-tmpC.y * 0.5 + 0.5) * size.h, w: size.w, h: size.h }
  }

  return {
    frame,
    setFocus: (k) => {
      focus = k
    },
    dispose() {
      ro.disconnect()
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('pointerleave', onLeave)
      renderer.domElement.removeEventListener('click', onClick)
      scene.traverse((o) => {
        const m = o as Mesh
        m.geometry?.dispose()
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []
        for (const mat of mats) {
          ;(mat as SpriteMaterial).map?.dispose()
          mat.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
