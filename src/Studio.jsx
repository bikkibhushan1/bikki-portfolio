import { useEffect, useRef, useState } from 'react'
import { ArrowDown } from 'lucide-react'
import { byId, links, sections } from './profile.js'
import { SocialIcon } from './SocialIcon.jsx'
import positions from './images/positions.json'

const hintTarget = byId.has('experience') ? 'experience' : sections[0]?.id

// These percentages come from the projected corners in the static renders.
function stillStyle(id, hint = false) {
  const [x, y, width, height] = positions[id]
  if (hint) return { left: x + 0.15 * width + '%', top: y - height / 2 + '%' }
  return { left: x + '%', top: y + '%', width: width + '%', height: height + '%' }
}

function Desk({ dark, active, open }) {
  const stage = useRef(null)
  const controller = useRef(null)
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const lifetime = new AbortController()
    const { signal } = lifetime
    function fallback() {
      if (signal.aborted) return
      lifetime.abort()
      controller.current = null
      stage.current.classList.remove('moving')
      stage.current
        .querySelectorAll('[data-note], .note-hint')
        .forEach((el) => el.removeAttribute('style'))
      const hasArtwork =
        sections.length === Object.keys(positions).length &&
        sections.every(({ id }) => positions[id])
      setStatus(hasArtwork ? 'still' : 'fallback')
    }
    import('./desk/scene.js')
      .then((module) => !signal.aborted && module.startDesk(stage.current, signal, fallback))
      .then((scene) => {
        if (!scene || signal.aborted) return
        controller.current = scene
        setStatus('ready')
      })
      .catch(fallback)
    return () => {
      lifetime.abort()
      controller.current = null
    }
  }, [])

  useEffect(() => controller.current?.setDark(dark), [dark, status])
  useEffect(() => controller.current?.zoomTo(active), [active, status])

  return (
    <div ref={stage} className={'stage ' + status} data-zoomed={Boolean(active)}>
      <canvas aria-hidden="true" />
      {status === 'loading' && (
        <div className="loader" role="status">
          <img src="/panda.svg" alt="" width="48" height="44" />
          <span>Setting up the desk…</span>
        </div>
      )}
      <div className="paper-targets" role="group" aria-label="Desk notes">
        {sections.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            aria-label={label}
            aria-haspopup="dialog"
            data-note={id}
            style={status === 'still' ? stillStyle(id) : undefined}
            onClick={(e) => open(id, e.currentTarget)}
          >
            {status === 'fallback' && label}
          </button>
        ))}
        <div
          className="note-hint"
          data-target={hintTarget}
          aria-hidden="true"
          style={status === 'still' ? stillStyle(hintTarget, true) : undefined}
        >
          <span className="click-word">Click</span>
          <span className="tap-word">Tap</span> the notes!
          <svg
            viewBox="0 0 91 63"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2.3"
          >
            <path d="M87 4C26-1 48 46 65 29C80 13 26 1 7 57M4 40L6 59L23 50" />
          </svg>
        </div>
      </div>
      <button type="button" className="greet" aria-label="Say hello to the panda" />
    </div>
  )
}

export function Studio({ dark, active, open }) {
  return (
    <section id="studio" aria-label="Interactive desk">
      <Desk dark={dark} active={active} open={open} />
      <nav className="shortcuts" aria-label="Section shortcuts">
        {sections.map(({ id, label }) => (
          <button
            type="button"
            key={id}
            onClick={(e) => open(id, e.currentTarget)}
            aria-haspopup="dialog"
          >
            {label}
          </button>
        ))}
      </nav>
      {!!links.length && (
        <nav className="socials" aria-label="Professional profiles">
          {links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              aria-label={link.label}
              target="_blank"
              rel="noopener noreferrer"
            >
              <SocialIcon label={link.label} />
            </a>
          ))}
        </nav>
      )}
      <div className="divider">
        <a className="circle" href="#portfolio" aria-label="Explore portfolio">
          <ArrowDown aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
