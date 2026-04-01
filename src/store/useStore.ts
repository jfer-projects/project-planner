import { create } from 'zustand'
import { supabase } from '../lib/supabase'
import type { Profile, Project, Task, Section, Subtask } from '../types'

interface StoreState {
  user: Profile | null
  projects: Project[]
  myTasks: Task[]
  allProfiles: Profile[]
  defaultView: string
  selectedTaskId: string | null

  setUser: (user: Profile | null) => void
  setProjects: (projects: Project[]) => void
  setMyTasks: (tasks: Task[]) => void
  setAllProfiles: (profiles: Profile[]) => void
  setDefaultView: (view: string) => void
  setSelectedTaskId: (id: string | null) => void

  loadProjects: () => Promise<void>
  loadMyTasks: () => Promise<void>
  loadAllProfiles: () => Promise<void>

  createProject: (name: string, color: string, status: string, due: string | null, description: string | null) => Promise<Project | null>
  updateProject: (id: string, updates: Partial<Project>) => Promise<void>
  deleteProject: (id: string) => Promise<void>

  createSection: (projectId: string, name: string) => Promise<Section | null>

  createTask: (title: string, projectId: string | null, sectionId: string | null, due?: string | null) => Promise<Task | null>
  updateTask: (id: string, updates: Partial<Task>) => Promise<void>
  deleteTask: (id: string) => Promise<void>
  toggleTask: (id: string) => Promise<void>

  createSubtask: (taskId: string, title: string, due?: string | null) => Promise<Subtask | null>
  toggleSubtask: (id: string, taskId: string) => Promise<void>
}

