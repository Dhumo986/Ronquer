import Fastify from 'fastify'
import cors from '@fastify/cors'
import jwt from '@fastify/jwt'
import websocket from '@fastify/websocket'
import dotenv from 'dotenv'
import { checkDbConnection } from './db/pool'
import { authRoutes } from './routes/auth'
import { runRoutes } from './routes/runs'
import { territoryRoutes } from './routes/territory'
import { leaderboardRoutes } from './routes/leaderboard'

dotenv.config()

const app = Fastify({ logger: true })

async function main() {
  await app.register(cors, { origin: '*' })
  await app.register(jwt, { secret: process.env.JWT_SECRET || 'dev_secret' })
  await app.register(websocket)

  await app.register(authRoutes, { prefix: '/auth' })
  await app.register(runRoutes, { prefix: '/runs' })
  await app.register(territoryRoutes, { prefix: '/territory' })
  await app.register(leaderboardRoutes, { prefix: '/leaderboard' })

  app.get('/health', async () => ({ status: 'ok' }))

  await checkDbConnection()
  await app.listen({ port: Number(process.env.PORT) || 3000, host: '0.0.0.0' })
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})