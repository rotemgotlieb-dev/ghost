'use client'
import { motion } from 'motion/react'
import { Sparkles } from 'lucide-react'

export function MotionSmoke() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex items-center gap-2 p-4"
    >
      <Sparkles className="text-accent size-4" /> motion/react online
    </motion.div>
  )
}
