import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { batch, material, painted, shadow, solid } from './geometry.js'

const tau = 2 * Math.PI
const v = (x, y, z) => new THREE.Vector3(x, y, z)
const box = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 1, r)
const oval = (x, y, z) => new THREE.SphereGeometry(1, 12, 8).scale(x, y, z)
const lathe = (points) =>
  new THREE.LatheGeometry(
    points.map((p) => new THREE.Vector2(...p)),
    32,
  )
const tube = (points, radius) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, radius, 8)

function paint(parts, geometry, color) {
  parts.push([geometry, color])
  return geometry
}

function assemble(name, parts, width, depth = width, roughness = 0.58) {
  const group = new THREE.Group()
  group.name = name
  for (const [g, color] of parts) solid(group, g, material(color, roughness), 0, 0, 0)
  batch(group)
  shadow(group, 0, 0.003, 0, width, depth, 0.62)
  return group
}

function pot(parts, color, radius, height, lip) {
  const profile = lip
    ? [
        [0, 0],
        [0.63, 0],
        [0.69, 0.03],
        [0.86, 0.73],
        [0.97, 0.74],
        [1, 0.78],
        [1, 0.96],
      ]
    : [
        [0, 0],
        [0.63, 0],
        [0.81, 0.05],
        [0.92, 0.18],
        [0.97, 0.32],
        [1, 0.96],
      ]
  profile.push([0.98, 1], [0.89, 1], [0.86, 0.96], [0.85, 0.7])
  paint(parts, lathe(profile), color).scale(radius, height, radius)
  paint(
    parts,
    new THREE.CylinderGeometry(0.854 * radius, 0.85 * radius, 0.06, 32),
    '#4a332a',
  ).translate(0, height * 0.89 - 0.03, 0)
  for (let i = 0; i < 12; i++) {
    const r = radius * (0.58 + 0.15 * Math.sin(i * 3))
    paint(
      parts,
      new THREE.IcosahedronGeometry(0.017 + 0.005 * Math.cos(i)),
      i % 3 ? '#715046' : '#cb9472',
    ).translate(r * Math.cos(i * 2.4), height * 0.89, r * Math.sin(i * 2.4))
  }
}

function cactus(parts) {
  pot(parts, '#d96736', 0.287, 0.385, true)
  const body = new THREE.SphereGeometry(1, 60, 20)
  const p = body.attributes.position
  for (let i = 0; i < p.count; i++) {
    const angle = Math.atan2(p.getZ(i), p.getX(i))
    const radius = 0.215 + 0.017 * Math.cos(10 * angle)
    p.setXYZ(i, p.getX(i) * radius, p.getY(i) * 0.27, p.getZ(i) * radius)
  }
  body.computeVertexNormals()
  paint(parts, body, '#38965b').translate(0, 0.595, 0)
  for (let rib = 0; rib < 10; rib++) {
    for (let i = 0; i < 5; i++) {
      const angle = -0.66 + i * 0.43 + (rib % 2) * 0.1
      paint(parts, new THREE.ConeGeometry(0.013, 0.039, 5), '#ebde91')
        .rotateZ(angle - Math.PI / 2)
        .translate(0.243 * Math.cos(angle), 0.595 + 0.28 * Math.sin(angle), 0)
        .rotateY((rib * tau) / 10)
    }
  }
  for (let i = 0; i < 8; i++) {
    paint(parts, oval(0.036, 0.022, 0.056), i % 2 ? '#ff5a87' : '#d91b66')
      .rotateX(-0.5)
      .translate(0, 0, 0.04)
      .rotateY((i * tau) / 8)
      .translate(-0.07, 0.88, 0.027)
  }
  paint(parts, oval(0.034, 0.033, 0.034), '#ffb323').translate(-0.07, 0.9, 0.027)
}

