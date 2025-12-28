"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"
import { UserPlus, Edit, User } from "lucide-react"
import type { Mentor, User as UserType } from "@/lib/types"

interface MentorsManagerProps {
  mentors: Mentor[]
  unlinkedUsers: UserType[]
}

export function MentorsManager({ mentors, unlinkedUsers }: MentorsManagerProps) {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [editingMentor, setEditingMentor] = useState<Mentor | null>(null)
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [specialization, setSpecialization] = useState("")
  const [hourlyRate, setHourlyRate] = useState<number>(0)
  const [bio, setBio] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const resetForm = () => {
    setSelectedUserId("")
    setSpecialization("")
    setHourlyRate(0)
    setBio("")
    setEditingMentor(null)
  }

  const handleCreateMentor = async () => {
    if (!selectedUserId) {
      toast.error("Please select a user")
      return
    }

    setIsLoading(true)
    const supabase = createClient()

    const { error } = await supabase.from("mentors").insert({
      user_id: selectedUserId,
      specialization: specialization || null,
      hourly_rate: hourlyRate,
      bio: bio || null,
      is_active: true,
    })

    if (error) {
      toast.error("Failed to create mentor: " + error.message)
    } else {
      toast.success("Mentor profile created")
      resetForm()
      setIsCreating(false)
      router.refresh()
    }

    setIsLoading(false)
  }

  const handleUpdateMentor = async () => {
    if (!editingMentor) return

    setIsLoading(true)
    const supabase = createClient()

    const { error } = await supabase
      .from("mentors")
      .update({
        specialization: specialization || null,
        hourly_rate: hourlyRate,
        bio: bio || null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", editingMentor.id)

    if (error) {
      toast.error("Failed to update mentor")
    } else {
      toast.success("Mentor updated")
      resetForm()
      router.refresh()
    }

    setIsLoading(false)
  }

  const toggleMentorStatus = async (mentor: Mentor) => {
    const supabase = createClient()
    const { error } = await supabase
      .from("mentors")
      .update({ is_active: !mentor.is_active, updated_at: new Date().toISOString() })
      .eq("id", mentor.id)

    if (error) {
      toast.error("Failed to update status")
    } else {
      toast.success(`Mentor ${mentor.is_active ? "deactivated" : "activated"}`)
      router.refresh()
    }
  }

  const openEditDialog = (mentor: Mentor) => {
    setEditingMentor(mentor)
    setSpecialization(mentor.specialization || "")
    setHourlyRate(mentor.hourly_rate)
    setBio(mentor.bio || "")
  }

  return (
    <div className="space-y-4">
      {/* Add Mentor Button */}
      {unlinkedUsers.length > 0 && (
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <UserPlus className="mr-2 h-4 w-4" />
              Add Mentor
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Mentor Profile</DialogTitle>
              <DialogDescription>Create a mentor profile for an existing user</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid gap-2">
                <Label>Select User</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {unlinkedUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.full_name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Specialization</Label>
                <Input
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g., Sales Strategy, Marketing"
                />
              </div>
              <div className="grid gap-2">
                <Label>Hourly Rate (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number.parseFloat(e.target.value) || 0)}
                />
              </div>
              <div className="grid gap-2">
                <Label>Bio</Label>
                <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Brief description..." />
              </div>
              <Button onClick={handleCreateMentor} disabled={isLoading} className="w-full">
                {isLoading ? "Creating..." : "Create Mentor"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Mentors Table */}
      {mentors.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <User className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-foreground">No mentors yet</p>
          <p className="text-muted-foreground">Create mentor profiles for users with the mentor role</p>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Specialization</TableHead>
              <TableHead>Rate</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {mentors.map((mentor) => (
              <TableRow key={mentor.id}>
                <TableCell className="font-medium">{mentor.user?.full_name || "Unknown"}</TableCell>
                <TableCell>{mentor.user?.email || "N/A"}</TableCell>
                <TableCell>{mentor.specialization || "-"}</TableCell>
                <TableCell>₹{mentor.hourly_rate}/hr</TableCell>
                <TableCell>
                  <Switch checked={mentor.is_active} onCheckedChange={() => toggleMentorStatus(mentor)} />
                </TableCell>
                <TableCell className="text-right">
                  <Dialog open={editingMentor?.id === mentor.id} onOpenChange={(open) => !open && resetForm()}>
                    <DialogTrigger asChild>
                      <Button variant="ghost" size="sm" onClick={() => openEditDialog(mentor)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Edit Mentor</DialogTitle>
                        <DialogDescription>Update mentor information</DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid gap-2">
                          <Label>Specialization</Label>
                          <Input
                            value={specialization}
                            onChange={(e) => setSpecialization(e.target.value)}
                            placeholder="e.g., Sales Strategy"
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Hourly Rate (₹)</Label>
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={hourlyRate}
                            onChange={(e) => setHourlyRate(Number.parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="grid gap-2">
                          <Label>Bio</Label>
                          <Textarea value={bio} onChange={(e) => setBio(e.target.value)} />
                        </div>
                        <Button onClick={handleUpdateMentor} disabled={isLoading} className="w-full">
                          {isLoading ? "Updating..." : "Update Mentor"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
