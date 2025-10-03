"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Send } from "lucide-react"
import { useSocket } from "@/hooks/use-socket"
import { toast } from "sonner"
import type { ChatMessage } from "@/lib/types"

interface ChatDialogProps {
  isOpen: boolean
  onClose: () => void
  currentUser: { username: string; role: string } | null
}

export function ChatDialog({ isOpen, onClose, currentUser }: ChatDialogProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const { socket } = useSocket()

  useEffect(() => {
    if (isOpen) {
      fetchMessages()
    }
  }, [isOpen])

  useEffect(() => {
    if (!socket) return

    socket.on("chat_message", ({ message }) => {
      console.log("[v0] New chat message received:", message)
      setMessages((prev) => [...prev, message])
      scrollToBottom()
    })

    return () => {
      socket.off("chat_message")
    }
  }, [socket])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchMessages = async () => {
    setIsLoading(true)
    try {
      const response = await fetch("/api/chat")
      if (!response.ok) throw new Error("Failed to fetch messages")
      const data = await response.json()
      setMessages(data.messages || [])
    } catch (error) {
      toast.error("Failed to load messages")
    } finally {
      setIsLoading(false)
    }
  }

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !currentUser) return

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: newMessage,
          username: currentUser.username,
          role: currentUser.role,
        }),
      })

      if (!response.ok) throw new Error("Failed to send message")

      setNewMessage("")
    } catch (error) {
      toast.error("Failed to send message")
    }
  }

  const getRoleBadge = (role: string) => {
    return role === "business_user" ? "BU" : "SU"
  }

  const formatTime = (date: Date) => {
    const d = new Date(date)
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl h-[600px] flex flex-col">
        <DialogHeader>
          <DialogTitle>Team Chat</DialogTitle>
          <p className="text-sm text-muted-foreground">Messages from the last 2 days</p>
        </DialogHeader>

        <ScrollArea ref={scrollRef} className="flex-1 pr-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message._id}
                  className={`flex flex-col gap-1 ${
                    message.username === currentUser?.username ? "items-end" : "items-start"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{message.username}</span>
                    <Badge variant="secondary" className="text-xs">
                      {getRoleBadge(message.role)}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatTime(message.createdAt)}</span>
                  </div>
                  <div
                    className={`rounded-lg px-4 py-2 max-w-[70%] ${
                      message.username === currentUser?.username
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        <form onSubmit={handleSendMessage} className="flex gap-2 pt-4 border-t">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={!currentUser}
          />
          <Button type="submit" size="icon" disabled={!newMessage.trim() || !currentUser}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
