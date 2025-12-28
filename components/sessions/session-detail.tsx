"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { format } from "date-fns"
import { ArrowLeft, Calendar, Clock, User, Mail, Phone, DollarSign, ExternalLink, FileText, Tag } from "lucide-react"
import Link from "next/link"
import type { Session, SessionStatus } from "@/lib/types"

interface SessionDetailProps {
  session: Session
  canEdit: boolean
}

const statusColors: Record<SessionStatus, string> = {
  draft: "bg-gray-100 text-gray-700",
  unconfirmed: "bg-amber-100 text-amber-700",
  confirmed: "bg-emerald-100 text-emerald-700",
  completed: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
}

const statusOptions: SessionStatus[] = ["draft", "unconfirmed", "confirmed", "completed", "cancelled"]

export function SessionDetail({ session, canEdit }: SessionDetailProps) {
  const router = useRouter()
  const [status, setStatus] = useState<SessionStatus>(session.status)
  const [isUpdating, setIsUpdating] = useState(false)

  const handleStatusChange = async (newStatus: SessionStatus) => {
    setIsUpdating(true)
    const supabase = createClient()

    const { error } = await supabase
      .from("sessions")
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq("id", session.id)

    if (error) {
      toast.error("Failed to update status")
    } else {
      setStatus(newStatus)
      toast.success("Status updated successfully")
      router.refresh()
    }

    setIsUpdating(false)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/sessions">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Session Details</h1>
            <p className="text-muted-foreground">{format(new Date(session.scheduled_date), "EEEE, MMMM d, yyyy")}</p>
          </div>
        </div>
        <Badge className={`${statusColors[status]} px-4 py-2 text-sm`}>{status}</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Client Information */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Client Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{session.client_name}</p>
                <p className="text-sm text-muted-foreground">Client</p>
              </div>
            </div>
            {session.client_email && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>{session.client_email}</span>
              </div>
            )}
            {session.client_phone && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>{session.client_phone}</span>
              </div>
            )}
            {session.extraedge_lead_id && (
              <div className="flex items-center gap-3 text-muted-foreground">
                <Tag className="h-4 w-4" />
                <span>Lead ID: {session.extraedge_lead_id}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Session Information */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Session Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-foreground">{session.mentor?.user?.full_name || "Unknown Mentor"}</p>
                <p className="text-sm text-muted-foreground">{session.mentor?.specialization || "Mentor"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>
                {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)} ({session.duration_minutes} min)
              </span>
            </div>
            <div className="flex items-center gap-3 text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>Fee: ₹{session.fee}</span>
            </div>
            {session.meeting_url && (
              <a
                href={session.meeting_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Join Meeting</span>
              </a>
            )}
          </CardContent>
        </Card>

        {/* Client Notes */}
        {session.client_notes && (
          <Card className="border-border/50 lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Client Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-muted-foreground">{session.client_notes}</p>
            </CardContent>
          </Card>
        )}

        {/* Status Management */}
        {canEdit && (
          <Card className="border-border/50 lg:col-span-2">
            <CardHeader>
              <CardTitle>Manage Session</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex-1">
                  <label className="mb-2 block text-sm font-medium">Update Status</label>
                  <Select
                    value={status}
                    onValueChange={(v) => handleStatusChange(v as SessionStatus)}
                    disabled={isUpdating}
                  >
                    <SelectTrigger className="w-full max-w-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
