import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const anthropicKey = env.ANTHROPIC_API_KEY || env.VITE_ANTHROPIC_API_KEY || ''

  const anthropicProxy = {
    '/api/anthropic': {
      target: 'https://api.anthropic.com',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/anthropic/, '/v1'),
      configure: (proxy) => {
        proxy.on('proxyReq', (proxyReq) => {
          if (anthropicKey) {
            proxyReq.setHeader('x-api-key', anthropicKey)
          }
          proxyReq.setHeader('anthropic-version', '2023-06-01')
          // Upstream sees browser Origin from the client; Anthropic requires this for CORS-eligible calls
          proxyReq.setHeader('anthropic-dangerous-direct-browser-access', 'true')
        })
      },
    },
  }

  return {
    plugins: [react(), tailwindcss()],
    server: { proxy: anthropicProxy },
    preview: { proxy: anthropicProxy },
  }
})
