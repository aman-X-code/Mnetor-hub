import type React from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Calendar, Users, Clock, Shield } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen pattern-bg">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Calendar className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold text-foreground">MentorHub</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/auth/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button className="bg-primary hover:bg-primary/90">Get Started</Button>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="mb-6 text-balance text-5xl font-bold tracking-tight text-foreground md:text-6xl">
            Streamline Your <span className="text-primary">Mentor Sessions</span>
          </h1>
          <p className="mx-auto mb-10 max-w-2xl text-pretty text-lg text-muted-foreground">
            The intelligent scheduling platform that helps sales teams book mentor sessions effortlessly. Prevent
            conflicts, manage availability, and keep everyone in sync.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/auth/sign-up">
              <Button size="lg" className="bg-primary hover:bg-primary/90">
                Start Scheduling
              </Button>
            </Link>
            <Link href="/auth/login">
              <Button size="lg" variant="outline">
                Sign In to Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="mx-auto mt-24 grid max-w-5xl gap-6 md:grid-cols-2 lg:grid-cols-4">
          <FeatureCard
            icon={<Calendar className="h-6 w-6" />}
            title="Smart Scheduling"
            description="Timeline-based calendar with automatic conflict prevention"
          />
          <FeatureCard
            icon={<Users className="h-6 w-6" />}
            title="Mentor Management"
            description="Easy availability setup and session assignment"
          />
          <FeatureCard
            icon={<Clock className="h-6 w-6" />}
            title="Auto Reminders"
            description="Automated notifications before every session"
          />
          <FeatureCard
            icon={<Shield className="h-6 w-6" />}
            title="Role-Based Access"
            description="Secure access for sales, mentors, and admins"
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-background/80 py-8">
        <div className="container mx-auto px-4 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Made with <span className="text-red-500">❤️</span> by <span className="font-semibold text-primary">Aman</span>
          </p>
          <p className="text-sm text-muted-foreground">&copy; {new Date().getFullYear()} MentorHub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-2 font-semibold text-foreground">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  )
}
