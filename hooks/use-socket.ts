"use client"

import { useEffect, useState } from "react"
import { io, type Socket } from "socket.io-client"

let socket: Socket | null = null

export function useSocket() {
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000", {
        transports: ["websocket", "polling"],
      })

      socket.on("connect", () => {
        console.log("[v0] Socket connected")
        setIsConnected(true)
      })

      socket.on("disconnect", () => {
        console.log("[v0] Socket disconnected")
        setIsConnected(false)
      })
    }

    return () => {
      // Don't disconnect on unmount, keep connection alive
    }
  }, [])

  return { socket, isConnected }
}

export function getSocket() {
  return socket
}