function leaf(parts, color, length, width, thickness) {
  // Each leaf starts at the origin and grows along +Y, bending out toward +Z.
  const g = new THREE.SphereGeometry(1, 12, 8)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = (1 + p.getY(i)) / 2
    const x = p.getX(i)
    const curl = length * (0.2 * t * t + 0.07 * x * x)
    p.setXYZ(i, width * x * (1.25 - t * t), length * t, thickness * p.getZ(i) + curl)
  }
  g.computeVertexNormals()
  return paint(parts, g, color)
}

function jade(parts) {
  pot(parts, '#77cec2', 0.232, 0.255, false)
  const rings = [
    [10, 0.315, 1.06, '#227d65'],
    [8, 0.276, 0.72, '#2f9e70'],
    [6, 0.266, 0.41, '#6abb77'],
    [4, 0.286, 0.1, '#98cd77'],
  ]
  rings.forEach(([count, length, tilt, color], ring) => {
    for (let i = 0; i < count; i++) {
      leaf(parts, color, length, 0.081 - ring * 0.009, 0.048)
        .rotateX(tilt)
        .rotateY((i * tau) / count + ring)
        .translate(0, 0.233 + 0.006 * ring, 0)
    }
  })
}

function tree(parts) {
  pot(parts, '#ffedcb', 0.268, 0.384, false)
  const palette = ['#24835a', '#79b949', '#146c50', '#49a459']
  for (const [x, height, z] of [
    [-0.28, 0.81, 0.12],
    [0.03, 0.965, -0.19],
    [0.28, 0.78, 0.095],
  ]) {
    const base = v(0, 0.32, 0)
    const end = v(x, height, z)
    const stem = new THREE.LineCurve3(base, end)
    paint(parts, new THREE.TubeGeometry(stem, 1, 0.014, 7), '#637036')
    for (let i = 0; i < 8; i++) {
      const point = stem.getPoint(0.34 + i * 0.093)
      leaf(parts, palette[i % 4], 0.357 - i * 0.017, 0.103, 0.017)
        .rotateX(1.34 - i * 0.156)
        .rotateY(i * 2.4 + height * 16)
        .translate(point.x, point.y, point.z)
    }
  }
}

export function plant(kind) {
  const parts = []
  const grow = { jade, cactus, tree }
  grow[kind](parts)
  return assemble(kind, parts, kind === 'jade' ? 0.63 : 0.77)
}

export function cup() {
  const parts = []
  const glaze = '#d1ed44'
  paint(
    parts,
    lathe([
      [0, 0],
      [0.148, 0],
      [0.18, 0.012],
      [0.208, 0.044],
      [0.217, 0.09],
      [0.225, 0.485],
      [0.219, 0.498],
      [0.206, 0.498],
      [0.2, 0.487],
      [0.193, 0.33],
    ]),
    glaze,
  )
  paint(
    parts,
    tube(
      [
        v(0.19, 0.381, 0),
        v(0.329, 0.377, 0),
        v(0.38, 0.266, 0),
        v(0.328, 0.163, 0),
        v(0.19, 0.138, 0),
      ],
      0.035,
    ),
    glaze,
  )
  paint(parts, new THREE.CylinderGeometry(0.201, 0.196, 0.05, 36), '#432113').translate(0, 0.416, 0)
  paint(parts, new THREE.TorusGeometry(0.19, 0.007, 6, 36), '#9d5c30')
    .rotateX(Math.PI / 2)
    .translate(0, 0.442, 0)
  const ink = '#201d24'
  for (const x of [-0.052, 0.052])
    paint(parts, oval(0.014, 0.032, 0.009), ink).translate(x, 0.292, 0.215)
  const smile = [
    v(-0.093, 0.236, 0.201),
    v(-0.06, 0.186, 0.212),
    v(0, 0.164, 0.221),
    v(0.06, 0.186, 0.212),
    v(0.093, 0.236, 0.201),
  ]
  paint(parts, tube(smile, 0.011), ink)
  for (const point of [smile[0], smile[4]])
    paint(parts, oval(0.011, 0.011, 0.011), ink).translate(...point)
  return assemble('Coffee', parts, 0.73, 0.73, 0.28)
}

