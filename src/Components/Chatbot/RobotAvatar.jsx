import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { damp, useBlink, useWindowPointer } from './avatarMotion'

// "Futuristic flying animated Robot - Low Poly" by Shayan, CC BY 4.0:
// https://sketchfab.com/3d-models/futuristic-flying-animated-robot-low-poly-c5b92c281dc444448e64c0607719c7a2
// The model has no skeleton, but every part is its own node, so each mood drives those nodes directly.
// Only the thruster rings ("Wave" nodes) keep the artist's own looping animation.
export const ROBOT_URL = '/futuristic_flying_animated_robot_-_low_poly.glb'

// Size and placement in the scene, so the robot fills the same space the cartoon Veni did.
const BODY_HEIGHT = 2.55
const MAX_WIDTH = 2.3
const BODY_CENTER_Y = -0.65

// How far the eyes may slide inside the visor (radians). The artist's own animation stays within ~5°.
const EYE_SHIFT_X = 0.1
const EYE_SHIFT_Y = 0.08

// Glossy white plastic needs something to reflect.
const StudioLighting = () => {
  const gl = useThree((s) => s.gl)
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    pmrem.dispose()
    return texture
  }, [gl])
  useEffect(() => () => env.dispose(), [env])
  return <primitive object={env} attach="environment" />
}

const Y_AXIS = new THREE.Vector3(0, 1, 0)
// The left hand is mirrored, so the same raise needs the opposite angle (measured, not guessed).
const LEFT_HAND_SIGN = -1
const swingQuat = new THREE.Quaternion()
const swing = (node, restQuaternion, angle) => {
  node.quaternion.copy(swingQuat.setFromAxisAngle(Y_AXIS, angle)).multiply(restQuaternion)
}

const findNode = (root, name) => root.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name)) ?? root.getObjectByName(name)

