import { FastifyInstance } from 'fastify'
import { db } from '../db/pool'
import { v4 as uuidv4 } from 'uuid'

export async function runRoutes(app: FastifyInstance) {
  // Start a new run
  app.post('/start', async (req, reply) => {
    const { userId } = req.body as any
    const result = await db.query(
      `INSERT INTO runs (id, user_id, status) VALUES ($1, $2, 'active') RETURNING *`,
      [uuidv4(), userId]
    )
    return reply.status(201).send({ success: true, data: result.rows[0] })
  })

  // Add a GPS point to an active run
  app.post('/point', async (req, reply) => {
    const { runId, userId, latitude, longitude, altitude, accuracy, timestamp } = req.body as any
    await db.query(
      `INSERT INTO run_points (run_id, user_id, location, altitude, accuracy, recorded_at)
       VALUES ($1, $2, ST_SetSRID(ST_MakePoint($3, $4), 4326), $5, $6, $7)`,
      [runId, userId, longitude, latitude, altitude, accuracy, new Date(timestamp)]
    )
    return reply.send({ success: true })
  })

  // End a run — builds the LineString path from points
  app.post('/end', async (req, reply) => {
    const { runId } = req.body as any

    const points = await db.query(
      `SELECT ST_X(location::geometry) as lng, ST_Y(location::geometry) as lat
       FROM run_points WHERE run_id=$1 ORDER BY recorded_at ASC`,
      [runId]
    )

    if (points.rows.length < 2) {
      await db.query(
        `UPDATE runs SET status='cancelled', ended_at=NOW() WHERE id=$1`, [runId]
      )
      return reply.send({ success: true, data: { status: 'cancelled' } })
    }

    const coords = points.rows.map((p: any) => `${p.lng} ${p.lat}`).join(',')
    const linestring = `LINESTRING(${coords})`

    await db.query(
      `UPDATE runs SET
        status='completed',
        ended_at=NOW(),
        path=ST_GeogFromText($1),
        distance_meters=ST_Length(ST_GeogFromText($1))
       WHERE id=$2`,
      [linestring, runId]
    )

    return reply.send({ success: true, data: { status: 'completed' } })
  })
}