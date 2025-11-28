import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'

import { healthRoutes } from './routes/health'
import { billingRoutes } from './routes/billing'

const app = new Hono().basePath('/api')

// Global middleware
app.use(logger())
app.use(
	cors({
		origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
		credentials: true,
	})
)

// Routes
app.route('/health', healthRoutes)
app.route('/billing', billingRoutes)

// Type export for client
export type AppType = typeof app

export { app }
