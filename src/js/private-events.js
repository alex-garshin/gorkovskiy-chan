import './gallery-lightbox.js'
import Swiper from 'swiper'
import { Navigation, A11y } from 'swiper/modules'
import 'swiper/css'
import flatpickr from 'flatpickr'
import { Russian } from 'flatpickr/dist/l10n/ru.js'
import 'flatpickr/dist/flatpickr.css'

const galleries = [...document.querySelectorAll('[data-private-gallery]')].map((root) => new Swiper(root.querySelector('.swiper'), {
  modules: [Navigation, A11y],
  slidesPerView: 1.12,
  spaceBetween: 12,
  speed: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 550,
  grabCursor: true,
  observer: true,
  observeParents: true,
  navigation: {
    prevEl: root.querySelector('[data-gallery-prev]'),
    nextEl: root.querySelector('[data-gallery-next]'),
  },
  a11y: { prevSlideMessage: 'Предыдущая фотография', nextSlideMessage: 'Следующая фотография', slideLabelMessage: 'Фото {{index}} из {{slidesLength}}' },
  breakpoints: { 576: { slidesPerView: 2.15 }, 992: { slidesPerView: 2.5 } },
}))

document.querySelector('[data-event-formats]')?.addEventListener('event-format-change', () => {
  requestAnimationFrame(() => galleries.forEach((gallery) => gallery.update()))
})

const form = document.querySelector('[data-event-request]')
if (form) {
  const date = form.elements.date
  const picker = flatpickr(date, {
    locale: Russian,
    dateFormat: 'd.m.Y',
    ariaDateFormat: 'j F Y',
    minDate: 'today',
    disableMobile: true,
    allowInput: true,
    onReady: (_, __, instance) => instance.calendarContainer.classList.add('event-datepicker'),
  })
  const phone = form.elements.phone
  const name = form.elements.name
  const format = form.elements.format
  const validate = () => {
    date.setCustomValidity(picker.selectedDates.length ? '' : 'Выберите предполагаемую дату в календаре.')
    phone.setCustomValidity(phone.value.replace(/\D/g, '').length === 11 ? '' : 'Введите номер телефона полностью.')
    name.setCustomValidity(name.value.trim() ? '' : 'Укажите ваше имя.')
    format.setCustomValidity(format.value.trim() ? '' : 'Укажите формат мероприятия.')
  }
  form.addEventListener('input', validate)
  date.addEventListener('change', validate)
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    validate()
    if (!form.reportValidity()) return
    const status = form.querySelector('[data-request-status]')
    status.textContent = 'Поля заполнены верно. Отправка заявок пока не подключена. Свяжитесь с нами по телефону +7-930-250-03-69.'
    status.hidden = false
  })
}
