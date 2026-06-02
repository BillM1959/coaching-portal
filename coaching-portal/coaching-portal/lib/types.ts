export type Role = 'admin' | 'coach'

export interface Profile {
  id: string
  full_name: string
  email: string
  role: Role
  created_at: string
}

export interface Client {
  id: string
  full_name: string
  email: string
  coach_id: string
  coach?: Profile
  created_at: string
}

export interface Note {
  id: string
  client_id: string
  coach_id: string
  content: string
  created_at: string
  coach?: Profile
}

export interface Task {
  id: string
  client_id: string
  coach_id: string
  title: string
  due_date: string | null
  status: 'pending' | 'in_progress' | 'completed'
  created_at: string
}

export interface Goal {
  id: string
  client_id: string
  coach_id: string
  title: string
  description: string | null
  status: 'active' | 'achieved' | 'paused'
  created_at: string
}
