// Demo component showing the timeline with sample data
// This can be used for testing or as a preview

import { TeamTimeline } from "./team-timeline"

const sampleTeamMembers = [
  {
    id: "1",
    email: "john@example.com",
    full_name: "John Smith",
    role: "sales" as const,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z"
  },
  {
    id: "2", 
    email: "sarah@example.com",
    full_name: "Sarah Johnson",
    role: "mentor" as const,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z"
  },
  {
    id: "3",
    email: "mike@example.com", 
    full_name: "Mike Davis",
    role: "sales" as const,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z"
  }
]

const sampleSessions = [
  {
    id: "1",
    mentor_id: "2",
    sales_user_id: "1", 
    client_name: "Acme Corp",
    client_email: "contact@acme.com",
    client_phone: "+91 98765 43210",
    scheduled_date: new Date().toISOString().split('T')[0],
    start_time: "09:00:00",
    end_time: "10:00:00", 
    duration_minutes: 60,
    fee: 5000,
    status: "confirmed" as const,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    mentor: {
      user: sampleTeamMembers[1]
    },
    sales_user: sampleTeamMembers[0]
  },
  {
    id: "2",
    mentor_id: "2", 
    sales_user_id: "3",
    client_name: "Tech Solutions",
    scheduled_date: new Date().toISOString().split('T')[0],
    start_time: "14:00:00",
    end_time: "15:30:00",
    duration_minutes: 90, 
    fee: 7500,
    status: "unconfirmed" as const,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
    mentor: {
      user: sampleTeamMembers[1] 
    },
    sales_user: sampleTeamMembers[2]
  }
]

export function TimelineDemo() {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Timeline Demo</h2>
        <p className="text-muted-foreground">
          This is a preview of how the team timeline will look with your data
        </p>
      </div>
      
      <TeamTimeline 
        sessions={sampleSessions}
        teamMembers={sampleTeamMembers}
      />
    </div>
  )
}