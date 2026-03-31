import { useStore } from '../store/useStore'
import type { Task, Project } from '../types'

function isToday(due: string | null): boolean {
  if (!due) return false
  const d = new Date(due)
  const t = new Date()
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate()
}

interface TodayStripProps {
  onTaskClick: (id: string) => void
}

export default function TodayStrip({ onTaskClick }: TodayStripProps) {
  const { projects, myTasks } = useStore()

  const todayTasks: { task: Task; project: Project | null }[] = []

  for (const p of projects) {
    for (const s of p.sections || []) {
      for (const t of s.tasks || []) {
        if (!t.done && isToday(t.due)) {
          todayTasks.push({ task: t, project: p })
        }
      }
    }
  }

  for (const t of myTasks) {
    if (!t.done && isToday(t.due)) {
      todayTasks.push({ task: t, project: null })
    }
  }

  if (todayTasks.length === 0) return null

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 mb-4">
      <div className="text-xs font-semibold mb-2" style={{ color: '#D85A30' }}>
        Due today &mdash; {todayTasks.length} item{todayTasks.length !== 1 ? 's' : ''}
      </div>
      <div className="flex flex-col gap-0.5">
        {todayTasks.map(({ task, project }) => (
          <div key={task.id} className="flex items-center gap-2 py-0.5 text-xs">
            <span className="flex-1 text-gray-800 truncate">{task.title}</span>
            {project ? (
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
                style={{ background: project.color + '22', color: project.color }}
              >
                {project.name.split(' ').slice(0, 3).join(' ')}
              </span>
            ) : (
              <span className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 bg-gray-100 text-gray-500">
                My tasks
              </span>
            )}
            <button
              onClick={() => onTaskClick(task.id)}
              className="text-gray-400 hover:text-gray-700 text-xs underline"
            >
              open
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
