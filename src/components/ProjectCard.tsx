import { useNavigate } from 'react-router-dom'
import type { Project } from '../types'
import Avatar from './Avatar'

function formatDate(d: string | null): string {
  if (!d) return ''
  const [, m, day] = d.split('-')
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return months[+m - 1] + ' ' + +day
}

function isOverdue(due: string | null, done: boolean): boolean {
  if (!due || done) return false
  const d = new Date(due); d.setHours(0,0,0,0)
  const t = new Date(); t.setHours(0,0,0,0)
  return d < t
}

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate()
  const allTasks = (project.sections || []).flatMap(s => s.tasks || [])
  const done = allTasks.filter(t => t.done).length
  const pct = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0
  const overdue = allTasks.filter(t => isOverdue(t.due, t.done)).length

  const statusColors: Record<string, { bg: string; text: string }> = {
    Active:    { bg: '#E8F5F0', text: '#0F6E56' },
    Planning:  { bg: '#EEF2FF', text: '#534AB7' },
    Completed: { bg: '#F3F4F6', text: '#6B7280' },
  }
  const sc = statusColors[project.status] || statusColors.Active

  return (
    <div
      className="bg-white border border-gray-200 rounded-xl p-4 cursor-pointer transition-all hover:border-gray-300 hover:shadow-md"
      onClick={() => navigate(`/project/${project.id}`)}
    >
      <div className="h-1 rounded-full mb-3" style={{ background: project.color }} />
      <div className="flex items-start justify-between gap-2 mb-1">
        <div className="text-sm font-semibold text-gray-900 leading-tight">{project.name}</div>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0"
          style={{ background: sc.bg, color: sc.text }}
        >
          {project.status}
        </span>
      </div>
      <div className="text-xs text-gray-400 mb-2">
        {allTasks.length} task{allTasks.length !== 1 ? 's' : ''} &middot; due {formatDate(project.due)}
        {overdue > 0 && (
          <span style={{ color: '#D85A30' }}> &middot; {overdue} overdue</span>
        )}
      </div>
      <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-2">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: project.color }} />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex">
          {(project.members || []).slice(0, 4).map((member, i) => (
            <Avatar
              key={member.id}
              profile={member}
              size={22}
              className={i > 0 ? '-ml-1' : ''}
            />
          ))}
        </div>
        <span className="text-xs text-gray-400">{pct}%</span>
      </div>
    </div>
  )
}
