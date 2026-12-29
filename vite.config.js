import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import handlebars from 'vite-plugin-handlebars'
import { readFileSync } from 'node:fs'

const exhibits = JSON.parse(readFileSync(new URL('./src/data/exhibits.json', import.meta.url), 'utf8'))

const root = import.meta.dirname

// Directory pages have a canonical URL ending in a slash.
function redirectDirectoryPages(server) {
  server.middlewares.use((req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!['/about', '/events', '/contacts', '/house', '/banya', '/totems', '/totems/card', '/popup', '/privacy', '/booking', '/loyalty-program', '/lk'].includes(url.pathname)) {
      next()
      return
    }

    res.writeHead(302, { Location: `${url.pathname}/${url.search}` })
    res.end()
  })
}

export default defineConfig({
  plugins: [
    {
      name: 'directory-page-redirects',
      configureServer: redirectDirectoryPages,
      configurePreviewServer: redirectDirectoryPages,
    },
    handlebars({
      partialDirectory: resolve(root, 'src/partials'),
      context(pagePath) {
        const path = String(pagePath).replaceAll('\\', '/')
        return {
          exhibit: path.includes('/totems/card/') ? exhibits[0] : undefined,
          home: /\/(house|banya|contacts|totems|events|about|privacy|popup|booking|loyalty-program|lk)(\/|$)/.test(path) ? '/' : '',
        }
      },
    }),
  ],
  css: {
    preprocessorOptions: {
      scss: {
        api: 'modern-compiler',
      },
    },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        main: resolve(root, 'index.html'),
        popup: resolve(root, 'popup/index.html'),
        booking: resolve(root, 'booking/index.html'),
        loyalty: resolve(root, 'loyalty-program/index.html'),
        account: resolve(root, 'lk/index.html'),
        privacy: resolve(root, 'privacy/index.html'),
        about: resolve(root, 'about/index.html'),
        house: resolve(root, 'house/index.html'),
        banya: resolve(root, 'banya/index.html'),
        events: resolve(root, 'events/index.html'),
        contacts: resolve(root, 'contacts/index.html'),
        totems: resolve(root, 'totems/index.html'),
        exhibit: resolve(root, 'totems/card/index.html'),
      },
    },
  },
})

