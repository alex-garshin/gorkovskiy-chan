document.querySelectorAll('[data-collection]').forEach((collection) => {
  let tabs = [...collection.querySelectorAll('[role="tab"]')]
  if (!tabs.length) return
  const tablist = collection.querySelector('[role="tablist"]')
  const updateIndicator = () => {
    const active = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true')
    if (!active) return
    tablist.style.setProperty('--tab-left', `${active.offsetLeft}px`)
    tablist.style.setProperty('--tab-top', `${active.offsetTop}px`)
    tablist.style.setProperty('--tab-width', `${active.offsetWidth}px`)
    tablist.style.setProperty('--tab-height', `${active.offsetHeight}px`)
  }
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let animations = []

  let selectedTab
  const select = (tab, animate = true) => {
    if (animate && selectedTab === tab) return
    selectedTab = tab
    animations.forEach((animation) => animation.cancel())
    animations = []
    tabs.forEach((item) => {
      const active = item === tab
      item.setAttribute('aria-selected', String(active))
      item.tabIndex = active ? 0 : -1
    })
    const panel = [...collection.querySelectorAll('[role="tabpanel"]')].find((item) => item.id === tab.getAttribute('aria-controls'))
    collection.querySelectorAll('[role="tabpanel"]').forEach((item) => {
      item.hidden = item !== panel
    })
    updateIndicator()
    if (panel && animate && !reducedMotion.matches) {
      animations = [...panel.querySelectorAll('.collection-card')].map((card, index) =>
        card.animate(
          [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 320, delay: index * 35, easing: 'ease-out', fill: 'backwards' },
        ),
      )
    }
  }

  tablist.addEventListener('click', (event) => {
    const tab = event.target.closest('[role="tab"]')
    if (tabs.includes(tab)) select(tab)
  })
  tablist.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(event.target)
    if (index < 0) return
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

  const category = new URLSearchParams(window.location.search).get('category')
  const initialTab = tabs.find((tab) => tab.id === `tab-${category}`)
  select(initialTab || tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0], false)
  updateIndicator()
  const resizeObserver = new ResizeObserver(updateIndicator)
  resizeObserver.observe(tablist)
  tabs.forEach((tab) => resizeObserver.observe(tab))
  new MutationObserver(() => {
    tabs.forEach((tab) => resizeObserver.unobserve(tab))
    tabs = [...tablist.querySelectorAll('[role="tab"]')]
    tabs.forEach((tab) => resizeObserver.observe(tab))
    if (tabs.length) select(tabs.includes(selectedTab) ? selectedTab : tabs[0], false)
  }).observe(tablist, { childList: true, subtree: true })
})
