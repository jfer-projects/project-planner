import { useState, useEffect } from 'react'
import { X, Trash2 } from 'lucide-react'
import { useStore, findTaskById, findProjectByTaskId } from '../store/useStore'
import type { Priority } from '../types'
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

interface DetailPanelProps {
  taskId: string | null
  onClose: () => void
}

export default function DetailPanel({ taskId, onClose }: DetailPanelProps) {
  const { projects, myTasks, allProfiles, updateTask, deleteTask, createSubtask, toggleSubtask, setSelectedTaskId } = useStore()
  const [newSubtask, setNewSubtask] = useState('')
  const [newSubDue, setNewSubDue] = useState('')
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleVal, setTitleVal] = useState('')

  const task = taskId ? findTaskById(taskId, projects, myTasks) : null
  const project = taskId ? findProjectByTaskId(taskId, projects) : null

  useEffect(() => {
    if (task) setTitleVal(task.title)
  }, [task?.id, task?.title])

  if (!task) return null

  async function handleTitleBlur() {
    setEditingTitle(false)
    if (titleVal.trim() && titleVal !== task!.title) {
      await updateTask(task!.id, { title: titleVal.trim() })
    }
  }

  async function handleAddSubtask(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !newSubtask.trim()) return
    await createSubtask(task!.id, newSubtask.trim(), newSubDue || null)
    setNewSubtask('')
    setNewSubDue('')
  }

  async function handleDelete() {
    if (!window.confirm('Delete this task?')) return
    setSelectedTaskId(null)
    await deleteTask(task!.id)
  }

  const projectMembers = project?.members || []

  return (
    <div
      className="w-[295px] flex-shrink-0 border-l border-gray-200 bg-white overflow-y-auto flex flex-col"
      style={{ minHeight: 0 }}
    >
      <div className="p-4 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          {editingTitle ? (
            <input
              autoFocus
              className="flex-1 text-sm font-semibold text-gray-900 border-b border-brand-green outline-none bg-transparent mr-2"
              value={titleVal}
              onChange={e => setTitleVal(e.target.value)}
              onBlur={handleTitleBlur}
              onKeyDown={e => e.key === 'Enter' && handleTitleBlur()}
            />
          ) : (
            <div
              className="flex-1 text-sm font-semibold text-gray-900 leading-snug cursor-text mr-2"
              onClick={() => setEditingTitle(true)}
            >
              {task.title}
            </div>
          )}
          <button onClick={onClose} className="text-gray-300 hover:text-gray-600 flex-shrink-0 mt-0.5">
            <X size={15} />
          </button>
        </div>

        {/* Project breadcrumb */}
        <div className="mb-4">
          {project ? (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="w-2 h-2 rounded-full" style={{ background: project.color }} />
              {project.name}
            </div>
          ) : (
            <div className="text-xs text-gray-400">My task</div>
          )}
        </div>

        {/* Due date */}
        <div className="mb-3">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Due date</div>
          <input
            type="date"
            className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-brand-green"
            value={task.due || ''}
            onChange={e => updateTask(task.id, { due: e.target.value || null })}
          />
        </div>

        {/* Priority */}
        <div className="mb-3">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Priority</div>
          <select
            className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-brand-green bg-white"
            value={task.priority || ''}
            onChange={e => updateTask(task.id, { priority: (e.target.value as Priority) || null })}
          >
            <option value="">— None —</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Assignee — only for project tasks */}
        {project && (
          <div className="mb-3">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Assignee</div>
            <select
              className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-brand-green bg-white"
              value={task.assignee_id || ''}
              onChange={e => updateTask(task.id, { assignee_id: e.target.value || null })}
            >
              <option value="">Unassigned</option>
              {(projectMembers.length > 0 ? projectMembers : allProfiles).map(p => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </select>
            {task.assignee_id && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <Avatar
                  profile={(projectMembers.length > 0 ? projectMembers : allProfiles).find(p => p.id === task.assignee_id)}
                  size={20}
                />
                <span className="text-xs text-gray-600">
                  {(projectMembers.length > 0 ? projectMembers : allProfiles).find(p => p.id === task.assignee_id)?.full_name}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        <div className="mb-4">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Notes</div>
          <textarea
            className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-brand-green resize-none min-h-[60px]"
            placeholder="Add notes..."
            value={task.notes || ''}
            onChange={e => updateTask(task.id, { notes: e.target.value })}
          />
        </div>

        {/* Subtasks */}
        <div className="mb-4">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Sub-tasks</div>
          {task.subtasks && task.subtasks.length > 0 && (
            <div className="mb-2 border border-gray-100 rounded-lg overflow-hidden">
              {task.subtasks.map(sub => (
                <div key={sub.id} className="flex items-center gap-2 px-2 py-1.5 border-b border-gray-100 last:border-b-0">
                  <button
                    className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      sub.done ? 'bg-brand-green border-brand-green' : 'border-gray-300 hover:border-brand-green'
                    }`}
                    onClick={() => toggleSubtask(sub.id, task.id)}
                  >
                    {sub.done && (
                      <svg width="7" height="5" viewBox="0 0 8 6" fill="none">
                        <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </button>
                  <span className={`flex-1 text-xs ${sub.done ? 'line-through text-gray-300' : 'text-gray-700'}`}>
                    {sub.title}
                  </span>
                  {sub.due && (
                    <span className="text-xs" style={{ color: isOverdue(sub.due, sub.done) ? '#D85A30' : '#9CA3AF' }}>
                      {formatDate(sub.due)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
          {/* Add subtask */}
          <div className="flex gap-1.5">
            <input
              className="flex-1 px-2 py-1.5 border border-gray-200 rounded-lg text-xs placeholder-gray-300 focus:outline-none focus:border-brand-green"
              placeholder="Add sub-task..."
              value={newSubtask}
              onChange={e => setNewSubtask(e.target.value)}
              onKeyDown={handleAddSubtask}
            />
            <input
              type="date"
              className="w-28 px-2 py-1.5 border border-gray-200 rounded-lg text-xs focus:outline-none focus:border-brand-green"
              value={newSubDue}
              onChange={e => setNewSubDue(e.target.value)}
            />
          </div>
          <p className="text-xs text-gray-300 mt-1">Press Enter to add</p>
        </div>
      </div>

      {/* Delete */}
      <div className="p-4 border-t border-gray-100">
        <button
          onClick={handleDelete}
          className="flex items-center gap-1.5 text-xs text-red-600 hover:text-red-800 transition-colors"
        >
          <Trash2 size={13} />
          Delete task
        </button>
      </div>
    </div>
  )
}
