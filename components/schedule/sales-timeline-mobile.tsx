"use client"

import { useState } from "react"
import { format, startOfWeek, addDays, isSameDay, parseISO, addWeeks, subWeeks } from "date-fns"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChevronLeft, ChevronRight, Calendar, Clock, User, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import type { Session, User as UserType } from "@/lib/types"

interface SalesTimelineMobileProps {
  sessions: (Session & { 
    mentor?: { 
      id: string
      specialization?: string
      user?: UserType 
    }
    sales_user?: UserType 
  })[]
  teamMembers: UserType[]
}

const statusColors = {
  draft: "bg-gray-100 text-gray-700 border-gray-300",
  unconfirmed: "bg-amber-100 text-amber-700 border-amber-300",
  confirmed: "bg-emerald-100 text-emerald-700 border-emerald-300",
  completed: "bg-blue-100 text-blue-700 border-blue-300",
  cancelled: "bg-red-100 text-red-700 border-red-300",
}

export function SalesTimelineMobile({ sessions, teamMembers }: SalesTimelineMobileProps) {
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [selectedDay, setSelectedDay] = useState(new Date())

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const goToPreviousWeek = () => setCurrentWeek(subWeeks(currentWeek, 1))
  const goToNextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1))

  // Get sessions for selected day
  const getDaySessions = () => {
    return sessions.filter(session => {
      const sessionDate = parseISO(session.scheduled_date)
      return isSameDay(sessionDate, selectedDay) && session.status !== 'cancelled'
    }).sort((a, b) => a.start_time.localeCompare(b.start_time))
  }

  const getMemberInitials = (member: UserType) => {
    return member.full_name
      .split(' ')
      .map(name => name[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getSalesPersonForSession = (session: Session) => {
    return teamMembers.find(member => member.id === session.sales_user_id)
  }

  return (
    <div className="space-y-4">
      {/* Week Navigation */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Sales Timeline
            </CardTitle>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={goToNextWeek}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Day Selector */}
          <div className="grid grid-cols-7 gap-1">
            {weekDays.map((day) => (
              <Button
                key={day.toISOString()}
                variant={isSameDay(day, selectedDay) ? "default" : "ghost"}
                size="sm"
                className="flex flex-col h-auto p-2"
                onClick={() => setSelectedDay(day)}
              >
                <span className="text-xs">{format(day, "EEE")}</span>
                <span className={cn(
                  "text-sm font-semibold",
                  isSameDay(day, new Date()) && "text-primary"
                )}>
                  {format(day, "d")}
                </span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Selected Day Sessions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            {format(selectedDay, "EEEE, MMMM d")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {getDaySessions().length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No sessions scheduled for this day</p>
              </div>
            ) : (
              getDaySessions().map((session) => {
                const salesPerson = getSalesPersonForSession(session)
                
                return (
                  <div
                    key={session.id}
                    className={cn(
                      "p-4 rounded-lg border",
                      statusColors[session.status]
                    )}
                  >
                    <div className="flex items-start gap-3">
                      {salesPerson && (
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {getMemberInitials(salesPerson)}
                          </AvatarFallback>
                        </Avatar>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm">
                            {session.client_name}
                          </span>
                          <Badge className={cn("text-xs", statusColors[session.status])}>
                            {session.status}
                          </Badge>
                        </div>
                        
                        <div className="space-y-1 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
                          </div>
                          
                          {salesPerson && (
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              Sales: {salesPerson.full_name}
                            </div>
                          )}
                          
                          {session.mentor?.user && (
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              Mentor: {session.mentor.user.full_name}
                            </div>
                          )}
                          
                          {session.mentor?.specialization && (
                            <div className="text-primary font-medium">
                              {session.mentor.specialization}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}