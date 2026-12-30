import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

const { lerp } = T.MathUtils

export function lighting(scene, renderer, papers) {
  const room = new RoomEnvironment()
  const pmrem = new T.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(room, 0.04)
  scene.environment = environment.texture
  room.dispose()
  pmrem.dispose()

  const key = new T.DirectionalLight(0xfff6e8, 1.62)
  key.position.set(-4.5, 10, 6)
  key.target.position.set(0, 2, 0)
  key.castShadow = true
  const size = innerWidth < 720 ? 1024 : 2048
  key.shadow.mapSize.set(size, size)
  key.shadow.radius = size / 192
  key.shadow.bias = -0.00015
  key.shadow.normalBias = 0.011
  Object.assign(key.shadow.camera, { left: -7, right: 7, bottom: -6, top: 6, near: 0.2, far: 23 })
  key.shadow.camera.updateProjectionMatrix()
  const fill = new T.DirectionalLight(0xd9e4ff, 0.66)
  fill.position.set(5, 6, -2)
  const sky = new T.HemisphereLight(0xf5f6ff, 0xffdfd2, 0.45)
  // Keep the same light rig in both modes so a pull doesn't recompile the scene.
  const screen = new T.PointLight(0x54ffcf, 0, 3.25)
  screen.position.set(0.23, 3.45, 1.05)
  const rim = new T.PointLight(0xff9865, 0, 7.4)
  rim.position.set(1.28, 5.14, 2.48)
  const edge = new T.PointLight(0x677bff, 0, 6.8)
  edge.position.set(-3.9, 4.5, 2.65)
  scene.add(key, key.target, fill, sky, screen, rim, edge)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true

  // Let the prints reflect enough light to read their labels after dark.
  for (const { sheet } of papers.values()) {
    sheet.material.emissiveMap = sheet.material.map
    sheet.material.emissive.set(0xfff6ff)
  }
  const lights = [key, fill, sky]
  const day = lights.map((light) => light.color.clone())
  const night = [0xabbaff, 0xa28bff, 0x8b8fe9].map((value) => new T.Color(value))
  const ground = sky.groundColor.clone()
  const nightGround = new T.Color(0x603872)
  function set(mix) {
    lights.forEach((light, i) => light.color.lerpColors(day[i], night[i], mix))
    sky.groundColor.lerpColors(ground, nightGround, mix)
    scene.environmentIntensity = lerp(0.29, 0.055, mix)
    key.intensity = lerp(1.62, 0.77, mix)
    fill.intensity = lerp(0.66, 0.95, mix)
    sky.intensity = lerp(0.45, 0.265, mix)
    edge.intensity = 3.4 * mix
    screen.intensity = 1.7 * mix
    rim.intensity = 8.4 * mix
    for (const { sheet } of papers.values()) sheet.material.emissiveIntensity = 0.072 + mix * 0.32
  }
  return {
    set,
    dispose() {
      key.shadow.dispose()
      environment.dispose()
    },
  }
}
