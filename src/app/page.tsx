import Link from 'next/link'
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs'

const HomePage = () => {
	return (
		<div className="flex min-h-screen flex-col">
			{/* Header */}
			<header className="border-b border-border">
				<div className="container mx-auto flex h-16 items-center justify-between px-4">
					<Link href="/" className="text-xl font-bold">
						SaaS Boilerplate
					</Link>
					<nav className="flex items-center gap-4">
						<SignedOut>
							<SignInButton mode="modal">
								<button className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
									Sign In
								</button>
							</SignInButton>
						</SignedOut>
						<SignedIn>
							<Link
								href="/dashboard"
								className="text-sm font-medium text-muted-foreground hover:text-foreground"
							>
								Dashboard
							</Link>
							<UserButton afterSignOutUrl="/" />
						</SignedIn>
					</nav>
				</div>
			</header>

			{/* Hero */}
			<main className="flex flex-1 flex-col items-center justify-center px-4">
				<div className="max-w-3xl text-center">
					<h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
						Build your SaaS faster
					</h1>
					<p className="mt-6 text-lg text-muted-foreground">
						A modern boilerplate with Next.js 15, Hono, Clerk, Stripe, and Drizzle. Start
						building your product today.
					</p>
					<div className="mt-10 flex items-center justify-center gap-4">
						<SignedOut>
							<SignInButton mode="modal">
								<button className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">
									Get Started
								</button>
							</SignInButton>
						</SignedOut>
						<SignedIn>
							<Link
								href="/dashboard"
								className="rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
							>
								Go to Dashboard
							</Link>
						</SignedIn>
						<a
							href="https://github.com"
							target="_blank"
							rel="noopener noreferrer"
							className="rounded-lg border border-border px-6 py-3 text-sm font-medium hover:bg-accent"
						>
							View on GitHub
						</a>
					</div>
				</div>
			</main>

			{/* Footer */}
			<footer className="border-t border-border py-6">
				<div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
					Built with Next.js, Hono, Clerk, Stripe, and Drizzle
				</div>
			</footer>
		</div>
	)
}

export default HomePage
