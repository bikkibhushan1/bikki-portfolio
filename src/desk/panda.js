import * as T from 'three'
import { batch, box, cyl, group, material, oval, shadow, tube } from './geometry.js'

const fur = 0x191921,
  suit = 0x2c2d3a,
  snow = 0xfffaf1
const orange = material(0xff541d, 0.45),
  chrome = material(0xadaeb4, 0.24, 0.88)
const vinyl = material(0xfc5219, 0.54),
  rubber = material(0x222229, 0.55)

function chair(parent) {
  const base = group(parent)
  for (let i = 0; i < 5; i++) {
    const leg = group(base)
    leg.rotation.y = (i * Math.PI * 2) / 5 + 0.42
    tube(
      leg,
      chrome,
      [
        [0, 0.49, 0],
        [0, 0.45, 0.49],
        [0, 0.34, 1.08],
        [0, 0.32, 1.15],
      ],
      0.058,
    )
    cyl(leg, chrome, 0, 0.27, 1.15, 0.048, 0.19)
    const wheel = group(leg, 0, 0.125, 1.15)
    wheel.rotation.y = i * 0.8
    for (const s of [-1, 1]) {
      cyl(wheel, rubber, 0.053 * s, 0, 0, 0.119, 0.095).rotation.z = Math.PI / 2
      cyl(wheel, chrome, 0.105 * s, 0, 0, 0.042, 0.02).rotation.z = Math.PI / 2
    }
    shadow(leg, 0, 0.012, 1.15, 0.54, 0.56, 0.38)
  }
  cyl(base, rubber, 0, 0.64, 0, 0.128, 0.55)
  cyl(base, chrome, 0, 0.96, 0, 0.09, 0.33)
  box(base, rubber, 0, 1.08, 0, 0.69, 0.16, 0.7, 0.07)
  box(base, vinyl, 0, 1.26, -0.05, 1.97, 0.32, 1.8, 0.15, 5)
  box(base, 0xcc3c0f, 0, 1.14, -0.02, 1.85, 0.11, 1.71, 0.054)
  const back = group(base, 0, 1.28, 0.72)
  back.rotation.x = 0.135
  box(back, vinyl, 0, 0.55, 0, 1.98, 1.18, 0.32, 0.155, 6)
  box(back, vinyl, 0, 1.42, 0, 1.97, 0.57, 0.315, 0.15, 6)
  for (const s of [-1, 1]) {
    tube(
      back,
      chrome,
      [
        [0.84 * s, 0, 0],
        [0.977 * s, 0.12, 0],
        [0.99 * s, 0.86, 0],
        [0.97 * s, 1.5, 0],
        [0.87 * s, 1.64, 0],
      ],
      0.038,
    )
    tube(
      base,
      chrome,
      [
        [0.86 * s, 1.17, -0.33],
        [1.03 * s, 1.25, -0.39],
        [1.06 * s, 1.86, -0.4],
        [1.05 * s, 1.97, -0.33],
        [1.05 * s, 1.97, 0.55],
        [0.97 * s, 1.98, 0.78],
      ],
      0.05,
    )
    box(base, vinyl, 1.055 * s, 2.015, 0.09, 0.175, 0.117, 1.06, 0.055)
  }
  batch(base)
}

function headphones(p) {
  const band = []
  for (let n = 0; n <= 28; n++) {
    const a = (Math.PI * n) / 28
    band.push([Math.cos(a) * 0.969, Math.sin(a) * 0.94, -0.04])
  }
  tube(p, rubber, band, 0.075)
  tube(
    p,
    orange,
    band.map(([x, y, z]) => [x * 1.04, y * 1.055, z]),
    0.06,
  )
  for (const s of [-1, 1]) {
    const ear = group(p, s * 0.94, -0.015, -0.06)
    ear.rotation.z = -s * 0.12
    const disk = (color, x, r, length) =>
      (cyl(ear, color, s * x, 0, 0, r, length).rotation.z = Math.PI / 2)
    oval(ear, rubber, 0, 0, 0, 0.165, 0.42, 0.383)
    disk(0x141419, 0.12, 0.365, 0.11)
    disk(orange, 0.19, 0.356, 0.12)
    oval(ear, orange, s * 0.24, 0, 0, 0.07, 0.343, 0.343)
    disk(0x942f17, 0.303, 0.212, 0.01)
    disk(orange, 0.317, 0.198, 0.022)
    box(ear, orange, s * 0.15, 0.335, 0.012, 0.084, 0.35, 0.117, 0.035)
    for (let i = -1; i <= 1; i++)
      box(ear, 0xffd6ad, s * 0.332, 0, i * 0.052, 0.016, i === 0 ? 0.166 : 0.088, 0.022, 0.008)
  }
}

