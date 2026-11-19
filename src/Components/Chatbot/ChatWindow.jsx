import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { X, SendHorizontal, Phone, Mail, ArrowUpRight, CalendarCheck } from 'lucide-react'
import { useConsultationModal } from '../../context/ConsultationModalContext'
import { createEngine } from '../../chatbot/engine'
import {
  knowledge,
  starterTopics,
  welcomeMessage,
  fallbackMessage,
  clarifyMessage,
  emptyMessage,
} from '../../chatbot/knowledge'
import { company } from '../../data/company'
import AvatarBoundary from './AvatarBoundary'
import { MASCOT_CREDIT } from './mascot'

const Avatar3D = lazy(() => import('./Avatar3D'))

const WA_PATH =
  'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z'

const engine = createEngine(knowledge)

const THINK_MS = 650
const typingDuration = (text) => Math.min(2400, 300 + text.length * 12)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const track = (name, params) => {
  if (typeof window.gtag === 'function') window.gtag('event', name, params)
}

const AvatarPlaceholder = () => (
  <div className="w-full h-full flex items-center justify-center">
    <div className="w-20 h-20 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center font-heading text-3xl text-primary">
      V
    </div>
  </div>
)

let nextId = 1
const botMessage = (text, extra = {}) => ({ id: nextId++, from: 'bot', text, ...extra })

const fromEntry = (entry) =>
  botMessage(entry.answer, {
    links: entry.links,
    actions: entry.actions,
    chips: entry.followUps,
    mood: entry.mood ?? 'happy',
  })

const reply = (text) => {
  const result = engine.ask(text)
  track('chatbot_question', { result: result.type, topic: result.entry?.id ?? '' })
  if (result.type === 'answer') return fromEntry(result.entry)
  if (result.type === 'clarify') return botMessage(clarifyMessage, { chips: result.suggestions.map((e) => e.id), mood: 'thinking' })
  if (result.type === 'empty') return botMessage(emptyMessage, { chips: starterTopics, mood: 'happy' })
  return botMessage(fallbackMessage, { actions: ['whatsapp'], chips: starterTopics, mood: 'sorry' })
}

