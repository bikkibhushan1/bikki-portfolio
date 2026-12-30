import * as T from 'three'
import { batch, box, cyl, group, material, painted, shadow, solid, xyz } from './geometry.js'
import { plant, books, cube, cup, pencils, clock } from './props.js'
import { makeComputer } from './computer.js'
import { makePanda } from './panda.js'
import { pinPapers } from './papers.js'

const angle = Math.atan(0.5)
const top = 2.15
const cream = 0xf6f3e9

function cabinet(parent, x, z, yaw, w, d, h, drawers) {
  const unit = group(parent, x, 0, z)
  unit.rotation.y = yaw
  box(unit, 0x8c8793, 0, 0.065, 0, w - 0.11, 0.12, d - 0.13)
  box(unit, 0xd6d5d7, 0, h / 2 + 0.045, 0, w, h - 0.09, d, 0.04)
  let y = h - 0.062
  for (const height of drawers) {
    y -= height
    box(unit, 0xf3f1ed, 0, y + height / 2, d / 2, w - 0.076, height - 0.023, 0.073, 0.023)
    box(unit, 0x979499, 0, y + height - 0.115, d / 2 + 0.036, 0.43, 0.067, 0.032, 0.013)
    box(
      unit,
      material(0xcecacf, 0.43, 0.6),
      0,
      y + height - 0.096,
      d / 2 + 0.06,
      0.43,
      0.037,
      0.061,
      0.012,
    )
  }
  shadow(unit, 0, 0.014, 0, w * 1.87, d * 1.86, 0.35)
  shadow(unit, 0, 0.017, 0, w * 1.47, d * 1.45, 0.44)
}

function desktop(parent) {
  // A single beveled L-shaped work surface, with an eased inside corner.
  const outline = new T.Shape()
  outline.moveTo(0, 2.38)
  outline.lineTo(5.44, -0.34)
  outline.lineTo(4.56, -2.22)
  outline.quadraticCurveTo(4.45, -2.44, 4.23, -2.37)
  outline.lineTo(0.4, -0.896)
  outline.quadraticCurveTo(0, -0.776, -0.4, -0.896)
  outline.lineTo(-4.23, -2.37)
  outline.quadraticCurveTo(-4.45, -2.32, -4.56, -2.22)
  outline.lineTo(-5.44, -0.34)
  outline.closePath()
  const geometry = new T.ExtrudeGeometry(outline, {
    depth: 0.115,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 4,
  })
  solid(parent, geometry, cream, 0, top - 0.15, 0).rotation.x = -Math.PI / 2
  cabinet(parent, 3.68, 0.91, -angle, 1.71, 1.75, top - 0.185, [0.41, 0.41, 0.93])
  cabinet(parent, -3.67, 1, angle, 1.31, 1.64, 1.39, [0.385, 0.385, 0.415])
  box(parent, 0xaaa8b1, -4.69, 0.995, 0.86, 0.104, 1.98, 1.96).rotation.y = angle
  // Wall brackets under the writing surface.
  for (const side of [-1, 1]) {
    box(parent, 0x92929a, 2.52 * side, 1.89, -1.04, 5.61, 0.19, 0.16).rotation.y = -side * angle
  }
}

function felt() {
  const map = painted(1024, 900, (c, w, h) => {
    const data = c.createImageData(w, h)
    for (let i = 0; i < w * h; i++) {
      const x = (i % w) / w,
        y = Math.floor(i / w) / h
      const k =
        195 +
        23 * (Math.random() - 0.5) -
        30 * Math.exp(-x * 10) -
        62 * y * y -
        32 * Math.exp(-Math.abs(y - 0.6) * 20) -
        14 * (i % 2)
      data.data.set([k + 2, k + 2, k + 8, 255], i * 4)
    }
    c.putImageData(data, 0, 0)
  })
  return new T.MeshStandardMaterial({ map, roughness: 1 })
}

