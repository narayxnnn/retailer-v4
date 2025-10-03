"use client"

import type React from "react"
import { Textarea } from "@/components/ui/textarea"

import { useState } from "react"
import { Plus } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"

interface AddTaskModalProps {
  onTaskAdded: () => void
}

export function AddTaskModal({ onTaskAdded }: AddTaskModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    retailer: "",
    day: "",
    loadType: "Direct load" as "Direct load" | "Indirect load",
    fileReceivedThrough: "retailer_portal" as "retailer_portal" | "retailer_mail" | "direct_load",
    totalFilesToUpload: 0,
    // Login credentials (for retailer_portal)
    link: "",
    username: "",
    password: "",
    // Mail details (for retailer_mail)
    mailFolder: "",
    mailId: "",
    timeIST: "",
    fileCount: 9,
    formats: {
      xlsx: 3,
      csv: 4,
      txt: 1,
      mail: 1,
    },
    recurrenceType: "once" as "once" | "weekly" | "weekdays" | "daily" | "custom",
    dayOfWeek: "",
    ktRecordingLink: "",
    documentationLink: "",
    instructions: "",
  })

  const convertISTtoEST = (istTime: string): string => {
    if (!istTime) return ""
    const [hours, minutes] = istTime.split(":").map(Number)
    const istDate = new Date()
    istDate.setHours(hours, minutes, 0, 0)

    // IST is UTC+5:30, EST is UTC-5:00 (or EDT UTC-4:00)
    // Difference is 10.5 hours (or 9.5 for EDT)
    const estDate = new Date(istDate.getTime() - 10.5 * 60 * 60 * 1000)

    return estDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const taskData: any = {
        retailer: formData.retailer,
        day: formData.day,
        loadType: formData.loadType,
        fileReceivedThrough: formData.fileReceivedThrough,
        totalFilesToUpload: formData.totalFilesToUpload,
        fileCount: formData.fileCount,
        formats: formData.formats,
        recurrenceType: formData.recurrenceType,
        dayOfWeek: formData.dayOfWeek,
        status: "pending",
        files: [],
        ktRecordingLink: formData.ktRecordingLink,
        documentationLink: formData.documentationLink,
        instructions: formData.instructions,
      }

      if (formData.fileReceivedThrough === "retailer_portal") {
        taskData.loginCredentials = {
          link: formData.link,
          username: formData.username,
          password: formData.password,
        }
      } else if (formData.fileReceivedThrough === "retailer_mail") {
        taskData.mailDetails = {
          mailFolder: formData.mailFolder,
          mailId: formData.mailId,
        }
      } else if (formData.fileReceivedThrough === "direct_load") {
        taskData.directLoadTime = {
          timeIST: formData.timeIST,
          timeEST: convertISTtoEST(formData.timeIST),
        }
      }

      const response = await fetch("/api/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      })

      if (!response.ok) {
        throw new Error("Failed to create task")
      }

      toast.success("Task created successfully")

      // Reset form
      setFormData({
        retailer: "",
        day: "",
        loadType: "Direct load",
        fileReceivedThrough: "retailer_portal",
        totalFilesToUpload: 0,
        link: "",
        username: "",
        password: "",
        mailFolder: "",
        mailId: "",
        timeIST: "",
        fileCount: 9,
        formats: { xlsx: 3, csv: 4, txt: 1, mail: 1 },
        recurrenceType: "once",
        dayOfWeek: "",
        ktRecordingLink: "",
        documentationLink: "",
        instructions: "",
      })

      setIsOpen(false)
      onTaskAdded()
    } catch (error) {
      toast.error("Failed to create task")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          <span className="hidden md:inline">Create New Task</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Task</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="retailer">Retailer Name</Label>
                  <Input
                    id="retailer"
                    value={formData.retailer}
                    onChange={(e) => setFormData({ ...formData, retailer: e.target.value })}
                    placeholder="e.g., Retailer-A"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="day">Schedule</Label>
                  <Select value={formData.day} onValueChange={(value) => setFormData({ ...formData, day: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select schedule" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Today's load">Today's load</SelectItem>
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="loadType">Load Type</Label>
                  <Select
                    value={formData.loadType}
                    onValueChange={(value: "Direct load" | "Indirect load") =>
                      setFormData({ ...formData, loadType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Direct load">Direct load</SelectItem>
                      <SelectItem value="Indirect load">Indirect load</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="fileReceivedThrough">File Received Through</Label>
                  <Select
                    value={formData.fileReceivedThrough}
                    onValueChange={(value: "retailer_portal" | "retailer_mail" | "direct_load") =>
                      setFormData({ ...formData, fileReceivedThrough: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="retailer_portal">Retailer Portal</SelectItem>
                      <SelectItem value="retailer_mail">Retailer Mail</SelectItem>
                      <SelectItem value="direct_load">Direct Load</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="totalFilesToUpload">Total Files to Upload</Label>
                  <Input
                    id="totalFilesToUpload"
                    type="number"
                    value={formData.totalFilesToUpload}
                    onChange={(e) =>
                      setFormData({ ...formData, totalFilesToUpload: Number.parseInt(e.target.value) || 0 })
                    }
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="recurrenceType">Recurrence Type</Label>
                  <Select
                    value={formData.recurrenceType}
                    onValueChange={(value: "once" | "weekly" | "weekdays" | "daily" | "custom") =>
                      setFormData({ ...formData, recurrenceType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="once">Once (Weekly)</SelectItem>
                      <SelectItem value="weekdays">Weekdays (Mon-Fri)</SelectItem>
                      <SelectItem value="daily">Daily (Mon-Sun)</SelectItem>
                      <SelectItem value="custom">Custom</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {(formData.recurrenceType === "once" || formData.recurrenceType === "weekly") && (
                <div>
                  <Label htmlFor="dayOfWeek">Day of Week</Label>
                  <Select
                    value={formData.dayOfWeek}
                    onValueChange={(value) => setFormData({ ...formData, dayOfWeek: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select day" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="monday">Monday</SelectItem>
                      <SelectItem value="tuesday">Tuesday</SelectItem>
                      <SelectItem value="wednesday">Wednesday</SelectItem>
                      <SelectItem value="thursday">Thursday</SelectItem>
                      <SelectItem value="friday">Friday</SelectItem>
                      <SelectItem value="saturday">Saturday</SelectItem>
                      <SelectItem value="sunday">Sunday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {formData.fileReceivedThrough === "retailer_portal" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Login Credentials</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="link">Website Link</Label>
                  <Input
                    id="link"
                    type="url"
                    value={formData.link}
                    onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                    placeholder="https://example.com"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {formData.fileReceivedThrough === "retailer_mail" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Mail Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="mailFolder">Mail Folder</Label>
                  <Input
                    id="mailFolder"
                    value={formData.mailFolder}
                    onChange={(e) => setFormData({ ...formData, mailFolder: e.target.value })}
                    placeholder="e.g., Inbox/Retailer"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="mailId">Mail ID (Email)</Label>
                  <Input
                    id="mailId"
                    type="email"
                    value={formData.mailId}
                    onChange={(e) => setFormData({ ...formData, mailId: e.target.value })}
                    placeholder="retailer@example.com"
                    required
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {formData.fileReceivedThrough === "direct_load" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Direct Load Time</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="timeIST">Time (IST)</Label>
                  <Input
                    id="timeIST"
                    type="time"
                    value={formData.timeIST}
                    onChange={(e) => setFormData({ ...formData, timeIST: e.target.value })}
                    required
                  />
                  {formData.timeIST && (
                    <p className="text-sm text-muted-foreground mt-2">EST Time: {convertISTtoEST(formData.timeIST)}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Additional Resources</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="ktRecordingLink">KT Recording Link</Label>
                <Input
                  id="ktRecordingLink"
                  type="url"
                  value={formData.ktRecordingLink}
                  onChange={(e) => setFormData({ ...formData, ktRecordingLink: e.target.value })}
                  placeholder="https://example.com/recording"
                />
              </div>
              <div>
                <Label htmlFor="documentationLink">Documentation Link</Label>
                <Input
                  id="documentationLink"
                  type="url"
                  value={formData.documentationLink}
                  onChange={(e) => setFormData({ ...formData, documentationLink: e.target.value })}
                  placeholder="https://example.com/docs"
                />
              </div>
              <div>
                <Label htmlFor="instructions">Task Instructions</Label>
                <Textarea
                  id="instructions"
                  value={formData.instructions}
                  onChange={(e) => setFormData({ ...formData, instructions: e.target.value })}
                  placeholder="Add specific instructions for this task..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