// "• " lines become bullets, blank lines become paragraph breaks.
const RichText = ({ text }) => {
  const blocks = text.split(/\n{2,}/)
  return blocks.map((block, i) => {
    const lines = block.split('\n')
    const items = lines.filter((l) => l.startsWith('• '))
    const prose = lines.filter((l) => !l.startsWith('• '))
    return (
      <div key={i} className={i ? 'mt-2.5' : ''}>
        {prose.map((l, j) => (
          <p key={j} className={j ? 'mt-1' : ''}>
            {l}
          </p>
        ))}
        {items.length > 0 && (
          <ul className={`space-y-1 ${prose.length ? 'mt-1.5' : ''}`}>
            {items.map((l, j) => (
              <li key={j} className="flex gap-2">
                <span className="text-primary shrink-0">•</span>
                <span>{l.slice(2)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  })
}

const Typewriter = ({ text, animate, onTick, onDone }) => {
  const [shown, setShown] = useState(animate ? 0 : text.length)
  useEffect(() => {
    if (!animate) return
    const duration = typingDuration(text)
    const start = performance.now()
    let raf
    const tick = (now) => {
      const n = Math.min(text.length, Math.ceil(((now - start) / duration) * text.length))
      setShown(n)
      onTick?.()
      if (n < text.length) raf = requestAnimationFrame(tick)
      else onDone?.()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, animate])
  return <RichText text={text.slice(0, shown)} />
}

const actionClass =
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-200'

const Actions = ({ actions, onConsultation }) => (
  <div className="flex flex-wrap gap-2 mt-3">
    {actions.map((a) => {
      if (a === 'consultation')
        return (
          <button key={a} type="button" onClick={onConsultation} className={`${actionClass} bg-primary text-neutral-950 hover:bg-primary-hover cursor-pointer`}>
            <CalendarCheck className="w-3.5 h-3.5" /> Book free consultation
          </button>
        )
      if (a === 'whatsapp')
        return (
          <a key={a} href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className={`${actionClass} bg-[#25D366]/15 text-[#5fe08f] border border-[#25D366]/30 hover:bg-[#25D366]/25`}>
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
              <path d={WA_PATH} />
            </svg>
            WhatsApp
          </a>
        )
      if (a === 'call')
        return (
          <a key={a} href={company.phoneHref} className={`${actionClass} bg-white/[0.06] text-white border border-white/10 hover:bg-white/[0.12]`}>
            <Phone className="w-3.5 h-3.5" /> Call
          </a>
        )
      if (a === 'email')
        return (
          <a key={a} href={`mailto:${company.email}`} className={`${actionClass} bg-white/[0.06] text-white border border-white/10 hover:bg-white/[0.12]`}>
            <Mail className="w-3.5 h-3.5" /> Email
          </a>
        )
      return null
    })}
  </div>
)

const ChatWindow = ({ onClose }) => {
  const { openModal } = useConsultationModal()
  const reducedMotion = useMemo(prefersReducedMotion, [])
  const [messages, setMessages] = useState(() => [botMessage(welcomeMessage, { chips: starterTopics })])
  const [typingId, setTypingId] = useState(null)
  const [thinking, setThinking] = useState(false)
  const [mood, setMood] = useState('idle')
  const [input, setInput] = useState('')
  const listRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef([])

  const later = useCallback((fn, ms) => {
    timers.current.push(setTimeout(fn, ms))
  }, [])

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [later, onClose])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' })
  }, [messages, thinking, typingId, reducedMotion])

  // Keep the growing answer in view while it types out.
  const followTyping = useCallback(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [])

  const respond = useCallback(
    (userText, makeReply) => {
      if (thinking || typingId) return
      setMessages((m) => [...m, { id: nextId++, from: 'user', text: userText }])
      setThinking(true)
      setMood('thinking')
      later(() => {
        const msg = makeReply()
        setThinking(false)
        setMessages((m) => [...m, msg])
        if (!reducedMotion) setTypingId(msg.id)
        setMood('talking')
        later(() => {
          setMood(msg.mood === 'thinking' ? 'idle' : msg.mood)
          later(() => setMood('idle'), 1600)
        }, reducedMotion ? 600 : typingDuration(msg.text))
      }, THINK_MS)
    },
    [thinking, typingId, later, reducedMotion],
  )

  const send = (e) => {
    e.preventDefault()
    const text = input.trim()
    if (!text) return
    setInput('')
    respond(text, () => reply(text))
  }

  const pickChip = (id) => {
    const entry = engine.get(id)
    if (entry) respond(entry.label, () => fromEntry(entry))
  }

  const openConsultation = () =>
    openModal({
      title: 'Book a Free Design Consultation',
      subtitle: 'Tell us about your home and our senior designers will get back to you.',
    })

  const busy = thinking || typingId !== null
  const last = messages[messages.length - 1]

  return (
    <motion.div
      role="dialog"
      aria-label={`Chat with Veni, ${company.name} assistant`}
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 24, scale: 0.97 }}
      transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="fixed z-[200] inset-x-0 bottom-0 h-[88dvh] sm:inset-x-auto sm:right-[6.5rem] sm:bottom-8 sm:w-[390px] sm:h-[min(640px,calc(100dvh-4rem))] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-[#111113] border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.6)] text-white font-body"
    >
      {/* Avatar stage */}
      <div className="relative h-[170px] shrink-0 bg-[radial-gradient(ellipse_at_50%_85%,rgba(233,194,122,0.22),transparent_65%)] border-b border-white/[0.08]">
        <div className="absolute inset-0">
          <AvatarBoundary fallback={<AvatarPlaceholder />}>
            <Suspense fallback={<AvatarPlaceholder />}>
              <Avatar3D mood={mood} reducedMotion={reducedMotion} />
            </Suspense>
          </AvatarBoundary>
        </div>
        <div className="absolute left-4 top-3.5 pointer-events-none">
          <p className="font-heading text-[22px] leading-none text-white">Veni</p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[#D4D4D8]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#25D366]" />
            Design assistant
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="absolute right-3 top-3 w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/[0.14] border border-white/10 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages */}
      <div ref={listRef} className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 space-y-3" aria-live="polite">
        {messages.map((m) =>
          m.from === 'user' ? (
            <div key={m.id} className="flex justify-end">
              <div className="max-w-[82%] rounded-2xl rounded-br-md bg-primary text-neutral-950 px-3.5 py-2.5 text-[14px] leading-relaxed font-medium break-words">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={m.id} className="flex justify-start">
              <div className="max-w-[90%] rounded-2xl rounded-bl-md bg-[#1c1c20] border border-white/[0.06] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#ECECEC]">
                <Typewriter
                  text={m.text}
                  animate={m.id === typingId && !reducedMotion}
                  onTick={followTyping}
                  onDone={() => setTypingId(null)}
                />
                {m.id !== typingId && m.links?.length > 0 && (
                  <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2.5">
                    {m.links.map((l) => (
                      <Link key={l.to} to={l.to} className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:text-primary-hover">
                        {l.label} <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    ))}
                  </div>
                )}
                {m.id !== typingId && m.actions?.length > 0 && <Actions actions={m.actions} onConsultation={openConsultation} />}
              </div>
            </div>
          ),
        )}
        {thinking && (
          <div className="flex justify-start" aria-label="Veni is typing">
            <div className="rounded-2xl rounded-bl-md bg-[#1c1c20] border border-white/[0.06] px-4 py-3 flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-primary/80 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          </div>
        )}
        {!busy && last.from === 'bot' && last.chips?.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {last.chips.map((id) => {
              const entry = engine.get(id)
              return entry ? (
                <button
                  key={id}
                  type="button"
                  onClick={() => pickChip(id)}
                  className="rounded-full border border-primary/35 bg-primary/[0.07] hover:bg-primary/[0.16] text-primary px-3 py-1.5 text-[12.5px] font-medium transition-colors cursor-pointer"
                >
                  {entry.label}
                </button>
              ) : null
            })}
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={send} className="shrink-0 border-t border-white/[0.08] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/10 focus-within:border-primary/50 pl-4 pr-1.5 py-1.5 transition-colors">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={200}
            placeholder="Ask about packages, timelines, warranty…"
            aria-label="Type your question"
            className="flex-1 min-w-0 bg-transparent text-[14px] text-white placeholder:text-white/40 outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send"
            className="w-9 h-9 shrink-0 rounded-full bg-primary text-neutral-950 flex items-center justify-center disabled:opacity-40 hover:bg-primary-hover transition-colors cursor-pointer disabled:cursor-default"
          >
            <SendHorizontal className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-[10.5px] text-white/40">
          Answers are based on {company.name}'s website.
          {MASCOT_CREDIT && (
            <>
              {' '}3D robot by{' '}
              <a href={MASCOT_CREDIT.source} target="_blank" rel="noopener noreferrer" className="underline hover:text-white/70">
                {MASCOT_CREDIT.author}
              </a>
              ,{' '}
              <a href={MASCOT_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-white/70">
                {MASCOT_CREDIT.license}
              </a>
            </>
          )}
        </p>
      </form>
    </motion.div>
  )
}

export default ChatWindow
