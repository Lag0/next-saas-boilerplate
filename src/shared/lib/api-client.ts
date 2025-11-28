import { hc } from 'hono/client'

import type { AppType } from '@/server/api'

export const api = hc<AppType>(
	typeof window === 'undefined' ? (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000') : ''
)