export const useStore = create<StoreState>((set, get) => ({
  user: null,
  projects: [],
  myTasks: [],
  allProfiles: [],
  defaultView: localStorage.getItem('pp_default_view') || 'home',
  selectedTaskId: null,

  setUser: (user) => set({ user }),
  setProjects: (projects) => set({ projects }),
  setMyTasks: (tasks) => set({ myTasks: tasks }),
  setAllProfiles: (profiles) => set({ allProfiles: profiles }),
  setDefaultView: (view) => {
    localStorage.setItem('pp_default_view', view)
    set({ defaultView: view })
  },
  setSelectedTaskId: (id) => set({ selectedTaskId: id }),

  loadProjects: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Get project IDs the user is a member of
    const { data: memberRows } = await supabase
      .from('project_members')
      .select('project_id')
      .eq('user_id', user.id)

    if (!memberRows || memberRows.length === 0) {
      set({ projects: [] })
      return
    }

    const projectIds = memberRows.map((r: { project_id: string }) => r.project_id)

    const { data: projectsData } = await supabase
      .from('projects')
      .select('*')
      .in('id', projectIds)
      .order('created_at', { ascending: false })

    if (!projectsData) {
      set({ projects: [] })
      return
    }

    // Load sections for each project
    const { data: sectionsData } = await supabase
      .from('sections')
      .select('*')
      .in('project_id', projectIds)
      .order('sort_order', { ascending: true })

    // Load tasks for all projects
    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*, assignee:assignee_id(id, full_name, avatar_bg, avatar_color, created_at)')
      .in('project_id', projectIds)

    // Load subtasks
    const taskIds = (tasksData || []).map((t: Task) => t.id)
    let subtasksData: Subtask[] = []
    if (taskIds.length > 0) {
      const { data: subs } = await supabase
        .from('subtasks')
        .select('*')
        .in('task_id', taskIds)
      subtasksData = subs || []
    }

    // Load members for each project
    const { data: membersData } = await supabase
      .from('project_members')
      .select('project_id, user_id, role, profile:user_id(id, full_name, avatar_bg, avatar_color, created_at)')
      .in('project_id', projectIds)

    // Assemble
    const projects: Project[] = projectsData.map((p: Project) => {
      const sections: Section[] = (sectionsData || [])
        .filter((s: Section) => s.project_id === p.id)
        .map((s: Section) => {
          const tasks: Task[] = (tasksData || [])
            .filter((t: Task) => t.section_id === s.id)
            .map((t: Task) => ({
              ...t,
              subtasks: subtasksData.filter((st: Subtask) => st.task_id === t.id),
            }))
          return { ...s, tasks }
        })

      const members: Profile[] = (membersData || [])
        .filter((m: { project_id: string; profile: Profile | Profile[] }) => m.project_id === p.id)
        .map((m: { project_id: string; profile: Profile | Profile[] }) =>
          Array.isArray(m.profile) ? m.profile[0] : m.profile
        )
        .filter(Boolean)

      return { ...p, sections, members }
    })

    set({ projects })
  },

  loadMyTasks: async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data: tasksData } = await supabase
      .from('tasks')
      .select('*')
      .is('project_id', null)
      .eq('owner_id', user.id)
      .order('created_at', { ascending: false })

    if (!tasksData) {
      set({ myTasks: [] })
      return
    }

    const taskIds = tasksData.map((t: Task) => t.id)
    let subtasksData: Subtask[] = []
    if (taskIds.length > 0) {
      const { data: subs } = await supabase
        .from('subtasks')
        .select('*')
        .in('task_id', taskIds)
      subtasksData = subs || []
    }

    const tasks: Task[] = tasksData.map((t: Task) => ({
      ...t,
      subtasks: subtasksData.filter((st: Subtask) => st.task_id === t.id),
    }))

    set({ myTasks: tasks })
  },

  loadAllProfiles: async () => {
    const { data } = await supabase.from('profiles').select('*')
    set({ allProfiles: data || [] })
  },

  createProject: async (name, color, status, due, description) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: proj, error } = await supabase
      .from('projects')
      .insert({ name, color, status, due, description, owner_id: user.id })
      .select()
      .single()

    if (error || !proj) return null

    // Insert owner into project_members
    await supabase
      .from('project_members')
      .insert({ project_id: proj.id, user_id: user.id, role: 'owner' })

    await get().loadProjects()
    return proj
  },

  updateProject: async (id, updates) => {
    await supabase.from('projects').update(updates).eq('id', id)
    await get().loadProjects()
  },

  deleteProject: async (id) => {
    await supabase.from('projects').delete().eq('id', id)
    await get().loadProjects()
  },

  createSection: async (projectId, name) => {
    const { projects } = get()
    const project = projects.find(p => p.id === projectId)
    const sortOrder = (project?.sections?.length || 0)

    const { data, error } = await supabase
      .from('sections')
      .insert({ project_id: projectId, name, sort_order: sortOrder })
      .select()
      .single()

    if (error || !data) return null
    await get().loadProjects()
    return data
  },

  createTask: async (title, projectId, sectionId, due?: string | null) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) return null

    const { data, error } = await supabase
      .from('tasks')
      .insert({ title, project_id: projectId, section_id: sectionId, owner_id: session.user.id, due: due ?? null })
      .select()
      .single()

    if (error) { console.error('createTask error:', error); return null }
    if (!data) return null

    if (projectId) {
      await get().loadProjects()
    } else {
      await get().loadMyTasks()
    }
    return data
  },

  updateTask: async (id, updates) => {
    await supabase.from('tasks').update(updates).eq('id', id)
    // Reload both since we don't know which
    await Promise.all([get().loadProjects(), get().loadMyTasks()])
  },

  deleteTask: async (id) => {
    await supabase.from('tasks').delete().eq('id', id)
    await Promise.all([get().loadProjects(), get().loadMyTasks()])
  },

  toggleTask: async (id) => {
    // Find task in current state
    const { projects, myTasks } = get()
    let task: Task | undefined

    for (const p of projects) {
      for (const s of p.sections || []) {
        const found = s.tasks?.find(t => t.id === id)
        if (found) { task = found; break }
      }
      if (task) break
    }
    if (!task) task = myTasks.find(t => t.id === id)
    if (!task) return

    await supabase.from('tasks').update({ done: !task.done }).eq('id', id)
    await Promise.all([get().loadProjects(), get().loadMyTasks()])
  },

  createSubtask: async (taskId, title, due = null) => {
    const { data, error } = await supabase
      .from('subtasks')
      .insert({ task_id: taskId, title, due })
      .select()
      .single()

    if (error || !data) return null
    await Promise.all([get().loadProjects(), get().loadMyTasks()])
    return data
  },

  toggleSubtask: async (id, taskId) => {
    const { projects, myTasks } = get()
    let subtask: Subtask | undefined

    for (const p of projects) {
      for (const s of p.sections || []) {
        for (const t of s.tasks || []) {
          const found = t.subtasks?.find(st => st.id === id)
          if (found) { subtask = found; break }
        }
        if (subtask) break
      }
      if (subtask) break
    }
    if (!subtask) {
      for (const t of myTasks) {
        const found = t.subtasks?.find(st => st.id === id)
        if (found) { subtask = found; break }
      }
    }
    if (!subtask) return

    await supabase.from('subtasks').update({ done: !subtask.done }).eq('id', id)
    await Promise.all([get().loadProjects(), get().loadMyTasks()])
  },
}))

// Helper to find a task across all data
export function findTaskById(taskId: string, projects: Project[], myTasks: Task[]): Task | null {
  for (const p of projects) {
    for (const s of p.sections || []) {
      const found = s.tasks?.find(t => t.id === taskId)
      if (found) return found
    }
  }
  return myTasks.find(t => t.id === taskId) || null
}

export function findProjectByTaskId(taskId: string, projects: Project[]): Project | null {
  for (const p of projects) {
    for (const s of p.sections || []) {
      const found = s.tasks?.find(t => t.id === taskId)
      if (found) return p
    }
  }
  return null
}
