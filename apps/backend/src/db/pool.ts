import { Pool } from 'pg'
import dotenv from 'dotenv'
dotenv.config()

export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
})

export async function checkDbConnection() {
  const client = await db.connect()
  await client.query('SELECT 1')
  client.release()
  console.log('✅ Database connected')
}