import Link from 'next/link'
import { UserButton } from '@clerk/nextjs'

interface DashboardLayoutProps {
	children: React.ReactNode
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
	return (
		<div className="flex min-h-screen flex-col">
			{/* Header */}
			<header className="sticky top-0 z-50 border-b border-border bg-background">
				<div className="container mx-auto flex h-16 items-center justify-between px-4">
					<Link href="/dashboard" className="text-xl font-bold">
						Dashboard
					</Link>
					<nav className="flex items-center gap-4">
						<Link
							href="/"
							className="text-sm font-medium text-muted-foreground hover:text-foreground"
						>
							Home
						</Link>
						<UserButton afterSignOutUrl="/" />
					</nav>
				</div>
			</header>

			{/* Main Content */}
			<main className="flex-1">
				<div className="container mx-auto px-4 py-8">{children}</div>
			</main>
		</div>
	)
}

export default DashboardLayout