export function pencils() {
  const parts = []
  paint(
    parts,
    lathe([
      [0, 0],
      [0.16, 0],
      [0.183, 0.022],
      [0.189, 0.457],
      [0.182, 0.468],
      [0.163, 0.468],
      [0.16, 0.448],
      [0.156, 0.08],
      [0, 0.08],
    ]),
    '#3565cd',
  )
  const colors = ['#ffb730', '#ef4d31', '#72cabc', '#fddd4b', '#252d54', '#ff8936']
  colors.forEach((color, i) => {
    const apex = 0.835 + 0.056 * Math.sin(i * 2)
    const angle = (i * tau) / colors.length
    const pencil = []
    paint(pencil, new THREE.CylinderGeometry(0.026, 0.026, apex - 0.085, 6), color).translate(
      0,
      (apex - 0.085) / 2,
      0,
    )
    if (i === 1 || i === 4) {
      paint(pencil, new THREE.CylinderGeometry(0.027, 0.027, 0.049, 12), '#c6c4bd').translate(
        0,
        apex - 0.061,
        0,
      )
      paint(pencil, new THREE.CylinderGeometry(0.024, 0.024, 0.037, 12), '#ff898c').translate(
        0,
        apex - 0.018,
        0,
      )
    } else {
      paint(pencil, new THREE.CylinderGeometry(0.008, 0.026, 0.06, 6), '#ffd395').translate(
        0,
        apex - 0.055,
        0,
      )
      paint(pencil, new THREE.ConeGeometry(0.008, 0.026, 6), '#20222c').translate(
        0,
        apex - 0.013,
        0,
      )
    }
    for (const [g, tint] of pencil) {
      paint(
        parts,
        g
          .rotateX(0.18 + 0.09 * Math.cos(3 * i))
          .translate(0, 0.008, 0.018)
          .rotateY(angle),
        tint,
      )
    }
  })
  return assemble('Pencils', parts, 0.62)
}

