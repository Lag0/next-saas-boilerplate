import Stripe from 'stripe'

import { env } from '@/env'

export const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
	apiVersion: '2024-12-18.acacia',
	typescript: true,
})

// Price IDs - Configure these in your Stripe Dashboard
// Then add them here for easy reference
export const STRIPE_PRICES = {
	// Example: PRO_MONTHLY: 'price_xxx',
	// Example: PRO_YEARLY: 'price_xxx',
} as const

// Helper to create checkout session
export const createCheckoutSession = async ({
	customerId,
	priceId,
	successUrl,
	cancelUrl,
	metadata,
}: {
	customerId: string
	priceId: string
	successUrl: string
	cancelUrl: string
	metadata?: Record<string, string>
}) => {
	return stripe.checkout.sessions.create({
		customer: customerId,
		mode: 'subscription',
		payment_method_types: ['card'],
		line_items: [{ price: priceId, quantity: 1 }],
		success_url: successUrl,
		cancel_url: cancelUrl,
		metadata,
	})
}

// Helper to create customer portal session
export const createPortalSession = async ({
	customerId,
	returnUrl,
}: {
	customerId: string
	returnUrl: string
}) => {
	return stripe.billingPortal.sessions.create({
		customer: customerId,
		return_url: returnUrl,
	})
}

// Helper to create a customer
export const createCustomer = async ({ email, name }: { email: string; name?: string }) => {
	return stripe.customers.create({
		email,
		name,
	})
}

// Helper to get subscription
export const getSubscription = async (subscriptionId: string) => {
	return stripe.subscriptions.retrieve(subscriptionId)
}

// Helper to cancel subscription
export const cancelSubscription = async (subscriptionId: string, immediately = false) => {
	if (immediately) {
		return stripe.subscriptions.cancel(subscriptionId)
	}
	return stripe.subscriptions.update(subscriptionId, {
		cancel_at_period_end: true,
	})
}
