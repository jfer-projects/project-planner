import { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Task } from '../types'
import Topbar from '../components/Topbar'
import TaskRow from '../components/TaskRow'
import TodayStrip from '../components/TodayStrip'

function isToday(due: string | null): boolean {
  if (!due) return false
  const d = new Date(due), t = new Date()
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate()
}

function isOverdue(due: string | null, done: boolean): boolean {
  if (!due || done) return false
  const d = new Date(due); d.setHours(0,0,0,0)
  const t = new Date(); t.setHours(0,0,0,0)
  return d < t
}

function isUpcoming(due: string | null, done: boolean): boolean {
  if (!due || done) return false
  const d = new Date(due); d.setHours(0,0,0,0)
  const t = new Date(); t.setHours(0,0,0,0)
  return d > t && !isToday(due)
}

export default function MyTasks() {
  const { myTasks, createTask, setSelectedTaskId } = useStore()
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [addInput, setAddInput] = useState('')

  const pending = myTasks.filter(t => !t.done)
  const dueToday = pending.filter(t => isToday(t.due))
  const overdue = pending.filter(t => isOverdue(t.due, t.done))
  const upcoming = pending.filter(t => isUpcoming(t.due, t.done))
  const noDue = pending.filter(t => !t.due)
  const completed = myTasks.filter(t => t.done)

  function toggleSection(key: string) {
    setCollapsed(prev => ({ ...prev, [key]: !prev[key] }))
  }

  async function handleAdd(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !addInput.trim()) return
    await createTask(addInput.trim(), null, null)
    setAddInput('')
  }

  function SectionHeader({ label, count, id, overdue: isOv = false }: { label: string; count: number; id: string; overdue?: boolean }) {
    return (
      <div
        className="flex items-center gap-1.5 py-2 px-0.5 cursor-pointer select-none"
        onClick={() => toggleSection(id)}
      >
        {collapsed[id] ? <ChevronRight size={12} className="text-gray-400" /> : <ChevronDown size={12} className="text-gray-400" />}
        <span className="text-xs font-semibold" style={{ color: isOv ? '#D85A30' : '#6B7280' }}>
          {label}
        </span>
        {count > 0 && (
          <span className="text-xs text-gray-400 ml-0.5">({count})</span>
        )}
      </div>
    )
  }

  function TaskSection({ tasks, label, id, isOv = false }: { tasks: Task[]; label: string; id: string; isOv?: boolean }) {
    if (tasks.length === 0) return null
    return (
      <div className="mb-2">
        <SectionHeader label={label} count={tasks.length} id={id} overdue={isOv} />
        {!collapsed[id] && (
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            {tasks.map(t => (
              <TaskRow key={t.id} task={t} onTaskClick={(id) => setSelectedTaskId(id)} />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title="My tasks" />

      <div className="flex-1 p-4">
        {/* Today strip */}
        <TodayStrip onTaskClick={(id) => setSelectedTaskId(id)} />

        {/* Quick add */}
        <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
          <div className="flex items-center gap-2 px-3 py-2">
            <div className="w-3.5 h-3.5 rounded-full border border-gray-300 flex-shrink-0" />
            <input
              className="flex-1 text-sm bg-transparent border-none outline-none text-gray-700 placeholder-gray-300"
              placeholder="Add a task... (press Enter)"
              value={addInput}
              onChange={e => setAddInput(e.target.value)}
              onKeyDown={handleAdd}
            />
          </div>
        </div>

        <TaskSection tasks={dueToday} label="Due today" id="today" />
        <TaskSection tasks={overdue} label="Overdue" id="overdue" isOv />
        <TaskSection tasks={upcoming} label="Upcoming" id="upcoming" />
        <TaskSection tasks={noDue} label="No due date" id="nodue" />
        <TaskSection tasks={completed} label="Completed" id="completed" />

        {myTasks.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="text-sm mb-1">No tasks yet</div>
            <div className="text-xs">Type above and press Enter to add one</div>
          </div>
        )}
      </div>
    </div>
  )
}
