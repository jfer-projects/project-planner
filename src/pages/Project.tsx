import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Task } from '../types'
import Topbar from '../components/Topbar'
import TaskRow from '../components/TaskRow'
import BoardView from '../components/BoardView'
import CalendarGrid from '../components/CalendarGrid'
import Avatar from '../components/Avatar'

type ViewMode = 'list' | 'board' | 'calendar'
type SortMode = 'due' | 'priority' | 'assignee'

function formatDate(d: string | null): string {
  if (!d) return ''
  const [, m, day] = d.split('-')
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return months[+m - 1] + ' ' + +day
}

function sortTasks(tasks: Task[], sortBy: SortMode): Task[] {
  const cp = [...tasks]
  if (sortBy === 'due') {
    cp.sort((a, b) => !a.due ? 1 : !b.due ? -1 : new Date(a.due).getTime() - new Date(b.due).getTime())
  } else if (sortBy === 'priority') {
    const o: Record<string, number> = { High: 0, Medium: 1, Low: 2 }
    cp.sort((a, b) => (o[a.priority || ''] ?? 3) - (o[b.priority || ''] ?? 3))
  } else if (sortBy === 'assignee') {
    cp.sort((a, b) => (a.assignee_id || '').localeCompare(b.assignee_id || ''))
  }
  return cp
}

