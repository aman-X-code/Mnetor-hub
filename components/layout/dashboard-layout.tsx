import type React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { Sidebar } from "./sidebar"
import { MadeWithLove } from "@/components/ui/made-with-love"
import type { User } from "@/lib/types"

export async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !authUser) {
    redirect("/auth/login")
  }

  let { data: user } = await supabase.from("users").select("*").eq("id", authUser.id).single()

  if (!user) {
    // Create user profile if it doesn't exist
    const { data: newUser } = await supabase
      .from("users")
      .insert({
        id: authUser.id,
        email: authUser.email!,
        full_name: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "User",
        role: "sales",
      })
      .select()
      .single()

    if (!newUser) {
      redirect("/auth/login")
    }
    user = newUser
  }

  return (
    <div className="flex min-h-screen bg-background pattern-bg">
      <Sidebar user={user as User} />
      <main className="flex-1 overflow-auto custom-scrollbar">
        <div className="container mx-auto p-4 max-w-7xl h-full">
          <div className="animate-fade-in-up h-full flex flex-col">
            <div className="flex-1">
              {children}
            </div>
            <MadeWithLove />
          </div>
        </div>
      </main>
    </div>
  )
}
