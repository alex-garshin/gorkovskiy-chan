// Shared TravelLine integration from the previous WordPress theme.
const widgets = [
  ['search-form', 'tl-search-form'],
  ['booking-form', 'tl-booking-form'],
  ['guest-account', 'tl-guest-account'],
].filter(([, container]) => document.getElementById(container))

if (widgets.length) {
  const queue = [
    ['setContext', 'TL-INT-gorkiychan_2023-09-26', 'ru'],
    ...widgets.map(([widget, container]) => ['embed', widget, { container }]),
  ]
  const travelline = window.travelline ||= {}
  const integration = travelline.integration ||= {}
  integration.__cq = (integration.__cq || []).concat(queue)

  if (!integration.__loader) {
    integration.__loader = true
    const hosts = ['ru-ibe.tlintegration.ru', 'ibe.tlintegration.ru', 'ibe.tlintegration.com']
    function load(index) {
      if (index >= hosts.length) return
      const script = document.createElement('script')
      script.async = true
      script.src = `https://${hosts[index]}/integration/loader.js`
      script.onerror = script.onload = () => {
        if (window.TL) return
        script.remove()
        load(index + 1)
      }
      document.head.append(script)
    }
    load(0)
  }
}
