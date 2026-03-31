import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { Project, Task } from '../types'

function isToday(y: number, m: number, d: number): boolean {
  const t = new Date()
  return t.getFullYear() === y && t.getMonth() === m && t.getDate() === d
}

interface CalEvent {
  type: 'deadline' | 'task' | 'subtask'
  label: string
  color: string
  taskId?: string
  projectName?: string
}

interface CalendarGridProps {
  projects: Project[]
  myTasks?: Task[]
  onTaskClick: (id: string) => void
  scopedProject?: Project | null
}

export default function CalendarGrid({ projects, myTasks = [], onTaskClick, scopedProject }: CalendarGridProps) {
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())

  const [showDeadlines, setShowDeadlines] = useState(true)
  const [showTasks, setShowTasks] = useState(true)
  const [showSubtasks, setShowSubtasks] = useState(true)
  const [showMyTasks, setShowMyTasks] = useState(true)

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1) }
    else setMonth(m => m - 1)
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1) }
    else setMonth(m => m + 1)
  }

  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']
  const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Build events map: key = YYYY-MM-DD
  const eventsByDate: Record<string, CalEvent[]> = {}

  function addEvent(dateStr: string | null, event: CalEvent) {
    if (!dateStr) return
    const [y, m, d] = dateStr.split('-')
    if (+y !== year || +m - 1 !== month) return
    const key = dateStr
    if (!eventsByDate[key]) eventsByDate[key] = []
    eventsByDate[key].push(event)
  }

  const displayProjects = scopedProject ? [scopedProject] : projects

  if (showDeadlines) {
    for (const p of displayProjects) {
      addEvent(p.due, {
        type: 'deadline',
        label: (scopedProject ? '' : p.name.split(' ').slice(0,3).join(' ') + ' — ') + 'Project deadline',
        color: p.color,
      })
    }
  }

  if (showTasks) {
    for (const p of displayProjects) {
      for (const s of p.sections || []) {
        for (const t of s.tasks || []) {
          if (!t.done) {
            addEvent(t.due, {
              type: 'task',
              label: t.title,
              color: p.color,
              taskId: t.id,
            })
          }
        }
      }
    }
  }

  if (showSubtasks) {
    for (const p of displayProjects) {
      for (const s of p.sections || []) {
        for (const t of s.tasks || []) {
          for (const sub of t.subtasks || []) {
            if (!sub.done) {
              addEvent(sub.due, {
                type: 'subtask',
                label: '↳ ' + sub.title,
                color: '#888780',
                taskId: t.id,
              })
            }
          }
        }
      }
    }
  }

  if (!scopedProject && showMyTasks) {
    for (const t of myTasks) {
      if (!t.done) {
        addEvent(t.due, {
          type: 'task',
          label: t.title,
          color: '#888780',
          taskId: t.id,
        })
      }
    }
  }

  // Build calendar cells
  const cells: (number | null)[] = []
  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  return (
    <div>
      {/* Nav */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <button
          className="border border-gray-200 bg-white rounded-lg px-2.5 py-1 text-xs hover:bg-gray-50 transition-colors"
          onClick={prevMonth}
        >
          <ChevronLeft size={13} />
        </button>
        <span className="text-sm font-semibold text-gray-800">
          {monthNames[month]} {year}
        </span>
        <button
          className="border border-gray-200 bg-white rounded-lg px-2.5 py-1 text-xs hover:bg-gray-50 transition-colors"
          onClick={nextMonth}
        >
          <ChevronRight size={13} />
        </button>
        <div className="ml-auto flex gap-1.5 flex-wrap">
          <button
            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${showDeadlines ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200'}`}
            onClick={() => setShowDeadlines(!showDeadlines)}
          >
            Deadlines
          </button>
          <button
            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${showTasks ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200'}`}
            onClick={() => setShowTasks(!showTasks)}
          >
            Tasks
          </button>
          <button
            className={`text-xs px-2.5 py-1 rounded-full border transition-all ${showSubtasks ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200'}`}
            onClick={() => setShowSubtasks(!showSubtasks)}
          >
            Sub-tasks
          </button>
          {!scopedProject && (
            <button
              className={`text-xs px-2.5 py-1 rounded-full border transition-all ${showMyTasks ? 'bg-gray-800 text-white border-gray-800' : 'bg-white text-gray-500 border-gray-200'}`}
              onClick={() => setShowMyTasks(!showMyTasks)}
            >
              My tasks
            </button>
          )}
        </div>
      </div>

      {/* Legend (global only) */}
      {!scopedProject && (
        <div className="flex gap-3 flex-wrap mb-3">
          {projects.map(p => (
            <div key={p.id} className="flex items-center gap-1 text-xs text-gray-500">
              <div className="w-2 h-2 rounded-full" style={{ background: p.color }} />
              {p.name.split(' ').slice(0, 3).join(' ')}
            </div>
          ))}
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <div className="w-2 h-2 rounded-full bg-gray-400" />
            My tasks
          </div>
        </div>
      )}

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0.5 mb-0.5">
        {dayNames.map(d => (
          <div key={d} className="text-center text-xs font-semibold text-gray-400 py-1">{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((day, idx) => {
          if (day === null) {
            return <div key={`empty-${idx}`} className="bg-white rounded-lg border border-gray-100 min-h-[80px] opacity-30" />
          }
          const dateKey = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
          const events = eventsByDate[dateKey] || []
          const today = isToday(year, month, day)

          return (
            <div
              key={dateKey}
              className={`bg-white rounded-lg border p-1 min-h-[80px] ${today ? 'border-brand-green border-[1.5px]' : 'border-gray-100'}`}
            >
              <div
                className={`text-xs font-semibold mb-0.5 ${today ? 'text-brand-green' : 'text-gray-400'}`}
              >
                {day}
              </div>
              {events.slice(0, 3).map((ev, i) => {
                if (ev.type === 'deadline') {
                  return (
                    <div
                      key={i}
                      className="text-xs px-1 py-0.5 rounded mb-0.5 truncate text-white font-semibold"
                      style={{ background: ev.color, fontSize: 9 }}
                    >
                      {ev.label}
                    </div>
                  )
                }
                return (
                  <div
                    key={i}
                    className="text-xs px-1 py-0.5 rounded mb-0.5 truncate cursor-pointer hover:opacity-75 transition-opacity"
                    style={{ background: ev.color + '22', color: ev.color, fontSize: 9 }}
                    onClick={() => ev.taskId && onTaskClick(ev.taskId)}
                  >
                    {ev.label}
                  </div>
                )
              })}
              {events.length > 3 && (
                <div className="text-xs text-gray-300" style={{ fontSize: 9 }}>+{events.length - 3} more</div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