const RobotAvatar = ({ mood, reducedMotion }) => {
  const gltf = useLoader(GLTFLoader, ROBOT_URL)
  const pointer = useWindowPointer()
  const blink = useBlink()
  const rig = useRef()

  // Each canvas (floating mascot, chat header) gets its own copy; geometry and materials are shared.
  const model = useMemo(() => {
    const scene = gltf.scene.clone(true)
    // Normalise size from the body, hands and ears (the thruster rings change size while animating).
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3()
    for (const name of ['Robot', 'Ears', 'Hand origin', 'Hand origin.002']) box.expandByObject(findNode(scene, name))
    const size = box.getSize(new THREE.Vector3())
    return {
      scene,
      scale: Math.min(BODY_HEIGHT / size.y, MAX_WIDTH / size.x),
      offset: box.getCenter(new THREE.Vector3()).negate(),
    }
  }, [gltf])

  // The animated nodes live in a ref: they are changed every frame.
  const nodes = useRef(null)
  useEffect(() => {
    const { scene } = model
    const parts = {
      eyesPivot: findNode(scene, 'Empty'),
      eyes: findNode(scene, 'Eyes'),
      mouth: findNode(scene, 'Mouth'),
      ears: findNode(scene, 'Ears'),
      handRight: findNode(scene, 'Hand origin'), // screen right
      handLeft: findNode(scene, 'Hand origin.002'), // screen left
    }
    const rest = Object.fromEntries(
      Object.entries(parts).map(([k, node]) => [
        k,
        { rotation: node.rotation.clone(), quaternion: node.quaternion.clone(), scale: node.scale.clone() },
      ]),
    )
    const clip = gltf.animations[0]
    const thrusters = new THREE.AnimationClip('thrusters', clip.duration, clip.tracks.filter((t) => t.name.startsWith('Wave')))
    const mixer = new THREE.AnimationMixer(scene)
    mixer.clipAction(thrusters).play()
    nodes.current = { parts, rest, mixer }
    return () => {
      mixer.stopAllAction()
      nodes.current = null
    }
  }, [model, gltf])

  const cur = useRef({ bob: 0, tiltZ: 0, turnY: 0, nodX: 0, lookX: 0, lookY: 0, eyeOpen: 0.55, mouth: 1, handRight: 0, handLeft: 0, earWiggle: 0, thrust: 1 })
  const moodStart = useRef({ mood, at: 0 })

  useFrame((state, dt) => {
    if (!nodes.current) return
    const t = state.clock.elapsedTime
    const k = reducedMotion ? 0.35 : 1
    if (moodStart.current.mood !== mood) moodStart.current = { mood, at: t }
    const since = t - moodStart.current.at
    const fade = (secs) => Math.max(0, 1 - since / secs)
    const { x: px, y: py } = pointer.current

    // Targets, overridden per mood. Hand values raise the hand when negative.
    let bob = Math.sin(t * 1.6) * 0.08 * k
    let tiltZ = Math.sin(t * 0.9) * 0.05 * k
    // The whole robot turns towards the cursor; the eyes only shift a little inside the visor
    // (any further and they slide past its edge and disappear into the head).
    let turnY = px * 0.55
    let nodX = -py * 0.18
    let lookX = px * EYE_SHIFT_X
    let lookY = -py * EYE_SHIFT_Y
    let eyeOpen = 0.55
    let mouth = 1
    let handRight = Math.sin(t * 1.6 + 0.5) * 0.12 * k
    let handLeft = Math.sin(t * 1.6 + 0.5) * 0.12 * k
    let earWiggle = 0
    let thrust = 1

    // Wave hello whenever the robot first appears, however long the model took to load.
    if (mood === 'wave' || (mood === 'idle' && t < 1.8)) {
      handRight = -1.5 + Math.sin(t * 12) * 0.3 * k
      tiltZ = -0.1
      eyeOpen = 0.6
    } else if (mood === 'hover') {
      eyeOpen = 0.75
      earWiggle = 0.1
      bob += 0.06
    } else if (mood === 'thinking') {
      tiltZ = 0.15
      turnY = -0.2
      lookX = -EYE_SHIFT_X
      lookY = -EYE_SHIFT_Y
      handLeft = -1.2
      mouth = 0.8
      bob = Math.sin(t * 1.1) * 0.05 * k
    } else if (mood === 'talking') {
      mouth = 1 + Math.abs(Math.sin(t * 14)) * 1.6 * (0.6 + 0.4 * Math.sin(t * 3.1)) * k + (1 - k) * 0.6
      nodX += Math.sin(t * 6) * 0.04 * k
      handRight = -0.5 + Math.sin(t * 3) * 0.25 * k
    } else if (mood === 'happy') {
      bob += Math.abs(Math.sin(since * 7)) * 0.25 * k * fade(1.4)
      eyeOpen = 0.2
      earWiggle = 0.25
      handRight = -0.8
      handLeft = -0.8
    } else if (mood === 'sorry') {
      turnY = Math.sin(since * 5) * 0.3 * k * fade(1.6)
      nodX = 0.25
      tiltZ = 0.12
      bob = -0.1
      eyeOpen = 0.35
      mouth = 0.7
      handRight = 0.3
      handLeft = 0.3
      thrust = 0.5
    } else if (mood === 'lifted') {
      // Picked up: wide eyes, open mouth, flapping hands, thrusters at full power
      tiltZ = Math.sin(t * 7) * 0.12 * k
      eyeOpen = 0.9
      mouth = 2.4 + Math.sin(t * 12) * 0.2 * k
      handRight = -2.2 + Math.sin(t * 11) * 0.35 * k
      handLeft = -2.2 + Math.sin(t * 11 + 1) * 0.35 * k
      earWiggle = 0.3
      thrust = 3
    } else if (mood === 'refuse') {
      // Dragged sideways: shakes its head and wags a hand
      turnY = Math.sin(t * 9) * 0.45 * k
      handRight = -1.3 + Math.sin(t * 10) * 0.3 * k
      eyeOpen = 0.45
    }

    const c = cur.current
    c.bob = damp(c.bob, bob, 8, dt)
    c.tiltZ = damp(c.tiltZ, tiltZ, 6, dt)
    c.turnY = damp(c.turnY, turnY, 5, dt)
    c.nodX = damp(c.nodX, nodX, 6, dt)
    c.lookX = damp(c.lookX, lookX, 8, dt)
    c.lookY = damp(c.lookY, lookY, 8, dt)
    c.eyeOpen = damp(c.eyeOpen, eyeOpen, 12, dt)
    c.mouth = damp(c.mouth, mouth, 20, dt)
    c.handRight = damp(c.handRight, handRight, 12, dt)
    c.handLeft = damp(c.handLeft, handLeft, 10, dt)
    c.earWiggle = damp(c.earWiggle, earWiggle, 4, dt)
    c.thrust = damp(c.thrust, thrust, 4, dt)

    const { parts, rest, mixer } = nodes.current
    mixer.update(dt * c.thrust)

    rig.current.position.y = BODY_CENTER_Y + c.bob
    rig.current.rotation.set(c.nodX, c.turnY, c.tiltZ)
    // The model is Z-up inside: rotating the eye pivot around Z looks sideways, around X looks up/down.
    parts.eyesPivot.rotation.set(rest.eyesPivot.rotation.x + c.lookY, rest.eyesPivot.rotation.y, rest.eyesPivot.rotation.z + c.lookX)
    parts.eyes.scale.z = rest.eyes.scale.z * c.eyeOpen * blink(dt)
    parts.mouth.scale.z = rest.mouth.scale.z * c.mouth
    // Hands swing around the body's front-back axis, applied on top of their rest pose
    // (the left hand is the right one mirrored by a half turn, so Euler offsets would not work).
    swing(parts.handRight, rest.handRight.quaternion, c.handRight)
    swing(parts.handLeft, rest.handLeft.quaternion, LEFT_HAND_SIGN * c.handLeft)
    // Both ears are one node, so they wiggle together rather than spin.
    parts.ears.rotation.set(rest.ears.rotation.x, rest.ears.rotation.y + Math.sin(t * 14) * c.earWiggle, rest.ears.rotation.z)
  })

  return (
    <>
      <StudioLighting />
      <group ref={rig} position={[0, BODY_CENTER_Y, 0]}>
        <group scale={model.scale}>
          <primitive object={model.scene} position={model.offset} />
        </group>
      </group>
    </>
  )
}

export default RobotAvatar
