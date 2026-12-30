import * as T from 'three'
import { makeStudio } from './studio.js'
import { lighting } from './lighting.js'
import { profile } from '../profile.js'
import printUrl from '../images/panda.webp'

const { smoothstep, lerp, radToDeg, damp } = T.MathUtils

async function artwork() {
  const image = new Image()
  image.src = profile.portrait || printUrl
  try {
    await image.decode()
  } catch {
    image.src = printUrl
    await image.decode()
  }
  return image
}

function disposeMeshes(scene) {
  const resources = new Set()
  scene.traverse((node) => {
    if (!node.isMesh) return
    resources.add(node.geometry)
    resources.add(node.material)
    if (node.material.map) resources.add(node.material.map)
  })
  resources.forEach((item) => item.dispose())
}

export async function startDesk(stage, signal, onFailure) {
  const canvas = stage.querySelector('canvas')
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true })
  if (!context) throw new Error('This browser does not support WebGL 2.')
  canvas.addEventListener('webglcontextlost', onFailure, { signal })
  const [portrait] = await Promise.all([
    artwork(),
    document.fonts.load('700 124px Kalam'),
    document.fonts.load('800 124px "DM Sans Variable"'),
    document.fonts.load('400 22px "Caveat Brush"'),
  ])
  if (signal.aborted) return
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(23, 1, 0.2, 80)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const portraitScreen = matchMedia('(max-width: 1024px) and (orientation: portrait)')
  let lights, raf, timer, boundsObserver, visibilityObserver
  signal.addEventListener(
    'abort',
    () => {
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      boundsObserver?.disconnect()
      visibilityObserver?.disconnect()
      lights?.dispose()
      disposeMeshes(scene)
      renderer.dispose()
    },
    { once: true },
  )

  const studio = makeStudio(scene, portrait)
  lights = lighting(scene, renderer, studio.papers)
  const controls = new Map(
    [...stage.querySelectorAll('[data-note]')].map((el) => [el.dataset.note, el]),
  )
  const panda = stage.querySelector('.greet')
  const hint = stage.querySelector('.note-hint')
  const home = new T.Vector3(0, 2.49, 0)
  const eye = new T.Vector3(0, 22 * Math.sin(0.202), 22 * Math.cos(0.202)).add(home)
  const aim = home.clone()
  camera.position.copy(eye)
  let width,
    height,
    fov,
    shift,
    zoom = 0
  let hover, focused, selected, move
  let dark = Number(document.documentElement.dataset.theme === 'dark')
  let blend = dark,
    before = dark,
    switchTime = 0
  let visible = true,
    elapsed = 0,
    lastFrame = 0,
    glanceUntil = 0
  lights.set(dark)

  // Keep the camera fixed at home. The only other destinations are faces of papers.
  function zoomTo(id) {
    const note = studio.papers.get(id)
    if (selected === id && !motion.matches) return
    selected = id
    hover = null
    focused =
      !id && document.activeElement?.matches('[data-note]:focus-visible')
        ? document.activeElement.dataset.note
        : null
    if (!motion.matches) stage.classList.add('moving')
    const toAim = home.clone(),
      toEye = eye.clone()
    if (note) {
      note.paper.parent.getWorldPosition(toAim)
      toEye.copy(toAim).addScaledVector(note.paper.parent.getWorldDirection(new T.Vector3()), 6.15)
      toEye.y += 0.72
    }
    move = {
      start: performance.now(),
      fromEye: camera.position.clone(),
      fromAim: aim.clone(),
      fromZoom: zoom,
      toEye,
      toAim,
      toZoom: note ? 1 : 0,
    }
    wake()
  }

  function placeCamera(now) {
    if (motion.matches) {
      move = null
      zoom = 0
      camera.position.copy(eye)
      aim.copy(home)
    } else if (move) {
      const p = smoothstep(now - move.start, 0, 540)
      camera.position.lerpVectors(move.fromEye, move.toEye, p)
      aim.lerpVectors(move.fromAim, move.toAim, p)
      zoom = lerp(move.fromZoom, move.toZoom, p)
      if (p === 1) move = null
    }
    if (!move) stage.classList.remove('moving')
    camera.lookAt(aim)
    camera.fov = lerp(fov, portraitScreen.matches ? 46 : 30, zoom)
    camera.setViewOffset(width, height, 0, shift * (1 - zoom), width, height)
    camera.updateMatrixWorld()
  }

  const point = new T.Vector3()
  function position(el, x, y, w, h) {
    const tw = Math.max(44, w),
      th = Math.max(44, h)
    el.style.width = tw + 'px'
    el.style.height = th + 'px'
    el.style.transform = 'translate(' + (x - tw / 2) + 'px,' + (y - th / 2) + 'px)'
  }

  function project() {
    for (const [id, { sheet }] of studio.papers) {
      let left = Infinity,
        right = -Infinity,
        top = Infinity,
        bottom = -Infinity
      const geo = sheet.geometry
      const cols = geo.parameters.widthSegments
      const attr = geo.attributes.position
      for (const index of [0, cols, attr.count - 1 - cols, attr.count - 1]) {
        point.fromBufferAttribute(attr, index).applyMatrix4(sheet.matrixWorld).project(camera)
        const x = ((1 + point.x) * width) / 2,
          y = ((1 - point.y) * height) / 2
        left = Math.min(x, left)
        right = Math.max(x, right)
        top = Math.min(y, top)
        bottom = Math.max(y, bottom)
      }
      position(controls.get(id), (left + right) / 2, (top + bottom) / 2, right - left, bottom - top)
      if (hint && id === hint.dataset.target && !zoom && id !== (focused || hover)) {
        hint.style.left = left + (right - left) * 0.65 + 'px'
        hint.style.top = top + 'px'
      }
    }
    studio.head.getWorldPosition(point).project(camera)
    const unit = height / (2 * Math.tan(T.MathUtils.degToRad(fov / 2)) * 22)
    position(
      panda,
      ((1 + point.x) * width) / 2,
      ((1 - point.y) * height) / 2,
      2.1 * unit,
      1.65 * unit,
    )
  }

  function draw(now, force = false) {
    const dt = Math.max(0, Math.min((now - lastFrame) / 1000, 0.1))
    if (!force && !move && dark === blend && dt < 0.031) return
    lastFrame = now
    elapsed += dt
    if (dark !== blend) {
      blend = motion.matches ? dark : lerp(before, dark, smoothstep(now - switchTime, 0, 440))
      lights.set(blend)
    }
    let changed = force || Boolean(move)
    for (const [id, { paper }] of studio.papers) {
      const lift = !selected && id === (focused || hover) ? 0.22 : 0
      if (paper.position.z === lift) continue
      const z = damp(paper.position.z, lift, 15, dt)
      paper.position.z = motion.matches || Math.abs(z - lift) < 0.0005 ? lift : z
      paper.rotation.x = -0.48 * paper.position.z
      paper.scale.setScalar(1 + 0.29 * paper.position.z)
      changed = true
    }
    studio.update(motion.matches ? 1 : elapsed, motion.matches ? 2 : dt, now < glanceUntil)
    if (changed) placeCamera(now)
    renderer.render(scene, camera)
    if (changed) project()
  }

  function active() {
    return !signal.aborted && visible && !document.hidden && !context.isContextLost()
  }

  function tick(now, force = false) {
    if (!active()) return
    draw(now, force)
    if (!motion.matches && (!selected || move || blend !== dark)) {
      raf = requestAnimationFrame(tick)
    } else if (!selected) {
      const minute = 60005 - (Date.now() % 60000)
      timer = setTimeout(wake, glanceUntil > now ? Math.min(minute, glanceUntil - now + 1) : minute)
    }
  }

  function wake() {
    cancelAnimationFrame(raf)
    clearTimeout(timer)
    if (active()) raf = requestAnimationFrame((now) => tick(now, true))
  }

  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    if (!width || !height) return
    const mobile = portraitScreen.matches
    renderer.setPixelRatio(
      Math.min(Math.max(1.35, devicePixelRatio), 1.75, Math.sqrt(3200000 / (width * height))),
    )
    renderer.setSize(width, height, false)
    const sceneHeight = Math.max(
      6.05 / (height < 640 && !mobile ? 0.565 : 0.635),
      ((mobile ? 12.95 : 15.2) * height) / width,
    )
    fov = radToDeg(2 * Math.atan(sceneHeight / 44))
    shift = height * (mobile ? 0.095 : 0.009)
    wake()
  }

  for (const [id, el] of controls) {
    el.addEventListener(
      'pointerenter',
      (event) => {
        if (event.pointerType !== 'touch') {
          hover = id
          wake()
        }
      },
      { signal },
    )
    el.addEventListener(
      'pointerleave',
      () => {
        hover = null
        wake()
      },
      { signal },
    )
    el.addEventListener(
      'focus',
      () => {
        if (el.matches(':focus-visible')) {
          focused = id
          wake()
        }
      },
      { signal },
    )
    el.addEventListener(
      'blur',
      () => {
        focused = null
        wake()
      },
      { signal },
    )
  }
  panda.addEventListener(
    'click',
    () => {
      glanceUntil = performance.now() + 1950
      wake()
    },
    { signal },
  )
  motion.addEventListener('change', wake, { signal })
  document.addEventListener('visibilitychange', wake, { signal })
  visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      wake()
    },
    { rootMargin: '-80px 0px 0px' },
  )
  boundsObserver = new ResizeObserver(resize)
  resize()
  draw(performance.now(), true)
  boundsObserver.observe(stage)
  visibilityObserver.observe(stage)
  return {
    zoomTo,
    setDark(value) {
      before = blend
      dark = Number(value)
      switchTime = performance.now()
      wake()
    },
  }
}
