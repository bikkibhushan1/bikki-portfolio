import { profile } from '../profile.js'
import * as T from 'three'
import { batch, box as block, painted, tube } from './geometry.js'

// A pixel face behind a curved, slightly reflective phosphor tube.
function displayTexture() {
  return painted(512, 512, (ctx) => {
    const tube = ctx.createRadialGradient(260, 245, 10, 260, 245, 330)
    tube.addColorStop(0, '#123931')
    tube.addColorStop(0.8, '#071f20')
    tube.addColorStop(1, '#060c12')
    ctx.fillStyle = tube
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = '#8fffc2'
    ctx.shadowColor = '#4eff95'
    ctx.shadowBlur = 20
    ctx.font = 'bold 20px monospace'
    ctx.fillText(profile.name.split(' ')[0].toUpperCase() + ' OS  1.0', 44, 62)
    ctx.fillText('> hello world', 44, 462)
    // Both eyes and the two sides of the smile mirror around the centre.
    for (const d of [-1, 1]) {
      for (let i = -2; i <= 2; i++)
        ctx.fillRect(246 + d * (120 + i * 19), 158 + Math.abs(i) * 21, 21, 37)
      ctx.fillRect(246 + d * 55, 267, 23, 37)
      ctx.fillRect(246 + d * 35, 297, 23, 27)
    }
    ctx.fillRect(209, 320, 94, 25)
    ctx.shadowBlur = 0
    ctx.fillStyle = '#0007'
    for (let y = 0; y < 512; y += 4) ctx.fillRect(0, y, 512, 1)
    const gloss = ctx.createLinearGradient(0, 0, 134, 340)
    gloss.addColorStop(0, '#c8eeff45')
    gloss.addColorStop(0.47, '#ddffff0e')
    gloss.addColorStop(0.48, '#ddffff00')
    ctx.fillStyle = gloss
    ctx.fillRect(0, 0, 512, 512)
  })
}

function sideDecals() {
  return painted(256, 256, (ctx) => {
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(86, 117, 66, 0, 2 * Math.PI)
    ctx.fillStyle = '#ffca29'
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 15
    ctx.stroke()
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = ctx.fillStyle = '#1b192a'
    ctx.stroke()
    ctx.beginPath()
    ctx.ellipse(72, 90, 7, 15, -0.25, 0, 2 * Math.PI)
    ctx.ellipse(103, 84, 7, 15, -0.25, 0, 2 * Math.PI)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(83, 117, 37, 0.09, 2.64)
    ctx.lineWidth = 8
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(187, 66)
    for (const [x, y] of [
      [238, 82],
      [187, 139],
      [229, 139],
      [119, 243],
      [153, 166],
      [114, 165],
    ])
      ctx.lineTo(x, y)
    ctx.closePath()
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = 18
    ctx.stroke()
    ctx.fillStyle = '#7855ff'
    ctx.fill()
    ctx.strokeStyle = '#201946'
    ctx.lineWidth = 5
    ctx.stroke()
  })
}

