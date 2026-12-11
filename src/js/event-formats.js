const root = document.querySelector('[data-event-formats]')

if (root) {
  const tabs = [...root.querySelectorAll('[role="tab"]')]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let panelAnimation
  const select = (tab) => {
    if (tab.getAttribute('aria-selected') === 'true') return
    panelAnimation?.cancel()
    root.querySelector('.collection__tabs').classList.toggle('is-author', tab.id === 'tab-author')
    tabs.forEach((item) => {
      const active = item === tab
      item.setAttribute('aria-selected', String(active))
      item.tabIndex = active ? 0 : -1
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active
    })
    if (!reducedMotion.matches) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'))
      panelAnimation = panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
    }
    root.dispatchEvent(new CustomEvent('event-format-change'))
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(tab))
    tab.addEventListener('keydown', (event) => {
      let next
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
      if (event.key === 'Home') next = 0
      if (event.key === 'End') next = tabs.length - 1
      if (next === undefined) return
      event.preventDefault()
      select(tabs[next])
      tabs[next].focus()
    })
  })
  if (new URLSearchParams(location.search).get('type') === 'author') select(tabs[1])
}
