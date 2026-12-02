import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { createChatHandler } from './server/chat.js'
import { createVisitHandler } from './server/visit.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const chat = createChatHandler(env)
  const visit = createVisitHandler(env)
  const attach = server => {
    server.middlewares.use('/api/chat', chat)
    server.middlewares.use('/api/visit', visit)
  }
  return { plugins: [react(), { name: 'portfolio-api', configureServer: attach, configurePreviewServer: attach }] }
})
