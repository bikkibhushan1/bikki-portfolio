import { sections, initials } from '../profile.js'
import * as T from 'three'
import { batch, box, cyl, group, material, oval, painted, shadow, solid } from './geometry.js'

const ink = '#1a1b26'
function print({ id, label, data }, artwork, aspect) {
  return painted(640, Math.round(640 * aspect), (c, w, h) => {
    function fill(color, x = 0, y = 0, width = w, height = h) {
      c.fillStyle = color
      c.fillRect(x, y, width, height)
    }
    function type(text, y, size, font = '800 ' + size + 'px "DM Sans Variable"', color = ink) {
      c.fillStyle = color
      c.font = font
      c.textAlign = 'center'
      c.fillText(text, 320, y, 590)
    }
    function path(d, thickness = 15, color = ink, inside) {
      const shape = new Path2D(d)
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.strokeStyle = color
      c.lineWidth = thickness
      if (inside) {
        c.fillStyle = inside
        c.fill(shape)
      }
      c.stroke(shape)
    }
    function writing(text, y, size) {
      type(text, y, size, '700 ' + size + 'px Kalam')
    }
    if (id === 'about') {
      fill('#fffaf0')
      c.drawImage(artwork, 24, 24, 592, 592)
      writing(label, h - 39, 123)
    } else if (id === 'experience') {
      fill('#fffef7')
      const [first, second] = label.toUpperCase().split(' ')
      type(first, 188, 150)
      type(second, 298, 94)
      path('M51 343 Q314 316 575 337', 21, '#ff592e')
      data.slice(0, 2).forEach((job, index) => {
        const y = 395 + 141 * index
        fill(index ? '#5851ac' : '#e33721', 48, y, 99, 99)
        c.textAlign = 'center'
        c.fillStyle = '#fff'
        c.font = '800 58px "DM Sans Variable"'
        c.fillText(initials(job.organization), 98, y + 70, 89)
        c.textAlign = 'left'
        c.fillStyle = ink
        c.font = '800 42px "DM Sans Variable"'
        c.fillText(job.organization, 171, y + 35, 417)
        fill('#83818c', 172, y + 56, 405, 14)
        fill('#b0aca8', 172, y + 85, index ? 257 : 332, 14)
      })
    } else if (id === 'skills') {
      fill('#91daff')
      path('M208 125 L101 223 L211 305 M416 114 L531 201 L422 298 M356 77 L271 335', 29)
      writing(label, h - 100, 188)
      path('M135 ' + (h - 66) + ' q170 -30 365 -28', 12)
    } else if (id === 'projects') {
      fill('#ffe471')
      path('M117 213 L117 140 L280 140 L329 200 L520 200 L520 411 L117 411 Z', 19, ink, '#ff9a3a')
      path('M116 412 L63 232 L485 232 L520 411 Z', 19, ink, '#fff9e9')
      path('M246 278 l-59 45 68 38 M360 273 l68 39 -61 47 M315 262 l-21 110', 14)
      writing(label, h - 110, 148)
    } else if (id === 'education') {
      fill('#fefcf4')
      for (let i = 0; i < 12; i++) fill('#86a8cb69', 0, 26 + i * 69, 640, 4)
      fill('#f5898188', 51, 0, 4, h)
      path('M185 252 L196 370 Q323 436 446 361 L454 242', 16, ink, '#6e79e2')
      path('M88 232 L307 128 L554 211 L317 313 Z', 17, ink, '#9b9fff')
      path('M320 222 L505 258 L509 388 l-23 45 53 -1 -29 -47', 13)
      writing(label, h - 110, 132)
      path('M117 ' + (h - 72) + ' q170 -30 406 -20', 12, '#f2582d')
    } else if (id === 'contact') {
      fill('#f8aec6')
      path('M113 150 L530 150 L530 380 L113 380 Z', 18, ink, '#fffdf1')
      path('M124 365 L308 227 L519 367 M115 154 L321 298 L526 151', 16)
      path('M319 327 C161 224 309 185 320 247 C359 174 469 237 319 327', 11, ink, '#ff5427')
      writing(label, h - 85, 154)
    }
    const shade = c.createLinearGradient(0, 0, 40, h)
    shade.addColorStop(0, '#43353b16')
    shade.addColorStop(0.09, '#43353b06')
    shade.addColorStop(0.88, '#43353b00')
    shade.addColorStop(1, '#846c7212')
    fill(shade)
  })
}

function attach(paper, h, pin) {
  const upper = h / 2
  if (!pin) {
    const tape = box(paper, 0xefd4a1, 0, upper, 0.016, 0.59, 0.145, 0.009, 0)
    tape.rotation.z = 0.063
    tape.material = new T.MeshStandardMaterial({
      color: 0xf8dfa9,
      transparent: true,
      opacity: 0.84,
      depthWrite: false,
    })
    return
  }
  const peg = group(paper, 0, upper - 0.1, 0.01)
  const enamel = material(pin, 0.29)
  cyl(peg, enamel, 0, 0, 0.03, 0.056, 0.06).rotation.x = Math.PI / 2
  oval(peg, enamel, 0, 0.008, 0.083, 0.067, 0.067, 0.056)
  shadow(peg, 0.024, -0.04, 0.001, 0.19, 0.19, 0.46, true)
  batch(peg)
}

export function pinPapers([left], board, artwork) {
  const notes = new Map()
  function pin(section, parent, x, y, w, h, rotation, tack) {
    const origin = group(parent, x, y, parent === left ? 0.032 : 0.111)
    origin.rotation.z = rotation
    shadow(origin, 0.012, -0.08, -0.018, w * 1.57, h * 1.38, 0.4, true)
    const paper = group(origin)
    const plane = new T.PlaneGeometry(w, h, 12, 16)
    // Slightly curled free corners catch the light.
    const coords = plane.attributes.position
    for (let i = 0; i < coords.count; i++) {
      const bottom = 0.5 - coords.getY(i) / h
      const edge = Math.pow(coords.getX(i) / w + 0.5, 3)
      coords.setZ(i, 0.017 * bottom + 0.109 * edge * Math.pow(bottom, 6))
    }
    plane.computeVertexNormals()
    const map = print(section, artwork, h / w)
    const sheet = solid(
      paper,
      plane,
      new T.MeshStandardMaterial({ map, side: T.DoubleSide }),
      0,
      0,
      0,
    )
    attach(paper, h, tack)
    notes.set(section.id, { paper, sheet, w, h })
  }
  for (const section of sections) {
    const wall = section.id === 'about' || section.id === 'experience' || section.id === 'skills'
    pin(section, wall ? left : board, ...section.paper)
  }
  return notes
}
