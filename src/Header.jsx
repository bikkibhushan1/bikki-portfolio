import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { byId, profile, sections } from './profile.js'
import { Lamp } from './Lamp.jsx'

export function Header({ dark, toggle, open }) {
  const [menu, showMenu] = useState(false)
  const [compact, setCompact] = useState(window.scrollY > 32)
  const popup = useRef(null)
  const trigger = useRef(null)

  useEffect(() => {
    const scroll = () => setCompact(window.scrollY > 32)
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])

  useEffect(() => {
    if (!menu) return
    function dismiss(event) {
      if (!popup.current.contains(event.target)) showMenu(false)
    }
    function escape(event) {
      if (event.key === 'Escape') {
        showMenu(false)
        trigger.current.focus({ preventScroll: true })
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])

  return (
    <header className={'topbar' + (compact ? ' compact' : '')}>
      <a className="brand" href="#studio" aria-label={profile.name + ', back to desk'}>
        <img src={profile.portrait || '/panda.svg'} alt="" width="54" height="48" />
        <span>
          {profile.name}
          <small>{profile.role}</small>
        </span>
      </a>
      <Lamp dark={dark} toggle={toggle} />
      <div className="actions">
        {byId.has('contact') && (
          <button
            type="button"
            className="talk"
            onClick={(e) => open('contact', e.currentTarget)}
            aria-haspopup="dialog"
          >
            Let’s talk <ArrowUpRight aria-hidden="true" />
          </button>
        )}
        <div className="navigation" ref={popup}>
          <button
            ref={trigger}
            type="button"
            className="circle menu-toggle"
            aria-label="Portfolio menu"
            aria-expanded={menu}
            aria-controls="quick-links"
            onClick={() => showMenu(!menu)}
          >
            <span />
            <span />
          </button>
          <nav id="quick-links" aria-label="Portfolio sections" hidden={!menu}>
            {sections.map(({ id, number, label }) => (
              <button
                type="button"
                key={id}
                aria-haspopup="dialog"
                onClick={() => {
                  showMenu(false)
                  open(id, trigger.current)
                }}
              >
                <span className="number" aria-hidden="true">
                  {number}
                </span>
                {label}
                <ArrowUpRight />
              </button>
            ))}
            <a href="#portfolio" onClick={() => showMenu(false)}>
              Scroll to portfolio <ArrowDown />
            </a>
          </nav>
        </div>
      </div>
    </header>
  )
}
