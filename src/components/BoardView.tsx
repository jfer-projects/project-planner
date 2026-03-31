import { useState } from 'react'
import type { Project } from '../types'
import { useStore } from '../store/useStore'
import PriorityBadge from './PriorityBadge'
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

interface BoardViewProps {
  project: Project
  onTaskClick: (id: string) => void
}

export default function BoardView({ project, onTaskClick }: BoardViewProps) {
  const { createTask, createSection } = useStore()
  const [addingColTask, setAddingColTask] = useState<Record<string, string>>({})
  const [newSectionName, setNewSectionName] = useState('')
  const [addingSection, setAddingSection] = useState(false)

  async function handleAddTask(sectionId: string, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    const val = addingColTask[sectionId]?.trim()
    if (!val) return
    await createTask(val, project.id, sectionId)
    setAddingColTask(prev => ({ ...prev, [sectionId]: '' }))
  }

  async function handleAddSection(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !newSectionName.trim()) return
    await createSection(project.id, newSectionName.trim())
    setNewSectionName('')
    setAddingSection(false)
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 min-h-0">
      {(project.sections || []).map(section => {
        const openTasks = (section.tasks || []).filter(t => !t.done)
        return (
          <div key={section.id} className="flex-shrink-0 w-64">
            {/* Column header */}
            <div className="flex items-center justify-between py-1.5 px-0.5 mb-2">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: project.color }} />
                <span className="text-sm font-semibold text-gray-800">{section.name}</span>
              </div>
              <span className="text-xs text-gray-400 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                {openTasks.length}
              </span>
            </div>

            {/* Cards */}
            {openTasks.map(task => {
              const dnSub = task.subtasks?.filter(s => s.done).length || 0
              const totalSub = task.subtasks?.length || 0
              const ov = isOverdue(task.due, task.done)
              return (
                <div
                  key={task.id}
                  className="bg-white border border-gray-200 rounded-lg p-3 mb-1.5 cursor-pointer hover:border-gray-300 hover:shadow-sm transition-all"
                  onClick={() => onTaskClick(task.id)}
                >
                  <div className="text-sm font-medium text-gray-800 leading-snug mb-1.5">{task.title}</div>
                  {totalSub > 0 && (
                    <div className="text-xs text-gray-300 mb-1.5">{dnSub}/{totalSub} sub-tasks</div>
                  )}
                  <div className="flex items-center justify-between gap-1.5">
                    <PriorityBadge priority={task.priority} />
                    <div className="flex items-center gap-1.5">
                      {task.due && (
                        <span className="text-xs" style={{ color: ov ? '#D85A30' : '#9CA3AF' }}>
                          {formatDate(task.due)}
                        </span>
                      )}
                      {task.assignee && <Avatar profile={task.assignee} size={20} />}
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Add task row */}
            <div className="border border-dashed border-gray-200 rounded-lg p-2 mt-1">
              <input
                className="w-full text-xs bg-transparent border-none outline-none text-gray-600 placeholder-gray-300"
                placeholder="+ Add task..."
                value={addingColTask[section.id] || ''}
                onChange={e => setAddingColTask(prev => ({ ...prev, [section.id]: e.target.value }))}
                onKeyDown={e => handleAddTask(section.id, e)}
              />
            </div>
          </div>
        )
      })}

      {/* Add section column */}
      <div className="flex-shrink-0 w-44 pt-8">
        {addingSection ? (
          <input
            autoFocus
            className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-brand-green"
            placeholder="Section name..."
            value={newSectionName}
            onChange={e => setNewSectionName(e.target.value)}
            onKeyDown={handleAddSection}
            onBlur={() => { setAddingSection(false); setNewSectionName('') }}
          />
        ) : (
          <button
            className="w-full border border-dashed border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-400 text-left flex items-center gap-1.5 hover:bg-gray-50 hover:text-gray-600 transition-all"
            onClick={() => setAddingSection(true)}
          >
            + Add section
          </button>
        )}
      </div>
    </div>
  )
}
