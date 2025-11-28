import { auth } from '@clerk/nextjs/server'
import type { Context, Next } from 'hono'

export const authMiddleware = async (c: Context, next: Next) => {
	const { userId } = await auth()

	if (!userId) {
		return c.json({ error: 'Unauthorized' }, 401)
	}

	c.set('userId', userId)
	await next()
}
