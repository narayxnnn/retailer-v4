"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FileUp, Download, Loader2 } from "lucide-react"
import { toast } from "sonner"

export function FileConverter() {
  const [file, setFile] = useState<File | null>(null)
  const [targetFormat, setTargetFormat] = useState<string>("csv")
  const [isConverting, setIsConverting] = useState(false)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
    }
  }

  const handleConvert = async () => {
    if (!file) {
      toast.error("Please select a file")
      return
    }

    setIsConverting(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("targetFormat", targetFormat)

      const response = await fetch("/api/convert", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Conversion failed")
      }

      // Download the converted file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${file.name.replace(/\.[^/.]+$/, "")}.${targetFormat}`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast.success("File converted successfully")
      setFile(null)
    } catch (error) {
      toast.error("Failed to convert file")
    } finally {
      setIsConverting(false)
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>File Converter</CardTitle>
        <CardDescription>Convert between XLSX, CSV, and TXT formats</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="file-upload">Select File</Label>
          <div className="mt-2">
            <label
              htmlFor="file-upload"
              className="flex items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors"
            >
              <div className="text-center">
                <FileUp className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">{file ? file.name : "Click to upload or drag and drop"}</p>
                <p className="text-xs text-muted-foreground mt-1">XLSX, CSV, or TXT</p>
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".xlsx,.xls,.csv,.txt"
                onChange={handleFileChange}
              />
            </label>
          </div>
        </div>

        <div>
          <Label htmlFor="target-format">Convert To</Label>
          <Select value={targetFormat} onValueChange={setTargetFormat}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="xlsx">XLSX</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="txt">TXT</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleConvert} disabled={!file || isConverting} className="w-full gap-2">
          {isConverting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Converting...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Convert File
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
