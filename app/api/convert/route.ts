import { NextResponse } from "next/server"
import * as XLSX from "xlsx"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File
    const targetFormat = formData.get("targetFormat") as string

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    if (!targetFormat || !["xlsx", "csv", "txt"].includes(targetFormat)) {
      return NextResponse.json({ error: "Invalid target format" }, { status: 400 })
    }

    // Read the file buffer
    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    // Parse the file with SheetJS
    const workbook = XLSX.read(buffer, { type: "buffer" })
    const firstSheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[firstSheetName]

    let outputBuffer: Buffer
    let mimeType: string
    let extension: string

    switch (targetFormat) {
      case "xlsx":
        // Convert to XLSX
        const xlsxBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })
        outputBuffer = Buffer.from(xlsxBuffer)
        mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        extension = "xlsx"
        break

      case "csv":
        // Convert to CSV
        const csvData = XLSX.utils.sheet_to_csv(worksheet)
        outputBuffer = Buffer.from(csvData, "utf-8")
        mimeType = "text/csv"
        extension = "csv"
        break

      case "txt":
        // Convert to TXT (tab-delimited)
        const txtData = XLSX.utils.sheet_to_txt(worksheet, { FS: "\t" })
        outputBuffer = Buffer.from(txtData, "utf-8")
        mimeType = "text/plain"
        extension = "txt"
        break

      default:
        return NextResponse.json({ error: "Unsupported format" }, { status: 400 })
    }

    // Generate filename
    const originalName = file.name.replace(/\.[^/.]+$/, "")
    const filename = `${originalName}.${extension}`

    // Return the converted file
    return new NextResponse(outputBuffer, {
      headers: {
        "Content-Type": mimeType,
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error("File conversion error:", error)
    return NextResponse.json({ error: "Failed to convert file" }, { status: 500 })
  }
}
