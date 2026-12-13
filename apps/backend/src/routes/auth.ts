import { FastifyInstance } from 'fastify'
import { db } from '../db/pool'
import { v4 as uuidv4 } from 'uuid'
import crypto from 'crypto'

function hashPassword(p: string) {
  return crypto.createHash('sha256').update(p).digest('hex')
}

function randomColor() {
  const colors = ['#FF5733','#33FF57','#3357FF','#FF33F5','#F5FF33','#33FFF5','#FF8C33','#8C33FF']
  return colors[Math.floor(Math.random() * colors.length)]
}

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', async (req, reply) => {
    const { username, email, password } = req.body as any
    if (!username || !email || !password)
      return reply.status(400).send({ success: false, error: 'Missing fields' })

    const exists = await db.query(
      'SELECT id FROM users WHERE email=$1 OR username=$2', [email, username]
    )
    if (exists.rows.length > 0)
      return reply.status(409).send({ success: false, error: 'Already taken' })

    const result = await db.query(
      `INSERT INTO users (id,username,email,password,color)
       VALUES ($1,$2,$3,$4,$5)
       RETURNING id,username,email,color,created_at`,
      [uuidv4(), username, email, hashPassword(password), randomColor()]
    )
    const user = result.rows[0]
    const token = app.jwt.sign({ userId: user.id, username: user.username })
    return reply.status(201).send({ success: true, data: { token, user } })
  })

  app.post('/login', async (req, reply) => {
    const { email, password } = req.body as any
    const result = await db.query(
      `SELECT id, username, email, color, created_at FROM users
       WHERE email=$1 AND password=$2`,
      [email, hashPassword(password)]
    )
    if (result.rows.length === 0)
      return reply.status(401).send({ success: false, error: 'Invalid credentials' })

    const user = result.rows[0]
    const token = app.jwt.sign({ userId: user.id, username: user.username })
    return reply.send({ success: true, data: { token, user } })
  })
}