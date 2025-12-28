"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { toast } from "sonner"
import { format, addMinutes, parse, isBefore, isAfter, startOfDay } from "date-fns"
import { TimePicker } from "@/components/ui/time-picker"
import { CalendarIcon, User, DollarSign, LinkIcon } from "lucide-react"
import type { Mentor, MentorAvailability, Session } from "@/lib/types"

interface ScheduleFormProps {
  mentors: Mentor[]
  availability: MentorAvailability[]
  userId: string
}

// Default session duration (60 minutes)
const DEFAULT_DURATION = 60

export function ScheduleForm({ mentors, availability, userId }: ScheduleFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [selectedMentor, setSelectedMentor] = useState<string>("")
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [selectedTime, setSelectedTime] = useState<string>("")
  const [startTime, setStartTime] = useState<string>("")
  const [endTime, setEndTime] = useState<string>("")
  const [clientName, setClientName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [clientNotes, setClientNotes] = useState("")
  const [fee, setFee] = useState<number>(0)
  const [meetingUrl, setMeetingUrl] = useState("")
  const [existingSessions, setExistingSessions] = useState<Session[]>([])

  // Fetch existing sessions when mentor or date changes
  useEffect(() => {
    if (selectedMentor && selectedDate) {
      fetchExistingSessions()
    }
  }, [selectedMentor, selectedDate])

  // Auto-calculate end time when start time changes (default 60 minutes)
  useEffect(() => {
    if (startTime) {
      const [hours, minutes] = startTime.split(':').map(Number)
      const startDate = new Date()
      startDate.setHours(hours, minutes, 0, 0)
      const endDate = addMinutes(startDate, DEFAULT_DURATION)
      setEndTime(format(endDate, "HH:mm"))
    }
  }, [startTime])

  const fetchExistingSessions = async () => {
    if (!selectedMentor || !selectedDate) return

    const supabase = createClient()
    const dateStr = format(selectedDate, "yyyy-MM-dd")

    const { data } = await supabase
      .from("sessions")
      .select("*")
      .eq("mentor_id", selectedMentor)
      .eq("scheduled_date", dateStr)
      .neq("status", "cancelled")

    setExistingSessions(data || [])
  }

  const isTimeConflicting = (startTime: string, endTime: string): boolean => {
    if (!selectedDate || !startTime || !endTime) return false

    const sessionStart = parse(startTime, "HH:mm", selectedDate)
    const sessionEnd = parse(endTime, "HH:mm", selectedDate)

    for (const session of existingSessions) {
      const existingStart = parse(session.start_time, "HH:mm:ss", selectedDate)
      const existingEnd = parse(session.end_time, "HH:mm:ss", selectedDate)

      if (
        (isAfter(sessionStart, existingStart) && isBefore(sessionStart, existingEnd)) ||
        (isAfter(sessionEnd, existingStart) && isBefore(sessionEnd, existingEnd)) ||
        (isBefore(sessionStart, existingStart) && isAfter(sessionEnd, existingEnd)) ||
        sessionStart.getTime() === existingStart.getTime()
      ) {
        return true
      }
    }

    return false
  }



  const generateMeetingLink = () => {
    const randomId = Math.random().toString(36).substring(2, 12)
    setMeetingUrl(`https://meet.google.com/${randomId}`)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    if (!selectedMentor || !selectedDate || !startTime || !clientName) {
      toast.error("Please fill in all required fields")
      setIsLoading(false)
      return
    }

    // Auto-calculate end time based on start time and default duration
    const startDateTime = parse(startTime, "HH:mm", selectedDate)
    const endDateTime = addMinutes(startDateTime, DEFAULT_DURATION)

    if (isTimeConflicting(startTime, format(endDateTime, "HH:mm"))) {
      toast.error("This time slot conflicts with an existing session")
      setIsLoading(false)
      return
    }

    const supabase = createClient()
    const durationMinutes = DEFAULT_DURATION

    const { error } = await supabase.from("sessions").insert({
      mentor_id: selectedMentor,
      sales_user_id: userId,
      client_name: clientName,
      client_email: clientEmail || null,
      client_phone: clientPhone || null,
      scheduled_date: format(selectedDate, "yyyy-MM-dd"),
      start_time: `${startTime}:00`,
      end_time: `${format(endDateTime, "HH:mm")}:00`,
      duration_minutes: durationMinutes,
      fee: fee,
      client_notes: clientNotes || null,
      status: "unconfirmed",
      meeting_url: meetingUrl || null,
    })

    if (error) {
      toast.error("Failed to schedule session: " + error.message)
      setIsLoading(false)
      return
    }

    toast.success("Session scheduled successfully!")
    router.push("/sessions")
    router.refresh()
  }

  const selectedMentorData = mentors.find((m) => m.id === selectedMentor)

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Column - Session Details */}
        <div className="space-y-4">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Client Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2">
                <Label htmlFor="clientName">Client Name *</Label>
                <Input
                  id="clientName"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Enter client name"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="clientEmail">Client Email</Label>
                <Input
                  id="clientEmail"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="clientPhone">Client Phone</Label>
                <Input
                  id="clientPhone"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="clientNotes">Background Notes</Label>
                <Textarea
                  id="clientNotes"
                  value={clientNotes}
                  onChange={(e) => setClientNotes(e.target.value)}
                  placeholder="Add any relevant background information about the client..."
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-primary" />
                Session Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid gap-2">
                <Label htmlFor="fee">Session Fee (₹)</Label>
                <Input
                  id="fee"
                  type="number"
                  min="0"
                  step="0.01"
                  value={fee}
                  onChange={(e) => setFee(Number.parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="meetingUrl">Meeting Link</Label>
                <div className="flex gap-2">
                  <Input
                    id="meetingUrl"
                    value={meetingUrl}
                    onChange={(e) => setMeetingUrl(e.target.value)}
                    placeholder="https://meet.google.com/..."
                  />
                  <Button type="button" variant="outline" onClick={generateMeetingLink}>
                    <LinkIcon className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Click the icon to generate a new meeting link</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Scheduling */}
        <div className="space-y-6">
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="h-5 w-5 text-primary" />
                Select Mentor & Time
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Mentor *</Label>
                  <Select value={selectedMentor} onValueChange={setSelectedMentor}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a mentor" />
                    </SelectTrigger>
                    <SelectContent>
                      {mentors.map((mentor) => (
                        <SelectItem key={mentor.id} value={mentor.id}>
                          {mentor.user?.full_name || "Unknown"} - {mentor.specialization || "General"}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {selectedMentorData && (
                    <p className="text-sm text-muted-foreground">Rate: ₹{selectedMentorData.hourly_rate}/hr</p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label>Date *</Label>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < startOfDay(new Date())}
                    className="rounded-lg border"
                  />
                </div>
              </div>

              <TimePicker
                value={startTime}
                onChange={setStartTime}
                label="Start Time"
                placeholder="Select start time"
                required
              />

              {selectedMentor && selectedDate && startTime && isTimeConflicting(startTime, endTime) && (
                <div className="text-sm text-destructive">
                  ⚠️ This time slot conflicts with an existing session
                </div>
              )}
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full h-12 bg-primary hover:bg-primary/90"
            disabled={isLoading || !selectedMentor || !selectedDate || !startTime || !clientName}
          >
            {isLoading ? "Scheduling..." : "Schedule Session"}
          </Button>
        </div>
      </div>
    </form>
  )
}
