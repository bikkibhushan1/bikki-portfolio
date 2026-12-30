import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const xyz = (parent, obj, x, y, z) => {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}

export function group(parent, x = 0, y = 0, z = 0) {
  return xyz(parent, new T.Group(), x, y, z)
}

const palette = new Map()
export function material(color, roughness = 0.72, metalness = 0) {
  if (color.isMaterial) return color
  const key = [color, roughness, metalness].join()
  if (!palette.has(key))
    palette.set(key, new T.MeshStandardMaterial({ color, roughness, metalness }))
  return palette.get(key)
}

export function solid(parent, geo, color, x, y, z) {
  const obj = new T.Mesh(geo, material(color))
  obj.castShadow = obj.receiveShadow = true
  return xyz(parent, obj, x, y, z)
}

export const box = (p, color, x, y, z, w, h, d, r = 0.02, n = 2) =>
  solid(p, r ? new RoundedBoxGeometry(w, h, d, n, r) : new T.BoxGeometry(w, h, d), color, x, y, z)

const ball = new T.SphereGeometry(1, 32, 22)
export function oval(p, color, x, y, z, rx, ry, rz) {
  const o = solid(p, ball, color, x, y, z)
  o.scale.set(rx, ry, rz)
  return o
}

export const cyl = (p, color, x, y, z, r, h, rb = r) =>
  solid(p, new T.CylinderGeometry(r, rb, h, 32), color, x, y, z)

export function tube(p, color, points, radius, closed = false) {
  const curve = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, y, z)),
    closed,
  )
  return solid(
    p,
    new T.TubeGeometry(curve, Math.max(points.length * 4, 16), radius, 10, closed),
    color,
    0,
    0,
    0,
  )
}

// Combine rigid components by finish, preserving all local transforms and paint colors.
export function batch(root) {
  const bins = new Map()
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert()
  root.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.vertexColors ||
      !o.material.isMeshStandardMaterial ||
      o.material.map ||
      o.material.transparent
    )
      return
    const { roughness, metalness, color } = o.material
    const key = [roughness, metalness].join()
    if (!bins.has(key)) bins.set(key, { parts: [], roughness, metalness })
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    geo.deleteAttribute('uv')
    const colors = new Float32Array(geo.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) color.toArray(colors, i)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    bins.get(key).parts.push(geo)
    o.userData.batched = true
  })
  const remove = []
  root.traverse((o) => {
    if (o.userData.batched) remove.push(o)
  })
  remove.forEach((o) => o.removeFromParent())
  for (const { parts, roughness, metalness } of bins.values()) {
    const finish = new T.MeshStandardMaterial({ vertexColors: true, roughness, metalness })
    solid(root, mergeGeometries(parts), finish, 0, 0, 0)
  }
}

export function painted(width, height, paint) {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  paint(c.getContext('2d'), width, height)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

let occlusion
export function shadow(p, x, y, z, w, d, opacity, wall = false) {
  occlusion ??= painted(128, 128, (ctx) => {
    const shade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, a] of [
      [0, 1],
      [0.3, 0.8],
      [0.6, 0.32],
      [0.85, 0.05],
      [1, 0],
    ])
      shade.addColorStop(t, 'rgba(23,14,37,' + a + ')')
    ctx.fillStyle = shade
    ctx.fillRect(0, 0, 128, 128)
  })
  const mat = new T.MeshBasicMaterial({
    map: occlusion,
    transparent: true,
    depthWrite: false,
    opacity,
  })
  const plane = xyz(p, new T.Mesh(new T.PlaneGeometry(w, d), mat), x, y, z)
  if (!wall) plane.rotation.x = -Math.PI / 2
  return plane
}
