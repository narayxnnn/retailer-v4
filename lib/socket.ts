import type { Server as HTTPServer } from "http"
import { Server as SocketIOServer } from "socket.io"
import type { Socket } from "socket.io"

let io: SocketIOServer | null = null

export function initSocket(server: HTTPServer) {
  if (io) return io

  io = new SocketIOServer(server, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  })

  io.on("connection", (socket: Socket) => {
    console.log("[v0] Client connected:", socket.id)

    socket.on("disconnect", () => {
      console.log("[v0] Client disconnected:", socket.id)
    })
  })

  return io
}

export function getIO() {
  if (!io) {
    throw new Error("Socket.io not initialized")
  }
  return io
}

export function emitTaskUpdate(taskId: string, task: any, username: string) {
  if (io) {
    io.emit("task_updated", { taskId, task, updatedBy: username })
  }
}

export function emitNewTask(task: any) {
  if (io) {
    io.emit("new_task", { task })
  }
}

export function emitTaskDeleted(taskId: string) {
  if (io) {
    io.emit("task_deleted", { taskId })
  }
}

export function emitFileAdded(taskId: string, file: any) {
  if (io) {
    io.emit("file_added", { taskId, file })
  }
}

export function emitChatMessage(message: any) {
  if (io) {
    io.emit("chat_message", { message })
  }
}
