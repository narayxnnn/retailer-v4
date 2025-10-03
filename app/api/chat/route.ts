import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { getSession } from "@/lib/auth"

export async function GET() {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const client = await clientPromise
    const db = client.db("taskmanager")

    // Get messages from last 2 days
    const twoDaysAgo = new Date()
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)

    const messages = await db
      .collection("chat_messages")
      .find({
        createdAt: { $gte: twoDaysAgo },
      })
      .sort({ createdAt: 1 })
      .toArray()

    return NextResponse.json({ messages })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { text, username, role } = await request.json()

    if (!text || !username || !role) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("taskmanager")

    const message = {
      username,
      role,
      text,
      createdAt: new Date(),
    }

    const result = await db.collection("chat_messages").insertOne(message)

    const newMessage = { ...message, _id: result.insertedId }

    // Broadcast to all connected clients via WebSocket
    if (global.io) {
      global.io.emit("chat_message", { message: newMessage })
    }

    return NextResponse.json({ success: true, message: newMessage })
  } catch (error) {
    console.error("Error sending message:", error)
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
