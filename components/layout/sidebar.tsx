"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ToggleTheme } from "@/components/ui/toggle-theme"
import { Calendar, LayoutDashboard, Users, CalendarPlus, Bell, LogOut, Shield, User, CalendarDays } from "lucide-react"
import type { User as UserType } from "@/lib/types"

interface SidebarProps {
  user: UserType
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/auth/login")
  }

  const salesLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/schedule", label: "Schedule Session", icon: CalendarPlus },
    { href: "/schedule/timeline", label: "Team Timeline", icon: CalendarDays },
    { href: "/sessions", label: "My Sessions", icon: Calendar },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ]

  const mentorLinks = [
    { href: "/mentor", label: "My Schedule", icon: Calendar },
    { href: "/schedule/timeline", label: "Team Timeline", icon: CalendarDays },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ]

  const adminLinks = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/schedule", label: "Schedule Session", icon: CalendarPlus },
    { href: "/schedule/timeline", label: "Team Timeline", icon: CalendarDays },
    { href: "/sessions", label: "All Sessions", icon: Calendar },
    { href: "/admin", label: "Admin Panel", icon: Shield },
    { href: "/admin/mentors", label: "Manage Mentors", icon: Users },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ]

  const links = user.role === "admin" ? adminLinks : user.role === "mentor" ? mentorLinks : salesLinks

  return (
    <aside className="flex h-screen w-64 flex-col bg-card border-r border-border/30 shadow-sm">
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 border-b border-border/30 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-md">
          <Calendar className="h-5 w-5 text-white" />
        </div>
        <span className="text-xl font-bold bg-gradient-to-r from-primary to-blue-600 bg-clip-text text-transparent">
          MentorHub
        </span>
        <ToggleTheme className="ml-auto" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 p-4 custom-scrollbar overflow-y-auto">
        {links.map((link, index) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link key={link.href} href={link.href}>
              <div
                className={cn(
                  "group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 animate-slide-in-right",
                  isActive 
                    ? "bg-primary/10 text-primary shadow-sm border border-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                )}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-200",
                  isActive 
                    ? "bg-primary/20 text-primary" 
                    : "group-hover:bg-accent text-muted-foreground group-hover:text-foreground"
                )}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">{link.label}</span>
                {isActive && (
                  <div className="ml-auto h-2 w-2 rounded-full bg-primary animate-pulse" />
                )}
              </div>
            </Link>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="border-t border-border/30 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-gradient-to-r from-primary/5 to-blue-500/5 p-3 border border-primary/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-full gradient-primary shadow-md">
            <User className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="truncate text-sm font-semibold text-foreground">{user.full_name}</p>
            <p className="truncate text-xs capitalize text-primary font-medium">{user.role}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all duration-200"
          onClick={handleSignOut}
        >
          <LogOut className="h-4 w-4" />
          <span className="text-sm font-medium">Sign Out</span>
        </Button>
      </div>
    </aside>
  )
}
