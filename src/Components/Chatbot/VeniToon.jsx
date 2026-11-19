import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { damp, useWindowPointer } from './avatarMotion'

// "Veni" — a cartoon designer mascot built from primitives, so there is no model file to download.
// mood: 'idle' | 'hover' | 'wave' | 'thinking' | 'talking' | 'happy' | 'sorry' | 'lifted' | 'refuse'

const COLORS = {
  skin: '#f3c9a4',
  hair: '#3a2a22',
  shirt: '#1c1c21',
  pants: '#2c2c33',
  shoe: '#f1efe9',
  gold: '#dcab4c',
  eyeWhite: '#ffffff',
  pupil: '#231a16',
  mouth: '#7a2b2b',
  cheek: '#f29a8e',
  outline: '#0b0b0c',
}

const useToonGradient = () =>
  useMemo(() => {
    const tex = new THREE.DataTexture(new Uint8Array([90, 90, 90, 255, 170, 170, 170, 255, 255, 255, 255, 255]), 3, 1)
    tex.minFilter = THREE.NearestFilter
    tex.magFilter = THREE.NearestFilter
    tex.generateMipmaps = false
    tex.needsUpdate = true
    return tex
  }, [])

const Toon = ({ color, gradient, ...props }) => <meshToonMaterial color={color} gradientMap={gradient} {...props} />

// Inverted-hull outline: a slightly larger back-face copy gives the cartoon ink line.
const Outlined = ({ children, geometry, scale = 1.06, ...props }) => (
  <group {...props}>
    {children}
    <mesh geometry={geometry} scale={scale}>
      <meshBasicMaterial color={COLORS.outline} side={THREE.BackSide} />
    </mesh>
  </group>
)

const SMILE_R = 0.16
const SMILE_ARC = 1.1

