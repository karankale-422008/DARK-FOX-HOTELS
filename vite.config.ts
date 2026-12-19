import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { handleApiRequest } from './server/apiHandler.mjs'

function darkFoxApiPlugin() {
  const attach = (middlewares: {
    use: (
      handler: (
        req: import('node:http').IncomingMessage,
        res: import('node:http').ServerResponse,
        next: () => void
      ) => void
    ) => void
  }) => {
    middlewares.use((req, res, next) => {
      if (req.url && req.url.startsWith('/api/')) {
        void handleApiRequest(req, res).then((handled) => {
          if (!handled) next()
        })
        return
      }
      // Clean extensionless page aliases during dev/preview
      if (req.url) {
        const [pathname, search] = req.url.split('?')
        const qs = search ? `?${search}` : ''
        if (pathname === '/company') req.url = `/company.html${qs}`
        if (pathname === '/hotel') req.url = `/hotel.html${qs}`
        if (pathname === '/menu') req.url = `/menu.html${qs}`
      }
      next()
    })
  }

  return {
    name: 'dark-fox-internal-api',
    configureServer(server: { middlewares: Parameters<typeof attach>[0] }) {
      attach(server.middlewares)
    },
    configurePreviewServer(server: { middlewares: Parameters<typeof attach>[0] }) {
      attach(server.middlewares)
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), darkFoxApiPlugin()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        company: resolve(__dirname, 'company.html'),
        hotel: resolve(__dirname, 'hotel.html'),
        menu: resolve(__dirname, 'menu.html'),
      },
    },
  },
})