export function cube() {
  const parts = []
  const colors = ['#fc4733', '#ffd12b', '#2cc36e', '#317cfe', '#f9f7ec', '#ff872c']
  // A legal scramble, in front, right, back, left, top order. The underside stays on the desk.
  const faces = ['122100220', '554224444', '553553530', '130130100', '203443443']
  const topTwist = 0.095
  for (let row = 0; row < 3; row++) {
    const twist = row === 2 ? topTwist : 0
    const y = 0.0655 + row * 0.132
    paint(parts, box(0.393, 0.131, 0.393, 0.013), '#151320')
      .rotateY(twist)
      .translate(0, y, 0)
    for (let face = 0; face < 4; face++) {
      for (let col = 0; col < 3; col++) {
        paint(parts, box(0.114, 0.114, 0.014, 0.007), colors[faces[face][row * 3 + col]])
          .translate((col - 1) * 0.13, y, 0.195)
          .rotateY((face * Math.PI) / 2 + twist)
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    paint(parts, box(0.114, 0.014, 0.114, 0.007), colors[faces[4][i]])
      .translate(((i % 3) - 1) * 0.13, 0.391, (Math.floor(i / 3) - 1) * 0.13)
      .rotateY(topTwist)
  }
  return assemble('Puzzle cube', parts, 0.72)
}

export function books() {
  const parts = []
  const titles = [
    ['TypeScript', '#234b99', 1.1, 0.7, 0.14, -0.035],
    ['JAVA', '#f14a2b', 1.02, 0.67, 0.105, 0.065],
    ['ROBOTICS', '#ffbc32', 0.98, 0.64, 0.135, -0.115],
  ]
  // One shared atlas keeps the three printed spines on a single material.
  const map = painted(768, 288, (ctx) => {
    ctx.textBaseline = 'middle'
    titles.forEach(([title], i) => {
      const center = i * 96 + 48
      ctx.fillStyle = i === 2 ? '#221d2e' : '#fffde7'
      ctx.font = 'bold 60px sans-serif'
      ctx.fillText(title, 42, center, 560)
      ctx.fillRect(648, center - 25, 5, 50)
      ctx.font = 'bold 36px sans-serif'
      ctx.fillText('0' + (i + 1), 676, center)
    })
  })
  const labels = []
  let y = 0
  titles.forEach(([, color, width, depth, height, angle], i) => {
    const volume = []
    for (const dy of [0.009, height - 0.009]) {
      paint(volume, box(width, 0.018, depth, 0.007), color).translate(0, y + dy, 0)
    }
    paint(volume, box(width, height, 0.054, 0.021), color).translate(
      0,
      y + height / 2,
      depth / 2 - 0.022,
    )
    paint(volume, box(width - 0.032, height - 0.034, depth - 0.038, 0.004), '#ffeac7').translate(
      0,
      y + height / 2,
      0,
    )
    if (i === 2) {
      for (const x of [-0.235, 0, 0.235]) {
        paint(
          volume,
          new THREE.CylinderGeometry(0.114, 0.114, 0.003, 32),
          x < 0 ? '#e64d23' : x ? '#2d559e' : '#25202d',
        ).translate(x, y + height, 0)
      }
    }
    for (const [g, tint] of volume) paint(parts, g.rotateY(angle), tint)
    const label = new THREE.PlaneGeometry(width * 0.95, height * 0.89)
    const uv = label.attributes.uv
    for (let j = 0; j < uv.count; j++) uv.setY(j, (uv.getY(j) + 2 - i) / 3)
    labels.push(label.translate(0, y + height / 2, depth / 2 + 0.006).rotateY(angle))
    y += height
  })
  const group = assemble('Reference books', parts, 1.85, 1.18)
  const text = new THREE.Mesh(
    mergeGeometries(labels),
    new THREE.MeshStandardMaterial({ map, transparent: true, depthWrite: false }),
  )
  text.receiveShadow = true
  group.add(text)
  return group
}

export function clock() {
  const parts = []
  const color = '#ff5727'
  paint(parts, new RoundedBoxGeometry(0.84, 0.398, 0.294, 3, 0.069), color).translate(0, 0.221, 0)
  paint(parts, new RoundedBoxGeometry(0.765, 0.322, 0.08, 2, 0.038), '#292429').translate(
    0,
    0.221,
    0.117,
  )
  for (const x of [-0.283, 0.283]) {
    paint(parts, box(0.119, 0.044, 0.175, 0.017), '#352b2c').translate(x, 0.022, 0)
  }
  paint(parts, box(0.185, 0.03, 0.067, 0.013), '#dfa13d').translate(0.215, 0.42, -0.014)
  const group = assemble('Local time', parts, 1.31, 0.56, 0.35)
  const map = painted(640, 240, (ctx) => {
    ctx.fillStyle = '#18161a'
    ctx.fillRect(0, 0, 640, 240)
    ctx.font = 'bold 216px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#fff6db'
    ctx.fillRect(311, 80, 18, 18)
    ctx.fillRect(311, 144, 18, 18)
  })
  const ctx = map.image.getContext('2d')
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(0.709, 0.266),
    new THREE.MeshBasicMaterial({ map }),
  )
  face.position.set(0, 0.221, 0.159)
  group.add(face)
  let lastMinute
  group.userData.tick = () => {
    const minute = Math.floor(Date.now() / 60000)
    if (minute === lastMinute) return
    lastMinute = minute
    const date = new Date()
    const time = [date.getHours(), date.getMinutes()]
      .map((n) => String(n).padStart(2, '0'))
      .join('')
    for (const [i, x] of [78, 228, 412, 562].entries()) {
      ctx.fillStyle = '#363337'
      ctx.fillRect(x - 71, 4, 142, 116)
      ctx.fillStyle = '#29272b'
      ctx.fillRect(x - 71, 120, 142, 116)
      ctx.fillStyle = '#fff6db'
      ctx.fillText(time[i], x, 130)
    }
    ctx.fillStyle = '#171418'
    ctx.fillRect(0, 117, 640, 6)
    map.needsUpdate = true
  }
  group.userData.tick()
  return group
}
