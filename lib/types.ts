export interface TaskFile {
  id: string
  label: string // user-provided custom name for the file
  proceedWith: "upload_file" | "downloaded_name"
  downloadedName?: string
  requiredName: string
  format: "xlsx" | "csv" | "txt"
  uploadedFile?: string // file path after upload
  convertedFile?: string // converted file path
  downloaded?: boolean // track if file has been downloaded
  saved: boolean // only show in list if saved
}

export interface TaskCompletion {
  completedBy: string
  completedOn: string // day of week
  completedAt: Date
}

export interface Task {
  _id?: string
  retailer: string
  day: string
  fileCount: number
  formats: {
    xlsx: number
    csv: number
    txt: number
    mail: number
  }
  loadType: "Direct load" | "Indirect load"
  fileReceivedThrough: "retailer_portal" | "retailer_mail" | "direct_load" // added direct_load
  totalFilesToUpload: number
  loginCredentials?: {
    link: string
    username: string
    password: string
  }
  mailDetails?: {
    mailFolder: string
    mailId: string
  }
  directLoadTime?: {
    timeIST: string // time in IST for direct load
    timeEST: string // calculated EST time
  }
  files: TaskFile[]
  status: "pending" | "completed" | "not_completed" | "mark_as_completed" // added mark_as_completed
  completion?: TaskCompletion
  recurrenceType: "once" | "weekly" | "weekdays" | "daily" | "custom"
  dayOfWeek?: string // for weekly tasks
  lastUpdatedAt: Date
  nextDueDate?: Date
  createdAt: Date
  updatedAt: Date
  ktRecordingLink?: string
  documentationLink?: string
  instructions?: string
}

export interface User {
  _id?: string
  username: string
  createdAt: Date
}
