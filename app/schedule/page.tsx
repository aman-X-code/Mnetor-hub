import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ScheduleForm } from "@/components/schedule/schedule-form"

export default async function SchedulePage() {
  const supabase = await createClient()

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser()

  if (!authUser) {
    redirect("/auth/login")
  }

  const { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  if (!user || user.role === "mentor") {
    redirect("/dashboard")
  }

  // Fetch active mentors with their user info
  const { data: mentors } = await supabase
    .from("mentors")
    .select(`*, user:users(*)`)
    .eq("is_active", true)
    .order("created_at", { ascending: true })

  // Fetch mentor availability
  const { data: availability } = await supabase.from("mentor_availability").select("*").eq("is_available", true)

  return (
    <DashboardLayout>
      <div className="space-y-3 h-full flex flex-col">
        <div className="flex-shrink-0">
          <h1 className="text-2xl font-bold text-foreground">Schedule Session</h1>
          <p className="text-sm text-muted-foreground">Book a new mentor session for your client</p>
        </div>

        <div className="flex-1 min-h-0">
          <ScheduleForm mentors={mentors || []} availability={availability || []} userId={authUser.id} />
        </div>
      </div>
    </DashboardLayout>
  )
}
