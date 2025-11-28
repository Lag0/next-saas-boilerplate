import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { migrate } from 'drizzle-orm/neon-http/migrator'

const runMigrations = async () => {
	if (!process.env.DATABASE_URL) {
		throw new Error('DATABASE_URL is not set')
	}

	const sql = neon(process.env.DATABASE_URL)
	const db = drizzle(sql)

	console.log('Running migrations...')

	await migrate(db, { migrationsFolder: './drizzle/migrations' })

	console.log('Migrations completed!')
	process.exit(0)
}

runMigrations().catch((err) => {
	console.error('Migration failed!', err)
	process.exit(1)
})
