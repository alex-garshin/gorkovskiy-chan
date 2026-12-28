const dialog = document.querySelector('#video-popup')
const container = dialog?.querySelector('[data-video-popup-content]')
let previousOverflow = ''

function getVideoUrl(value) {
  const source = value.trim().startsWith('<')
    ? new DOMParser().parseFromString(value, 'text/html').querySelector('iframe')?.getAttribute('src')
    : value.trim()
  if (!source) return null

  try {
    const url = new URL(source)
    if (url.protocol !== 'https:' || !['vk.ru', 'vk.com', 'vkvideo.ru', 'www.vkvideo.ru'].includes(url.hostname)) return null

    const video = url.pathname.match(/^\/video(-?\d+)_(\d+)\/?$/)
    if (video) {
      const embed = new URL('https://vk.ru/video_ext.php')
      embed.searchParams.set('oid', video[1])
      embed.searchParams.set('id', video[2])
      embed.searchParams.set('hd', '3')
      return embed.href
    }

    if (url.pathname === '/video_ext.php' && /^-?\d+$/.test(url.searchParams.get('oid') || '') && /^\d+$/.test(url.searchParams.get('id') || '')) return url.href
  } catch {
    return null
  }
  return null
}

export function openVideoPopup(value) {
  if (!dialog || dialog.open || typeof value !== 'string') return
  const src = getVideoUrl(value)
  if (!src) return

  const iframe = document.createElement('iframe')
  iframe.src = src
  iframe.title = 'Видеоплеер VK Видео'
  iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock'
  iframe.allowFullscreen = true
  container.replaceChildren(iframe)
  previousOverflow = document.body.style.overflow
  dialog.showModal()
  document.body.style.overflow = 'hidden'
}

if (dialog) {
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-video]')
    if (!trigger || !getVideoUrl(trigger.dataset.video)) return
    event.preventDefault()
    openVideoPopup(trigger.dataset.video)
  })

  dialog.querySelector('[data-video-popup-close]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const bounds = dialog.getBoundingClientRect()
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
  })
  dialog.addEventListener('close', () => {
    container.replaceChildren()
    document.body.style.overflow = previousOverflow
  })
}
