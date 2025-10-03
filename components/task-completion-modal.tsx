"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

interface TaskCompletionModalProps {
  isOpen: boolean
  onClose: () => void
  taskId: string
  onComplete: () => void
}

export function TaskCompletionModal({ isOpen, onClose, taskId, onComplete }: TaskCompletionModalProps) {
  const [completedBy, setCompletedBy] = useState("")
  const [completedOn, setCompletedOn] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
          completion: {
            completedBy,
            completedOn,
            completedAt: new Date(),
          },
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to complete task")
      }

      toast.success("Task marked as completed")
      setCompletedBy("")
      setCompletedOn("")
      onComplete()
      onClose()
    } catch (error) {
      toast.error("Failed to complete task")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Complete Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="completedBy">Name</Label>
            <Input
              id="completedBy"
              value={completedBy}
              onChange={(e) => setCompletedBy(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>

          <div>
            <Label htmlFor="completedOn">Day</Label>
            <Select value={completedOn} onValueChange={setCompletedOn} required>
              <SelectTrigger>
                <SelectValue placeholder="Select day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Monday">Monday</SelectItem>
                <SelectItem value="Tuesday">Tuesday</SelectItem>
                <SelectItem value="Wednesday">Wednesday</SelectItem>
                <SelectItem value="Thursday">Thursday</SelectItem>
                <SelectItem value="Friday">Friday</SelectItem>
                <SelectItem value="Saturday">Saturday</SelectItem>
                <SelectItem value="Sunday">Sunday</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Completing..." : "Complete Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
