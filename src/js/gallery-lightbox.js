// Only photo galleries opt in; card sliders are intentionally excluded.
const roots = document.querySelectorAll('[data-house-gallery], [data-private-gallery], [data-photo-gallery]')
const dialog = document.querySelector('[data-gallery-lightbox]')

if (dialog && roots.length) {
  const enlarged = dialog.querySelector('img')
  const counter = dialog.querySelector('.exhibit-lightbox__counter')
  let photos = []
  let current = 0
  let opener
  let scrollOverflow

  const show = (index) => {
    current = (index + photos.length) % photos.length
    const photo = photos[current]
    enlarged.src = photo.currentSrc || photo.src
    enlarged.alt = photo.alt
    counter.textContent = `${current + 1} / ${photos.length}`
  }
  const open = (photo, root) => {
    if (root.querySelector('.swiper')?.swiper?.allowClick === false) return
    photos = [...root.querySelectorAll('.swiper-slide img')]
    opener = photo
    show(photos.indexOf(photo))
    scrollOverflow = document.body.style.overflow
    dialog.showModal()
    document.body.style.overflow = 'hidden'
    dialog.querySelector('.exhibit-lightbox__close').focus()
  }

  roots.forEach((root) => {
    root.querySelectorAll('.swiper-slide img').forEach((photo) => {
      photo.tabIndex = 0
      photo.setAttribute('role', 'button')
      photo.setAttribute('aria-haspopup', 'dialog')
      photo.setAttribute('aria-label', `Открыть фото: ${photo.alt || 'фотография галереи'}`)
      photo.classList.add('gallery-photo')
      photo.addEventListener('click', () => open(photo, root))
      photo.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        open(photo, root)
      })
    })
  })

  dialog.querySelector('.exhibit-lightbox__close').addEventListener('click', () => dialog.close())
  dialog.querySelector('.exhibit-lightbox__prev').addEventListener('click', () => show(current - 1))
  dialog.querySelector('.exhibit-lightbox__next').addEventListener('click', () => show(current + 1))
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    show(current + (event.key === 'ArrowRight' ? 1 : -1))
  })
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.classList.contains('exhibit-lightbox__body') || event.target.classList.contains('exhibit-lightbox__stage')) dialog.close()
  })
  dialog.addEventListener('close', () => {
    document.body.style.overflow = scrollOverflow
    opener?.focus({ preventScroll: true })
    enlarged.removeAttribute('src')
  })
}