const Veni = ({ mood, reducedMotion }) => {
  const gradient = useToonGradient()
  const pointer = useWindowPointer()
  const geo = useMemo(
    () => ({
      head: new THREE.SphereGeometry(0.62, 48, 48),
      hair: new THREE.SphereGeometry(0.665, 48, 48, 0, Math.PI * 2, 0, Math.PI * 0.56),
      bun: new THREE.SphereGeometry(0.24, 32, 32),
      eye: new THREE.SphereGeometry(0.115, 32, 32),
      pupil: new THREE.SphereGeometry(0.07, 24, 24),
      shine: new THREE.SphereGeometry(0.025, 12, 12),
      cheek: new THREE.CircleGeometry(0.085, 24),
      brow: new THREE.CapsuleGeometry(0.022, 0.12, 4, 8),
      // a short arc of a wide ring: a gentle, closed-mouth smile rather than a big grin
      smile: new THREE.TorusGeometry(SMILE_R, 0.02, 10, 24, SMILE_ARC),
      mouthOpen: new THREE.SphereGeometry(0.09, 24, 24),
      body: new THREE.CapsuleGeometry(0.42, 0.42, 8, 32),
      neck: new THREE.CylinderGeometry(0.13, 0.15, 0.2, 20),
      arm: new THREE.CapsuleGeometry(0.1, 0.42, 6, 16),
      hand: new THREE.SphereGeometry(0.12, 20, 20),
      beret: new THREE.SphereGeometry(0.5, 40, 24),
      beretTip: new THREE.SphereGeometry(0.06, 12, 12),
      collar: new THREE.TorusGeometry(0.2, 0.035, 10, 32, Math.PI),
      leg: new THREE.CapsuleGeometry(0.12, 0.3, 6, 16),
      shoe: new THREE.SphereGeometry(0.14, 20, 16),
    }),
    [],
  )

  const root = useRef()
  const head = useRef()
  const eyes = useRef()
  const pupils = useRef()
  const browL = useRef()
  const browR = useRef()
  const smile = useRef()
  const mouthOpen = useRef()
  const armL = useRef()
  const armR = useRef()
  const legL = useRef()
  const legR = useRef()
  const blink = useRef({ next: 2, t: 0 })
  const squash = useRef(1)
  const moodStart = useRef({ mood, at: 0 })

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    const k = reducedMotion ? 0.35 : 1
    if (moodStart.current.mood !== mood) moodStart.current = { mood, at: t }
    const since = t - moodStart.current.at

    // Targets, overridden per mood
    let bodyY = Math.sin(t * 2) * 0.025 * k
    let headTiltZ = Math.sin(t * 0.8) * 0.04 * k
    const { x: px, y: py } = pointer.current
    let headTurnY = px * 0.4
    let headNodX = -py * 0.18
    let lookX = px * 0.035
    let lookY = py * 0.025
    let legSwing = 0
    let armLZ = 0.18
    let armLX = 0
    let armRZ = -0.18
    let armRX = 0
    let browTilt = 0
    let browLift = 0
    let mouthOpenY = 0
    let smileFlip = 0 // 0 = smile, 1 = frown
    let eyeSquash = 1

    // Greet with a wave whenever the avatar first appears, however long the 3D bundle took to load.
    if (mood === 'wave' || (mood === 'idle' && t < 1.8)) {
      armRZ = -2.5 + Math.sin(t * 12) * 0.35 * k
      headTiltZ = -0.12
      browLift = 0.02
    } else if (mood === 'hover') {
      // Cursor over Veni: curious, eyes open a touch wider (never squinting)
      eyeSquash = 1.08
      browLift = 0.035
      headTiltZ = 0.08
    } else if (mood === 'thinking') {
      headTiltZ = 0.16
      headTurnY = -0.15
      headNodX = -0.08
      lookX = 0.035
      lookY = 0.04
      // hand to chin
      armLZ = -0.5
      armLX = -1.9
      browLift = 0.03
      browTilt = -0.15
      bodyY = Math.sin(t * 1.4) * 0.015
    } else if (mood === 'talking') {
      mouthOpenY = (0.35 + Math.abs(Math.sin(t * 14)) * 0.65 * (0.6 + 0.4 * Math.sin(t * 3.1))) * k + (1 - k) * 0.4
      headNodX += Math.sin(t * 6) * 0.05 * k
      armRZ = -0.45 + Math.sin(t * 3) * 0.12 * k
      armRX = -0.35
      browLift = Math.max(0, Math.sin(t * 2.3)) * 0.015
    } else if (mood === 'happy') {
      bodyY = Math.abs(Math.sin(since * 7)) * 0.09 * k * Math.max(0, 1 - since / 1.4)
      eyeSquash = 0.55
      armLZ = 0.6
      armRZ = -0.6
      browLift = 0.03
    } else if (mood === 'sorry') {
      headTurnY = Math.sin(since * 5) * 0.22 * k * Math.max(0, 1 - since / 1.6)
      headTiltZ = 0.1
      headNodX = 0.08
      browTilt = 0.35
      smileFlip = 1
      lookY = -0.02
    } else if (mood === 'lifted') {
      // Picked up: wide eyes, "O" mouth, flailing arms, dangling legs
      bodyY = Math.sin(t * 9) * 0.03 * k
      eyeSquash = 1.25
      mouthOpenY = 0.75 + Math.sin(t * 12) * 0.1 * k
      armLZ = 2.6 + Math.sin(t * 11) * 0.25 * k
      armRZ = -2.6 - Math.sin(t * 11 + 1) * 0.25 * k
      legSwing = Math.sin(t * 7) * 0.45 * k
      browLift = 0.06
      headNodX = 0.12
      lookY = -0.03
    } else if (mood === 'refuse') {
      // Dragged sideways: shakes head and wags a finger
      headTurnY = Math.sin(t * 9) * 0.35 * k
      browTilt = -0.25
      armRZ = -1.9 + Math.sin(t * 10) * 0.3 * k
      armRX = -0.6
    }

    // Blinking
    const b = blink.current
    b.t += dt
    if (b.t > b.next) {
      b.t = 0
      b.next = 2 + Math.random() * 3.5
    }
    const blinkScale = b.t < 0.14 ? Math.abs(Math.cos((b.t / 0.14) * Math.PI)) : 1

    root.current.position.y = damp(root.current.position.y, bodyY - 0.55, 10, dt)
    head.current.rotation.z = damp(head.current.rotation.z, headTiltZ, 6, dt)
    head.current.rotation.y = damp(head.current.rotation.y, headTurnY, 5, dt)
    head.current.rotation.x = damp(head.current.rotation.x, headNodX, 6, dt)
    squash.current = damp(squash.current, eyeSquash, 12, dt)
    eyes.current.scale.y = squash.current * blinkScale
    pupils.current.position.x = damp(pupils.current.position.x, lookX, 8, dt)
    pupils.current.position.y = damp(pupils.current.position.y, lookY, 8, dt)
    armL.current.rotation.z = damp(armL.current.rotation.z, armLZ, 8, dt)
    armL.current.rotation.x = damp(armL.current.rotation.x, armLX, 8, dt)
    armR.current.rotation.z = damp(armR.current.rotation.z, armRZ, 14, dt)
    armR.current.rotation.x = damp(armR.current.rotation.x, armRX, 8, dt)
    legL.current.rotation.x = damp(legL.current.rotation.x, legSwing, 10, dt)
    legR.current.rotation.x = damp(legR.current.rotation.x, -legSwing, 10, dt)
    browL.current.rotation.z = damp(browL.current.rotation.z, Math.PI / 2 - browTilt, 8, dt)
    browR.current.rotation.z = damp(browR.current.rotation.z, Math.PI / 2 + browTilt, 8, dt)
    browL.current.position.y = browR.current.position.y = damp(browL.current.position.y, 0.3 + browLift, 8, dt)

    const open = damp(mouthOpen.current.scale.y, mouthOpenY, 20, dt)
    mouthOpen.current.scale.y = open
    mouthOpen.current.visible = open > 0.05
    smile.current.visible = open <= 0.05
    smile.current.rotation.z = damp(smile.current.rotation.z, smileFlip * Math.PI, 8, dt)
    smile.current.position.y = smileFlip ? -0.21 : -0.18
  })

  const skin = <Toon color={COLORS.skin} gradient={gradient} />

  return (
    <group ref={root} position={[0, -0.55, 0]}>
      {/* Legs pivot at the hips */}
      {[
        [legL, 0.17],
        [legR, -0.17],
      ].map(([ref, x]) => (
        <group key={x} ref={ref} position={[x, -1.0, 0]}>
          <Outlined geometry={geo.leg} position={[0, -0.25, 0]} scale={1.08}>
            <mesh geometry={geo.leg}>
              <Toon color={COLORS.pants} gradient={gradient} />
            </mesh>
          </Outlined>
          <Outlined geometry={geo.shoe} position={[0, -0.5, 0.06]} scale={1.1}>
            <mesh geometry={geo.shoe} scale={[1, 0.6, 1.4]}>
              <Toon color={COLORS.shoe} gradient={gradient} />
            </mesh>
          </Outlined>
        </group>
      ))}

      {/* Body */}
      <Outlined geometry={geo.body} position={[0, -0.55, 0]} scale={1.04}>
        <mesh geometry={geo.body}>
          <Toon color={COLORS.shirt} gradient={gradient} />
        </mesh>
      </Outlined>
      <mesh geometry={geo.collar} position={[0, -0.02, 0.33]} rotation={[0.5, 0, Math.PI]}>
        <Toon color={COLORS.gold} gradient={gradient} />
      </mesh>
      <mesh geometry={geo.neck} position={[0, 0.08, 0]}>
        {skin}
      </mesh>

      {/* Arms pivot at the shoulders */}
      <group ref={armL} position={[0.44, -0.12, 0]}>
        <Outlined geometry={geo.arm} position={[0, -0.3, 0]} scale={1.08}>
          <mesh geometry={geo.arm}>
            <Toon color={COLORS.shirt} gradient={gradient} />
          </mesh>
        </Outlined>
        <mesh geometry={geo.hand} position={[0, -0.62, 0]}>
          {skin}
        </mesh>
      </group>
      <group ref={armR} position={[-0.44, -0.12, 0]}>
        <Outlined geometry={geo.arm} position={[0, -0.3, 0]} scale={1.08}>
          <mesh geometry={geo.arm}>
            <Toon color={COLORS.shirt} gradient={gradient} />
          </mesh>
        </Outlined>
        <mesh geometry={geo.hand} position={[0, -0.62, 0]}>
          {skin}
        </mesh>
      </group>

      {/* Head */}
      <group ref={head} position={[0, 0.75, 0]}>
        <Outlined geometry={geo.head} scale={1.035}>
          <mesh geometry={geo.head}>{skin}</mesh>
        </Outlined>

        {/* Hair, bun and gold beret */}
        <mesh geometry={geo.hair} rotation={[-0.75, 0, 0]}>
          <Toon color={COLORS.hair} gradient={gradient} />
        </mesh>
        <mesh geometry={geo.bun} position={[0, 0.5, -0.45]}>
          <Toon color={COLORS.hair} gradient={gradient} />
        </mesh>
        <group position={[0.12, 0.62, -0.02]} rotation={[-0.2, 0, -0.32]} scale={[1, 0.34, 1]}>
          <Outlined geometry={geo.beret} scale={1.04}>
            <mesh geometry={geo.beret}>
              <Toon color={COLORS.gold} gradient={gradient} />
            </mesh>
          </Outlined>
          <mesh geometry={geo.beretTip} position={[0, 0.52, 0]} scale={[1, 2.6, 1]}>
            <Toon color={COLORS.gold} gradient={gradient} />
          </mesh>
        </group>

        {/* Face */}
        <group ref={eyes} position={[0, 0.06, 0.55]}>
          {[-0.2, 0.2].map((x) => (
            <mesh key={x} geometry={geo.eye} position={[x, 0, 0]} scale={[1, 1.2, 0.6]}>
              <meshBasicMaterial color={COLORS.eyeWhite} />
            </mesh>
          ))}
          <group ref={pupils}>
            {[-0.2, 0.2].map((x) => (
              <group key={x} position={[x, -0.005, 0.06]}>
                <mesh geometry={geo.pupil} scale={[1, 1.15, 0.6]}>
                  <meshBasicMaterial color={COLORS.pupil} />
                </mesh>
                <mesh geometry={geo.shine} position={[0.025, 0.035, 0.04]}>
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}
          </group>
        </group>
        <mesh ref={browL} geometry={geo.brow} position={[-0.2, 0.3, 0.55]} rotation={[0, 0, Math.PI / 2]}>
          <meshBasicMaterial color={COLORS.hair} />
        </mesh>
        <mesh ref={browR} geometry={geo.brow} position={[0.2, 0.3, 0.55]} rotation={[0, 0, Math.PI / 2]}>
          <meshBasicMaterial color={COLORS.hair} />
        </mesh>
        {[-0.33, 0.33].map((x) => (
          <mesh key={x} geometry={geo.cheek} position={[x, -0.1, 0.52]} rotation={[0, x * 1.1, 0]}>
            <meshBasicMaterial color={COLORS.cheek} transparent opacity={0.55} />
          </mesh>
        ))}
        {/* The group sits at the lowest point of the curve; rotating it half a turn makes a frown. */}
        <group ref={smile} position={[0, -0.18, 0.6]}>
          <mesh geometry={geo.smile} position={[0, SMILE_R, 0]} rotation={[0, 0, -Math.PI / 2 - SMILE_ARC / 2]}>
            <meshBasicMaterial color={COLORS.mouth} />
          </mesh>
        </group>
        <mesh ref={mouthOpen} geometry={geo.mouthOpen} position={[0, -0.2, 0.58]} scale={[1.1, 0, 0.5]}>
          <meshBasicMaterial color={COLORS.mouth} />
        </mesh>
      </group>
    </group>
  )
}

export default Veni
