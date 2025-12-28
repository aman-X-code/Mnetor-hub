import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar, Users, Clock, CheckCircle } from "lucide-react"
import { SessionsTable } from "@/components/sessions/sessions-table"

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect("/auth/login")
  }

  let { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  // If user doesn't exist in users table (trigger might not have run), create them
  if (!user) {
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({
        id: authUser.id,
        email: authUser.email!,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "User",
        role: "sales",
      })
      .select()
      .single()

    if (insertError) {
      console.error("Failed to create user profile:", insertError)
      redirect("/auth/login")
    }
    user = newUser
  }

  // Redirect mentors to their dashboard
  if (user.role === "mentor") {
    redirect("/mentor")
  }

  // Fetch stats
  const today = new Date().toISOString().split("T")[0]

  const { count: totalSessions } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("sales_user_id", authUser.id)

  const { count: todaySessions } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("sales_user_id", authUser.id)
    .eq("scheduled_date", today)

  const { count: confirmedSessions } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("sales_user_id", authUser.id)
    .eq("status", "confirmed")

  const { count: activeMentors } = await supabase
    .from("mentors")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true)

  // Fetch upcoming sessions
  const { data: upcomingSessions } = await supabase
    .from("sessions")
    .select(
      `
      *,
      mentor:mentors(*, user:users(*))
    `,
    )
    .eq("sales_user_id", authUser.id)
    .gte("scheduled_date", today)
    .order("scheduled_date", { ascending: true })
    .order("start_time", { ascending: true })
    .limit(5)

  const stats = [
    {
      title: "Total Sessions",
      value: totalSessions || 0,
      icon: Calendar,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      title: "Today's Sessions",
      value: todaySessions || 0,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-100",
    },
    {
      title: "Confirmed",
      value: confirmedSessions || 0,
      icon: CheckCircle,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      title: "Active Mentors",
      value: activeMentors || 0,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Welcome back, {user.full_name}</h1>
          <p className="text-muted-foreground">Here&apos;s an overview of your mentor sessions</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title} className="border-border/50">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                  <div className={`rounded-lg p-2 ${stat.bg}`}>
                    <Icon className={`h-5 w-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-foreground">{stat.value}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Upcoming Sessions */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Upcoming Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <SessionsTable sessions={upcomingSessions || []} />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