export default function Project() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { projects, createTask, createSection, setSelectedTaskId, deleteProject, updateProject } = useStore()
  const [view, setView] = useState<ViewMode>('list')
  const [sortBy, setSortBy] = useState<SortMode>('due')
  const [addTaskInputs, setAddTaskInputs] = useState<Record<string, string>>({})
  const [newSectionName, setNewSectionName] = useState('')
  const [addingSection, setAddingSection] = useState(false)
  const [editingStatus, setEditingStatus] = useState(false)

  const project = projects.find(p => p.id === id)

  if (!project) {
    return (
      <div className="flex-1 flex flex-col min-h-full">
        <Topbar title="Project not found" />
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          <div>
            <p className="mb-2">Project not found or you don't have access.</p>
            <button className="text-brand-green hover:underline text-xs" onClick={() => navigate('/')}>Go home</button>
          </div>
        </div>
      </div>
    )
  }

  const allTasks = (project.sections || []).flatMap(s => s.tasks || [])
  const done = allTasks.filter(t => t.done).length
  const pct = allTasks.length ? Math.round((done / allTasks.length) * 100) : 0

  async function handleAddTask(sectionId: string, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return
    const val = addTaskInputs[sectionId]?.trim()
    if (!val || !project) return
    await createTask(val, project.id, sectionId)
    setAddTaskInputs(prev => ({ ...prev, [sectionId]: '' }))
  }

  async function handleAddSection(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter' || !newSectionName.trim() || !project) return
    await createSection(project.id, newSectionName.trim())
    setNewSectionName('')
    setAddingSection(false)
  }

  async function handleDeleteProject() {
    if (!project) return
    if (!window.confirm(`Delete project "${project.name}"? This cannot be undone.`)) return
    await deleteProject(project.id)
    navigate('/')
  }

  const viewTabs: { key: ViewMode; label: string }[] = [
    { key: 'list', label: 'List' },
    { key: 'board', label: 'Board' },
    { key: 'calendar', label: 'Calendar' },
  ]

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title={project.name.split('—')[0].trim()}>
        {/* View tabs */}
        <div className="flex gap-0.5 bg-gray-100 rounded-lg p-0.5">
          {viewTabs.map(({ key, label }) => (
            <button
              key={key}
              className={`px-2.5 py-1 rounded-md text-xs transition-all ${view === key ? 'bg-white text-gray-900 font-medium shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setView(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sort (list only) */}
        {view === 'list' && (
          <select
            className="border border-gray-200 rounded-lg px-2 py-1 text-xs text-gray-600 bg-white focus:outline-none"
            value={sortBy}
            onChange={e => setSortBy(e.target.value as SortMode)}
          >
            <option value="due">Sort: due date</option>
            <option value="priority">Sort: priority</option>
            <option value="assignee">Sort: assignee</option>
          </select>
        )}

        {/* Members */}
        <div className="flex items-center">
          {(project.members || []).slice(0, 4).map((m, i) => (
            <Avatar key={m.id} profile={m} size={24} className={i > 0 ? '-ml-1.5' : ''} />
          ))}
        </div>

        {/* Status */}
        <div className="relative">
          <button
            className="flex items-center gap-1 border border-gray-200 rounded-lg px-2.5 py-1 text-xs text-gray-600 bg-white hover:bg-gray-50 transition-colors"
            onClick={() => setEditingStatus(!editingStatus)}
          >
            {project.status}
            <ChevronDown size={11} />
          </button>
          {editingStatus && (
            <div className="absolute right-0 top-8 bg-white border border-gray-200 rounded-lg shadow-lg z-10 overflow-hidden min-w-[110px]">
              {(['Active', 'Planning', 'Completed'] as const).map(s => (
                <button
                  key={s}
                  className="w-full text-left text-xs px-3 py-2 hover:bg-gray-50 transition-colors"
                  onClick={() => { updateProject(project.id, { status: s }); setEditingStatus(false) }}
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          className="text-xs text-red-400 hover:text-red-600 transition-colors ml-1"
          onClick={handleDeleteProject}
          title="Delete project"
        >
          Delete
        </button>
      </Topbar>

      <div className="flex-1 p-4 flex flex-col min-h-0">
        {/* Project header card */}
        <div className="bg-white border border-gray-200 rounded-xl p-3.5 mb-4">
          <div className="flex items-start gap-2.5">
            <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ background: project.color }} />
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold text-gray-900 mb-0.5">{project.name}</div>
              {project.description && (
                <div className="text-xs text-gray-400 mb-2 leading-relaxed">{project.description}</div>
              )}
              <div className="flex items-center gap-3 flex-wrap">
                {project.due && (
                  <span className="text-xs text-gray-400">Due {formatDate(project.due)}</span>
                )}
                <span className="text-xs text-gray-400">{done}/{allTasks.length} done</span>
                <div className="flex-1 min-w-16">
                  <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, background: project.color }} />
                  </div>
                </div>
                <span className="text-xs text-gray-400">{pct}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Views */}
        {view === 'list' && (
          <div>
            {(project.sections || []).map(section => {
              const openTasks = sortTasks((section.tasks || []).filter(t => !t.done), sortBy)
              return (
                <div key={section.id} className="mb-3">
                  <div className="flex items-center gap-1.5 py-1.5 px-0.5">
                    <div className="w-2 h-2 rounded-full" style={{ background: project.color }} />
                    <span className="text-xs font-semibold text-gray-500">{section.name}</span>
                    <span className="text-xs text-gray-300">({openTasks.length} open)</span>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    {openTasks.map(t => (
                      <TaskRow key={t.id} task={t} onTaskClick={(id) => setSelectedTaskId(id)} />
                    ))}
                    {/* Add task */}
                    <div className="flex items-center gap-1.5 px-3 py-2 border-t border-gray-50">
                      <div className="w-4 h-4 flex-shrink-0" />
                      <div className="w-4 h-4 rounded-full border border-gray-200 flex-shrink-0" />
                      <input
                        className="flex-1 text-sm bg-transparent border-none outline-none text-gray-700 placeholder-gray-300"
                        placeholder="Add a task..."
                        value={addTaskInputs[section.id] || ''}
                        onChange={e => setAddTaskInputs(prev => ({ ...prev, [section.id]: e.target.value }))}
                        onKeyDown={e => handleAddTask(section.id, e)}
                      />
                    </div>
                  </div>
                </div>
              )
            })}

            {/* Completed */}
            {(() => {
              const doneAll = (project.sections || []).flatMap(s => (s.tasks || []).filter(t => t.done))
              if (doneAll.length === 0) return null
              return (
                <div className="mb-3">
                  <div className="text-xs font-semibold text-gray-300 py-1.5 px-0.5">
                    Completed ({doneAll.length})
                  </div>
                  <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                    {doneAll.map(t => (
                      <TaskRow key={t.id} task={t} onTaskClick={(id) => setSelectedTaskId(id)} />
                    ))}
                  </div>
                </div>
              )
            })()}

            {/* Add section */}
            <div className="mt-2">
              {addingSection ? (
                <input
                  autoFocus
                  className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-brand-green w-64"
                  placeholder="Section name..."
                  value={newSectionName}
                  onChange={e => setNewSectionName(e.target.value)}
                  onKeyDown={handleAddSection}
                  onBlur={() => { setAddingSection(false); setNewSectionName('') }}
                />
              ) : (
                <button
                  className="text-xs text-gray-400 hover:text-gray-700 transition-colors"
                  onClick={() => setAddingSection(true)}
                >
                  + Add section
                </button>
              )}
            </div>
          </div>
        )}

        {view === 'board' && (
          <div className="flex-1 overflow-hidden">
            <BoardView project={project} onTaskClick={(id) => setSelectedTaskId(id)} />
          </div>
        )}

        {view === 'calendar' && (
          <CalendarGrid
            projects={projects}
            scopedProject={project}
            onTaskClick={(id) => setSelectedTaskId(id)}
          />
        )}
      </div>
    </div>
  )
}
