import { useRef } from 'react'
import { Bulb } from './Bulb.jsx'

const pose = (y, angle) => 'translateY(' + y + 'px) rotate(' + angle + 'deg)'

export function Lamp({ dark, toggle }) {
  const cord = useRef(null)
  const drag = useRef(null)
  const moved = useRef(false)

  function spring(drop, angle, tap = false) {
    const node = cord.current
    node.style.transform = ''
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    node.getAnimations().forEach((animation) => animation.cancel())
    node.animate(
      [
        ...(tap ? [{ transform: pose(0, 0), offset: 0 }] : []),
        { transform: pose(drop, angle), offset: tap ? 0.17 : 0 },
        { transform: pose(-drop * 0.14, -angle * 0.55), offset: 0.48 },
        { transform: pose(drop * 0.04, angle * 0.22), offset: 0.74 },
        { transform: pose(0, 0), offset: 1 },
      ],
      { duration: 420, easing: 'ease-out' },
    )
  }

  function press(e) {
    if (!e.isPrimary || e.button !== 0 || drag.current) return
    cord.current.getAnimations().forEach((animation) => animation.cancel())
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, drop: 0, angle: 0 }
    moved.current = false
    e.currentTarget.classList.add('pulling')
  }

  function move(e) {
    const start = drag.current
    if (start?.id !== e.pointerId) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    if (Math.hypot(dx, dy) > 6) moved.current = true
    start.drop = 76 * Math.tanh(Math.max(0, dy) / 76)
    start.angle = -7 * Math.tanh(dx / 70)
    cord.current.style.transform = pose(start.drop, start.angle)
  }

  function release(e) {
    const start = drag.current
    if (start?.id !== e.pointerId) return
    const up = e.type === 'pointerup'
    if (up) move(e)
    else moved.current = true
    drag.current = null
    e.currentTarget.classList.remove('pulling')
    if (moved.current) spring(start.drop, start.angle)
    else cord.current.style.transform = ''
    const dy = e.clientY - start.y
    if (up && dy >= 26 && dy > Math.abs(e.clientX - start.x)) toggle()
  }

  function click(e) {
    // A release after a drag can still synthesize a click. Keyboard clicks have detail 0.
    if (e.detail && moved.current) return
    spring(20, -3, true)
    toggle()
  }

  return (
    <button
      type="button"
      role="switch"
      className="lamp"
      aria-checked={dark}
      aria-label="Dark mode"
      aria-describedby="lamp-help"
      onPointerDown={press}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onClick={click}
    >
      <span className="cord" ref={cord} aria-hidden="true">
        <Bulb />
      </span>
      <span className="pull-hint" aria-hidden="true">
        Pull
        <svg
          viewBox="0 0 32 34"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 2Q27 20 5 29m1-12L4 30l14-1" />
        </svg>
      </span>
      <span hidden id="lamp-help">
        Pull the bulb down, tap it or press Space to switch themes.
      </span>
    </button>
  )
}
