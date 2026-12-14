document.querySelectorAll('[data-collection]').forEach((collection) => {
  const tabs = [...collection.querySelectorAll('[role="tab"]')]
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let animations = []

  const select = (tab) => {
    if (tab.getAttribute('aria-selected') === 'true') return
    animations.forEach((animation) => animation.cancel())
    animations = []
    collection.querySelector('.collection__tabs').classList.toggle('is-paintings', tab.id === 'tab-paintings')
    tabs.forEach((item) => {
      const active = item === tab
      item.setAttribute('aria-selected', String(active))
      item.tabIndex = active ? 0 : -1
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active
    })
    if (!reducedMotion.matches) {
      const panel = document.getElementById(tab.getAttribute('aria-controls'))
      animations = [...panel.querySelectorAll('.collection-card')].map((card, index) =>
        card.animate(
          [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 320, delay: index * 35, easing: 'ease-out', fill: 'backwards' },
        ),
      )
    }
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

  const category = new URLSearchParams(window.location.search).get('category')
  const initialTab = tabs.find((tab) => tab.id === `tab-${category}`)
  if (initialTab) select(initialTab)
})
