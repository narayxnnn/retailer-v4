"use client"

import { useState, useEffect } from "react"
import { X, Copy, ExternalLink, Play, Save, Trash2, Plus, Mail } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "sonner"
import { TaskCompletionModal } from "@/components/task-completion-modal"
import { FileConverter } from "@/components/file-converter"
import type { Task, TaskFile } from "@/lib/types"

interface TaskDetailModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
  onUpdate?: () => void
}

export function TaskDetailModal({ task, isOpen, onClose, onUpdate }: TaskDetailModalProps) {
  const [files, setFiles] = useState<TaskFile[]>([])
  const [notes, setNotes] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [showConverter, setShowConverter] = useState(false)

  useEffect(() => {
    if (task) {
      setFiles(task.files || [])
      setNotes("")
    }
  }, [task])

  if (!task) return null

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success("Copied to clipboard")
    } catch (error) {
      toast.error("Failed to copy")
    }
  }

  const addFile = () => {
    setFiles([...files, { downloadName: "", requiredName: "" }])
  }

  const updateFile = (index: number, field: keyof TaskFile, value: string) => {
    const updatedFiles = [...files]
    updatedFiles[index] = { ...updatedFiles[index], [field]: value }
    setFiles(updatedFiles)
  }

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const response = await fetch(`/api/tasks/${task._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          files,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to save task")
      }

      toast.success("Changes saved successfully")
      onUpdate?.()
    } catch (error) {
      toast.error("Failed to save changes")
    } finally {
      setIsSaving(false)
    }
  }

  const handleBulkCopy = () => {
    const allRequiredNames = files
      .filter((file) => file.requiredName)
      .map((file) => file.requiredName)
      .join("\n")

    if (allRequiredNames) {
      handleCopy(allRequiredNames)
    }
  }

  const clearAllFiles = () => {
    setFiles([])
  }

  const validateFiles = () => {
    return files.every((file) => file.downloadName.trim() && file.requiredName.trim())
  }

  const hasUnsavedChanges = () => {
    return JSON.stringify(files) !== JSON.stringify(task.files)
  }

  const handleMarkComplete = () => {
    setShowCompletionModal(true)
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-2xl font-bold flex items-center gap-3">
                {task.retailer}
                {task.status === "completed" && task.completion && (
                  <div className="flex flex-col">
                    <Badge variant="default" className="bg-green-500">
                      COMPLETED
                    </Badge>
                    <span className="text-xs text-muted-foreground font-normal mt-1">
                      by {task.completion.completedBy} on {task.completion.completedOn}
                    </span>
                  </div>
                )}
                {task.status === "not_completed" && <Badge variant="destructive">Not Completed</Badge>}
              </DialogTitle>
              {task.status !== "completed" && (
                <Button onClick={handleMarkComplete} size="sm">
                  Mark Complete
                </Button>
              )}
            </div>
          </DialogHeader>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Credentials & Info */}
            <div className="space-y-6">
              {task.fileReceivedThrough === "retailer_portal" && task.loginCredentials && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Login Credentials</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Link:</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input value={task.loginCredentials.link} readOnly />
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(task.loginCredentials!.link, "_blank")}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label>Username:</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input value={task.loginCredentials.username} readOnly />
                        <Button size="sm" variant="outline" onClick={() => handleCopy(task.loginCredentials!.username)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label>Password:</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input type="password" value={task.loginCredentials.password} readOnly />
                        <Button size="sm" variant="outline" onClick={() => handleCopy(task.loginCredentials!.password)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {task.fileReceivedThrough === "retailer_mail" && task.mailDetails && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Mail Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Mail Folder:</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input value={task.mailDetails.mailFolder} readOnly />
                        <Button size="sm" variant="outline" onClick={() => handleCopy(task.mailDetails!.mailFolder)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div>
                      <Label>Mail ID:</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <Input value={task.mailDetails.mailId} readOnly />
                        <Button size="sm" variant="outline" onClick={() => handleCopy(task.mailDetails!.mailId)}>
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Task Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="text-sm">
                      We upload total {task.totalFilesToUpload} files for this retailer: {task.formats.xlsx} xlsx,{" "}
                      {task.formats.csv} csv, {task.formats.txt} txt and we send one mail for it
                    </p>
                  </div>
                  {task.instructions && (
                    <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                      <Label className="text-sm font-medium text-blue-700 dark:text-blue-300">Instructions:</Label>
                      <p className="text-sm mt-1 text-blue-600 dark:text-blue-200">{task.instructions}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <Label className="text-muted-foreground">Load Type:</Label>
                      <Badge variant={task.loadType === "Direct load" ? "default" : "secondary"} className="ml-2">
                        {task.loadType}
                      </Badge>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Schedule:</Label>
                      <span className="ml-2">{task.day}</span>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">Recurrence:</Label>
                      <span className="ml-2 capitalize">{task.recurrenceType}</span>
                    </div>
                    <div>
                      <Label className="text-muted-foreground">File Source:</Label>
                      <Badge variant="outline" className="ml-2">
                        {task.fileReceivedThrough === "retailer_portal" ? "Portal" : "Mail"}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Add notes about this task..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                  />
                </CardContent>
              </Card>

              {task.ktRecordingLink && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Play className="h-5 w-5" />
                      KT Recording
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Input value={task.ktRecordingLink} readOnly />
                      <Button size="sm" variant="outline" onClick={() => window.open(task.ktRecordingLink, "_blank")}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}

              {task.documentationLink && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <ExternalLink className="h-5 w-5" />
                      Documentation
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2">
                      <Input value={task.documentationLink} readOnly />
                      <Button size="sm" variant="outline" onClick={() => window.open(task.documentationLink, "_blank")}>
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - File Management & Converter */}
            <div className="space-y-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">File Name Mapping</CardTitle>
                  <div className="flex gap-2">
                    {files.length > 0 && (
                      <>
                        <Button onClick={handleBulkCopy} size="sm" variant="outline">
                          Copy All Names
                        </Button>
                        <Button onClick={clearAllFiles} size="sm" variant="outline">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </>
                    )}
                    <Button onClick={addFile} size="sm">
                      <Plus className="h-4 w-4 mr-1" />
                      Add File
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {files.map((file, index) => (
                    <div key={index} className="space-y-3 p-4 border rounded-lg">
                      <div className="flex justify-between items-center">
                        <Badge variant="outline">File {index + 1}</Badge>
                        <Button variant="ghost" size="sm" onClick={() => removeFile(index)}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      <div>
                        <Label className="text-sm text-muted-foreground">Downloaded name/format</Label>
                        <Input
                          value={file.downloadName}
                          onChange={(e) => updateFile(index, "downloadName", e.target.value)}
                          placeholder="e.g., abcd.xlsx"
                          className="mt-1"
                        />
                      </div>

                      <div className="flex items-center justify-center">
                        <div className="w-8 h-px bg-border"></div>
                        <span className="mx-2 text-xs text-muted-foreground">→</span>
                        <div className="w-8 h-px bg-border"></div>
                      </div>

                      <div>
                        <Label className="text-sm text-muted-foreground">Required name/format</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <Input
                            value={file.requiredName}
                            onChange={(e) => updateFile(index, "requiredName", e.target.value)}
                            placeholder="e.g., pqrs_20250917.csv"
                          />
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleCopy(file.requiredName)}
                            disabled={!file.requiredName}
                          >
                            Copy
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {files.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      No files configured. Click "Add File" to start.
                    </div>
                  )}

                  {files.length > 0 && !validateFiles() && (
                    <div className="text-sm text-amber-600 bg-amber-50 dark:bg-amber-950 p-3 rounded-lg">
                      ⚠️ Some files are missing required information
                    </div>
                  )}
                </CardContent>
              </Card>

              <div>
                <Button variant="outline" onClick={() => setShowConverter(!showConverter)} className="w-full mb-4">
                  {showConverter ? "Hide" : "Show"} File Converter
                </Button>
                {showConverter && <FileConverter />}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center pt-4 border-t">
            <div className="text-sm text-muted-foreground">{hasUnsavedChanges() && "You have unsaved changes"}</div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              <Button onClick={handleSave} disabled={isSaving || !validateFiles()}>
                <Save className="h-4 w-4 mr-2" />
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <TaskCompletionModal
        isOpen={showCompletionModal}
        onClose={() => setShowCompletionModal(false)}
        taskId={task._id!}
        onComplete={() => {
          onUpdate?.()
          setShowCompletionModal(false)
        }}
      />
    </>
  )
}
