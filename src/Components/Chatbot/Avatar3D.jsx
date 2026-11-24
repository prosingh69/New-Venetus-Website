import React, { Suspense, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import RobotAvatar from './RobotAvatar'
import VeniToon from './VeniToon'
import { MASCOT } from './mascot'

// mood: 'idle' | 'hover' | 'wave' | 'thinking' | 'talking' | 'happy' | 'sorry' | 'lifted' | 'refuse'

// 'bust' frames the chat header; 'full' frames the whole figure (floating mascot), with the bottom
// of the view right at the feet / thrusters so they line up with the WhatsApp button.
const CHARACTERS = {
  robot: { Component: RobotAvatar, camera: { bust: [0, -0.5, 5.6], full: [0, -0.42, 6.6] } },
  toon: { Component: VeniToon, camera: { bust: [0, 0.05, 5.4], full: [0, -0.42, 6.6] } },
}

// Phones and tablets render at 30 fps: a gently floating mascot looks the same and the device does half the work.
// (Dragging is a CSS transform, so it stays smooth regardless.)
const FPS = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches ? 30 : 60

const FrameLimiter = ({ fps }) => {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const id = setInterval(() => invalidate(), 1000 / fps)
    return () => clearInterval(id)
  }, [invalidate, fps])
  return null
}

const Avatar3D = ({ mood = 'idle', reducedMotion = false, framing = 'bust', paused = false }) => {
  const { Component: Character, camera } = CHARACTERS[MASCOT]
  const limited = FPS < 60
  return (
    <Canvas
      frameloop={paused ? 'never' : limited ? 'demand' : 'always'}
      dpr={[1, 1.75]}
      // Measure the box with offsetWidth/Height, which ignore CSS transforms. Otherwise a canvas created while
      // the floating buttons are still scaling in gets sized at 80% and sticks to the top of its box.
      resize={{ offsetSize: true }}
      // An explicit rotation stops R3F from aiming the camera at the origin, so it looks straight ahead.
      camera={{ position: camera[framing], rotation: [0, 0, 0], fov: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
      aria-hidden="true"
    >
      {limited && !paused && <FrameLimiter fps={FPS} />}
      <ambientLight intensity={1.05} />
      <directionalLight position={[2.5, 3, 4]} intensity={1.8} />
      <directionalLight position={[-3, 1, -2]} intensity={0.6} color="#dcab4c" />
      <Suspense fallback={null}>
        <Character mood={mood} reducedMotion={reducedMotion} />
      </Suspense>
    </Canvas>
  )
}

export default Avatar3D
