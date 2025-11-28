import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { eq } from 'drizzle-orm'

import { stripe } from '@/shared/lib/stripe'
import { db } from '@/server/db'
import { subscriptions } from '@/server/db/schema'
import { env } from '@/env'

export const POST = async (req: Request) => {
	const body = await req.text()
	const headersList = await headers()
	const signature = headersList.get('Stripe-Signature')

	if (!signature) {
		return NextResponse.json({ error: 'Missing signature' }, { status: 400 })
	}

	let event: Stripe.Event

	try {
		event = stripe.webhooks.constructEvent(body, signature, env.STRIPE_WEBHOOK_SECRET)
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : 'Unknown error'
		console.error(`Webhook signature verification failed: ${errorMessage}`)
		return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
	}

	try {
		switch (event.type) {
			case 'checkout.session.completed': {
				const session = event.data.object as Stripe.Checkout.Session

				if (session.mode === 'subscription' && session.subscription) {
					const subscription = await stripe.subscriptions.retrieve(
						session.subscription as string
					)

					await db
						.update(subscriptions)
						.set({
							stripeSubscriptionId: subscription.id,
							stripePriceId: subscription.items.data[0]?.price.id,
							status: subscription.status,
							currentPeriodStart: new Date(subscription.current_period_start * 1000),
							currentPeriodEnd: new Date(subscription.current_period_end * 1000),
							updatedAt: new Date(),
						})
						.where(eq(subscriptions.stripeCustomerId, session.customer as string))
				}
				break
			}

			case 'customer.subscription.updated': {
				const subscription = event.data.object as Stripe.Subscription

				await db
					.update(subscriptions)
					.set({
						stripePriceId: subscription.items.data[0]?.price.id,
						status: subscription.status,
						currentPeriodStart: new Date(subscription.current_period_start * 1000),
						currentPeriodEnd: new Date(subscription.current_period_end * 1000),
						cancelAtPeriodEnd: subscription.cancel_at_period_end
							? new Date(subscription.cancel_at! * 1000)
							: null,
						updatedAt: new Date(),
					})
					.where(eq(subscriptions.stripeCustomerId, subscription.customer as string))
				break
			}

			case 'customer.subscription.deleted': {
				const subscription = event.data.object as Stripe.Subscription

				await db
					.update(subscriptions)
					.set({
						status: 'canceled',
						stripeSubscriptionId: null,
						stripePriceId: null,
						currentPeriodStart: null,
						currentPeriodEnd: null,
						cancelAtPeriodEnd: null,
						updatedAt: new Date(),
					})
					.where(eq(subscriptions.stripeCustomerId, subscription.customer as string))
				break
			}

			case 'invoice.payment_succeeded': {
				const invoice = event.data.object as Stripe.Invoice

				if (invoice.subscription) {
					const subscription = await stripe.subscriptions.retrieve(
						invoice.subscription as string
					)

					await db
						.update(subscriptions)
						.set({
							status: subscription.status,
							currentPeriodStart: new Date(subscription.current_period_start * 1000),
							currentPeriodEnd: new Date(subscription.current_period_end * 1000),
							updatedAt: new Date(),
						})
						.where(eq(subscriptions.stripeCustomerId, invoice.customer as string))
				}
				break
			}

			case 'invoice.payment_failed': {
				const invoice = event.data.object as Stripe.Invoice

				await db
					.update(subscriptions)
					.set({
						status: 'past_due',
						updatedAt: new Date(),
					})
					.where(eq(subscriptions.stripeCustomerId, invoice.customer as string))
				break
			}

			default:
				console.log(`Unhandled event type: ${event.type}`)
		}

		return NextResponse.json({ received: true })
	} catch (err) {
		const errorMessage = err instanceof Error ? err.message : 'Unknown error'
		console.error(`Webhook handler failed: ${errorMessage}`)
		return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 })
	}
}
