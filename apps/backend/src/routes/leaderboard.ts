import { FastifyInstance } from 'fastify'
import { db } from '../db/pool'

export async function leaderboardRoutes(app: FastifyInstance) {
  app.get('/', async (req, reply) => {
    const result = await db.query(
      `SELECT u.id as user_id, u.username, u.color,
              COALESCE(t.area_m2, 0) as total_area_m2,
              RANK() OVER (ORDER BY COALESCE(t.area_m2, 0) DESC) as rank
       FROM users u
       LEFT JOIN territories t ON t.user_id = u.id
       ORDER BY total_area_m2 DESC
       LIMIT 50`
    )
    return reply.send({ success: true, data: result.rows })
  })
}