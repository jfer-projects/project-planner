import { useState } from 'react'
import { ChevronRight, ChevronDown } from 'lucide-react'
import type { Task } from '../types'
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

interface TaskRowProps {
  task: Task
  onTaskClick: (id: string) => void
  indent?: boolean
}

export default function TaskRow({ task, onTaskClick, indent = false }: TaskRowProps) {
  const [expanded, setExpanded] = useState(false)
  const [addSubtask, setAddSubtask] = useState('')
  const { toggleTask, toggleSubtask, createSubtask } = useStore()

  const hasSubs = (task.subtasks?.length || 0) > 0
  const doneSubs = task.subtasks?.filter(s => s.done).length || 0
  const ov = isOverdue(task.due, task.done)

  async function handleAddSubtask(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !addSubtask.trim()) return
    await createSubtask(task.id, addSubtask.trim())
    setAddSubtask('')
  }

  return (
    <>
      <div
        className={`flex items-center gap-1.5 py-2 px-3 border-b border-gray-50 hover:bg-gray-50 transition-colors group ${indent ? 'pl-10' : ''}`}
      >
        {/* Expand toggle */}
        <button
          className="w-4 h-4 rounded flex items-center justify-center text-gray-300 hover:text-gray-500 hover:bg-gray-100 flex-shrink-0"
          onClick={(e) => { e.stopPropagation(); if (hasSubs) setExpanded(!expanded) }}
          style={{ visibility: hasSubs ? 'visible' : 'hidden' }}
        >
          {expanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
        </button>

        {/* Checkbox */}
        <button
          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
            task.done ? 'bg-brand-green border-brand-green' : 'border-gray-300 hover:border-brand-green'
          }`}
          style={{ '--tw-bg-opacity': '1' } as React.CSSProperties}
          onClick={(e) => { e.stopPropagation(); toggleTask(task.id) }}
        >
          {task.done && (
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
              <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* Title */}
        <span
          className={`flex-1 text-sm leading-tight cursor-pointer select-none ${task.done ? 'line-through text-gray-300' : 'text-gray-800'}`}
          onClick={() => onTaskClick(task.id)}
        >
          {task.title}
          {hasSubs && (
            <span className="ml-1 text-xs text-gray-300">{doneSubs}/{task.subtasks?.length}</span>
          )}
        </span>

        {/* Priority */}
        {!task.done && <PriorityBadge priority={task.priority} />}

        {/* Assignee */}
        {task.assignee && (
          <Avatar profile={task.assignee} size={20} />
        )}

        {/* Due date */}
        {task.due && (
          <span
            className="text-xs flex-shrink-0 whitespace-nowrap"
            style={{ color: ov ? '#D85A30' : '#9CA3AF', fontWeight: ov ? 600 : 400 }}
          >
            {ov && '⚠ '}{formatDate(task.due)}
          </span>
        )}
      </div>

      {/* Subtasks */}
      {expanded && hasSubs && (
        <div className="bg-gray-50 border-b border-gray-100">
          {task.subtasks?.map(sub => (
            <div key={sub.id} className="flex items-center gap-1.5 py-1.5 pl-12 pr-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-100 transition-colors">
              <button
                className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                  sub.done ? 'bg-brand-green border-brand-green' : 'border-gray-300 hover:border-brand-green'
                }`}
                onClick={(e) => { e.stopPropagation(); toggleSubtask(sub.id, task.id) }}
              >
                {sub.done && (
                  <svg width="7" height="5" viewBox="0 0 8 6" fill="none">
                    <path d="M1 3L3 5L7 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
              <span
                className={`flex-1 text-xs leading-tight cursor-pointer ${sub.done ? 'line-through text-gray-300' : 'text-gray-700'}`}
                onClick={() => onTaskClick(task.id)}
              >
                {sub.title}
              </span>
              {sub.due && (
                <span
                  className="text-xs flex-shrink-0"
                  style={{ color: isOverdue(sub.due, sub.done) ? '#D85A30' : '#9CA3AF' }}
                >
                  {formatDate(sub.due)}
                </span>
              )}
            </div>
          ))}
          {/* Add subtask inline */}
          <div className="flex items-center gap-1.5 py-1.5 pl-12 pr-3">
            <div className="w-3.5 h-3.5 rounded-full border border-gray-200 flex-shrink-0" />
            <input
              className="flex-1 text-xs bg-transparent border-none outline-none text-gray-700 placeholder-gray-300"
              placeholder="Add sub-task..."
              value={addSubtask}
              onChange={e => setAddSubtask(e.target.value)}
              onKeyDown={handleAddSubtask}
            />
          </div>
        </div>
      )}
    </>
  )
}
