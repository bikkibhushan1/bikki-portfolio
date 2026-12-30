import { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { byId, profile } from './profile.js'
import { Header } from './Header.jsx'
import { Studio } from './Studio.jsx'
import { Paper } from './Paper.jsx'
import { Portfolio } from './Portfolio.jsx'
import './site.css'
import './portfolio.css'

const root = document.documentElement
function App() {
  const [dark, setDark] = useState(root.dataset.theme === 'dark')
  const [section, select] = useState(null)
  const opener = useRef(null)

  function toggle() {
    const next = root.dataset.theme !== 'dark'
    root.dataset.theme = next ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root)
      .getPropertyValue('--studio')
      .trim()
    setDark(next)
    try {
      localStorage.setItem('studio-theme', root.dataset.theme)
    } catch {
      /* The switch still works without persistent storage. */
    }
  }

  function open(id, button) {
    opener.current = button
    select(byId.get(id))
  }

  useEffect(() => {
    const target = document.getElementById(location.hash.slice(1))
    if (target) document.fonts.ready.then(() => target.scrollIntoView({ behavior: 'instant' }))
  }, [])

  return (
    <>
      <a className="skip" href="#portfolio">
        Skip to portfolio
      </a>
      <Header dark={dark} toggle={toggle} open={open} />
      <main>
        <h1 className="sr-only">
          {profile.name} — {profile.role}
        </h1>
        <Studio dark={dark} active={section?.id} open={open} />
        <Portfolio />
      </main>
      {section && <Paper section={section} opener={opener.current} select={select} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
