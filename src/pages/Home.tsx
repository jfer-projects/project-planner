import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore'
import Topbar from '../components/Topbar'
import TodayStrip from '../components/TodayStrip'
import ProjectCard from '../components/ProjectCard'

const PROJECT_COLORS = ['#0F6E56', '#185FA5', '#854F0B', '#534AB7', '#993C1D']

export default function Home() {
  const { user, projects, createProject, setSelectedTaskId } = useStore()
  const navigate = useNavigate()
  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState('#0F6E56')
  const [newStatus, setNewStatus] = useState('Active')
  const [newDue, setNewDue] = useState('')
  const [newDesc, setNewDesc] = useState('')

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    const proj = await createProject(newName.trim(), newColor, newStatus, newDue || null, newDesc || null)
    setShowNew(false)
    setNewName('')
    setNewColor('#0F6E56')
    setNewStatus('Active')
    setNewDue('')
    setNewDesc('')
    if (proj) navigate(`/project/${proj.id}`)
  }

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title="Home">
        <button
          className="text-xs bg-gray-900 text-white px-3 py-1.5 rounded-lg hover:bg-gray-800 transition-colors"
          onClick={() => setShowNew(true)}
        >
          + New project
        </button>
      </Topbar>

      <div className="flex-1 p-4">
        {/* Greeting */}
        <div className="text-base font-semibold text-gray-900 mb-4">
          {greeting}{user ? `, ${user.full_name.split(' ')[0]}` : ''}
        </div>

        {/* Today strip */}
        <TodayStrip onTaskClick={(id) => setSelectedTaskId(id)} />

        {/* Projects section */}
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Projects</div>

        {projects.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <div className="text-sm mb-2">No projects yet</div>
            <button
              className="text-xs text-brand-green hover:underline"
              onClick={() => setShowNew(true)}
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))' }}>
            {projects.map(p => (
              <ProjectCard key={p.id} project={p} />
            ))}
          </div>
        )}
      </div>

      {/* New project modal */}
      {showNew && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowNew(false) }}
        >
          <form
            className="bg-white rounded-2xl p-6 w-[420px] shadow-2xl"
            onSubmit={handleCreate}
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">New project</h2>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">Project name *</label>
              <input
                autoFocus
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                placeholder="e.g. Q2 training series"
                value={newName}
                onChange={e => setNewName(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">Description</label>
              <input
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                placeholder="Brief description..."
                value={newDesc}
                onChange={e => setNewDesc(e.target.value)}
              />
            </div>
            <div className="flex gap-3 mb-3">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                <select
                  className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-gray-400 bg-white"
                  value={newStatus}
                  onChange={e => setNewStatus(e.target.value)}
                >
                  <option>Active</option>
                  <option>Planning</option>
                  <option>Completed</option>
                </select>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-500 mb-1">Due date</label>
                <input
                  type="date"
                  className="w-full border border-gray-200 rounded-lg px-2 py-2 text-sm focus:outline-none focus:border-gray-400"
                  value={newDue}
                  onChange={e => setNewDue(e.target.value)}
                />
              </div>
            </div>
            <div className="mb-5">
              <label className="block text-xs font-medium text-gray-500 mb-2">Color</label>
              <div className="flex gap-2">
                {PROJECT_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`w-7 h-7 rounded-full transition-all ${newColor === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                    style={{ background: c }}
                    onClick={() => setNewColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button type="button" className="px-4 py-2 text-sm text-gray-500 hover:text-gray-800" onClick={() => setShowNew(false)}>
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
                Create project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
