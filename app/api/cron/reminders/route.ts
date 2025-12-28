import { NextResponse } from "next/server"
import { createReminderNotifications } from "@/lib/actions/notifications"

export async function GET() {
  try {
    await createReminderNotifications()
    return NextResponse.json({ success: true, message: "Reminders processed" })
  } catch (error) {
    console.error("Reminder cron error:", error)
    return NextResponse.json({ success: false, error: "Failed to process reminders" }, { status: 500 })
  }
}
