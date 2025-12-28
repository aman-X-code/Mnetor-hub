import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MentorsManager } from "@/components/admin/mentors-manager"

export default async function AdminMentorsPage() {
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

  // Fetch all mentors with their user info
  const { data: mentors } = await supabase
    .from("mentors")
    .select(`*, user:users(*)`)
    .order("created_at", { ascending: false })

  // Fetch mentor users who don't have a mentor profile yet
  const { data: mentorUsers } = await supabase.from("users").select("*").eq("role", "mentor")

  const existingMentorUserIds = new Set(mentors?.map((m) => m.user_id) || [])
  const unlinkedMentorUsers = mentorUsers?.filter((u) => !existingMentorUserIds.has(u.id)) || []

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manage Mentors</h1>
          <p className="text-muted-foreground">Add, edit, and manage mentor profiles</p>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Mentors</CardTitle>
          </CardHeader>
          <CardContent>
            <MentorsManager mentors={mentors || []} unlinkedUsers={unlinkedMentorUsers} />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
