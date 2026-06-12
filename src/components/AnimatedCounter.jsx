import { useEffect, useState } from 'react'

export default function AnimatedCounter({ value, duration = 900, suffix = '' }) {
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    let frame = 0
    const frames = Math.max(1, Math.floor(duration / 16))

    const tick = () => {
      frame += 1
      const progress = frame / frames
      const eased = 1 - Math.pow(1 - progress, 3)
      const nextValue = Math.round(value * eased)
      setDisplay(nextValue)

      if (frame < frames) requestAnimationFrame(tick)
    }

    const id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [duration, value])

  return <span>{display}{suffix}</span>
}
