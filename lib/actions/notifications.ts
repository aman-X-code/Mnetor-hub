"use server"

import { createClient } from "@/lib/supabase/server"

export async function createNotification({
  userId,
  sessionId,
  title,
  message,
  type = "info",
}: {
  userId: string
  sessionId?: string
  title: string
  message: string
  type?: "info" | "reminder" | "alert" | "success"
}) {
  const supabase = await createClient()

  const { error } = await supabase.from("notifications").insert({
    user_id: userId,
    session_id: sessionId || null,
    title,
    message,
    type,
    channel: "in_app",
  })

  return { error }
}

export async function createSessionNotifications(sessionId: string, action: string) {
  const supabase = await createClient()

  // Fetch session with related data
  const { data: session } = await supabase
    .from("sessions")
    .select(`*, mentor:mentors(*, user:users(*)), sales_user:users!sessions_sales_user_id_fkey(*)`)
    .eq("id", sessionId)
    .single()

  if (!session) return

  const notifications = []

  // Notify sales user
  if (session.sales_user_id) {
    notifications.push({
      user_id: session.sales_user_id,
      session_id: sessionId,
      title: `Session ${action}`,
      message: `Your session with ${session.client_name} has been ${action}.`,
      type: action === "confirmed" ? "success" : "info",
      channel: "in_app",
    })
  }

  // Notify mentor
  if (session.mentor?.user_id) {
    notifications.push({
      user_id: session.mentor.user_id,
      session_id: sessionId,
      title: `Session ${action}`,
      message: `A session with ${session.client_name} has been ${action}.`,
      type: action === "confirmed" ? "success" : "info",
      channel: "in_app",
    })
  }

  if (notifications.length > 0) {
    await supabase.from("notifications").insert(notifications)
  }
}

export async function createReminderNotifications() {
  const supabase = await createClient()

  // Find sessions starting in the next 5 minutes
  const now = new Date()
  const fiveMinutesLater = new Date(now.getTime() + 5 * 60 * 1000)

  const { data: upcomingSessions } = await supabase
    .from("sessions")
    .select(`*, mentor:mentors(*, user:users(*))`)
    .eq("status", "confirmed")
    .eq("scheduled_date", now.toISOString().split("T")[0])

  if (!upcomingSessions) return

  for (const session of upcomingSessions) {
    const [hours, minutes] = session.start_time.split(":").map(Number)
    const sessionTime = new Date(session.scheduled_date)
    sessionTime.setHours(hours, minutes, 0, 0)

    if (sessionTime > now && sessionTime <= fiveMinutesLater) {
      // Create reminder notifications
      const notifications = []

      if (session.sales_user_id) {
        notifications.push({
          user_id: session.sales_user_id,
          session_id: session.id,
          title: "Session Starting Soon",
          message: `Your session with ${session.client_name} starts in 5 minutes.`,
          type: "reminder",
          channel: "in_app",
        })
      }

      if (session.mentor?.user_id) {
        notifications.push({
          user_id: session.mentor.user_id,
          session_id: session.id,
          title: "Session Starting Soon",
          message: `Your session with ${session.client_name} starts in 5 minutes.`,
          type: "reminder",
          channel: "in_app",
        })
      }

      if (notifications.length > 0) {
        await supabase.from("notifications").insert(notifications)
      }
    }
  }
}
