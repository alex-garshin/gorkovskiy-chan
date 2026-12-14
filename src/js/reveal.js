const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const items = document.querySelectorAll('.reveal')

if (reduced || !('IntersectionObserver' in window)) {
  items.forEach((el) => el.classList.add('is-revealed'))
} else if (items.length) {
  const pending = new Set(items)
  const reveal = (el) => {
    el.classList.add('is-revealed')
    pending.delete(el)
    io.unobserve(el)
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        reveal(entry.target)
      })
    },
    {
      root: null,
      // Start inside the viewport so the movement is visible while scrolling.
      rootMargin: '0px 0px -18% 0px',
      threshold: 0,
    },
  )

  // At the document end, there may be no room to reach the normal trigger.
  // Check again on scroll, resize and layout changes (including tab switches).
  let frame = 0
  const checkEnd = () => {
    frame = 0
    const viewport = window.innerHeight
    const remaining = document.documentElement.scrollHeight - window.scrollY - viewport
    if (remaining > 80) return
    pending.forEach((el) => {
      if (!el.getClientRects().length) return
      const rect = el.getBoundingClientRect()
      // Include the entrance translation when checking visibility.
      if (rect.top < viewport + 64 && rect.bottom > 0) reveal(el)
    })
  }
  const scheduleEndCheck = () => {
    if (!frame) frame = requestAnimationFrame(checkEnd)
  }
  window.addEventListener('scroll', scheduleEndCheck, { passive: true })
  window.addEventListener('resize', scheduleEndCheck)
  if ('ResizeObserver' in window) {
    const layoutObserver = new ResizeObserver(scheduleEndCheck)
    layoutObserver.observe(document.body)
  }

  requestAnimationFrame(() => {
    items.forEach((el) => {
      if (el.closest('.hero') || el.closest('.house-hero')) {
        reveal(el)
        return
      }
      io.observe(el)
    })
    scheduleEndCheck()
  })
}
