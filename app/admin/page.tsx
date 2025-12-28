import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, Clock, TrendingUp, AlertCircle } from "lucide-react"
import { format, subDays } from "date-fns"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function AdminPage() {
  const supabase = await createClient()

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect("/auth/login")
  }

  const { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  if (!user || user.role !== "admin") {
    redirect("/dashboard")
  }

  // Fetch stats
  const today = new Date()
  const weekAgo = subDays(today, 7)

  const { count: totalUsers } = await supabase.from("users").select("*", { count: "exact", head: true })

  const { count: totalMentors } = await supabase
    .from("mentors")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true)

  const { count: totalSessions } = await supabase.from("sessions").select("*", { count: "exact", head: true })

  const { count: weekSessions } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .gte("scheduled_date", format(weekAgo, "yyyy-MM-dd"))

  const { count: pendingSessions } = await supabase
    .from("sessions")
    .select("*", { count: "exact", head: true })
    .eq("status", "unconfirmed")

  // Recent sessions
  const { data: recentSessions } = await supabase
    .from("sessions")
    .select(`*, mentor:mentors(*, user:users(*)), sales_user:users!sessions_sales_user_id_fkey(*)`)
    .order("created_at", { ascending: false })
    .limit(5)

  // Recent audit logs
  const { data: auditLogs } = await supabase
    .from("audit_logs")
    .select(`*, user:users(full_name)`)
    .order("created_at", { ascending: false })
    .limit(10)

  const stats = [
    { title: "Total Users", value: totalUsers || 0, icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Active Mentors", value: totalMentors || 0, icon: Users, color: "text-emerald-600", bg: "bg-emerald-100" },
    { title: "Total Sessions", value: totalSessions || 0, icon: Calendar, color: "text-primary", bg: "bg-primary/10" },
    { title: "This Week", value: weekSessions || 0, icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-100" },
    { title: "Pending", value: pendingSessions || 0, icon: Clock, color: "text-red-600", bg: "bg-red-100" },
  ]

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">System overview and management</p>
          </div>
          <Link href="/admin/mentors">
            <Button className="bg-primary hover:bg-primary/90">Manage Mentors</Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title} className="border-border/50">
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{stat.title}</p>
                      <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                    </div>
                    <div className={`rounded-lg p-3 ${stat.bg}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Recent Sessions */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Recent Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              {recentSessions && recentSessions.length > 0 ? (
                <div className="space-y-4">
                  {recentSessions.map((session) => (
                    <div key={session.id} className="flex items-center justify-between border-b pb-3 last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{session.client_name}</p>
                        <p className="text-sm text-muted-foreground">
                          with {session.mentor?.user?.full_name || "Unknown"} on{" "}
                          {format(new Date(session.scheduled_date), "MMM d")}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          session.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-700"
                            : session.status === "unconfirmed"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {session.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">No sessions yet</p>
              )}
            </CardContent>
          </Card>

          {/* Audit Log */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {auditLogs && auditLogs.length > 0 ? (
                <div className="space-y-4">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="flex items-start gap-3 border-b pb-3 last:border-0">
                      <div className="mt-0.5 rounded-full bg-primary/10 p-1.5">
                        <AlertCircle className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">{log.user?.full_name || "System"}</span> {log.action}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {format(new Date(log.created_at), "MMM d, h:mm a")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="py-8 text-center text-muted-foreground">No activity logged yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
