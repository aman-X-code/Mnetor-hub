export type UserRole = "sales" | "mentor" | "admin"

export type SessionStatus = "draft" | "unconfirmed" | "confirmed" | "completed" | "cancelled"

export interface User {
  id: string
  email: string
  full_name: string
  role: UserRole
  phone?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Mentor {
  id: string
  user_id: string
  specialization?: string
  hourly_rate: number
  bio?: string
  is_active: boolean
  created_at: string
  updated_at: string
  user?: User
}

export interface MentorAvailability {
  id: string
  mentor_id: string
  day_of_week: number
  start_time: string
  end_time: string
  is_available: boolean
  created_at: string
}

export interface MeetingLink {
  id: string
  mentor_id: string
  link_url: string
  platform: "google_meet" | "zoom" | "custom"
  is_default: boolean
  created_at: string
}

export interface Session {
  id: string
  mentor_id: string
  sales_user_id: string
  client_name: string
  client_email?: string
  client_phone?: string
  extraedge_lead_id?: string
  scheduled_date: string
  start_time: string
  end_time: string
  duration_minutes: number
  fee: number
  client_notes?: string
  status: SessionStatus
  meeting_link_id?: string
  meeting_url?: string
  created_at: string
  updated_at: string
  mentor?: Mentor
  sales_user?: User
}

export interface Notification {
  id: string
  user_id: string
  session_id?: string
  title: string
  message: string
  type: "info" | "reminder" | "alert" | "success"
  is_read: boolean
  scheduled_for?: string
  sent_at?: string
  channel: "in_app" | "email" | "whatsapp"
  created_at: string
}

export interface AuditLog {
  id: string
  user_id?: string
  action: string
  entity_type: string
  entity_id?: string
  old_values?: Record<string, unknown>
  new_values?: Record<string, unknown>
  ip_address?: string
  created_at: string
}
