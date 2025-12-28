"use client"

import { useState } from "react"
import { format, startOfWeek, addDays, isSameDay, parseISO, addWeeks, subWeeks } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChevronLeft, ChevronRight, Calendar, Clock, User, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { SalesTimelineMobile } from "./sales-timeline-mobile"
import type { Session, User as UserType } from "@/lib/types"

interface SalesTimelineProps {
  sessions: (Session & { 
    mentor?: { 
      id: string
      specialization?: string
      user?: UserType 
    }
    sales_user?: UserType 
  })[]
  teamMembers: UserType[] // Only sales team members
}

const statusColors = {
  draft: "bg-gray-100 text-gray-700 border-gray-300",
  unconfirmed: "bg-amber-100 text-amber-700 border-amber-300",
  confirmed: "bg-emerald-100 text-emerald-700 border-emerald-300",
  completed: "bg-blue-100 text-blue-700 border-blue-300",
  cancelled: "bg-red-100 text-red-700 border-red-300",
}

export function SalesTimeline({ sessions, teamMembers }: SalesTimelineProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [selectedSession, setSelectedSession] = useState<Session | null>(null)

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 }) // Monday start
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1))
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))
  const goToCurrentWeek = () => setCurrentWeek(new Date())

  // Get sessions for a specific sales person and day
  const getSessionsForSalesPersonAndDay = (salesPersonId: string, day: Date) => {
    return sessions.filter(session => {
      const sessionDate = parseISO(session.scheduled_date)
      return (
        isSameDay(sessionDate, day) &&
        session.sales_user_id === salesPersonId &&
        session.status !== 'cancelled'
      )
    }).sort((a, b) => a.start_time.localeCompare(b.start_time))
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
        <SalesTimelineMobile sessions={sessions} teamMembers={teamMembers} />
      </div>

      {/* Desktop View */}
      <div className="hidden lg:block space-y-8">
      {/* Header with week navigation */}
      <div className="card-modern p-6 animate-fade-in-up">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl gradient-primary shadow-lg">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Sales Team Schedule</h1>
              <p className="text-sm text-muted-foreground">
                Week of {format(weekStart, "MMM d")} - {format(addDays(weekStart, 6), "MMM d, yyyy")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={goToPreviousWeek}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              variant="default" 
              size="sm" 
              onClick={goToCurrentWeek}
              className="btn-gradient shadow-md"
            >
              Today
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={goToNextWeek}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Timeline Grid */}
      <div className="space-y-6">
        {/* Header Row - Days */}
        <div className="grid grid-cols-8 gap-4 px-6 py-4 bg-gradient-to-r from-primary/5 to-blue-500/5 rounded-xl border border-primary/10">
          <div className="w-48 text-sm font-semibold text-foreground">Team Member</div>
          {weekDays.map((day, index) => (
            <div 
              key={day.toISOString()} 
              className={cn(
                "text-center p-3 rounded-lg transition-all duration-200",
                isSameDay(day, new Date()) 
                  ? "bg-primary/10 border border-primary/20 shadow-sm" 
                  : ""
              )}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={cn(
                "font-semibold text-sm mb-1",
                isSameDay(day, new Date()) ? "text-primary" : "text-foreground"
              )}>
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
              {isSameDay(day, new Date()) && (
                <div className="mt-2 h-1 w-full bg-primary rounded-full" />
              )}
            </div>
          ))}
        </div>

        {/* Sales Team Members Rows */}
        {teamMembers.map((member, memberIndex) => (
          <div 
            key={member.id} 
            className="card-modern p-6 animate-fade-in-up"
            style={{ animationDelay: `${memberIndex * 150}ms` }}
          >
            <div className="grid grid-cols-8 gap-4 items-start">
              {/* Sales Person Info */}
              <div className="w-48 flex items-center gap-4">
                <div className="relative">
                  <Avatar className="h-12 w-12 shadow-md border-2 border-white dark:border-gray-700">
                    <AvatarFallback className="gradient-primary text-white font-semibold">
                      {getMemberInitials(member)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-green-500 border-2 border-white dark:border-gray-700 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-foreground">
                    {member.full_name}
                  </p>
                  <p className="text-xs text-primary font-medium">
                    Sales Team
                  </p>
                </div>
              </div>

              {/* Daily Schedule Columns */}
              {weekDays.map((day, dayIndex) => {
                const daySessions = getSessionsForSalesPersonAndDay(member.id, day)
                
                return (
                  <div 
                    key={`${member.id}-${day.toISOString()}`}
                    className="min-h-[100px] space-y-3"
                  >
                    {daySessions.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-muted-foreground bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4 border-2 border-dashed border-gray-200 dark:border-gray-700">
                        <div className="text-center">
                          <Calendar className="h-4 w-4 mx-auto mb-1 opacity-50" />
                          <span>No sessions</span>
                        </div>
                      </div>
                    ) : (
                      daySessions.map((session, sessionIndex) => (
                        <div
                          key={session.id}
                          className={cn(
                            "p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 animate-fade-in-up",
                            statusColors[session.status],
                            "backdrop-blur-sm"
                          )}
                          style={{ animationDelay: `${(dayIndex * 100) + (sessionIndex * 50)}ms` }}
                          onClick={() => setSelectedSession(session)}
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <div className="text-sm font-semibold truncate">
                                {session.client_name}
                              </div>
                              <Badge 
                                className={cn(
                                  "text-xs px-2 py-1 rounded-full font-medium",
                                  statusColors[session.status]
                                )}
                              >
                                {session.status}
                              </Badge>
                            </div>
                            
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                              <Clock className="h-3 w-3" />
                              <span className="font-medium">
                                {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
                              </span>
                            </div>
                            
                            {session.mentor?.user && (
                              <div className="flex items-center gap-2 text-xs">
                                <User className="h-3 w-3 text-primary" />
                                <span className="text-primary font-semibold truncate">
                                  {session.mentor.user.full_name}
                                </span>
                              </div>
                            )}
                            
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-muted-foreground">
                                ₹{session.fee}
                              </span>
                              <span className="text-muted-foreground">
                                {session.duration_minutes}min
                              </span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Session Detail Modal */}
      {selectedSession && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-card rounded-2xl shadow-2xl border border-border/50 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-border/30">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-md">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-foreground">Session Details</h3>
                    <p className="text-sm text-muted-foreground">
                      {format(parseISO(selectedSession.scheduled_date), "EEEE, MMMM d, yyyy")}
                    </p>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSelectedSession(null)}
                  className="rounded-full h-8 w-8 p-0"
                >
                  ✕
                </Button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200/50 dark:border-blue-700/50">
                    <div className="flex items-center gap-3 mb-3">
                      <User className="h-5 w-5 text-blue-600" />
                      <span className="font-semibold text-blue-900 dark:text-blue-100">Client Information</span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-bold text-foreground">{selectedSession.client_name}</p>
                      {selectedSession.client_email && (
                        <p className="text-sm text-muted-foreground">{selectedSession.client_email}</p>
                      )}
                      {selectedSession.client_phone && (
                        <p className="text-sm text-muted-foreground">{selectedSession.client_phone}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="p-4 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-200/50 dark:border-green-700/50">
                    <div className="flex items-center gap-3 mb-3">
                      <Clock className="h-5 w-5 text-green-600" />
                      <span className="font-semibold text-green-900 dark:text-green-100">Session Timing</span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-bold text-foreground">
                        {selectedSession.start_time.slice(0, 5)} - {selectedSession.end_time.slice(0, 5)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Duration: {selectedSession.duration_minutes} minutes
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {selectedSession.mentor?.user && (
                    <div className="p-4 rounded-xl bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 border border-purple-200/50 dark:border-purple-700/50">
                      <div className="flex items-center gap-3 mb-3">
                        <User className="h-5 w-5 text-purple-600" />
                        <span className="font-semibold text-purple-900 dark:text-purple-100">Assigned Mentor</span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-lg font-bold text-foreground">{selectedSession.mentor.user.full_name}</p>
                        {selectedSession.mentor.specialization && (
                          <p className="text-sm text-muted-foreground">{selectedSession.mentor.specialization}</p>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border border-amber-200/50 dark:border-amber-700/50">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-amber-600 text-lg">₹</span>
                      <span className="font-semibold text-amber-900 dark:text-amber-100">Session Details</span>
                    </div>
                    <div className="space-y-2">
                      <p className="text-lg font-bold text-foreground">₹{selectedSession.fee}</p>
                      <Badge className={cn("text-sm px-3 py-1", statusColors[selectedSession.status])}>
                        {selectedSession.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              {selectedSession.client_notes && (
                <div className="p-4 rounded-xl bg-gradient-to-br from-gray-50 to-slate-50 dark:from-gray-900/20 dark:to-slate-900/20 border border-gray-200/50 dark:border-gray-700/50">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-gray-600 text-lg">📝</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100">Client Notes</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {selectedSession.client_notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="card-modern p-6">
        <div className="flex flex-wrap gap-6 items-center justify-center">
          <span className="text-sm font-semibold text-foreground">Session Status:</span>
          {Object.entries(statusColors).map(([status, className]) => (
            <div key={status} className="flex items-center gap-3 px-3 py-2 rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border border-gray-200 dark:border-gray-700">
              <div className={cn("w-4 h-4 rounded-full border-2 shadow-sm", className)}></div>
              <span className="text-sm font-medium capitalize">{status}</span>
            </div>
          ))}
        </div>
      </div>
      </div>
    </>
  )
}