export function makeComputer() {
  const object = new T.Group()
  object.name = 'Desktop'
  const ivory = 0xeee9d9,
    cream = 0xfffae8,
    gray = 0xb5b2a8,
    seam = 0x696762
  const graphite = 0x282733,
    orange = 0xff4b15

  function box(color, x, y, z, w, h, d, round = 0.01, tilt = 0) {
    const piece = block(object, color, x, y, z, w, h, d, round, round > 0.04 ? 4 : 1)
    piece.rotation.x = tilt
    return piece
  }

  // System unit, floppy drive, vents and CRT pedestal.
  box(seam, 0, 0.032, 0, 1.71, 0.062, 1.16, 0.025)
  box(ivory, 0, 0.208, 0, 1.85, 0.346, 1.3, 0.055)
  box(gray, 0.414, 0.226, 0.65, 0.796, 0.17, 0.03, 0.015)
  box(graphite, 0.4, 0.247, 0.668, 0.662, 0.04, 0.015)
  box(cream, 0.712, 0.172, 0.679, 0.121, 0.041, 0.039)
  box(orange, -0.755, 0.21, 0.66, 0.134, 0.134, 0.078, 0.022)
  for (let i = 0; i < 10; i++) box(seam, -0.562 + i * 0.051, 0.207, 0.649, 0.023, 0.137, 0.012)
  box(gray, 0, 0.411, -0.025, 1.39, 0.135, 0.92, 0.055)

  // Deep shell, front moulding, inset screen surround and right-hand controls.
  box(ivory, 0, 1.158, -0.15, 1.824, 1.44, 0.938, 0.118)
  box(gray, 0, 1.158, 0.314, 1.8, 1.395, 0.094, 0.04)
  box(cream, 0, 1.158, 0.473, 1.85, 1.465, 0.325, 0.121)
  // Compress the bezel along its depth to keep the large corner fillets.
  box(gray, -0.083, 1.177, 0.612, 1.478, 1.236, 0.34, 0.151).scale.z = 0.24
  box(graphite, -0.083, 1.177, 0.633, 1.417, 1.175, 0.34, 0.145).scale.z = 0.2
  for (let i = 0; i < 12; i++) box(seam, 0.912, 1.61, -0.43 + i * 0.05, 0.012, 0.27, 0.023)
  for (let i = 0; i < 4; i++) box(gray, 0.747, 0.976 + i * 0.05, 0.635, 0.102, 0.022, 0.012)
  box(gray, 0.747, 0.75, 0.638, 0.151, 0.161, 0.031)
  box(orange, 0.747, 0.75, 0.665, 0.118, 0.117, 0.056, 0.02)
  for (const [i, c] of [0x6249ee, 0x2181ed, 0xfeca32, orange].entries()) {
    box(c, 0.747, 1.68 - i * 0.035, 0.638, 0.13, 0.034, 0.011)
  }
  const decals = new T.Mesh(
    new T.PlaneGeometry(0.654, 0.654),
    new T.MeshBasicMaterial({ map: sideDecals(), alphaTest: 0.5 }),
  )
  decals.position.set(0.915, 1.039, -0.115)
  decals.rotation.y = Math.PI / 2
  object.add(decals)

  const glass = new T.PlaneGeometry(1.374, 1.13, 32, 32)
  const position = glass.attributes.position
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i)
    const corner = Math.max(0, Math.abs(y) - 0.396)
    const width = 0.518 + Math.sqrt(Math.max(0, 0.169 ** 2 - corner ** 2))
    position.setXYZ(
      i,
      (x * width) / 0.687,
      y,
      0.052 * (1 - (x / 0.687) ** 2) * (1 - (y / 0.565) ** 2),
    )
  }
  const screen = new T.Mesh(
    glass,
    new T.MeshBasicMaterial({ map: displayTexture(), toneMapped: false }),
  )
  screen.position.set(-0.083, 1.177, 0.671)
  object.add(screen)
  const cursor = new T.Mesh(
    new T.PlaneGeometry(0.043, 0.05),
    new T.MeshBasicMaterial({ color: 0x90ffbd, toneMapped: false }),
  )
  cursor.position.set(-0.197, 0.741, 0.697)
  object.add(cursor)
  const led = new T.Mesh(new T.SphereGeometry(0.025, 10, 6), cursor.material)
  led.position.set(0.749, 0.892, 0.637)
  object.add(led)

  // Sloped mechanical keyboard. Row values are widths in key units.
  box(ivory, 0, 0.071, 1.07, 1.47, 0.096, 0.52, 0.035, 0.09)
  box(seam, 0, 0.115, 1.07, 1.41, 0.012, 0.456, 0.006, 0.09)
  const singles = (n) => Array(n).fill(1)
  const rows = [
    [...singles(13), 2],
    [1.5, ...singles(12), 1.5],
    [2, ...singles(11), 2],
    [2.5, ...singles(10), 2.5],
    [1.5, 1.5, 1, 7, 1, 1.5, 1.5],
  ]
  rows.forEach((row, r) => {
    let x = -0.69
    row.forEach((units, k) => {
      const w = 0.092 * units
      const accent = (r === 0 && k === 0) || (r === 2 && k === row.length - 1)
      const color = accent ? orange : units > 1 && units < 7 ? gray : cream
      box(
        color,
        x + w / 2,
        0.146 - (r - 2) * 0.008,
        0.89 + r * 0.09,
        w - 0.009,
        0.059,
        0.079,
        0.014,
        0.09,
      )
      x += w
    })
  })
  tube(
    object,
    seam,
    [
      [-0.36, 0.063, 0.85],
      [-0.38, 0.023, 0.76],
      [-0.56, 0.029, 0.718],
      [-0.64, 0.114, 0.62],
    ],
    0.013,
  )
  tube(
    object,
    seam,
    [
      [1.04, 0.065, 0.94],
      [1.047, 0.024, 0.75],
      [1.195, 0.018, 0.44],
      [1.03, 0.027, -0.06],
      [1.008, 0.028, -0.49],
      [0.798, 0.134, -0.63],
      [0.685, 0.179, -0.58],
    ],
    0.013,
  )
  box(gray, 1.04, 0.05, 1.08, 0.238, 0.09, 0.34, 0.045)
  box(cream, 1.04, 0.087, 1.129, 0.239, 0.123, 0.254, 0.059)
  for (const x of [0.979, 1.101]) box(ivory, x, 0.093, 0.98, 0.111, 0.092, 0.15, 0.03, -0.128)
  box(graphite, 1.04, 0.13, 0.99, 0.028, 0.045, 0.072, 0.013)

  // Bake all the keys, housing and other opaque parts into a single draw call.
  batch(object)

  const shadow = new T.MeshBasicMaterial({
    map: painted(128, 128, (ctx) => {
      ctx.shadowBlur = 11
      ctx.shadowColor = '#261b1d'
      ctx.fillStyle = '#261b1d'
      ctx.fillRect(14, 14, 100, 100)
    }),
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  })
  for (const [x, y, z, w, d] of [
    [0, 0.004, 0, 2.29, 1.575],
    [0, 0.382, 0, 1.825, 1.22],
    [0, 0.004, 1.07, 1.81, 0.678],
    [1.04, 0.004, 1.08, 0.302, 0.408],
  ]) {
    const plane = new T.Mesh(new T.PlaneGeometry(w, d), shadow)
    plane.rotation.x = -Math.PI / 2
    plane.position.set(x, y, z)
    object.add(plane)
  }
  return {
    object,
    update(seconds) {
      cursor.visible = seconds % 1.14 < 0.63
    },
  }
}
