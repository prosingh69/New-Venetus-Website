import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

const { lerp, clamp } = THREE.MathUtils

// Frame-rate independent easing towards a target.
export const damp = (current, target, speed, dt) => lerp(current, target, 1 - Math.exp(-speed * dt))

// Cursor position anywhere on the page, relative to the avatar's head (-1..1), so the eyes follow the mouse.
export const useWindowPointer = () => {
  const el = useThree((s) => s.gl.domElement)
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      pointer.current.x = clamp((e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1)
      pointer.current.y = clamp(-(e.clientY - (r.top + r.height * 0.3)) / (window.innerHeight / 2), -1, 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [el])
  return pointer
}

// Random blink timer: call every frame with dt; returns 0..1 (0 = eyes closed).
export const useBlink = () => {
  const blink = useRef({ next: 2, t: 0 })
  return (dt) => {
    const b = blink.current
    b.t += dt
    if (b.t > b.next) {
      b.t = 0
      b.next = 2 + Math.random() * 3.5
    }
    return b.t < 0.14 ? Math.abs(Math.cos((b.t / 0.14) * Math.PI)) : 1
  }
}
