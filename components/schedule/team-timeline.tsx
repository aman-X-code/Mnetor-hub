"use client"

import { useState, useEffect } from "react"
import { format, startOfWeek, addDays, isSameDay, parseISO, addWeeks, subWeeks } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChevronLeft, ChevronRight, Calendar, Clock, User, Phone, Mail } from "lucide-react"
import { cn } from "@/lib/utils"
import { TimelineMobile } from "./timeline-mobile"
import type { Session, User as UserType } from "@/lib/types"

interface TeamTimelineProps {
  sessions: (Session & { 
    mentor?: { user?: UserType }
    sales_user?: UserType 
  })[]
  teamMembers: UserType[]
}

interface TimeSlot {
  hour: number
  label: string
}

// Generate time slots from 8 AM to 8 PM
const timeSlots: TimeSlot[] = Array.from({ length: 13 }, (_, i) => {
  const hour = i + 8
  return {
    hour,
    label: `${hour.toString().padStart(2, "0")}:00`
  }
})

const statusColors = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  unconfirmed: "bg-amber-100 text-amber-700 border-amber-200",
  confirmed: "bg-emerald-100 text-emerald-700 border-emerald-200",
  completed: "bg-blue-100 text-blue-700 border-blue-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
}

export function TeamTimeline({ sessions, teamMembers }: TeamTimelineProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1))
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))
  const goToCurrentWeek = () => setCurrentWeek(new Date())

  // Get sessions for a specific member and day
  const getSessionsForMemberAndDay = (memberId: string, day: Date) => {
    return sessions.filter(session => {
      const sessionDate = parseISO(session.scheduled_date)
      return (
        isSameDay(sessionDate, day) &&
        (session.sales_user_id === memberId || session.mentor?.user_id === memberId) &&
        session.status !== 'cancelled'
      )
    })
  }

  // Calculate session position and height based on time
  const getSessionStyle = (session: Session) => {
    const startTime = session.start_time.split(':')
    const endTime = session.end_time.split(':')
    const startHour = parseInt(startTime[0]) + parseInt(startTime[1]) / 60
    const endHour = parseInt(endTime[0]) + parseInt(endTime[1]) / 60
    
    // Calculate position relative to 8 AM (first slot)
    const top = ((startHour - 8) * 60) // 60px per hour
    const height = (endHour - startHour) * 60
    
    return {
      top: `${Math.max(0, top)}px`,
      height: `${Math.max(30, height)}px`, // Minimum 30px height
    }
  }

  // Get member's initials for avatar
  const getMemberInitials = (member: UserType) => {
    return member.full_name
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <>
      {/* Mobile View */}
      <div className="block lg:hidden">
        <TimelineMobile sessions={sessions} teamMembers={teamMembers} />
      </div>

      {/* Desktop View */}
      <div className="hidden lg:block space-y-6">
      {/* Header with week navigation */}
      <Card className="border-border/50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Team Schedule Timeline
            </CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToCurrentWeek}>
                Today
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Week of {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
          </p>
        </CardHeader>
      </Card>

      {/* Timeline Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[1200px]">
          {/* Header Row - Days */}
          <div className="grid grid-cols-8 gap-2 mb-4">
            <div className="w-32"></div> {/* Empty space for member names */}
            {weekDays.map((day) => (
              <div key={day.toISOString()} className="text-center">
                <div className="font-semibold text-foreground">
                  {format(day, "EEE")}
                </div>
                <div className={cn(
                  "text-sm",
                  isSameDay(day, new Date()) 
                    ? "text-primary font-semibold" 
                    : "text-muted-foreground"
                )}>
                  {format(day, "MMM d")}
                </div>
              </div>
            ))}
          </div>

          {/* Team Members Rows */}
          {teamMembers.map((member) => (
            <div key={member.id} className="grid grid-cols-8 gap-2 mb-6">
              {/* Member Info */}
              <div className="w-32 flex items-center gap-3 p-3 bg-card rounded-lg border border-border/50">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs">
                    {getMemberInitials(member)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {member.full_name}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {member.role}
                  </p>
                </div>
              </div>

              {/* Daily Schedule Columns */}
              {weekDays.map((day) => {
                const daySessions = getSessionsForMemberAndDay(member.id, day)
                
                return (
                  <div 
                    key={`${member.id}-${day.toISOString()}`}
                    className="relative bg-muted/20 rounded-lg border border-border/30 min-h-[200px]"
                  >
                    {/* Time Grid Lines */}
                    {timeSlots.map((slot) => (
                      <div
                        key={slot.hour}
                        className="absolute left-0 right-0 border-t border-border/20"
                        style={{ top: `${(slot.hour - 8) * 60}px` }}
                      >
                        <span className="text-xs text-muted-foreground ml-1">
                          {slot.label}
                        </span>
                      </div>
                    ))}

                    {/* Sessions */}
                    {daySessions.map((session) => {
                      const style = getSessionStyle(session)
                      const isMentor = session.mentor?.user_id === member.id
                      
                      return (
                        <div
                          key={session.id}
                          className={cn(
                            "absolute left-1 right-1 rounded-md border-l-4 p-2 cursor-pointer transition-all hover:shadow-md hover:scale-105",
                            statusColors[session.status],
                            isMentor ? "border-l-primary" : "border-l-secondary"
                          )}
                          style={style}
                          onClick={() => setSelectedSession(session)}
                        >
                          <div className="text-xs font-medium truncate">
                            {session.client_name}
                          </div>
                          <div className="text-xs opacity-75 truncate">
                            {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
                          </div>
                          <div className="text-xs opacity-60">
                            {isMentor ? 'Mentoring' : 'Sales'}
                          </div>
                        </div>
                      )
                    })}

                    {/* Empty state */}
                    {daySessions.length === 0 && (
                      <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">
                        No sessions
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Session Detail Modal/Card */}
      {selectedSession && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Session Details
              </CardTitle>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setSelectedSession(null)}
              >
                ✕
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Client:</span>
                  <span>{selectedSession.client_name}</span>
                </div>
                {selectedSession.client_email && (
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedSession.client_email}</span>
                  </div>
                )}
                {selectedSession.client_phone && (
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{selectedSession.client_phone}</span>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Time:</span>
                  <span>
                    {selectedSession.start_time.slice(0, 5)} - {selectedSession.end_time.slice(0, 5)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Duration:</span>
                  <span>{selectedSession.duration_minutes} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">Status:</span>
                  <Badge className={statusColors[selectedSession.status]}>
                    {selectedSession.status}
                  </Badge>
                </div>
              </div>
            </div>
            {selectedSession.client_notes && (
              <div className="pt-2 border-t border-border/50">
                <span className="font-medium">Notes:</span>
                <p className="text-sm text-muted-foreground mt-1">
                  {selectedSession.client_notes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card className="border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-center">
            <span className="text-sm font-medium">Status Legend:</span>
            {Object.entries(statusColors).map(([status, className]) => (
              <div key={status} className="flex items-center gap-2">
                <div className={cn("w-3 h-3 rounded border", className)}></div>
                <span className="text-xs capitalize">{status}</span>
              </div>
            ))}
            <div className="ml-4 flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-primary rounded"></div>
                <span className="text-xs">Mentoring</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-secondary rounded"></div>
                <span className="text-xs">Sales</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </>
  )
}