import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, animate, motion, useMotionValue } from 'framer-motion'
import { MessageCircleMore } from 'lucide-react'
import AvatarBoundary from './AvatarBoundary'
import ThoughtCloud from './ThoughtCloud'
import { company } from '../../data/company'

// Veni, the mascot, floats to the left of the WhatsApp button. Clicking it opens the chat; dragging it
// up lifts it and it springs back with a "safe landing". After 3 idle minutes it shrinks to an icon.
const ChatWindow = lazy(() => import('./ChatWindow'))
const Avatar3D = lazy(() => import('./Avatar3D'))

const IDLE_COLLAPSE_MS = 3 * 60 * 1000
const PROMO_EVERY_MS = 50 * 1000
const THOUGHT_MS = 6000
const SIDEWAYS_PX = 50
const LIFTED_PX = 30

const { warrantyYears, onTimeDelivery } = company.stats
const THOUGHTS = {
  hello: "Hi, I'm Veni! Tap me for anything about your interiors.",
  back: "I'm back! Need help planning your home?",
  promos: [
    'Free design consultation? Just tap me!',
    `Every home we build comes with up to a ${warrantyYears}-year warranty.`,
    'Zero hidden costs. Only clear, itemised quotes.',
    `${onTimeDelivery} on-time delivery. Promise kept!`,
    'Preview your home in 3D before we build it.',
    'Psst... try dragging me up!',
  ],
  lift: [
    'Whoa! Taking your interiors to new heights!',
    `Up here or down there, our ${warrantyYears}-year warranty has you covered!`,
    'Wheee! Our designs are on another level!',
  ],
  land: [
    `Safe landing! Just like our ${onTimeDelivery} on-time handovers.`,
    'Safe landing! Smooth as a Venetus project handover.',
    `Landed safely, with a ${warrantyYears}-year warranty on everything we build!`,
    'Safe landing! Zero bumps, zero hidden costs.',
  ],
  refuse: [
    'Nope! I stay right here, next to your call and WhatsApp buttons.',
    "Sideways? I'm not going anywhere. Ask me anything!",
  ],
}
const pick = (list) => list[Math.floor(Math.random() * list.length)]

const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const iconButtonClass =
  'w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-primary hover:bg-primary-hover flex items-center justify-center text-white shadow-xl shadow-black/25 hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer'

