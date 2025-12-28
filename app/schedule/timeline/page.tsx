import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { SalesTimeline } from "@/components/schedule/sales-timeline"

export default async function TimelinePage() {
  const supabase = await createClient()

  // Fetch only sales team members (not mentors)
  const { data: salesTeamMembers } = await supabase
    .from("users")
    .select("*")
    .eq("role", "sales")
    .order("full_name")

  // Fetch sessions with mentor information
  const { data: sessions } = await supabase
    .from("sessions")
    .select(`
      *,
      mentor:mentors!inner(
        id,
        specialization,
        user:users!inner(*)
      ),
      sales_user:users!sessions_sales_user_id_fkey(*)
    `)
    .gte("scheduled_date", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]) // Last 7 days
    .lte("scheduled_date", new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]) // Next 30 days
    .order("scheduled_date")
    .order("start_time")

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Sales Team Timeline</h1>
            <p className="text-muted-foreground">
              View sales team scheduled sessions with assigned mentors
            </p>
          </div>
        </div>

        <SalesTimeline 
          sessions={sessions || []} 
          teamMembers={salesTeamMembers || []} 
        />
      </div>
    </DashboardLayout>
  )
}