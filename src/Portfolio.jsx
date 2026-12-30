import { ArrowDownRight, ArrowUp, ArrowUpRight, Download, MapPin, Phone } from 'lucide-react'
import { profile, sections, links, initials, range, telephone } from './profile.js'
import { SocialIcon } from './SocialIcon.jsx'

function About() {
  return (
    <>
      <h3 className="name">
        {profile.name}
        <span>.</span>
      </h3>
      <div className="identity">
        {profile.role && <strong>{profile.role}</strong>}
        {profile.location && (
          <span>
            <MapPin aria-hidden="true" />
            {profile.location}
          </span>
        )}
      </div>
      <p className="bio">{profile.bio}</p>
      {profile.resume && (
        <a className="download" href={profile.resume} download>
          Download résumé <Download aria-hidden="true" />
        </a>
      )}
    </>
  )
}

function Record({ item }) {
  const title = item.organization || item.school
  const subtitle = item.role || item.degree
  const details = [range(item), item.location].filter(Boolean)
  return (
    <article className="record">
      <div className="mark" aria-hidden="true">
        {item.logo ? (
          <img src={item.logo} alt="" loading="lazy" />
        ) : (
          item.initials || initials(title)
        )}
      </div>
      <div>
        <h3>{title}</h3>
        {subtitle && <p className="subtitle">{subtitle}</p>}
        {!!details.length && <p className="meta">{details.join('  ·  ')}</p>}
      </div>
      {item.highlights?.some(Boolean) && (
        <ul>
          {item.highlights.filter(Boolean).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
    </article>
  )
}

function Project({ item }) {
  return (
    <article className="project">
      {item.image && <img src={item.image} alt={item.imageAlt || item.title} loading="lazy" />}
      <h3>{item.title}</h3>
      {item.summary && <p>{item.summary}</p>}
      {item.stack?.some(Boolean) && (
        <ul aria-label="Technologies">
          {item.stack.filter(Boolean).map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
      )}
      {item.url && (
        <a href={item.url}>
          View project <ArrowUpRight />
        </a>
      )}
      {item.repository && (
        <a href={item.repository}>
          Repository <ArrowUpRight />
        </a>
      )}
    </article>
  )
}

function Contact() {
  return (
    <div className="contact">
      {profile.email && (
        <a className="email" href={'mailto:' + profile.email}>
          {profile.email}
          <ArrowUpRight aria-hidden="true" />
        </a>
      )}
      <div className="contact-links">
        {profile.phone && (
          <a href={'tel:' + telephone}>
            <Phone aria-hidden="true" />
            {profile.phone}
          </a>
        )}
        {links.map((link) => (
          <a href={link.url} key={link.url} target="_blank" rel="noopener noreferrer">
            <SocialIcon label={link.label} />
            {link.label}
            <ArrowUpRight aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  )
}

function Content({ section: { id, data } }) {
  if (id === 'about') return <About />
  if (id === 'contact') return <Contact />
  if (id === 'skills')
    return (
      <dl className="skills">
        {data.map(({ group, items }) => (
          <div key={group}>
            <dt>{group}</dt>
            <dd>{items.filter(Boolean).join(', ')}</dd>
          </div>
        ))}
      </dl>
    )
  if (id === 'projects') return data.map((item) => <Project item={item} key={item.title} />)
  return data.map((item) => <Record key={item.organization || item.school} item={item} />)
}

export function Details({ section }) {
  return (
    <div className="details">
      <Content section={section} />
    </div>
  )
}

function Index() {
  return (
    <nav className="index" aria-label="On this page">
      {sections
        .filter((section) => section.id !== 'about')
        .map(({ number, id, label }) => (
          <a key={id} href={'#' + id}>
            <span className="number" aria-hidden="true">
              {number}
            </span>
            {label}
            <ArrowDownRight aria-hidden="true" />
          </a>
        ))}
    </nav>
  )
}

export function Portfolio() {
  return (
    <div id="portfolio" tabIndex={-1}>
      {sections.map((section) => {
        const { id, number, label } = section
        const intro = id === 'about'
        return (
          <section key={id} id={id} aria-labelledby={id + '-title'} tabIndex={-1}>
            <div>
              <h2 id={id + '-title'}>
                <span className="number" aria-hidden="true">
                  {number}
                </span>
                {label}
              </h2>
              {intro && <Details section={section} />}
            </div>
            {intro ? <Index /> : <Details section={section} />}
          </section>
        )
      })}
      <footer className="end">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <a href="#studio">
          Back to desk <ArrowUp aria-hidden="true" />
        </a>
      </footer>
    </div>
  )
}
