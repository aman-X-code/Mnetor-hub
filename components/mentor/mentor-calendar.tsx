"use client"

import { format, startOfWeek, addDays, isSameDay } from "date-fns"
import type { Session, SessionStatus } from "@/lib/types"
import Link from "next/link"

interface MentorCalendarProps {
  sessions: Session[]
}

const statusColors: Record<SessionStatus, string> = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  unconfirmed: "bg-amber-50 text-amber-700 border-amber-200",
  confirmed: "bg-emerald-50 text-emerald-700 border-emerald-200",
  completed: "bg-blue-50 text-blue-700 border-blue-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
}

const hours = Array.from({ length: 8 }, (_, i) => i + 9) // 9 AM to 4 PM

export function MentorCalendar({ sessions }: MentorCalendarProps) {
  const today = new Date()
  const weekStart = startOfWeek(today, { weekStartsOn: 0 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getSessionsForDayAndHour = (day: Date, hour: number) => {
    return sessions.filter((session) => {
      const sessionDate = new Date(session.scheduled_date)
      const sessionHour = Number.parseInt(session.start_time.split(":")[0])
      return isSameDay(sessionDate, day) && sessionHour === hour
    })
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[700px]">
        {/* Header */}
        <div className="grid grid-cols-8 gap-1 border-b pb-2">
          <div className="text-xs font-medium text-muted-foreground">Time</div>
          {weekDays.map((day) => (
            <div
              key={day.toISOString()}
              className={`text-center text-xs font-medium ${
                isSameDay(day, today) ? "text-primary" : "text-foreground"
              }`}
            >
              <div>{format(day, "EEE")}</div>
              <div className={`text-sm ${isSameDay(day, today) ? "font-bold" : ""}`}>{format(day, "d")}</div>
            </div>
          ))}
        </div>

        {/* Time Grid */}
        <div className="mt-2">
          {hours.map((hour) => (
            <div key={hour} className="grid grid-cols-8 gap-1 border-b border-border/30 py-1">
              <div className="flex items-start text-xs text-muted-foreground">
                {hour.toString().padStart(2, "0")}:00
              </div>
              {weekDays.map((day) => {
                const daySessions = getSessionsForDayAndHour(day, hour)
                return (
                  <div key={`${day.toISOString()}-${hour}`} className="min-h-[40px]">
                    {daySessions.map((session) => (
                      <Link key={session.id} href={`/sessions/${session.id}`}>
                        <div
                          className={`mb-1 cursor-pointer rounded-md border p-1.5 text-xs transition-shadow ${
                            statusColors[session.status]
                          }`}
                        >
                          <div className="font-medium text-xs truncate">{session.client_name}</div>
                          <div className="text-[10px] opacity-75">
                            {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
