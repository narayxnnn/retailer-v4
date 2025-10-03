import clientPromise from "@/lib/mongodb"

export async function refreshTaskStatuses() {
  try {
    const client = await clientPromise
    const db = client.db("taskmanager")
    const now = new Date()
    const currentDay = now.toLocaleLowerCase().substring(0, 3) // mon, tue, wed, etc.

    console.log("[v0] Running scheduled task status refresh at", now)

    // Get all tasks
    const tasks = await db.collection("tasks").find({}).toArray()

    for (const task of tasks) {
      let shouldReset = false
      let shouldMarkNotCompleted = false

      switch (task.recurrenceType) {
        case "once":
          // For weekly tasks on specific day
          if (task.dayOfWeek) {
            const taskDay = task.dayOfWeek.toLowerCase().substring(0, 3)
            // If the scheduled day has passed and task not completed
            if (currentDay !== taskDay && task.status === "pending") {
              shouldMarkNotCompleted = true
            }
            // If it's the scheduled day again, reset for new week
            if (currentDay === taskDay && task.lastUpdatedAt) {
              const daysSinceUpdate = Math.floor(
                (now.getTime() - new Date(task.lastUpdatedAt).getTime()) / (1000 * 60 * 60 * 24),
              )
              if (daysSinceUpdate >= 7) {
                shouldReset = true
              }
            }
          }
          break

        case "weekdays":
          // Mon-Fri: reset status daily if it's a weekday
          const dayOfWeek = now.getDay() // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
          if (dayOfWeek >= 1 && dayOfWeek <= 5) {
            shouldReset = true
          }
          break

        case "daily":
          // Mon-Sun: reset status every day
          shouldReset = true
          break

        case "weekly":
          // Reset every week on the specified day
          if (task.dayOfWeek) {
            const taskDay = task.dayOfWeek.toLowerCase().substring(0, 3)
            if (currentDay === taskDay) {
              shouldReset = true
            }
          }
          break
      }

      // Update task status
      if (shouldMarkNotCompleted) {
        await db.collection("tasks").updateOne(
          { _id: task._id },
          {
            $set: {
              status: "not_completed",
              lastUpdatedAt: now,
            },
          },
        )
        console.log(`[v0] Marked task ${task._id} as not completed`)
      } else if (shouldReset) {
        await db.collection("tasks").updateOne(
          { _id: task._id },
          {
            $set: {
              status: "pending",
              completion: null,
              lastUpdatedAt: now,
              nextDueDate: calculateNextDueDate(task.recurrenceType, task.dayOfWeek),
            },
          },
        )
        console.log(`[v0] Reset task ${task._id} to pending`)
      }
    }

    console.log("[v0] Task status refresh completed")
    return { success: true, message: "Task statuses refreshed" }
  } catch (error) {
    console.error("[v0] Error refreshing task statuses:", error)
    return { success: false, error: "Failed to refresh task statuses" }
  }
}

function calculateNextDueDate(recurrenceType: string, dayOfWeek?: string): Date {
  const now = new Date()

  switch (recurrenceType) {
    case "daily":
      now.setDate(now.getDate() + 1)
      return now

    case "weekdays":
      // Next weekday
      const nextDay = new Date(now)
      nextDay.setDate(nextDay.getDate() + 1)
      while (nextDay.getDay() === 0 || nextDay.getDay() === 6) {
        nextDay.setDate(nextDay.getDate() + 1)
      }
      return nextDay

    case "weekly":
    case "once":
      if (dayOfWeek) {
        const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
        const targetDay = days.indexOf(dayOfWeek.toLowerCase())
        const currentDay = now.getDay()
        let daysUntilTarget = targetDay - currentDay
        if (daysUntilTarget <= 0) daysUntilTarget += 7
        now.setDate(now.getDate() + daysUntilTarget)
        return now
      }
      return now

    default:
      return now
  }
}
