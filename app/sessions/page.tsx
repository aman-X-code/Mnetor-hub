import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { SessionsTable } from "@/components/sessions/sessions-table"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { CalendarPlus } from "lucide-react"

export default async function SessionsPage() {
  const supabase = await createClient()

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect("/auth/login")
  }

  const { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  if (!user) {
    redirect("/auth/login")
  }

  // Build query based on role
  let query = supabase.from("sessions").select(`
    *,
    mentor:mentors(*, user:users(*)),
    sales_user:users!sessions_sales_user_id_fkey(*)
  `)

  if (user.role === "sales") {
    query = query.eq("sales_user_id", authUser.id)
  }

  const { data: sessions } = await query
    .order("scheduled_date", { ascending: false })
    .order("start_time", { ascending: false })

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {user.role === "admin" ? "All Sessions" : "My Sessions"}
            </h1>
            <p className="text-muted-foreground">View and manage scheduled mentor sessions</p>
          </div>
          {user.role !== "mentor" && (
            <Link href="/schedule">
              <Button className="bg-primary hover:bg-primary/90">
                <CalendarPlus className="mr-2 h-4 w-4" />
                New Session
              </Button>
            </Link>
          )}
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <SessionsTable sessions={sessions || []} showMentor={true} showSales={user.role === "admin"} />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
