import { NextResponse } from "next/server"
import { refreshTaskStatuses } from "@/lib/scheduler"

export async function GET(request: Request) {
  // Verify cron secret to prevent unauthorized access
  const authHeader = request.headers.get("authorization")
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const result = await refreshTaskStatuses()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Cron job error:", error)
    return NextResponse.json({ error: "Failed to refresh tasks" }, { status: 500 })
  }
}

// Allow manual trigger for testing
export async function POST() {
  try {
    const result = await refreshTaskStatuses()
    return NextResponse.json(result)
  } catch (error) {
    console.error("Manual refresh error:", error)
    return NextResponse.json({ error: "Failed to refresh tasks" }, { status: 500 })
  }
}
