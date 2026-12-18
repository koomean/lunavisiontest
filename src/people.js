import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Coordinates are local to the feet. Both figures face +Z. Only the neck,
// shoulder and phone are independent so each rigid part needs few draw calls.
export function makePerson(role) {
  const guide = role === 'researcher'
  const ink = 0x172037, hair = guide ? 0x382735 : 0x1c2542
  const lock = guide ? 0x493141 : 0x253151
  const skin = guide ? 0xffc498 : 0xf4af7e
  const ear = guide ? 0xed936d : 0xe98960
  const navy = guide ? 0x334563 : 0x1f345b
  const jacket = guide ? 0xfafcff : 0x265be6
  const trim = guide ? 0xdbe9f2 : 0x173fa9
  const white = 0xfafcff, teal = 0x008e8c, mint = 0x65debf
  const accent = guide ? teal : 0x3363da
  const clay = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 })
  const gloss = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35 })
  const parts = new Map()
  function pivot(parent, name, x, y, z) {
    const target = new THREE.Group()
    target.name = name
    target.position.set(x, y, z)
    if (parent) parent.add(target)
    parts.set(target, new Map())
    return target
  }
  const group = pivot(null, role, 0, 0, 0)
  const head = pivot(group, 'neck', 0, 1.255, 0)
  const arm = pivot(group, 'shoulder', -0.237, 1.09, 0)
  let phone = null

  // Bake tint and transform into geometry before batching by finish.
  function part(target, geometry, color, at, rotation, finish = clay) {
    if (rotation) geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rotation)))
    geometry.translate(...at)
    geometry.deleteAttribute('uv')
    const count = geometry.attributes.position.count
    const tint = new THREE.Color(color)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3)
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    if (!geometry.index) geometry.setIndex(Array.from({ length: count }, (_, i) => i))
    const finishes = parts.get(target)
    if (!finishes.has(finish)) finishes.set(finish, [])
    finishes.get(finish).push(geometry)
  }
  function oval(target, color, at, radii, rotation, finish) {
    const n = Math.max(...radii) > 0.13 ? 24 : 12
    part(target, new THREE.SphereGeometry(1, n, n * 2 / 3).scale(...radii), color, at, rotation, finish)
  }
  function box(target, color, at, size, radius, rotation, finish) {
    const geometry = new RoundedBoxGeometry(...size, radius > 0.03 ? 2 : 1, radius)
    part(target, geometry, color, at, rotation, finish)
  }
  function stroke(target, color, start, end, radius) {
    const a = new THREE.Vector3(...start), b = new THREE.Vector3(...end)
    const geometry = new THREE.CapsuleGeometry(radius, a.distanceTo(b), 3, 10)
    const axis = b.clone().sub(a).normalize()
    geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), axis))
    part(target, geometry, color, a.lerp(b, 0.5).toArray())
  }
  function profile(target, color, outline, depth = 1) {
    const points = outline.map(([radius, y]) => new THREE.Vector2(radius, y))
    part(target, new THREE.LatheGeometry(points, 32).scale(1, 1, depth), color, [0, 0, 0])
  }

  // Jeans, cuffs, low sneakers with a coloured inset and raised laces.
  for (const side of [-1, 1]) {
    const x = 0.135 * side
    const yaw = side * 0.1
    stroke(group, navy, [x, 0.224, -0.01], [side * 0.109, 0.626, 0], 0.105)
    box(group, guide ? 0x455b77 : 0x314d7c, [x, 0.221, 0], [0.212, 0.076, 0.22], 0.036)
    box(group, 0xdce5f4, [x, 0.042, 0.045], [0.232, 0.084, 0.381], 0.042, [0, yaw, 0])
    box(group, white, [x, 0.109, 0.045], [0.228, 0.142, 0.381], 0.071, [0, yaw, 0])
    box(group, accent, [x + side * 0.107, 0.121, 0.018], [0.022, 0.045, 0.1], 0.01, [-0.38, yaw, 0])
    for (const z of [0.102, 0.144]) {
      stroke(group, 0xc8d3e4, [x - 0.053, 0.18, z], [x + 0.053, 0.18, z], 0.01)
    }
  }
  oval(group, navy, [0, 0.612, 0], [0.224, 0.128, 0.153])
  profile(group, jacket, [
    [0, 0.607], [0.203, 0.607], [0.238, 0.625], [0.255, 0.673],
    [0.247, 0.94], [0.264, 1.067], [0.25, 1.123], [0.208, 1.166],
    [0.128, 1.202], [0.083, 1.206], [0, 1.206]
  ], 0.76)
  stroke(group, skin, [0, 1.18, 0], [0, 1.36, 0], 0.106)
  oval(group, guide ? mint : white, [0, 1.129, 0.116], [0.122, 0.072, 0.091])
  box(group, guide ? mint : white, [0, 0.886, 0.173], [0.135, 0.506, 0.068], 0.02)
  for (const s of [-1, 1]) {
    box(group, guide ? 0xe2ecf6 : 0x4a80fc, [s * 0.111, 1.104, 0.162],
      [0.099, 0.165, 0.045], 0.018, [-0.26, 0.3 * s, -0.45 * s])
    stroke(group, trim, [s * 0.139, 0.765, 0.161], [s * 0.201, 0.854, 0.115], 0.013)
    if (guide) {
      stroke(group, teal, [s * 0.099, 1.199, 0.095], [s * 0.1, 1.146, 0.202], 0.014)
      stroke(group, teal, [s * 0.1, 1.146, 0.202], [s * 0.081, 1.077, 0.223], 0.014)
      stroke(group, teal, [s * 0.081, 1.077, 0.223], [0, 0.908, 0.219], 0.014)
    }
  }
  if (guide) {
    box(group, teal, [0, 0.858, 0.226], [0.17, 0.124, 0.026], 0.013)
    box(group, white, [0, 0.85, 0.239], [0.152, 0.091, 0.01], 0.005)
    oval(group, mint, [-0.043, 0.85, 0.245], [0.023, 0.027, 0.006])
    for (const y of [0.86, 0.84]) box(group, navy, [0.029, y, 0.245], [0.059, 0.008, 0.006], 0.003)
  }

  // Squared-off round cheeks and a short chin give the face a sculpted outline.
  profile(head, skin, [
    [0, 0.014], [0.099, 0.023], [0.197, 0.056], [0.274, 0.114],
    [0.317, 0.18], [0.337, 0.252], [0.341, 0.343], [0.336, 0.427],
    [0.314, 0.509], [0.265, 0.569], [0.192, 0.618], [0.105, 0.648], [0, 0.655]
  ], 0.92)
  for (const s of [-1, 1]) {
    oval(head, skin, [s * 0.334, 0.255, -0.002], [0.056, 0.076, 0.049])
    oval(head, ear, [s * 0.352, 0.254, 0.027], [0.022, 0.04, 0.019])
    oval(head, 0xef8f75, [s * 0.202, 0.209, 0.235], [0.045, 0.021, 0.01], [0, 0.64 * s, 0])
    oval(head, 0x241f31, [s * 0.129, 0.302, 0.285], [0.033, 0.049, 0.019], [0, s * 0.37, 0], gloss)
    oval(head, white, [s * 0.128 - 0.009, 0.319, 0.302], [0.009, 0.011, 0.006])
    stroke(head, hair, [s * 0.092, 0.412, 0.3], [s * 0.154, 0.406, 0.275], 0.013)
    if (guide) {
      oval(head, white, [s * 0.354, 0.209, 0.036], [0.019, 0.019, 0.019], null, gloss)
    } else {
      part(head, new THREE.TorusGeometry(0.107, 0.0135, 7, 32), ink,
        [s * 0.135, 0.301, 0.316], [0, s * 0.35, 0], gloss)
      stroke(head, ink, [s * 0.236, 0.326, 0.284], [s * 0.332, 0.326, 0.146], 0.012)
      stroke(head, ink, [s * 0.332, 0.326, 0.146], [s * 0.35, 0.323, -0.012], 0.012)
    }
  }
  if (!guide) stroke(head, ink, [-0.038, 0.321, 0.35], [0.038, 0.321, 0.35], 0.012)
  oval(head, skin, [0, 0.243, 0.31], [0.035, 0.032, 0.033])
  const smile = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.06, 0.171, 0.285),
    new THREE.Vector3(0, 0.119, 0.283),
    new THREE.Vector3(0.06, 0.171, 0.285)
  )
  part(head, new THREE.TubeGeometry(smile, 12, 0.009, 6, false), 0x8c4939, [0, 0, 0])

  // The cap rolls into the scalp, with a short fringe at the front and a
  // lower edge around the nape. Its last ring is inset below the skin.
  const cap = new THREE.SphereGeometry(1, 36, 16, 0, Math.PI * 2, 0, 2)
  const positions = cap.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const phi = (i % 37) / 36 * Math.PI * 2
    const front = Math.sin(phi)
    const ring = Math.floor(i / 37)
    const t = ring / 16
    const theta = (1.88 - 0.775 * front + (guide ? 0.1 : 0)) * t
    const r = Math.sin(theta) * (ring === 16 ? 0.68 : ring === 15 ? 0.96 : 1)
    positions.setXYZ(i, -Math.cos(phi) * 0.369 * r, 0.331 + 0.369 * Math.cos(theta), front * 0.35 * r - 0.016)
  }
  cap.computeVertexNormals()
  part(head, cap, hair, [0, 0, 0])
  oval(head, lock, [-0.118, 0.543, 0.207], [0.231, 0.112, 0.127], [-0.07, -0.33, 0.458])
  oval(head, hair, [0.171, 0.527, 0.175], [0.193, 0.099, 0.134], [0, 0.417, -0.55])
  for (const s of [-1, 1]) {
    oval(head, hair, [s * 0.308, 0.405, 0.092], [0.045, 0.116, 0.059], [0.25, 0, s * 0.153])
  }
  if (guide) {
    oval(head, teal, [0, 0.577, -0.231], [0.154, 0.117, 0.15])
    oval(head, hair, [0, 0.683, -0.256], [0.182, 0.169, 0.182])
    oval(head, lock, [0.071, 0.675, -0.311], [0.119, 0.153, 0.122], [0.35, 0.1, -0.25])
  }
  head.rotation.x = -0.082

  // Relaxed left arm, or a clipboard at the researcher's waist.
  stroke(group, jacket, [0.231, 1.09, 0], [0.311, 0.842, 0.021], 0.097)
  const wrist = guide ? [0.321, 0.748, 0.221] : [0.316, 0.655, 0.08]
  stroke(group, jacket, [0.311, 0.846, 0.02], wrist, 0.086)
  if (guide) {
    box(group, 0x2b4d67, [0.279, 0.723, 0.304], [0.33, 0.422, 0.039], 0.019, [-0.16, 0.23, -0.12])
    box(group, white, [0.284, 0.726, 0.325], [0.287, 0.375, 0.012], 0.006, [-0.16, 0.23, -0.12])
    box(group, 0x87a8bb, [0.305, 0.906, 0.298], [0.13, 0.056, 0.024], 0.012, [-0.16, 0.23, -0.12])
    for (let i = 0; i < 3; i++) {
      box(group, 0xa4bcce, [0.301 - 0.006 * i, 0.822 - 0.043 * i, 0.32 + 0.007 * i],
        [0.19, 0.012, 0.008], 0.004, [-0.16, 0.23, -0.12])
    }
    oval(group, skin, [0.431, 0.706, 0.256], [0.062, 0.08, 0.073])
    stroke(group, skin, [0.43, 0.732, 0.302], [0.37, 0.748, 0.329], 0.027)
  } else {
    part(group, new THREE.CylinderGeometry(0.087, 0.076, 0.06, 16), trim, [0.316, 0.609, 0.094], [-0.303, 0, 0])
    oval(group, skin, [0.318, 0.572, 0.097], [0.066, 0.098, 0.075])
    oval(group, skin, [0.288, 0.598, 0.153], [0.047, 0.057, 0.029], [-0.22, 0, 0])
  }

  // Right shoulder remains a separate animation pivot.
  if (guide) {
    stroke(arm, jacket, [0, 0, 0], [-0.078, -0.232, 0.028], 0.096)
    stroke(arm, jacket, [-0.078, -0.232, 0.028], [-0.125, -0.36, 0.204], 0.084)
    oval(arm, skin, [-0.119, -0.407, 0.288], [0.069, 0.064, 0.101], [0.43, 0.19, 0])
    oval(arm, skin, [-0.074, -0.38, 0.273], [0.042, 0.051, 0.042])
  } else {
    stroke(arm, jacket, [0, 0, 0], [-0.063, -0.203, 0.188], 0.099)
    stroke(arm, jacket, [-0.063, -0.203, 0.188], [-0.048, -0.047, 0.417], 0.088)
    part(arm, new THREE.CylinderGeometry(0.076, 0.089, 0.059, 16), trim, [-0.045, -0.021, 0.456], [0.972, 0, -0.064])
    oval(arm, skin, [-0.041, -0.016, 0.531], [0.075, 0.096, 0.078], [-0.07, 0.12, -0.1])
    stroke(arm, skin, [-0.061, 0.004, 0.495], [0.021, 0.019, 0.51], 0.024)
    for (let i = 0; i < 3; i++) {
      stroke(arm, skin, [-0.052, 0.017 - i * 0.036, 0.58], [0.009 - i * 0.003, 0.023 - i * 0.036, 0.599], 0.019)
    }
    phone = pivot(arm, 'iPhone', 0.037, 0.08, 0.56)
    box(phone, 0x101929, [0, 0, 0], [0.182, 0.351, 0.041], 0.02, null, gloss)
    box(phone, 0x273449, [0, 0, 0.019], [0.173, 0.339, 0.009], 0.004)
    box(phone, 0x82b2ff, [0, 0, -0.021], [0.163, 0.329, 0.005], 0.002, null, gloss)
    box(phone, ink, [0, 0.145, -0.024], [0.056, 0.013, 0.004], 0.002)
    box(phone, 0x3e4c63, [-0.027, 0.111, 0.03], [0.102, 0.108, 0.02], 0.009)
    for (const [x, y] of [[-0.052, 0.134], [-0.052, 0.087], [-0.007, 0.11]]) {
      oval(phone, 0x080f23, [x, y, 0.041], [0.021, 0.021, 0.008], null, gloss)
      oval(phone, 0x4374bc, [x - 0.005, y + 0.005, 0.048], [0.007, 0.007, 0.002], null, gloss)
    }
    oval(phone, 0xffefcd, [-0.007, 0.143, 0.042], [0.009, 0.009, 0.004])
  }

  for (const [target, finishes] of parts) {
    for (const [finish, geometries] of finishes) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries), finish)
      mesh.castShadow = mesh.receiveShadow = true
      target.add(mesh)
    }
  }
  return { group, head, arm, phone }
}
