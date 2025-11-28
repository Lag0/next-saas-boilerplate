import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { eq } from 'drizzle-orm'

import { db } from '@/server/db'
import { subscriptions, users } from '@/server/db/schema'
import {
	createCheckoutSession,
	createCustomer,
	createPortalSession,
	cancelSubscription,
} from '@/shared/lib/stripe'
import { env } from '@/env'

export const billingRoutes = new Hono()
	// Create checkout session
	.post(
		'/checkout',
		zValidator(
			'json',
			z.object({
				priceId: z.string().min(1),
			})
		),
		async (c) => {
			const { userId } = await auth()
			if (!userId) {
				return c.json({ error: 'Unauthorized' }, 401)
			}

			const { priceId } = c.req.valid('json')

			// Get user from database
			const user = await db.query.users.findFirst({
				where: eq(users.clerkId, userId),
			})

			if (!user) {
				return c.json({ error: 'User not found' }, 404)
			}

			// Check if user has a subscription record
			let subscription = await db.query.subscriptions.findFirst({
				where: eq(subscriptions.userId, user.id),
			})

			// Create Stripe customer if doesn't exist
			if (!subscription) {
				const customer = await createCustomer({
					email: user.email,
					name: user.name ?? undefined,
				})

				const [newSubscription] = await db
					.insert(subscriptions)
					.values({
						userId: user.id,
						stripeCustomerId: customer.id,
					})
					.returning()

				subscription = newSubscription
			}

			// Create checkout session
			const session = await createCheckoutSession({
				customerId: subscription.stripeCustomerId,
				priceId,
				successUrl: `${env.NEXT_PUBLIC_APP_URL}/dashboard?success=true`,
				cancelUrl: `${env.NEXT_PUBLIC_APP_URL}/dashboard?canceled=true`,
				metadata: {
					userId: user.id,
				},
			})

			return c.json({ url: session.url })
		}
	)
	// Create portal session (manage subscription)
	.post('/portal', async (c) => {
		const { userId } = await auth()
		if (!userId) {
			return c.json({ error: 'Unauthorized' }, 401)
		}

		// Get user from database
		const user = await db.query.users.findFirst({
			where: eq(users.clerkId, userId),
		})

		if (!user) {
			return c.json({ error: 'User not found' }, 404)
		}

		// Get subscription
		const subscription = await db.query.subscriptions.findFirst({
			where: eq(subscriptions.userId, user.id),
		})

		if (!subscription) {
			return c.json({ error: 'No subscription found' }, 404)
		}

		// Create portal session
		const session = await createPortalSession({
			customerId: subscription.stripeCustomerId,
			returnUrl: `${env.NEXT_PUBLIC_APP_URL}/dashboard`,
		})

		return c.json({ url: session.url })
	})
	// Get current subscription
	.get('/subscription', async (c) => {
		const { userId } = await auth()
		if (!userId) {
			return c.json({ error: 'Unauthorized' }, 401)
		}

		// Get user from database
		const user = await db.query.users.findFirst({
			where: eq(users.clerkId, userId),
		})

		if (!user) {
			return c.json({ error: 'User not found' }, 404)
		}

		// Get subscription
		const subscription = await db.query.subscriptions.findFirst({
			where: eq(subscriptions.userId, user.id),
		})

		if (!subscription) {
			return c.json({ subscription: null })
		}

		return c.json({
			subscription: {
				status: subscription.status,
				priceId: subscription.stripePriceId,
				currentPeriodEnd: subscription.currentPeriodEnd,
				cancelAtPeriodEnd: subscription.cancelAtPeriodEnd,
			},
		})
	})
	// Cancel subscription
	.post('/cancel', async (c) => {
		const { userId } = await auth()
		if (!userId) {
			return c.json({ error: 'Unauthorized' }, 401)
		}

		// Get user from database
		const user = await db.query.users.findFirst({
			where: eq(users.clerkId, userId),
		})

		if (!user) {
			return c.json({ error: 'User not found' }, 404)
		}

		// Get subscription
		const subscription = await db.query.subscriptions.findFirst({
			where: eq(subscriptions.userId, user.id),
		})

		if (!subscription?.stripeSubscriptionId) {
			return c.json({ error: 'No active subscription found' }, 404)
		}

		// Cancel at period end
		await cancelSubscription(subscription.stripeSubscriptionId, false)

		return c.json({ success: true })
	})