export function makeStudio(scene, artwork) {
  const room = group(scene)
  const furniture = group(room)
  const fabric = felt()
  const walls = [-1, 1].map((side) => {
    const wall = group(furniture, 0, 0, -2.48)
    wall.rotation.y = -side * angle
    const finish = side < 0 ? fabric.clone() : fabric
    if (side < 0) {
      finish.map = fabric.map.clone()
      finish.map.repeat.x = -1
      finish.map.offset.x = 1
    }
    box(wall, finish, side * 3.2, 2.625, -0.075, 6.45, 5.25, 0.15, 0.044)
    box(wall, 0x9d9ca7, side * 6.401, 2.625, -0.077, 0.076, 5.24, 0.166, 0.035)
    shadow(wall, 3.1 * side, 0.01, 0, 8, 0.53, 0.19)
    return wall
  })
  desktop(furniture)
  // A small framed cork pinboard on the right partition.
  const board = group(walls[1], 4.19, 3.98, 0.06)
  box(board, 0x4d4140, 0, 0, 0, 4.1, 2.17, 0.115, 0.046)
  const cork = painted(920, 480, (c, w, h) => {
    c.fillStyle = '#c99063'
    c.fillRect(0, 0, w, h)
    for (let n = 0; n < 57000; n++) {
      c.fillStyle = n % 2 ? '#7c412338' : '#ffd09a66'
      c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 4, 1 + Math.random() * 2)
    }
  })
  box(board, new T.MeshStandardMaterial({ map: cork }), 0, 0, 0.05, 3.95, 2.02, 0.04, 0.012)
  batch(furniture)

  const papers = pinPapers(walls, board, artwork)
  const desk = group(room, 0, top, 0)
  function put(obj, x, z, yaw = 0, y = 0) {
    xyz(desk, obj, x, y, z)
    obj.rotation.y = yaw
    return obj
  }
  const computer = makeComputer()
  put(computer.object, 0.84, -0.39, -0.46)
  put(plant('cactus'), -4.53, 0.73, 0.12)
  put(plant('jade'), -3.66, 1.39, 0.17)
  put(books(), -2.52, 0.34, 0.31)
  put(cube(), -2.72, 0.31, -0.2, 0.38)
  put(pencils(), -1.82, -0.67, 0.1)
  put(plant('tree'), 4.52, 0.68, -0.26)
  put(cup(), 2.03, 0.72, -0.16)
  const flipClock = put(clock(), 3.03, -0.155, -0.32)
  // Notebook, elastic and pencil.
  const pad = group(desk, 3.36, 0.01, 1.03)
  pad.rotation.y = -0.25
  box(pad, 0x323e58, 0, 0.039, 0, 1.01, 0.067, 0.71, 0.03)
  box(pad, 0xfff4dc, 0, 0.069, 0.006, 0.98, 0.055, 0.675)
  box(pad, 0x468bd2, 0, 0.1, 0, 1.01, 0.018, 0.71)
  box(pad, 0x25385b, 0.34, 0.112, 0, 0.05, 0.009, 0.72)
  const pen = group(pad, -0.067, 0.144, 0.071)
  pen.rotation.z = Math.PI / 2
  pen.rotation.x = 0.3
  cyl(pen, 0xf4ad1e, 0, 0, 0, 0.03, 0.79)
  cyl(pen, 0xe49774, 0, -0.419, 0, 0.031, 0.07)
  cyl(pen, 0xffdda3, 0, 0.445, 0, 0.003, 0.096, 0.029)
  shadow(pad, 0, 0.001, 0, 1.56, 1.15, 0.29)
  batch(pad)
  const panda = makePanda(room)
  addDeskOcclusion(room)
  shadow(room, 0, 0.001, 0.15, 15.9, 8, 0.16)
  shadow(room, -0.65, 0.004, 1.8, 4.2, 3, 0.2)
  return {
    papers,
    head: panda.neck,
    update(t, dt, look) {
      panda.update(t, dt, look)
      computer.update(t)
      flipClock.userData.tick()
    },
  }
}

// Approximate bounced-light occlusion for the two fixed dividers, underside
// of the desk and cabinets. No extra render passes or screen-space blur.
function addDeskOcclusion(root) {
  function shade(shader) {
    shader.vertexShader =
      'varying vec3 roomPoint;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        '#include <project_vertex>\n roomPoint = (modelMatrix * vec4(transformed, 1.)).xyz;',
      )
    shader.fragmentShader =
      'varying vec3 roomPoint;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 p = roomPoint;
        float back = p.z + 2.48 - abs(p.x)*0.5;
        float front = 0.74 + abs(p.x)*0.37 - p.z;
        float nearWall = exp(-3. * abs(back));
        float under = smoothstep(0., .17, 1.99-p.y) * smoothstep(-.6, 1.4, front);
        float nearTop = exp(-6. * abs(2.14-p.y));
        float nearFloor = exp(-2.9 * max(0., p.y));
        float ao = 1. - .46*under - .25*nearFloor;
        ao *= 1. - .28 * nearWall * (nearTop + under);
        ao *= 1. - .14 * exp(-1.7 * abs(p.x)) * nearWall;
        ao *= 1. - .11 * nearTop * exp(-.87 * front * front);
        outgoingLight *= mix(vec3(1.),vec3(.945,.954,1.)*ao, .89);
        #include <opaque_fragment>
      `,
      )
  }
  root.traverse((o) => {
    if (o.material?.isMeshStandardMaterial) o.material.onBeforeCompile = shade
  })
}
