import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { createSession } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const { username } = await request.json()

    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("taskmanager")

    // Check if user exists
    const user = await db.collection("users").findOne({ username })
    if (!user) {
      return NextResponse.json({ error: "User not found. Please register first." }, { status: 404 })
    }

    await createSession({
      username: user.username,
    })

    return NextResponse.json({
      success: true,
      user: { username: user.username },
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ error: "Failed to login" }, { status: 500 })
  }
}
