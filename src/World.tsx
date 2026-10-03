import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Lang } from './data'

export default function World({
  wireframe,
  paused,
  lang,
}: {
  wireframe: boolean
  paused: boolean
  lang: Lang
}) {
  const container = useRef<HTMLDivElement>(null)
  const settings = useRef({ wireframe, paused })
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    settings.current = { wireframe, paused }
  }, [wireframe, paused])

  useEffect(() => {
    const host = container.current!
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'low-power',
      })
    } catch {
      setFailed(true)
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7))
    renderer.setClearColor(0x000000, 0)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.5
    host.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80)
    camera.position.set(8, 5.5, 11)
    const controls = new OrbitControls(camera, renderer.domElement)
    let needsRender = true
    const invalidate = () => {
      needsRender = true
    }
    controls.addEventListener('change', invalidate)
    controls.enableZoom = false
    controls.enablePan = false
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.minPolarAngle = 0.55
    controls.maxPolarAngle = 1.65
    controls.target.set(0, 0.2, 0)
    scene.add(new THREE.AmbientLight(0xabb7d0, 1.8))
    const key = new THREE.DirectionalLight(0xcdd7e8, 4)
    key.position.set(-4, 8, 5)
    scene.add(key)
    const orange = new THREE.PointLight(0xb8e973, 65, 10)
    orange.position.set(0, 1.5, 1)
    scene.add(orange)
    const rim = new THREE.DirectionalLight(0x8097a9, 2)
    rim.position.set(4, 3, -4)
    scene.add(rim)

    const world = new THREE.Group()
    scene.add(world)
    const rockMaterial = new THREE.MeshStandardMaterial({
      color: 0x343a3c,
      roughness: 0.85,
      flatShading: true,
      metalness: 0.25,
    })
    const slabMaterial = new THREE.MeshStandardMaterial({
      color: 0x555b58,
      roughness: 0.75,
      metalness: 0.25,
    })
    const darkMaterial = new THREE.MeshStandardMaterial({
      color: 0x22282a,
      roughness: 0.8,
      metalness: 0.4,
    })
    const glowMaterial = new THREE.MeshBasicMaterial({ color: 0xc8f481 })
    const paleGlow = new THREE.MeshBasicMaterial({ color: 0xe5ffc1 })
    const materials = [rockMaterial, slabMaterial, darkMaterial]
    let seed = 43
    const random = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    const mesh = (
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      x: number,
      y: number,
      z: number,
      parent: THREE.Object3D = world,
    ) => {
      const object = new THREE.Mesh(geometry, material)
      object.position.set(x, y, z)
      parent.add(object)
      return object
    }
    const island = mesh(
      new THREE.CylinderGeometry(2.5, 0.9, 1.4, 7, 1),
      rockMaterial,
      0,
      -1.5,
      0,
    )
    const pos = island.geometry.getAttribute('position')
    // Displace shared positions deterministically so the facets remain connected.
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        z = pos.getZ(i)
      pos.setY(i, pos.getY(i) + Math.sin(x * 3 + z * 5) * 0.2)
    }
    island.geometry.computeVertexNormals()
    mesh(
      new THREE.CylinderGeometry(2.52, 2.35, 0.2, 7),
      slabMaterial,
      0,
      -0.73,
      0,
    )
    for (let i = 0; i < 15; i++) {
      const a = random() * Math.PI * 2,
        r = 1.8 + random() * 0.8
      const rock = mesh(
        new THREE.DodecahedronGeometry(0.3 + random() * 0.5, 0),
        rockMaterial,
        Math.cos(a) * r,
        -1.1 - random() * 0.7,
        Math.sin(a) * r,
      )
      rock.scale.set(1, 0.8 + random(), 1)
      rock.rotation.set(random(), random(), random())
    }
    for (let i = 0; i < 5; i++)
      mesh(
        new THREE.BoxGeometry(1.5, 0.17, 0.42),
        slabMaterial,
        0,
        -0.6 + i * 0.11,
        1.7 - i * 0.36,
      )
    const portal = new THREE.Group()
    portal.position.set(0, 1.3, -0.35)
    world.add(portal)
    mesh(
      new THREE.TorusGeometry(1.72, 0.23, 6, 64),
      darkMaterial,
      0,
      0,
      0,
      portal,
    )
    mesh(
      new THREE.TorusGeometry(1.56, 0.045, 8, 96),
      glowMaterial,
      0,
      0,
      0.2,
      portal,
    )
    mesh(
      new THREE.TorusGeometry(1.52, 0.014, 8, 96),
      paleGlow,
      0,
      0,
      0.21,
      portal,
    )
    mesh(
      new THREE.TorusGeometry(1.92, 0.012, 4, 96, Math.PI * 1.45),
      glowMaterial,
      0,
      0,
      -0.02,
      portal,
    ).rotation.z = 0.4
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2
      const piece = mesh(
        new THREE.BoxGeometry(0.16, 0.32, 0.48),
        i % 3 === 0 ? slabMaterial : darkMaterial,
        Math.cos(angle) * 1.73,
        Math.sin(angle) * 1.73,
        0,
        portal,
      )
      piece.rotation.z = angle - Math.PI / 2
    }
    const veil = new THREE.ShaderMaterial({
      uniforms: { time: { value: 0 }, crossing: { value: 0 } },
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      vertexShader:
        'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader:
        'varying vec2 vUv; uniform float time; uniform float crossing; void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float sw=sin(r*28.-time*1.4+a*3.)*.5+.5;float edge=pow(r,4.);float alpha=(.06+edge*.3+sw*.045+crossing*.18)*(1.-smoothstep(.93,1.,r));gl_FragColor=vec4(mix(vec3(.55,.85,.25),vec3(.76,.94,.55),crossing),alpha);}',
    })
    mesh(new THREE.CircleGeometry(1.52, 64), veil, 0, 0, 0.02, portal)
    for (const x of [-1, 1]) {
      mesh(
        new THREE.BoxGeometry(0.37, 1.05, 0.55),
        darkMaterial,
        x * 1.4,
        -0.2,
        -0.35,
      )
      mesh(
        new THREE.BoxGeometry(0.04, 0.5, 0.56),
        glowMaterial,
        x * 1.4,
        0,
        -0.34,
      )
    }
    const fragments: THREE.Mesh[] = []
    for (let i = 0; i < 13; i++) {
      const a = random() * Math.PI * 2,
        r = 3 + random()
      const fragment = mesh(
        new THREE.OctahedronGeometry(0.06 + random() * 0.22),
        i % 4 === 0 ? glowMaterial : rockMaterial,
        Math.cos(a) * r,
        -1 + random() * 4,
        Math.sin(a) * r * 0.55,
      )
      fragment.rotation.set(random(), random(), random())
      fragments.push(fragment)
    }
    const grid = new THREE.GridHelper(18, 32, 0x45423b, 0x252b2c)
    grid.position.y = -3
    scene.add(grid)
    grid.material.transparent = true
    grid.material.opacity = 0.32
    const dustPositions = new Float32Array(100 * 3)
    for (let i = 0; i < dustPositions.length; i++)
      dustPositions[i] = (random() - 0.5) * 12
    const dustGeometry = new THREE.BufferGeometry()
    dustGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(dustPositions, 3),
    )
    const dust = new THREE.Points(
      dustGeometry,
      new THREE.PointsMaterial({
        color: 0xc3e9ba,
        size: 0.024,
        transparent: true,
        opacity: 0.65,
      }),
    )
    scene.add(dust)

    // Restrained depth streaks carry the eye through the ring as it leaves view.
    const streakPositions = new Float32Array(48 * 6)
    for (let i = 0; i < 48; i++) {
      const angle = random() * Math.PI * 2
      const radius = 1.9 + random() * 3
      const z = -1 - random() * 9
      streakPositions.set(
        [
          Math.cos(angle) * radius,
          1.3 + Math.sin(angle) * radius,
          z,
          Math.cos(angle) * radius,
          1.3 + Math.sin(angle) * radius,
          z - 0.5 - random() * 1.8,
        ],
        i * 6,
      )
    }
    const streakGeometry = new THREE.BufferGeometry()
    streakGeometry.setAttribute(
      'position',
      new THREE.BufferAttribute(streakPositions, 3),
    )
    const streakMaterial = new THREE.LineBasicMaterial({
      color: 0xd4f4a9,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    scene.add(new THREE.LineSegments(streakGeometry, streakMaterial))

    const pointer = new THREE.Vector2()
    const onPointer = (e: PointerEvent) => {
      const bounds = host.getBoundingClientRect()
      pointer.set(
        (e.clientX - bounds.left) / bounds.width - 0.5,
        (e.clientY - bounds.top) / bounds.height - 0.5,
      )
    }
    const resetPointer = () => pointer.set(0, 0)
    const onKey = (event: KeyboardEvent) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home'].includes(event.key)) return
      event.preventDefault()
      if (event.key === 'Home') camera.position.set(8, 5.5, 11)
      else
        camera.position.applyAxisAngle(
          new THREE.Vector3(0, 1, 0),
          event.key === 'ArrowLeft' ? -0.15 : 0.15,
        )
      controls.update()
      needsRender = true
    }
    host.addEventListener('keydown', onKey)
    host.addEventListener('pointermove', onPointer)
    host.addEventListener('pointerleave', resetPointer)
    let sizeDirty = true
    let renderWidth = 0
    let renderHeight = 0
    const resize = new ResizeObserver(() => {
      // Resizing clears the WebGL buffer. Defer it until we can redraw in the
      // same frame, rather than clearing it after the browser's render callback.
      sizeDirty = true
      needsRender = true
    })
    resize.observe(host)
    let visible = true
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    visibility.observe(host)
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const wrapper = host.closest<HTMLElement>('.world-wrap')!
    const hero = host.closest<HTMLElement>('.hero')!
    const projects = document.getElementById('projects')!
    const departure = camera.position.clone()
    const departureTarget = controls.target.clone()
    const dollyPath = new THREE.CubicBezierCurve3(
      departure,
      new THREE.Vector3(0, 1.3, 9),
      new THREE.Vector3(0, 1.3, 3),
      new THREE.Vector3(0, 1.3, -2.2),
    )
    const aim = new THREE.Vector3(0, 1.3, -4)
    const lookTarget = new THREE.Vector3()
    const smooth = (value: number) => {
      const p = THREE.MathUtils.clamp(value, 0, 1)
      return p * p * p * (p * (p * 6 - 15) + 10)
    }
    let flight = 0
    let cameraFlight = 0
    let flightDirty = true
    let linkFrame = 0
    let motionEnabled = !settings.current.paused && !motion.matches
    host.dataset.flightReady = 'true'
    const updateFlight = () => {
      const bounds = wrapper.getBoundingClientRect()
      const vh = window.innerHeight
      const start = Math.max(0, bounds.top + window.scrollY - vh * 0.24)
      const finish =
        projects.getBoundingClientRect().top + window.scrollY - vh * 0.34
      const next = motionEnabled
        ? THREE.MathUtils.clamp(
            (window.scrollY - start) / Math.max(finish - start, 1),
            0,
            1,
          )
        : 0
      if (flight === 0 && next > 0) {
        departure.copy(camera.position)
        departureTarget.copy(controls.target)
      }
      if (flight > 0 && next === 0) {
        cameraFlight = 0
        camera.position.copy(departure)
        controls.target.copy(departureTarget)
        controls.update()
      }
      flight = next
      controls.enabled = flight === 0
      const expand = smooth(flight / 0.48)
      if (flight > 0) {
        Object.assign(host.style, {
          position: 'fixed',
          left: `${bounds.left * (1 - expand)}px`,
          top: `${(bounds.top + window.scrollY - start) * (1 - expand)}px`,
          width: `${THREE.MathUtils.lerp(bounds.width, window.innerWidth, expand)}px`,
          height: `${THREE.MathUtils.lerp(bounds.height, vh, expand)}px`,
          opacity: String(1 - smooth((flight - 0.68) / 0.3)),
          pointerEvents: 'none',
          zIndex: '4',
        })
      } else host.removeAttribute('style')
      hero.style.setProperty('--flight-fade', String(1 - smooth(flight / 0.32)))
      hero.style.zIndex = flight > 0 && flight < 1 ? '3' : ''
      host.style.setProperty(
        '--crossing-glow',
        String(
          smooth((flight - 0.5) / 0.2) *
            (1 - smooth((flight - 0.7) / 0.25)) *
            0.22,
        ),
      )
      const reveal =
        flight > 0 && motionEnabled ? smooth((flight - 0.66) / 0.3) : 1
      projects.style.setProperty('--portal-reveal', String(reveal))
      projects.style.setProperty('--portal-lift', `${(1 - reveal) * 34}px`)
      host.dataset.flight = flight.toFixed(3)
      sizeDirty = true
      needsRender = true
      flightDirty = false
    }
    const requestFlight = () => {
      flightDirty = true
    }
    const cancelLink = () => cancelAnimationFrame(linkFrame)
    // Anchor clicks follow the same camera path as ordinary scrolling.
    const enterProjects = (event: MouseEvent) => {
      const anchor = (event.target as Element).closest('a[href="#projects"]')
      if (
        !anchor ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !motionEnabled
      )
        return
      const end =
        projects.getBoundingClientRect().top +
        window.scrollY -
        (window.innerWidth <= 800 ? 70 : 100)
      if (window.scrollY >= end - 10) return
      event.preventDefault()
      cancelLink()
      const from = window.scrollY
      const started = performance.now()
      const move = (now: number) => {
        const p = Math.min(1, (now - started) / 2200)
        window.scrollTo({
          top: THREE.MathUtils.lerp(from, end, smooth(p)),
          behavior: 'instant',
        })
        if (p < 1) linkFrame = requestAnimationFrame(move)
        else {
          window.history.pushState(null, '', '#projects')
          projects.focus({ preventScroll: true })
        }
      }
      linkFrame = requestAnimationFrame(move)
    }
    const cancelOnKey = (event: KeyboardEvent) => {
      if (
        [
          'Escape',
          'ArrowDown',
          'ArrowUp',
          'PageDown',
          'PageUp',
          'Home',
          'End',
          ' ',
        ].includes(event.key)
      )
        cancelLink()
    }
    window.addEventListener('scroll', requestFlight, { passive: true })
    window.addEventListener('resize', requestFlight)
    window.addEventListener('wheel', cancelLink, { passive: true })
    window.addEventListener('touchstart', cancelLink, { passive: true })
    window.addEventListener('keydown', cancelOnKey)
    document.addEventListener('click', enterProjects)
    const layout = new ResizeObserver(requestFlight)
    layout.observe(wrapper)
    updateFlight()
    let elapsed = 0,
      previous = 0,
      lastWireframe = false
    renderer.setAnimationLoop((now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05)
      previous = now
      const enabled = !settings.current.paused && !motion.matches
      if (enabled !== motionEnabled) {
        motionEnabled = enabled
        cancelLink()
        updateFlight()
      }
      if (flightDirty) updateFlight()
      // IntersectionObserver can lag behind the switch to a fixed canvas.
      // Keep drawing throughout the crossing even if its old box was offscreen.
      if ((!visible && flight === 0) || document.hidden || flight >= 1) return
      if (sizeDirty) {
        const bounds = host.getBoundingClientRect()
        const width = Math.max(1, Math.round(bounds.width))
        const height = Math.max(1, Math.round(bounds.height))
        if (width !== renderWidth || height !== renderHeight) {
          renderer.setSize(width, height, false)
          camera.aspect = width / height
          camera.updateProjectionMatrix()
          renderWidth = width
          renderHeight = height
          needsRender = true
        }
        sizeDirty = false
      }
      const animate = !settings.current.paused && !motion.matches
      cameraFlight = THREE.MathUtils.damp(cameraFlight, flight, 14, delta)
      veil.uniforms.crossing.value =
        flight > 0 ? smooth((cameraFlight - 0.35) / 0.4) : 0
      streakMaterial.opacity =
        flight > 0 ? smooth((cameraFlight - 0.4) / 0.25) * 0.3 : 0
      if (animate) elapsed += delta
      if (settings.current.wireframe !== lastWireframe) {
        materials.forEach((m) => {
          m.wireframe = settings.current.wireframe
        })
        lastWireframe = settings.current.wireframe
        needsRender = true
      }
      if (animate) {
        world.position.y =
          Math.sin(elapsed * 0.65) * 0.09 * (1 - smooth(flight / 0.3))
        world.rotation.y +=
          (pointer.x * 0.18 * (1 - smooth(flight / 0.3)) - world.rotation.y) *
          0.08
        world.rotation.x +=
          (pointer.y * 0.07 * (1 - smooth(flight / 0.3)) - world.rotation.x) *
          0.08
        veil.uniforms.time.value = elapsed
        dust.rotation.y = elapsed * 0.012
        fragments.forEach((f, i) => {
          f.rotation.y += delta * 0.13
          f.position.y += Math.sin(elapsed + i) * delta * 0.04
        })
      }
      if (flight > 0) {
        const align = smooth(cameraFlight / 0.4)
        dollyPath.getPoint(smooth(cameraFlight), camera.position)
        camera.lookAt(lookTarget.lerpVectors(departureTarget, aim, align))
        camera.fov = 36 + smooth((cameraFlight - 0.4) / 0.55) * 8
        camera.updateProjectionMatrix()
      } else {
        if (camera.fov !== 36) {
          camera.fov = 36
          camera.updateProjectionMatrix()
        }
        controls.update()
      }
      if (animate || needsRender) {
        renderer.render(scene, camera)
        needsRender = false
      }
    })
    const lost = (event: Event) => {
      event.preventDefault()
      motionEnabled = false
      cancelLink()
      updateFlight()
      setFailed(true)
      renderer.setAnimationLoop(null)
    }
    renderer.domElement.addEventListener('webglcontextlost', lost)
    return () => {
      renderer.setAnimationLoop(null)
      controls.removeEventListener('change', invalidate)
      controls.dispose()
      cancelLink()
      layout.disconnect()
      window.removeEventListener('scroll', requestFlight)
      window.removeEventListener('resize', requestFlight)
      window.removeEventListener('wheel', cancelLink)
      window.removeEventListener('touchstart', cancelLink)
      window.removeEventListener('keydown', cancelOnKey)
      document.removeEventListener('click', enterProjects)
      host.removeAttribute('style')
      delete host.dataset.flightReady
      hero.style.removeProperty('--flight-fade')
      hero.style.removeProperty('z-index')
      projects.style.removeProperty('--portal-reveal')
      projects.style.removeProperty('--portal-lift')
      resize.disconnect()
      visibility.disconnect()
      host.removeEventListener('keydown', onKey)
      host.removeEventListener('pointermove', onPointer)
      host.removeEventListener('pointerleave', resetPointer)
      renderer.domElement.removeEventListener('webglcontextlost', lost)
      const geometries = new Set<THREE.BufferGeometry>()
      const disposableMaterials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.LineSegments
        ) {
          geometries.add(object.geometry)
          ;(Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((m) => disposableMaterials.add(m))
        }
      })
      geometries.forEach((g) => g.dispose())
      disposableMaterials.forEach((m) => m.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return (
    <div
      className="world"
      ref={container}
      tabIndex={0}
      role="img"
      aria-keyshortcuts="ArrowLeft ArrowRight Home"
      aria-label={
        lang === 'es'
          ? 'Portal luminoso sobre una isla flotante en 3D. Arrastra o usa las flechas izquierda y derecha para girar. Inicio restablece la cámara.'
          : 'Glowing portal on a floating 3D island. Drag or use left and right arrows to orbit. Home resets the camera.'
      }
    >
      {failed && (
        <div className="world-fallback">
          <div className="fallback-portal" />
          <span>
            {lang === 'es'
              ? 'Vista estática · 3D no disponible'
              : 'Static view · 3D unavailable'}
          </span>
        </div>
      )}
    </div>
  )
}
