"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { format } from "date-fns"
import { ExternalLink, Eye } from "lucide-react"
import Link from "next/link"
import type { Session, SessionStatus } from "@/lib/types"

interface SessionsTableProps {
  sessions: Session[]
  showMentor?: boolean
  showSales?: boolean
}

const statusColors: Record<SessionStatus, string> = {
  draft: "bg-gray-100 text-gray-700 hover:bg-gray-100",
  unconfirmed: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  confirmed: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
  completed: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  cancelled: "bg-red-100 text-red-700 hover:bg-red-100",
}

export function SessionsTable({ sessions, showMentor = true, showSales = false }: SessionsTableProps) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-muted-foreground">No sessions found</p>
        <Link href="/schedule">
          <Button className="mt-4 bg-primary hover:bg-primary/90">Schedule a Session</Button>
        </Link>
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Client</TableHead>
          {showMentor && <TableHead>Mentor</TableHead>}
          {showSales && <TableHead>Booked By</TableHead>}
          <TableHead>Date & Time</TableHead>
          <TableHead>Duration</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sessions.map((session) => (
          <TableRow key={session.id}>
            <TableCell>
              <div>
                <p className="font-medium text-foreground">{session.client_name}</p>
                {session.client_email && <p className="text-sm text-muted-foreground">{session.client_email}</p>}
              </div>
            </TableCell>
            {showMentor && <TableCell>{session.mentor?.user?.full_name || "Unknown Mentor"}</TableCell>}
            {showSales && <TableCell>{session.sales_user?.full_name || "Unknown"}</TableCell>}
            <TableCell>
              <div>
                <p className="font-medium">{format(new Date(session.scheduled_date), "MMM d, yyyy")}</p>
                <p className="text-sm text-muted-foreground">
                  {session.start_time.slice(0, 5)} - {session.end_time.slice(0, 5)}
                </p>
              </div>
            </TableCell>
            <TableCell>{session.duration_minutes} min</TableCell>
            <TableCell>
              <Badge className={statusColors[session.status]} variant="secondary">
                {session.status}
              </Badge>
            </TableCell>
            <TableCell className="text-right">
              <div className="flex justify-end gap-2">
                <Link href={`/sessions/${session.id}`}>
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                </Link>
                {session.meeting_url && (
                  <a href={session.meeting_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
