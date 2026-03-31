import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Sidebar from './Sidebar'
import DetailPanel from './DetailPanel'
import OnboardingModal from './OnboardingModal'
import { useStore } from '../store/useStore'

interface LayoutProps {
  children: React.ReactNode
}

export default function Layout({ children }: LayoutProps) {
  const [showOnboarding, setShowOnboarding] = useState(!localStorage.getItem('pp_onboarded'))
  const { selectedTaskId, setSelectedTaskId, createProject } = useStore()
  const navigate = useNavigate()
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjName, setNewProjName] = useState('')
  const [newProjColor, setNewProjColor] = useState('#0F6E56')

  const PROJECT_COLORS = ['#0F6E56', '#185FA5', '#854F0B', '#534AB7', '#993C1D']

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault()
    if (!newProjName.trim()) return
    const proj = await createProject(newProjName.trim(), newProjColor, 'Active', null, null)
    setShowNewProject(false)
    setNewProjName('')
    setNewProjColor('#0F6E56')
    if (proj) navigate(`/project/${proj.id}`)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {showOnboarding && (
        <OnboardingModal onDone={() => setShowOnboarding(false)} />
      )}

      <Sidebar onNewProject={() => setShowNewProject(true)} />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="flex flex-1 min-h-0 overflow-hidden">
          <div className="flex-1 overflow-y-auto">
            {children}
          </div>
          {selectedTaskId && (
            <DetailPanel
              taskId={selectedTaskId}
              onClose={() => setSelectedTaskId(null)}
            />
          )}
        </div>
      </div>

      {/* New Project Modal */}
      {showNewProject && (
        <div
          className="fixed inset-0 flex items-center justify-center z-50"
          style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowNewProject(false) }}
        >
          <form
            className="bg-white rounded-2xl p-6 w-[380px] shadow-2xl"
            onSubmit={handleCreateProject}
          >
            <h2 className="text-sm font-semibold text-gray-900 mb-4">New project</h2>
            <div className="mb-3">
              <label className="block text-xs font-medium text-gray-500 mb-1">Project name</label>
              <input
                autoFocus
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-brand-green"
                placeholder="Enter project name..."
                value={newProjName}
                onChange={e => setNewProjName(e.target.value)}
              />
            </div>
            <div className="mb-5">
              <label className="block text-xs font-medium text-gray-500 mb-2">Color</label>
              <div className="flex gap-2">
                {PROJECT_COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    className={`w-7 h-7 rounded-full transition-all ${newProjColor === c ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                    style={{ background: c }}
                    onClick={() => setNewProjColor(c)}
                  />
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
                onClick={() => setShowNewProject(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                Create project
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
