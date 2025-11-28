import { auth, currentUser } from '@clerk/nextjs/server'

const DashboardPage = async () => {
	const { userId } = await auth()
	const user = await currentUser()

	return (
		<div className="space-y-8">
			{/* Welcome Section */}
			<div>
				<h1 className="text-3xl font-bold">Welcome back{user?.firstName ? `, ${user.firstName}` : ''}!</h1>
				<p className="mt-2 text-muted-foreground">
					Here&apos;s an overview of your account.
				</p>
			</div>

			{/* Stats Grid */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
				<div className="rounded-lg border border-border p-6">
					<h3 className="text-sm font-medium text-muted-foreground">Total Revenue</h3>
					<p className="mt-2 text-3xl font-bold">$0.00</p>
				</div>
				<div className="rounded-lg border border-border p-6">
					<h3 className="text-sm font-medium text-muted-foreground">Subscriptions</h3>
					<p className="mt-2 text-3xl font-bold">0</p>
				</div>
				<div className="rounded-lg border border-border p-6">
					<h3 className="text-sm font-medium text-muted-foreground">Active Users</h3>
					<p className="mt-2 text-3xl font-bold">1</p>
				</div>
				<div className="rounded-lg border border-border p-6">
					<h3 className="text-sm font-medium text-muted-foreground">Plan</h3>
					<p className="mt-2 text-3xl font-bold">Free</p>
				</div>
			</div>

			{/* Quick Actions */}
			<div className="rounded-lg border border-border p-6">
				<h2 className="text-lg font-semibold">Quick Start</h2>
				<p className="mt-1 text-sm text-muted-foreground">
					Get started by configuring your application.
				</p>
				<div className="mt-4 space-y-4">
					<div className="flex items-center gap-4">
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
							1
						</div>
						<div>
							<p className="font-medium">Configure Stripe</p>
							<p className="text-sm text-muted-foreground">
								Add your Stripe keys to .env.local
							</p>
						</div>
					</div>
					<div className="flex items-center gap-4">
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
							2
						</div>
						<div>
							<p className="font-medium">Create Products</p>
							<p className="text-sm text-muted-foreground">
								Set up your pricing plans in Stripe Dashboard
							</p>
						</div>
					</div>
					<div className="flex items-center gap-4">
						<div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
							3
						</div>
						<div>
							<p className="font-medium">Run Migrations</p>
							<p className="text-sm text-muted-foreground">
								Execute: bun run db:generate && bun run db:migrate
							</p>
						</div>
					</div>
				</div>
			</div>

			{/* Debug Info (remove in production) */}
			{process.env.NODE_ENV === 'development' && (
				<div className="rounded-lg border border-dashed border-border p-6">
					<h3 className="text-sm font-medium text-muted-foreground">Debug Info</h3>
					<pre className="mt-2 text-xs text-muted-foreground">
						User ID: {userId}
					</pre>
				</div>
			)}
		</div>
	)
}

export default DashboardPage
