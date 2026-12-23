import Swiper from 'swiper'
import { Navigation, Keyboard } from 'swiper/modules'
import 'swiper/css'

const root = document.querySelector('[data-reviews]')

if (root) {
  const track = root.querySelector('.swiper-wrapper')
  const cards = [...track.children]
  const dialog = root.querySelector('[data-review-dialog]')
  let filtered = cards
  let current = 0
  let opener = null
  let previousOverflow = ''
  const slider = new Swiper(root.querySelector('[data-reviews-slider]'), {
    modules: [Navigation, Keyboard],
    slidesPerView: 1,
    spaceBetween: 16,
    speed: 450,
    grabCursor: true,
    keyboard: { enabled: true, onlyInViewport: true },
    navigation: {
      prevEl: root.querySelector('[data-reviews-prev]'),
      nextEl: root.querySelector('[data-reviews-next]'),
    },
    breakpoints: { 768: { slidesPerView: 2 }, 1200: { slidesPerView: 3 } },
  })

  const filter = root.querySelector('[data-reviews-filter]')
  const toggle = filter.querySelector('[data-reviews-filter-toggle]')
  const list = filter.querySelector('.reviews__filter-list')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let filterAnimation = null
  const setFilterOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    filterAnimation?.cancel()
    list.inert = !open
    if (reducedMotion.matches) {
      list.hidden = !open
      return
    }
    if (open) list.hidden = false
    else if (list.hidden) return
    filterAnimation = list.animate(
      open
        ? [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'translateY(0)' }]
        : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(-8px)' }],
      { duration: 180, easing: 'ease-out' },
    )
    filterAnimation.onfinish = () => {
      list.hidden = !open
      filterAnimation = null
    }
  }
  toggle.addEventListener('click', () => setFilterOpen(toggle.getAttribute('aria-expanded') !== 'true'))
  toggle.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown') return
    event.preventDefault()
    setFilterOpen(true)
    list.querySelector('button').focus()
  })
  list.addEventListener('click', (event) => {
    const option = event.target.closest('[data-reviews-value]')
    if (!option) return
    const value = option.dataset.reviewsValue
    filtered = cards.filter(card => !value || card.dataset.reviewHouse === value)
    track.replaceChildren(...filtered)
    slider.update()
    slider.slideTo(0, 0)
    filter.querySelector('[data-reviews-filter-label]').textContent = option.textContent
    list.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button === option)))
    setFilterOpen(false)
    toggle.focus()
  })
  filter.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      setFilterOpen(false)
      toggle.focus()
    }
    if (event.target === toggle || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const options = [...list.querySelectorAll('button')]
    let index = options.indexOf(document.activeElement)
    if (event.key === 'Home') index = 0
    else if (event.key === 'End') index = options.length - 1
    else index = (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length
    options[index].focus()
  })
  document.addEventListener('click', (event) => {
    if (!filter.contains(event.target)) setFilterOpen(false)
  })
  filter.addEventListener('focusout', (event) => {
    if (!filter.contains(event.relatedTarget)) setFilterOpen(false)
  })

  const show = (index) => {
    current = (index + filtered.length) % filtered.length
    const card = filtered[current]
    const full = card.querySelector('[data-review-full]').content
    dialog.querySelector('#review-dialog-title').textContent = card.querySelector('.review-card__name').textContent
    dialog.querySelector('[data-review-meta]').replaceChildren(...[...card.querySelector('.review-card__meta').childNodes].map(node => node.cloneNode(true)))
    dialog.querySelector('[data-review-photo]').replaceChildren(full.querySelector('img').cloneNode(true))
    dialog.querySelector('[data-review-text]').replaceChildren(...[...full.querySelectorAll('p')].map(paragraph => paragraph.cloneNode(true)))
    for (const button of dialog.querySelectorAll('[data-review-prev], [data-review-next]')) button.hidden = filtered.length < 2
  }

  const switchReview = (direction) => {
    if (filtered.length < 2) return
    const layout = dialog.querySelector('.review-dialog__layout')
    layout.getAnimations().forEach(animation => animation.cancel())
    show(current + direction)
    layout.scrollTop = 0
    if (!reducedMotion.matches) {
      layout.animate(
        [{ opacity: 0, transform: `translateX(${direction * 12}px)` }, { opacity: 1, transform: 'translateX(0)' }],
        { duration: 260, easing: 'ease-out' },
      )
    }
  }

  track.addEventListener('click', (event) => {
    const card = event.target.closest('.review-card')
    if (!card || !slider.allowClick) return
    opener = card.querySelector('[data-review-open]')
    show(filtered.indexOf(card))
    previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    slider.keyboard.disable()
    dialog.classList.toggle('review-dialog--pointer-open', event.detail > 0)
    dialog.showModal()
    dialog.querySelector('[data-review-close]').focus()
  })
  dialog.querySelector('[data-review-close]').addEventListener('click', () => dialog.close())
  dialog.querySelector('[data-review-prev]').addEventListener('click', () => switchReview(-1))
  dialog.querySelector('[data-review-next]').addEventListener('click', () => switchReview(1))
  dialog.addEventListener('keydown', (event) => {
    dialog.classList.remove('review-dialog--pointer-open')
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      switchReview(event.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow
    slider.keyboard.enable()
    opener?.focus()
  })
}
