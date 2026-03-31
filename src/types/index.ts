export interface Profile {
  id: string
  full_name: string
  avatar_bg: string
  avatar_color: string
  created_at: string
}

export interface Project {
  id: string
  name: string
  color: string
  status: 'Active' | 'Planning' | 'Completed'
  due: string | null
  description: string | null
  owner_id: string
  created_at: string
  updated_at: string
  // joined
  sections?: Section[]
  members?: Profile[]
}

export interface ProjectMember {
  project_id: string
  user_id: string
  role: 'owner' | 'member'
  profile?: Profile
}

export interface Section {
  id: string
  project_id: string
  name: string
  sort_order: number
  created_at: string
  // joined
  tasks?: Task[]
}

export interface Task {
  id: string
  title: string
  done: boolean
  due: string | null
  priority: 'High' | 'Medium' | 'Low' | null
  notes: string | null
  project_id: string | null
  section_id: string | null
  assignee_id: string | null
  owner_id: string
  created_at: string
  updated_at: string
  // joined
  subtasks?: Subtask[]
  assignee?: Profile
}

export interface Subtask {
  id: string
  task_id: string
  title: string
  done: boolean
  due: string | null
  created_at: string
}

export type Priority = 'High' | 'Medium' | 'Low'
export type ProjectStatus = 'Active' | 'Planning' | 'Completed'
export type ViewMode = 'list' | 'board' | 'calendar'
