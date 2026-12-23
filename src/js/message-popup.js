const dialog = document.querySelector('#message-popup')
let previousOverflow = ''

// Import this function or add data-message-popup-open to an opening button.
export function openMessagePopup() {
  if (!dialog || dialog.open) return
  previousOverflow = document.body.style.overflow
  dialog.showModal()
  document.body.style.overflow = 'hidden'
}

if (dialog) {
  dialog.querySelector('[data-message-popup-close]').addEventListener('click', () => dialog.close())

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-message-popup-open]')
    if (!trigger) return
    event.preventDefault()
    openMessagePopup()
  })

  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
  })

  dialog.addEventListener('close', () => {
    document.body.style.overflow = previousOverflow
  })
}
