import React, { useEffect, useRef } from "react"

// Thin bar at the top of the viewport showing how far through the article you are.
const ReadingProgress = ({ targetId }) => {
  const bar = useRef(null)

  useEffect(() => {
    const update = () => {
      const target = document.getElementById(targetId)
      if (!target || !bar.current) return
      const rect = target.getBoundingClientRect()
      const total = rect.height - window.innerHeight
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1
      bar.current.style.transform = `scaleX(${progress})`
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [targetId])

  return (
    <div className="reading-progress" aria-hidden="true">
      <div className="reading-progress__bar" ref={bar} />
    </div>
  )
}

export default ReadingProgress