const ChatbotLauncher = () => {
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [mood, setMood] = useState('idle')
  const [thought, setThought] = useState(null)
  const [reducedMotion] = useState(prefersReducedMotion)
  const [maxLift] = useState(() => Math.round(window.innerHeight * 0.5))
  const y = useMotionValue(0)
  const drag = useRef({ active: false, moved: false, sideways: false })
  const openRef = useRef(false)
  const timers = useRef({})

  const restart = (name, fn, ms) => {
    clearTimeout(timers.current[name])
    timers.current[name] = setTimeout(fn, ms)
  }

  useEffect(() => {
    const all = timers.current
    return () => Object.values(all).forEach(clearTimeout)
  }, [])

  const think = useCallback((text, ms = THOUGHT_MS) => {
    setThought({ id: Date.now(), text })
    restart('thought', () => setThought(null), ms)
  }, [])

  const moodFor = useCallback((next, ms) => {
    setMood(next)
    if (ms) restart('mood', () => setMood('idle'), ms)
    else clearTimeout(timers.current.mood)
  }, [])

  // Any interaction postpones shrinking to an icon.
  const touch = useCallback(() => {
    restart('collapse', () => !openRef.current && setCollapsed(true), IDLE_COLLAPSE_MS)
  }, [])

  // Load the 3D character once the page itself has finished loading.
  useEffect(() => {
    let idleId
    let fallback
    const start = () => {
      if ('requestIdleCallback' in window) idleId = window.requestIdleCallback(() => setReady(true), { timeout: 3000 })
      else fallback = setTimeout(() => setReady(true), 1500)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      if (idleId) window.cancelIdleCallback(idleId)
      clearTimeout(fallback)
    }
  }, [])

  useEffect(() => {
    if (!ready) return
    touch()
    restart('hello', () => think(THOUGHTS.hello), 2500)
  }, [ready, touch, think])

  // An occasional promotional thought while Veni is standing around.
  useEffect(() => {
    if (!ready || open || collapsed) return
    const id = setInterval(() => {
      if (!drag.current.active) think(pick(THOUGHTS.promos))
    }, PROMO_EVERY_MS)
    return () => clearInterval(id)
  }, [ready, open, collapsed, think])

  const openChat = () => {
    if (typeof window.gtag === 'function') window.gtag('event', 'chatbot_open')
    openRef.current = true
    setThought(null)
    setOpen(true)
    touch()
  }

  const closeChat = useCallback(() => {
    openRef.current = false
    setOpen(false)
    touch()
  }, [touch])

  const restore = () => {
    setCollapsed(false)
    touch()
    restart('hello', () => think(THOUGHTS.back), 1200)
  }

  const onDragStart = () => {
    drag.current = { active: true, moved: true, sideways: false }
    touch()
    moodFor('lifted')
    think(pick(THOUGHTS.lift), 60000)
  }

  // Dragging sideways does nothing except make it refuse.
  const onDrag = (_, info) => {
    const sideways = Math.abs(info.offset.x) > SIDEWAYS_PX && Math.abs(info.offset.x) > Math.abs(info.offset.y)
    if (sideways === drag.current.sideways) return
    drag.current.sideways = sideways
    moodFor(sideways ? 'refuse' : 'lifted')
    think(pick(sideways ? THOUGHTS.refuse : THOUGHTS.lift), 60000)
  }

  const onDragEnd = () => {
    drag.current.active = false
    if (y.get() > -LIFTED_PX) {
      animate(y, 0, { type: 'spring', stiffness: 500, damping: 30 })
      moodFor(drag.current.sideways ? 'refuse' : 'idle', 1200)
      restart('thought', () => setThought(null), 2500)
      return
    }
    let landed = false
    animate(y, 0, {
      type: 'spring',
      stiffness: 420,
      damping: 12,
      onUpdate: (v) => {
        if (landed || v < -4) return
        landed = true
        moodFor('happy', 2200)
        think(pick(THOUGHTS.land), 4500)
      },
    })
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openChat()
    }
  }

  return (
    <>
      {/* Stands directly to the left of the WhatsApp button, aligned with its base */}
      <div className="absolute right-full bottom-0 mr-1.5 sm:mr-2 flex items-end">
        {collapsed ? (
          <button
            type="button"
            onClick={restore}
            aria-label="Show Veni, our design assistant"
            title="Ask Veni"
            className={`${iconButtonClass} shrink-0`}
          >
            <MessageCircleMore className="w-6 h-6 sm:w-7 sm:h-7" />
          </button>
        ) : (
          <div
            className={`relative w-[119px] h-[137px] sm:w-[136px] sm:h-[156px] transition-opacity duration-300 ${
              open ? 'opacity-0 pointer-events-none' : ''
            }`}
          >
            {ready && (
              <motion.div
                role="button"
                tabIndex={0}
                aria-label="Chat with Veni, our design assistant"
                style={{ y }}
                drag="y"
                dragConstraints={{ top: -maxLift, bottom: 0 }}
                dragElastic={0.12}
                dragMomentum={false}
                onPointerDown={() => (drag.current.moved = false)}
                onDragStart={onDragStart}
                onDrag={onDrag}
                onDragEnd={onDragEnd}
                onTap={() => !drag.current.moved && openChat()}
                onHoverStart={() => {
                  touch()
                  setMood((m) => (m === 'idle' ? 'hover' : m))
                }}
                onHoverEnd={() => setMood((m) => (m === 'hover' ? 'idle' : m))}
                onKeyDown={onKeyDown}
                className="absolute inset-0 cursor-grab active:cursor-grabbing touch-none select-none outline-none rounded-3xl focus-visible:ring-2 focus-visible:ring-primary"
              >
                <AnimatePresence>{thought && !open && <ThoughtCloud key={thought.id} text={thought.text} />}</AnimatePresence>
                <AvatarBoundary
                  fallback={
                    <div className="w-full h-full flex items-end justify-center pb-2">
                      <span className={iconButtonClass}>
                        <MessageCircleMore className="w-6 h-6 sm:w-7 sm:h-7" />
                      </span>
                    </div>
                  }
                >
                  <Suspense fallback={null}>
                    <Avatar3D mood={mood} framing="full" paused={open} reducedMotion={reducedMotion} />
                  </Suspense>
                </AvatarBoundary>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Portal: the launcher sits inside an animated (transformed) container, which would break position: fixed */}
      {createPortal(
        <AnimatePresence>
          {open && (
            <Suspense key="chat" fallback={null}>
              <ChatWindow onClose={closeChat} />
            </Suspense>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}

export default ChatbotLauncher
