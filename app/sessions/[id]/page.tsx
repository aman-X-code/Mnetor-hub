import { redirect, notFound } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { SessionDetail } from "@/components/sessions/session-detail"

export default async function SessionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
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

  const { data: session } = await supabase
    .from("sessions")
    .select(`
      *,
      mentor:mentors(*, user:users(*)),
      sales_user:users!sessions_sales_user_id_fkey(*)
    `)
    .eq("id", id)
    .single()

  if (!session) {
    notFound()
  }

  // Check access
  const canAccess =
    user.role === "admin" || session.sales_user_id === authUser.id || session.mentor?.user_id === authUser.id

  if (!canAccess) {
    redirect("/dashboard")
  }

  const canEdit = user.role === "admin" || session.sales_user_id === authUser.id

  return (
    <DashboardLayout>
      <SessionDetail session={session} canEdit={canEdit} />
    </DashboardLayout>
  )
}
