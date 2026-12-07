import { defineConfig } from 'vite'
import { resolve } from 'node:path'
import handlebars from 'vite-plugin-handlebars'

const root = import.meta.dirname

// Directory pages have a canonical URL ending in a slash.
function redirectDirectoryPages(server) {
  server.middlewares.use((req, res, next) => {
    const url = new URL(req.url, 'http://localhost')
    if (!['/contacts', '/house', '/banya', '/totems'].includes(url.pathname)) {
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
          home: /\/(house|banya|contacts|totems)(\/|$)/.test(path) ? '/' : '',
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
        house: resolve(root, 'house/index.html'),
        banya: resolve(root, 'banya/index.html'),
        contacts: resolve(root, 'contacts/index.html'),
        totems: resolve(root, 'totems/index.html'),
      },
    },
  },
})

