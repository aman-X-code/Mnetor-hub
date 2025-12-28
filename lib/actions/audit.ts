"use server"

import { createClient } from "@/lib/supabase/server"

export async function logAuditAction({
  userId,
  action,
  entityType,
  entityId,
  oldValues,
  newValues,
}: {
  userId?: string
  action: string
  entityType: string
  entityId?: string
  oldValues?: Record<string, unknown>
  newValues?: Record<string, unknown>
}) {
  const supabase = await createClient()

  await supabase.from("audit_logs").insert({
    user_id: userId || null,
    action,
    entity_type: entityType,
    entity_id: entityId || null,
    old_values: oldValues || null,
    new_values: newValues || null,
  })
}
