import * as THREE from 'three'

export interface MaquetteSpec {
  /** Plot size in marla; sets the size of the ground. */
  marla: number
  floors: number
  kind: 'house' | 'flat'
}

const COLORS = { wall: 0xf1ede3, stone: 0xd9d3c5, dark: 0x2a3031, glass: 0x6f7f82, warm: 0xf2c98a, brass: 0xc5a77b, leaf: 0x89988a, water: 0x9fc0c2 }

/** A small architectural model, built from boxes so there is nothing to download but the renderer. */
export function createMaquette(canvas: HTMLCanvasElement, animate: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFShadowMap

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)
  camera.position.set(11, 7.5, 13)
  camera.lookAt(0, 1.2, 0)

  scene.add(new THREE.HemisphereLight(0xfff6e8, 0x6d726b, 2))
  const sun = new THREE.DirectionalLight(0xffe2b8, 2.2)
  sun.position.set(6, 10, 4)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 4
  sun.shadow.bias = -0.0005
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 })
  scene.add(sun)

  const unit = new THREE.BoxGeometry(1, 1, 1)
  const ball = new THREE.IcosahedronGeometry(1, 1)
  const material = (color: number, extra?: THREE.MeshStandardMaterialParameters) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra })
  const materials = {
    wall: material(COLORS.wall),
    stone: material(COLORS.stone),
    dark: material(COLORS.dark),
    brass: material(COLORS.brass, { metalness: 0.35, roughness: 0.5 }),
    glass: material(COLORS.glass, { roughness: 0.15, metalness: 0.4 }),
    lit: material(COLORS.warm, { emissive: COLORS.warm, emissiveIntensity: 0.55 }),
    leaf: material(COLORS.leaf, { flatShading: true }),
    water: material(COLORS.water, { roughness: 0.1, metalness: 0.2 }),
  }

  const model = new THREE.Group()
  scene.add(model)

  function box(mat: keyof typeof materials, w: number, h: number, d: number, x: number, y: number, z: number) {
    const mesh = new THREE.Mesh(unit, materials[mat])
    mesh.scale.set(w, h, d)
    mesh.position.set(x, y + h / 2, z)
    mesh.castShadow = mesh.receiveShadow = true
    model.add(mesh)
  }

  function tree(x: number, z: number, size: number) {
    box('dark', 0.07, size, 0.07, x, 0, z)
    const crown = new THREE.Mesh(ball, materials.leaf)
    crown.scale.setScalar(size * 0.5)
    crown.position.set(x, size * 1.25, z)
    crown.castShadow = true
    model.add(crown)
  }

  function house(floors: number) {
    const height = 1.15
    for (let floor = 0; floor < floors; floor++) {
      const y = floor * height
      const shift = floor === 1 ? 0.45 : floor === 2 ? -0.35 : 0
      const width = floor === 2 ? 2.4 : 3.6
      box(floor % 2 ? 'wall' : 'stone', width, height - 0.16, 2.4, shift, y, -0.3)
      box('wall', width + 0.55, 0.16, 2.95, shift, y + height - 0.16, -0.15)
      box('brass', width + 0.55, 0.025, 0.03, shift, y + height - 0.16, 1.34)
      for (let bay = 0; bay < (floor === 2 ? 2 : 3); bay++) {
        const x = shift - width / 2 + 0.65 + bay * (floor === 2 ? 1.1 : 1.15)
        box((bay + floor) % 3 === 0 ? 'glass' : 'lit', 0.85, 0.78, 0.04, x, y + 0.08, 0.9)
      }
      if (floor > 0) box('glass', width, 0.28, 0.03, shift, y, 1.24)
    }
    box('dark', 0.45, floors * height + 0.35, 1.1, -1.95, 0, -0.6)
  }

  function flat(floors: number) {
    const height = 0.56
    const total = Math.max(floors, 6)
    // The highlighted floor stands for the flat being valued; the block is for illustration.
    for (let floor = 0; floor < total; floor++) {
      const y = floor * height
      box('wall', 2.5, 0.09, 2.2, 0, y + height - 0.09, 0)
      box('stone', 2.1, height - 0.09, 1.8, 0, y, -0.1)
      for (let bay = 0; bay < 3; bay++)
        box(floor === 2 ? 'lit' : 'glass', 0.5, 0.36, 0.04, -0.68 + bay * 0.68, y + 0.05, 0.82)
      if (floor === 2) box('brass', 2.56, 0.05, 2.26, 0, y - 0.02, 0)
    }
    box('dark', 0.35, total * height + 0.25, 0.9, -1.2, 0, -0.4)
  }

  let target = 0.55
  let angle = 0.55
  let tilt = 0
  let targetTilt = 0
  let frame = 0
  let visible = true
  const started = performance.now()

  const draw = () => renderer.render(scene, camera)

  function loop() {
    frame = requestAnimationFrame(loop)
    const sway = Math.sin((performance.now() - started) / 4200) * 0.22
    angle += (target + sway - angle) * 0.05
    tilt += (targetTilt - tilt) * 0.05
    model.rotation.set(tilt, angle - 0.55, 0)
    draw()
  }

  const run = () => {
    cancelAnimationFrame(frame)
    frame = 0
    if (animate && visible && !document.hidden) loop()
    else draw()
  }

  const onPointer = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - 0.5
    const y = (event.clientY - bounds.top) / bounds.height - 0.5
    target = 0.55 + x * 1.1
    targetTilt = y * 0.08
  }
  const onLeave = () => ((target = 0.55), (targetTilt = 0))
  if (animate) {
    canvas.addEventListener('pointermove', onPointer)
    canvas.addEventListener('pointerleave', onLeave)
  }
  document.addEventListener('visibilitychange', run)

  const resize = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = w / h < 1 ? 36 : 28
    camera.updateProjectionMatrix()
    draw()
  })
  resize.observe(canvas)
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    run()
  })
  seen.observe(canvas)

  return {
    update({ marla, floors, kind }: MaquetteSpec) {
      model.clear()
      // Ground area grows with the plot, up to two kanal.
      const side = 4.4 * Math.sqrt(Math.min(Math.max(marla, 3), 40) / 10)
      const ground = Math.max(side, 4.4)
      box('stone', ground, 0.18, ground, 0, -0.18, 0)
      box('brass', side, 0.02, 0.03, 0, 0, side / 2)
      box('brass', 0.03, 0.02, side, side / 2, 0, 0)
      if (kind === 'house') {
        house(floors)
        box('water', 1.9, 0.04, 0.7, 0.6, 0, ground / 2 - 0.55)
      } else flat(floors)
      tree(ground / 2 - 0.45, -ground / 2 + 0.7, 0.95)
      tree(ground / 2 - 0.4, ground / 2 - 1.2, 0.6)
      tree(-ground / 2 + 0.45, ground / 2 - 0.6, 0.75)
      // Keep the whole plot in view whatever its size.
      model.scale.setScalar(Math.min(1, 5.2 / ground))
      run()
    },
    dispose() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      document.removeEventListener('visibilitychange', run)
      canvas.removeEventListener('pointermove', onPointer)
      canvas.removeEventListener('pointerleave', onLeave)
      unit.dispose()
      ball.dispose()
      Object.values(materials).forEach((m) => m.dispose())
      renderer.dispose()
    },
  }
}
