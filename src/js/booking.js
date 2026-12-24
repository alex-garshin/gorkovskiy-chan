const booking = document.querySelector('main:not(.page--contacts):not(.page--text) > .booking')

if (booking) {
  const section = booking.nextElementSibling

  if (section?.tagName === 'SECTION') {
    const slot = document.createComment('Booking position above the mobile breakpoint')
    booking.before(slot)
    const mobile = window.matchMedia('(max-width: 575px)')
    const sync = () => {
      if (mobile.matches) section.prepend(booking)
      else slot.after(booking)
    }

    sync()
    mobile.addEventListener('change', sync)
  }
}