function pandaHead(p) {
  const neck = group(p, 0, 3.25, -0.32)
  const skull = group(neck)
  oval(skull, snow, 0, 0, 0, 0.961, 0.842, 0.832)
  const eyes = group(neck)
  for (const s of [-1, 1]) {
    oval(skull, fur, s * 0.66, 0.61, 0.094, 0.319, 0.335, 0.258)
    const patch = group(skull, s * 0.4, 0.016, -0.724)
    patch.rotation.y = -s * 0.42
    patch.rotation.z = s * 0.56
    oval(patch, fur, 0, 0, 0, 0.205, 0.278, 0.065)
    const eye = group(eyes, s * 0.375, 0.07, -0.79)
    oval(eye, 0x0e0d18, 0, 0, 0, 0.095, 0.106, 0.046)
    oval(eye, 0xffffff, -0.026, 0.034, -0.045, 0.029, 0.029, 0.014)
  }
  oval(skull, 0xfff5e8, 0, -0.156, -0.78, 0.27, 0.16, 0.115)
  oval(skull, fur, 0, -0.102, -0.884, 0.097, 0.061, 0.045)
  tube(
    skull,
    fur,
    [
      [-0.089, -0.196, -0.88],
      [0, -0.22, -0.888],
      [0.089, -0.196, -0.88],
    ],
    0.015,
  )
  headphones(skull)
  batch(skull)
  return { neck, eyes }
}

export function makePanda(parent) {
  const seat = group(parent, -1.003, 0, 1.945)
  seat.rotation.y = -0.76
  chair(seat)
  const body = group(seat)
  // Tucked feet, a generously padded sweatshirt and a folded hood.
  for (const s of [-1, 1]) {
    oval(body, fur, s * 0.48, 1.52, -0.57, 0.34, 0.27, 0.69)
    oval(body, fur, s * 0.48, 1.13, -1.07, 0.262, 0.57, 0.27)
    oval(body, fur, s * 0.48, 0.71, -1.18, 0.27, 0.238, 0.367)
  }
  oval(body, suit, 0, 2.03, -0.07, 0.834, 0.98, 0.741).rotation.x = -0.21
  oval(body, 0x252634, 0, 2.6, 0.13, 0.9, 0.56, 0.65).rotation.x = -0.22
  tube(
    body,
    0x3b3d49,
    [
      [-0.78, 2.44, 0.28],
      [-0.38, 2.48, 0.55],
      [0.18, 2.47, 0.586],
      [0.73, 2.44, 0.39],
    ],
    0.077,
  )
  for (const s of [-1, 1]) {
    tube(
      body,
      suit,
      [
        [s * 0.55, 2.53, -0.14],
        [s * 0.79, 2.38, -0.29],
        [s * 0.898, 2.18, -0.63],
        [s * 0.806, 2.277, -0.94],
        [s * 0.67, 2.36, -1.18],
      ],
      0.268,
    )
    oval(body, suit, s * 0.79, 2.33, -0.365, 0.297, 0.344, 0.303)
    oval(body, 0x222330, s * 0.666, 2.365, -1.195, 0.24, 0.245, 0.164)
    tube(
      body,
      0xeeebe6,
      [
        [s * 0.8, 2.67, -0.24],
        [s * 1.053, 2.44, -0.37],
        [s * 1.158, 2.21, -0.65],
        [s * 1.04, 2.29, -1],
        [s * 0.88, 2.4, -1.15],
      ],
      0.018,
    )
  }
  // Piping across the hood and cuffs follows the bend in each sleeve.
  tube(
    body,
    0x8b8893,
    [
      [-0.85, 2.68, 0.33],
      [-0.58, 2.71, 0.61],
      [0, 2.76, 0.772],
      [0.55, 2.71, 0.633],
      [0.846, 2.63, 0.35],
    ],
    0.014,
  )
  batch(body)
  const paws = [-1, 1].map((s) => oval(seat, fur, s * 0.595, 2.39, -1.41, 0.217, 0.146, 0.252))
  const { neck, eyes } = pandaHead(seat)
  let attention = 0
  function update(time, dt, look) {
    attention = T.MathUtils.damp(attention, look ? 1 : 0, 5, dt)
    neck.rotation.y = -0.12 - 0.056 * Math.sin(time * 0.88) - 1.63 * attention
    neck.rotation.z = -0.055 - 0.042 * Math.sin(time * 1.42) - 0.125 * attention
    neck.rotation.x = -0.095 + 0.026 * Math.sin(time * 2.8) + 0.27 * attention
    neck.position.y = 3.25 + 0.018 * Math.sin(time * 2.8) + 0.095 * attention
    body.scale.y = 1 + 0.0055 * Math.sin(time * 2.8)
    eyes.scale.y = 1 - 0.97 * Math.pow(Math.max(Math.cos(time * 1.6), 0), 180)
    paws.forEach((paw, i) => {
      paw.position.y = 2.393 + (1 - attention) * (0.028 + 0.044 * Math.sin(time * 13 + i * 3))
    })
  }
  return { neck, update }
}
