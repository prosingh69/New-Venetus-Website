import React from 'react'
import { motion } from 'framer-motion'

// Rounded speech box that floats above Veni's head.
const ThoughtCloud = ({ text }) => (
  <motion.div
    role="status"
    initial={{ opacity: 0, scale: 0.6, y: 10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.7, y: 6 }}
    transition={{ type: 'spring', stiffness: 320, damping: 20 }}
    style={{ transformOrigin: '85% 100%' }}
    className="pointer-events-none absolute bottom-[calc(100%-26px)] right-[30%] w-[155px] sm:w-[220px] rounded-2xl bg-white text-neutral-900 font-body text-[11.5px] sm:text-[13px] font-semibold leading-snug px-3 py-2 sm:px-4 sm:py-3 shadow-[0_10px_24px_rgba(0,0,0,0.35)]"
  >
    {text}
  </motion.div>
)

export default ThoughtCloud
