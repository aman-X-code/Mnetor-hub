"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDistanceToNow } from "date-fns"
import { Bell, CheckCircle, AlertCircle, Info, Clock } from "lucide-react"
import type { Notification } from "@/lib/types"
import { useRouter } from "next/navigation"

interface NotificationsListProps {
  notifications: Notification[]
}

const typeIcons = {
  info: Info,
  reminder: Clock,
  alert: AlertCircle,
  success: CheckCircle,
}

const typeColors = {
  info: "text-blue-600 bg-blue-100",
  reminder: "text-amber-600 bg-amber-100",
  alert: "text-red-600 bg-red-100",
  success: "text-emerald-600 bg-emerald-100",
}

export function NotificationsList({ notifications }: NotificationsListProps) {
  const router = useRouter()
  const [items, setItems] = useState(notifications)

  const markAsRead = async (id: string) => {
    const supabase = createClient()
    await supabase.from("notifications").update({ is_read: true }).eq("id", id)
    setItems(items.map((n) => (n.id === id ? { ...n, is_read: true } : n)))
    router.refresh()
  }

  const markAllAsRead = async () => {
    const supabase = createClient()
    const unreadIds = items.filter((n) => !n.is_read).map((n) => n.id)
    if (unreadIds.length > 0) {
      await supabase.from("notifications").update({ is_read: true }).in("id", unreadIds)
      setItems(items.map((n) => ({ ...n, is_read: true })))
      router.refresh()
    }
  }

  const unreadCount = items.filter((n) => !n.is_read).length

  if (items.length === 0) {
    return (
      <Card className="border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Bell className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-foreground">No notifications yet</p>
          <p className="text-muted-foreground">You&apos;ll see updates about your sessions here</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {unreadCount > 0 && (
        <div className="flex items-center justify-between">
          <Badge variant="secondary">{unreadCount} unread</Badge>
          <Button variant="ghost" size="sm" onClick={markAllAsRead}>
            Mark all as read
          </Button>
        </div>
      )}

      <div className="space-y-2">
        {items.map((notification) => {
          const Icon = typeIcons[notification.type]
          return (
            <Card
              key={notification.id}
              className={`border-border/50 transition-colors ${!notification.is_read ? "bg-primary/5" : ""}`}
            >
              <CardContent className="flex items-start gap-4 p-4">
                <div className={`rounded-full p-2 ${typeColors[notification.type]}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-foreground">{notification.title}</p>
                      <p className="text-sm text-muted-foreground">{notification.message}</p>
                    </div>
                    {!notification.is_read && (
                      <Button variant="ghost" size="sm" onClick={() => markAsRead(notification.id)}>
                        Mark read
                      </Button>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                  </p>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
