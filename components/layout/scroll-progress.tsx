'use client'

import { motion, useScroll, useSpring } from 'motion/react'

export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 top-[70px] z-30 h-[2px] w-full bg-hairline"
    >
      <motion.div
        style={{ scaleX }}
        className="h-full origin-left bg-hairline-strong"
      />
    </div>
  )
}
