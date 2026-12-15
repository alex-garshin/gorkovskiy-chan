import './gallery-lightbox.js'
import Swiper from 'swiper'
import { Navigation } from 'swiper/modules'
import 'swiper/css'

document.querySelectorAll('[data-house-gallery], [data-photo-gallery]').forEach((root) => {
  new Swiper(root.querySelector('.swiper'), {
    modules: [Navigation],
    slidesPerView: 1,
    spaceBetween: 16,
    speed: 550,
    grabCursor: true,
    observer: true,
    observeParents: true,
    navigation: {
      prevEl: root.querySelector('[data-house-gallery-prev]'),
      nextEl: root.querySelector('[data-house-gallery-next]'),
    },
    breakpoints: {
      576: {
        slidesPerView: 2,
        spaceBetween: 20,
      },
      1400: {
        slidesPerView: 2,
        spaceBetween: 24,
      },
    },
  })
})
