import { FastifyInstance } from 'fastify'
import { db } from '../db/pool'
import { v4 as uuidv4 } from 'uuid'

export async function territoryRoutes(app: FastifyInstance) {
  // Get all territories (for map display)
  app.get('/', async (req, reply) => {
    const result = await db.query(
      `SELECT t.id, t.user_id, u.username, u.color,
              ST_AsGeoJSON(t.zone)::json as zone,
              t.area_m2, t.updated_at
       FROM territories t
       JOIN users u ON u.id = t.user_id`
    )
    return reply.send({ success: true, data: result.rows })
  })

  // Claim territory after a run completes
  app.post('/claim', async (req, reply) => {
    const { runId, userId } = req.body as any

    // Build a buffered polygon from the run path (10 meter buffer)
    const run = await db.query(
      `SELECT ST_Buffer(path::geometry, 0.0001) as zone
       FROM runs WHERE id=$1 AND user_id=$2 AND status='completed'`,
      [runId, userId]
    )

    if (run.rows.length === 0)
      return reply.status(404).send({ success: false, error: 'Run not found' })

    const zone = run.rows[0].zone

    // Check for overlapping territories from other users
    const overlapping = await db.query(
      `SELECT id, user_id FROM territories
       WHERE ST_Intersects(zone::geometry, $1) AND user_id != $2`,
      [zone, userId]
    )

    // Delete stolen territories
    for (const t of overlapping.rows) {
      await db.query(
        `INSERT INTO territory_history (id, stolen_from_id, stolen_by_id, zone, area_m2)
         SELECT $1, user_id, $2, zone, area_m2 FROM territories WHERE id=$3`,
        [uuidv4(), userId, t.id]
      )
      await db.query('DELETE FROM territories WHERE id=$1', [t.id])
    }

    // Upsert the new territory
    await db.query(
      `INSERT INTO territories (id, user_id, zone, area_m2)
       VALUES ($1, $2, $3::geography, ST_Area($3::geography))
       ON CONFLICT (user_id) DO UPDATE
       SET zone = ST_Union(territories.zone::geometry, $3)::geography,
           area_m2 = ST_Area(ST_Union(territories.zone::geometry, $3)::geography),
           updated_at = NOW()`,
      [uuidv4(), userId, zone]
    )

    return reply.send({ success: true, data: { stolen: overlapping.rows.length } })
  })
}