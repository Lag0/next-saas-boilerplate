import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'

import { QueryProvider } from '@/shared/components/providers/query-provider'
import './globals.css'

export const metadata: Metadata = {
	title: 'Next.js SaaS Boilerplate',
	description: 'A modern SaaS boilerplate with Next.js, Hono, Clerk, and Stripe',
}

interface RootLayoutProps {
	children: React.ReactNode
}

const RootLayout = ({ children }: RootLayoutProps) => {
	return (
		<ClerkProvider>
			<html lang="pt-BR">
				<body className="min-h-screen font-sans antialiased">
					<QueryProvider>{children}</QueryProvider>
				</body>
			</html>
		</ClerkProvider>
	)
}

export default RootLayout
