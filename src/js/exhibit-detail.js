import exhibits from '../data/exhibits.json'

const id = new URLSearchParams(window.location.search).get('id')
const exhibit = exhibits.find((item) => item.id === id) || exhibits[0]
const detail = document.querySelector('.exhibit-detail')

if (detail) {
  document.title = `${exhibit.title} — Горьковский Чан`
  detail.querySelector('#exhibit-title').textContent = exhibit.title
  detail.querySelector('.exhibit-detail__category').textContent = exhibit.label
  detail.querySelector('.exhibit-detail__back').href = `/totems/?category=${exhibit.category}#collection`
  const paragraphs = detail.querySelectorAll('.exhibit-detail__text p')
  paragraphs[0].textContent = exhibit.history
  paragraphs[1].textContent = exhibit.meaning
  detail.querySelector('[data-main-photo]').alt = `${exhibit.title} — временное фото территории`
  detail.querySelectorAll('.exhibit-detail__symbols li').forEach((symbol, index) => {
    symbol.querySelector('strong').textContent = exhibit.symbols[index].text
    symbol.querySelector('.exhibit-detail__icon').src = `/img/icon/totem-card-img-${index + 1}.svg`
  })
  const painting = exhibit.category === 'paintings'
  const previous = detail.querySelector('[data-exhibit-prev]')
  const next = detail.querySelector('[data-exhibit-next]')
  previous.href = `/totems/card/?id=${exhibit.previous}`
  next.href = `/totems/card/?id=${exhibit.next}`
  previous.querySelector('span').textContent = painting ? 'Предыдущая картина' : 'Предыдущий тотем'
  next.querySelector('span').textContent = painting ? 'Следующая картина' : 'Следующий тотем'
  detail.querySelector('.exhibit-detail__counter').textContent = `${exhibit.position} / ${exhibit.total}`
}

document.querySelectorAll('[data-exhibit-gallery]').forEach((gallery) => {
  const photo = gallery.querySelector('[data-main-photo]')
  const thumbs = [...gallery.querySelectorAll('[data-photo-position]')]
  const dialog = document.querySelector('.exhibit-lightbox')
  const enlarged = dialog.querySelector('img')
  const opener = gallery.querySelector('.exhibit-detail__expand')
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  let current = 0
  let scrollOverflow
  const animations = new Map()

  const updatePhoto = (image, animate) => {
    animations.get(image)?.cancel()
    image.src = thumbs[current].querySelector('img').src
    image.style.objectPosition = thumbs[current].dataset.photoPosition
    image.alt = `${exhibit.title} — ${thumbs[current].getAttribute('aria-label')}`
    if (animate && !reducedMotion.matches) {
      animations.set(image, image.animate([
        { opacity: 0, transform: 'scale(1.025)' },
        { opacity: 1, transform: 'scale(1)' },
      ], { duration: 300, easing: 'ease-out' }))
    }
  }

  const select = (index, animate = true) => {
    current = (index + thumbs.length) % thumbs.length
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-pressed', String(i === current)))
    const strip = gallery.querySelector('.exhibit-detail__thumbnails')
    const horizontal = window.matchMedia('(max-width: 575px)').matches
    const visibleStart = Math.min(Math.max(current - 3, 0), Math.max(thumbs.length - 4, 0))
    const first = thumbs[visibleStart]
    const offset = horizontal
      ? first.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft
      : first.getBoundingClientRect().top - strip.getBoundingClientRect().top + strip.scrollTop
    strip.scrollTo({
      left: horizontal ? offset : 0,
      top: horizontal ? 0 : offset,
      behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant',
    })
    updatePhoto(photo, animate)
    if (dialog.open) updatePhoto(enlarged, animate)
    dialog.querySelector('.exhibit-lightbox__counter').textContent = `${current + 1} / ${thumbs.length}`
  }

  thumbs.forEach((button, index) => {
    button.addEventListener('click', () => select(index))
  })
  gallery.querySelector('[data-gallery-prev]').addEventListener('click', () => select(current - 1))
  gallery.querySelector('[data-gallery-next]').addEventListener('click', () => select(current + 1))
  gallery.querySelector('.exhibit-detail__photo').addEventListener('click', () => {
    scrollOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    select(current)
    dialog.querySelector('.exhibit-lightbox__close').focus()
  })
  dialog.querySelector('.exhibit-lightbox__close').addEventListener('click', () => dialog.close())
  dialog.querySelector('.exhibit-lightbox__prev').addEventListener('click', () => select(current - 1))
  dialog.querySelector('.exhibit-lightbox__next').addEventListener('click', () => select(current + 1))
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.classList.contains('exhibit-lightbox__body')) dialog.close()
  })
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      select(current + (event.key === 'ArrowRight' ? 1 : -1))
    }
  })
  dialog.addEventListener('close', () => {
    document.body.style.overflow = scrollOverflow
    opener.focus()
  })
  gallery.addEventListener('keydown', (event) => {
    if (!thumbs.includes(event.target) || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    select(current + (event.key === 'ArrowRight' ? 1 : -1))
    thumbs[current].focus()
  })
  new ResizeObserver(() => select(current, false)).observe(gallery)
  select(0, false)
})
