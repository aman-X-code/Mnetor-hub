import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SessionsTable } from "@/components/sessions/sessions-table"
import { MentorCalendar } from "@/components/mentor/mentor-calendar"
import { format, startOfWeek, endOfWeek, addDays } from "date-fns"

export default async function MentorDashboardPage() {
  const supabase = await createClient()

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect("/auth/login")
  }

  const { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  if (!user || user.role !== "mentor") {
    redirect("/dashboard")
  }

  // Get mentor profile
  const { data: mentor } = await supabase.from("mentors").select("*").eq("user_id", authUser.id).single()

  if (!mentor) {
    redirect("/dashboard")
  }

  // Get this week's date range
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 0 })
  const weekEnd = endOfWeek(today, { weekStartsOn: 0 })

  // Fetch sessions for this mentor
  const { data: sessions } = await supabase
    .from("sessions")
    .select(`*, sales_user:users!sessions_sales_user_id_fkey(*)`)
    .eq("mentor_id", mentor.id)
    .gte("scheduled_date", format(weekStart, "yyyy-MM-dd"))
    .lte("scheduled_date", format(addDays(weekEnd, 7), "yyyy-MM-dd"))
    .order("scheduled_date", { ascending: true })
    .order("start_time", { ascending: true })

  // Get today's sessions
  const todayStr = format(today, "yyyy-MM-dd")
  const todaySessions = sessions?.filter((s) => s.scheduled_date === todayStr) || []

  return (
    <DashboardLayout>
      <div className="space-y-4 h-full flex flex-col">
        <div className="flex-shrink-0">
          <h1 className="text-2xl font-bold text-foreground">Welcome, {user.full_name}</h1>
          <p className="text-sm text-muted-foreground">Here&apos;s your upcoming schedule</p>
        </div>

        <div className="flex-1 min-h-0 grid gap-4 lg:grid-cols-2">
          {/* Today's Sessions */}
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Today&apos;s Sessions ({format(today, "MMM d")})</CardTitle>
            </CardHeader>
            <CardContent>
              {todaySessions.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">No sessions scheduled for today</p>
              ) : (
                <SessionsTable sessions={todaySessions} showMentor={false} showSales={true} />
              )}
            </CardContent>
          </Card>

          {/* Week Calendar View */}
          <Card className="border-border/50">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Weekly Schedule</CardTitle>
            </CardHeader>
            <CardContent className="p-3">
              <MentorCalendar sessions={sessions || []} />
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
