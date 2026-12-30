import { useLayoutEffect, useRef } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { sections, number } from './profile.js'
import { Details } from './Portfolio.jsx'

export function Paper({ section, opener, select }) {
  const modal = useRef(null)
  const body = useRef(null)
  const count = sections.length
  const adjacent = (delta) => sections[(section.index + count + delta) % count]
  const close = () => select(null)

  useLayoutEffect(() => {
    const dialog = modal.current
    const previousScroll = window.scrollY
    dialog.showModal()
    return () => {
      dialog.close()
      opener?.focus({ preventScroll: true })
      window.scrollTo({ top: previousScroll, behavior: 'instant' })
    }
  }, [opener])

  useLayoutEffect(() => {
    body.current.scrollTop = 0
    // Arrow navigation can remove a focused link from the previous sheet.
    if (!modal.current.contains(document.activeElement)) {
      modal.current.querySelector('button').focus({ preventScroll: true })
    }
  }, [section])

  function keydown(e) {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      select(adjacent(e.key === 'ArrowRight' ? 1 : -1))
    } else if (e.key === 'Tab') {
      const items = modal.current.querySelectorAll('button, a[href], [tabindex="0"]')
      const first = items[0],
        last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  return (
    <dialog
      ref={modal}
      aria-labelledby="paper-title"
      onKeyDown={keydown}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="sheet">
        <header>
          <h2 id="paper-title" aria-live="polite">
            {section.label}
          </h2>
          <button type="button" aria-label="Close" className="circle" onClick={close}>
            <X />
          </button>
        </header>
        <div
          className="paper-body"
          tabIndex={0}
          ref={body}
          role="region"
          aria-labelledby="paper-title"
        >
          <Details section={section} />
        </div>
        <footer>
          {count > 1 && (
            <button
              type="button"
              aria-label={'Previous section, ' + adjacent(-1).label}
              onClick={() => select(adjacent(-1))}
            >
              <ArrowLeft /> Previous
            </button>
          )}
          <span className="number">
            {section.number} / {number(count)}
          </span>
          {count > 1 && (
            <button
              type="button"
              aria-label={'Next section, ' + adjacent(1).label}
              onClick={() => select(adjacent(1))}
            >
              Next <ArrowRight />
            </button>
          )}
        </footer>
      </div>
    </dialog>
  )
}
