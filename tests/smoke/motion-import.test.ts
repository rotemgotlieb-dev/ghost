import { describe, it, expect } from 'vitest'
import { motion, AnimatePresence } from 'motion/react'

describe('motion/react', () => {
  it('exports motion and AnimatePresence', () => {
    expect(typeof motion.div).toBe('object')
    expect(typeof AnimatePresence).toBe('function')
  })
})
