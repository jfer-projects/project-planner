import { useState } from 'react'
import { ChevronDown, ChevronRight, Plus } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Task } from '../types'
import Topbar from '../components/Topbar'
import TaskRow from '../components/TaskRow'

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function isToday(due: string | null): boolean {
  if (!due) return false
  return due === todayStr()
}

function isOverdue(due: string | null, done: boolean): boolean {
  if (!due || done) return false
  return due < todayStr()
}

function isUpcoming(due: string | null, done: boolean): boolean {
  if (!due || done) return false
  return due > todayStr()
}

interface Section {
  id: string
  label: string
  tasks: Task[]
  isOverdue?: boolean
  defaultDue?: string | null
  placeholder?: string
}

export default function MyTasks() {
  const { myTasks, createTask, setSelectedTaskId } = useStore()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [addInputs, setAddInputs] = useState<Record<string, string>>({})
  const [adding, setAdding] = useState<Record<string, boolean>>({})

  const pending = myTasks.filter(t => !t.done)
  const dueToday  = pending.filter(t => isToday(t.due))
  const overdue   = pending.filter(t => isOverdue(t.due, t.done))
  const upcoming  = pending.filter(t => isUpcoming(t.due, t.done))
  const noDue     = pending.filter(t => !t.due)
  const completed = myTasks.filter(t => t.done)

  const sections: Section[] = [
    { id: 'today',    label: 'Due today',    tasks: dueToday,  defaultDue: todayStr(), placeholder: 'Add a task due today...' },
    { id: 'overdue',  label: 'Overdue',      tasks: overdue,   isOverdue: true, defaultDue: null, placeholder: 'Add a task...' },
    { id: 'upcoming', label: 'Upcoming',     tasks: upcoming,  defaultDue: null, placeholder: 'Add a task (set due date in detail panel)...' },
    { id: 'nodue',    label: 'No due date',  tasks: noDue,     defaultDue: null, placeholder: 'Add a task...' },
    { id: 'done',     label: 'Completed',    tasks: completed, defaultDue: null, placeholder: 'Add a task...' },
  ]

  function toggleSection(id: string) {
    setCollapsed(prev => ({ ...prev, [id]: !prev[id] }))
  }

  function showAdd(id: string) {
    setAdding(prev => ({ ...prev, [id]: true }))
    setCollapsed(prev => ({ ...prev, [id]: false }))
  }

  async function handleAdd(sectionId: string, defaultDue: string | null | undefined) {
    const val = addInputs[sectionId]?.trim()
    if (!val) return
    const due = defaultDue !== undefined ? defaultDue : null
    await createTask(val, null, null, due)
    setAddInputs(prev => ({ ...prev, [sectionId]: '' }))
    setAdding(prev => ({ ...prev, [sectionId]: false }))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>, sectionId: string, defaultDue: string | null | undefined) {
    if (e.key === 'Enter') handleAdd(sectionId, defaultDue)
    if (e.key === 'Escape') {
      setAdding(prev => ({ ...prev, [sectionId]: false }))
      setAddInputs(prev => ({ ...prev, [sectionId]: '' }))
    }
  }

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title="My tasks" />

      <div className="flex-1 p-4 max-w-3xl w-full mx-auto">
        {sections.map(sec => {
          const isCollapsed = collapsed[sec.id]
          const isAdding = adding[sec.id]
          const showSection = sec.tasks.length > 0 || isAdding

          return (
            <div key={sec.id} className="mb-1">
              {/* Section header */}
              <div className="flex items-center gap-1 group py-1.5">
                <button
                  className="flex items-center gap-1.5 flex-1 text-left"
                  onClick={() => toggleSection(sec.id)}
                >
                  {isCollapsed
                    ? <ChevronRight size={13} className="text-gray-400" />
                    : <ChevronDown size={13} className="text-gray-400" />
                  }
                  <span
                    className="text-xs font-semibold"
                    style={{ color: sec.isOverdue ? '#D85A30' : '#6B7280' }}
                  >
                    {sec.label}
                  </span>
                  {sec.tasks.length > 0 && (
                    <span className="text-xs text-gray-400">({sec.tasks.length})</span>
                  )}
                </button>
                <button
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-600 transition-opacity p-0.5 rounded"
                  onClick={() => showAdd(sec.id)}
                  title={`Add task to ${sec.label}`}
                >
                  <Plus size={13} />
                </button>
              </div>

              {/* Section body */}
              {!isCollapsed && (showSection || sec.id === 'nodue') && (
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-2">
                  {sec.tasks.map(t => (
                    <TaskRow key={t.id} task={t} onTaskClick={id => setSelectedTaskId(id)} />
                  ))}

                  {/* Inline add row */}
                  {isAdding ? (
                    <div className="flex items-center gap-2 px-3 py-2 border-t border-gray-100">
                      <div className="w-3.5 h-3.5 rounded-full border border-gray-300 flex-shrink-0" />
                      <input
                        autoFocus
                        className="flex-1 text-sm bg-transparent border-none outline-none text-gray-700 placeholder-gray-300"
                        placeholder={sec.placeholder}
                        value={addInputs[sec.id] || ''}
                        onChange={e => setAddInputs(prev => ({ ...prev, [sec.id]: e.target.value }))}
                        onKeyDown={e => handleKeyDown(e, sec.id, sec.defaultDue)}
                        onBlur={() => {
                          if (!addInputs[sec.id]?.trim()) {
                            setAdding(prev => ({ ...prev, [sec.id]: false }))
                          }
                        }}
                      />
                      <span className="text-xs text-gray-300">Enter to save · Esc to cancel</span>
                    </div>
                  ) : (
                    <button
                      className="flex items-center gap-2 px-3 py-2 w-full text-left hover:bg-gray-50 transition-colors border-t border-gray-100 first:border-t-0"
                      onClick={() => showAdd(sec.id)}
                    >
                      <Plus size={13} className="text-gray-300" />
                      <span className="text-xs text-gray-300">Add task</span>
                    </button>
                  )}
                </div>
              )}

              {/* Empty state for sections with no tasks and not adding */}
              {!isCollapsed && !showSection && sec.id !== 'nodue' && (
                <div className="mb-2">
                  <button
                    className="flex items-center gap-2 px-3 py-2 w-full text-left bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
                    onClick={() => showAdd(sec.id)}
                  >
                    <Plus size={13} className="text-gray-300" />
                    <span className="text-xs text-gray-300">Add task</span>
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
