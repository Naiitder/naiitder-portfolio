import * as THREE from 'three'

/** Mutable input read every frame; owner updates fields in place. */
export interface FieldInput {
  /** Scroll progress 0..1. */
  p: number
  /** Pointer in normalized device coords. */
  nx: number
  ny: number
  mouseIn: boolean
  god: boolean
  /** Skip pointer repulsion and slow rotation (prefers-reduced-motion). */
  still: boolean
}

export function createParticleField(canvas: HTMLCanvasElement, input: FieldInput, count: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(innerWidth, innerHeight, false)
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 200)
  const root = new THREE.Group()
  scene.add(root)

  // Spiral galaxy.
  const N = count
  const branches = 5
  const R = 6
  const base = new Float32Array(N * 3)
  const pos = new Float32Array(N * 3)
  const col = new Float32Array(N * 3)
  const rad = new Float32Array(N)
  for (let i = 0; i < N; i++) {
    const r = Math.pow(Math.random(), 1.5) * R
    const b = ((i % branches) / branches) * Math.PI * 2
    const sp = r * 1.05
    const rnd = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.55 * (0.3 + r * 0.25)
    base[i * 3] = Math.cos(b + sp) * r + rnd()
    base[i * 3 + 1] = rnd() * 0.6
    base[i * 3 + 2] = Math.sin(b + sp) * r + rnd()
    rad[i] = r / R
  }
  pos.set(base)
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3))

  const tc = document.createElement('canvas')
  tc.width = tc.height = 64
  const cx = tc.getContext('2d')!
  const gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gr.addColorStop(0, 'rgba(255,255,255,1)')
  gr.addColorStop(0.3, 'rgba(255,255,255,0.5)')
  gr.addColorStop(1, 'rgba(255,255,255,0)')
  cx.fillStyle = gr
  cx.fillRect(0, 0, 64, 64)
  const sprite = new THREE.CanvasTexture(tc)
  const mat = new THREE.PointsMaterial({
    size: 0.055,
    map: sprite,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const pts = new THREE.Points(geo, mat)
  root.add(pts)

  const coreMat = new THREE.MeshBasicMaterial({ color: 0x6fe3f5, wireframe: true, transparent: true, opacity: 0.6 })
  const coreGeo = new THREE.IcosahedronGeometry(0.5, 1)
  const core = new THREE.Mesh(coreGeo, coreMat)
  root.add(core)
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xf2c26b, transparent: true, opacity: 0.55 })
  const ring1Geo = new THREE.TorusGeometry(1.0, 0.004, 6, 160)
  const ring1 = new THREE.Mesh(ring1Geo, ringMat)
  ring1.rotation.x = Math.PI / 2
  root.add(ring1)
  const ring2Geo = new THREE.TorusGeometry(1.35, 0.003, 6, 160)
  const ring2 = new THREE.Mesh(ring2Geo, coreMat)
  ring2.rotation.x = Math.PI / 2.4
  root.add(ring2)

  // Background stars.
  const SN = 1400
  const sp = new Float32Array(SN * 3)
  const v = new THREE.Vector3()
  for (let i = 0; i < SN; i++) {
    v.randomDirection().multiplyScalar(30 + Math.random() * 50)
    sp.set([v.x, v.y, v.z], i * 3)
  }
  const sgeo = new THREE.BufferGeometry()
  sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3))
  const smat = new THREE.PointsMaterial({ size: 0.12, color: 0xbfd6e0, transparent: true, opacity: 0.55, depthWrite: false })
  const stars = new THREE.Points(sgeo, smat)
  scene.add(stars)

  const inner = new THREE.Color()
  const outer = new THREE.Color()
  const c = new THREE.Color()
  const paint = (god: boolean) => {
    inner.set(god ? 0xff5fd2 : 0x8ff0ff)
    outer.set(god ? 0x9dff6a : 0xf2b65a)
    for (let i = 0; i < N; i++) {
      c.copy(inner).lerp(outer, Math.min(1, rad[i] * 1.3))
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    geo.attributes.color.needsUpdate = true
    coreMat.color.set(god ? 0xff5fd2 : 0x6fe3f5)
    ringMat.color.set(god ? 0x9dff6a : 0xf2c26b)
  }
  paint(input.god)

  const ray = new THREE.Raycaster()
  const ndc = new THREE.Vector2()
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
  const hit = new THREE.Vector3()
  const inv = new THREE.Matrix4()
  const localRay = new THREE.Ray()
  const t0 = performance.now()
  let tx = 0
  let ty = 0
  let raf = 0

  const onResize = () => {
    renderer.setSize(innerWidth, innerHeight, false)
    cam.aspect = innerWidth / innerHeight
    cam.updateProjectionMatrix()
  }
  addEventListener('resize', onResize)

  const loop = () => {
    const speed = input.still ? 0.15 : 1
    const t = ((performance.now() - t0) / 1000) * speed
    const p = input.p
    const wide = innerWidth > 900
    const boost = input.god ? 3 : 1
    tx += (input.nx - tx) * 0.04
    ty += (input.ny - ty) * 0.04
    root.position.x = (wide ? 2.4 : 0) * (1 - Math.min(1, p * 3))
    root.rotation.x = 0.35 + ty * -0.2 + p * 1.1
    root.rotation.z = tx * 0.12
    pts.rotation.y = t * 0.04 * boost + p * 2.5
    core.rotation.x = t * 0.35 * boost
    core.rotation.y = t * 0.5 * boost
    ring1.rotation.z = t * 0.2
    ring2.rotation.z = -t * 0.15
    stars.rotation.y = t * 0.005 + tx * 0.05
    cam.position.set(tx * 0.6, 2.2 - p * 1.2, 7.5 - p * 2.5)
    cam.lookAt(root.position.x * 0.6, 0, 0)
    scene.updateMatrixWorld()

    // Pointer pushes particles away from where the ray meets the galaxy plane.
    let hx = 0
    let hz = 0
    let on = false
    if (input.mouseIn && !input.still) {
      ndc.set(input.nx, input.ny)
      ray.setFromCamera(ndc, cam)
      inv.copy(pts.matrixWorld).invert()
      localRay.copy(ray.ray).applyMatrix4(inv)
      if (localRay.intersectPlane(plane, hit)) {
        hx = hit.x
        hz = hit.z
        on = true
      }
    }
    for (let i = 0; i < N; i++) {
      const j = i * 3
      let bx = base[j]
      let by = base[j + 1]
      let bz = base[j + 2]
      if (on) {
        const dx = bx - hx
        const dz = bz - hz
        const d2 = dx * dx + dz * dz
        if (d2 < 1.8) {
          const d = Math.sqrt(d2) + 1e-4
          const f = (1 - d / 1.342) * 0.9
          bx += (dx / d) * f
          bz += (dz / d) * f
          by += f * 0.7
        }
      }
      pos[j] += (bx - pos[j]) * 0.08
      pos[j + 1] += (by - pos[j + 1]) * 0.08
      pos[j + 2] += (bz - pos[j + 2]) * 0.08
    }
    geo.attributes.position.needsUpdate = true
    renderer.render(scene, cam)
    raf = requestAnimationFrame(loop)
  }
  loop()

  const dispose = () => {
    cancelAnimationFrame(raf)
    removeEventListener('resize', onResize)
    for (const d of [geo, coreGeo, ring1Geo, ring2Geo, sgeo, mat, coreMat, ringMat, smat, sprite]) d.dispose()
    renderer.dispose()
  }

  return { paint, dispose }
}
