import { useNavigate, useLocation } from 'react-router-dom'
import { Home, CheckSquare, Calendar, Settings, Plus, LogOut } from 'lucide-react'
import { useStore } from '../store/useStore'
import { supabase } from '../lib/supabase'
import Avatar from './Avatar'

interface SidebarProps {
  onNewProject: () => void
}

export default function Sidebar({ onNewProject }: SidebarProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { projects, myTasks, user } = useStore()

  const pendingMyTasks = myTasks.filter(t => !t.done).length

  const navItems = [
    { label: 'Home', icon: Home, path: '/' },
    { label: 'My tasks', icon: CheckSquare, path: '/tasks', badge: pendingMyTasks },
    { label: 'Calendar', icon: Calendar, path: '/calendar' },
  ]

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  return (
    <div className="w-[210px] flex-shrink-0 h-screen flex flex-col overflow-y-auto" style={{ background: '#111827', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
      {/* Logo */}
      <div className="px-4 py-4 border-b border-white/5">
        <div className="text-sm font-semibold text-white">Project Planner</div>
        {user && <div className="text-xs text-gray-500 mt-0.5 truncate">{user.full_name}</div>}
      </div>

      {/* Nav */}
      <div className="px-2 py-3">
        {navItems.map(({ label, icon: Icon, path, badge }) => {
          const active = location.pathname === path || (path === '/' && location.pathname === '/')
          return (
            <button
              key={path}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs mb-0.5 transition-all ${
                active ? 'bg-white/10 text-white font-medium' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`}
              onClick={() => navigate(path)}
            >
              <Icon size={13} />
              <span className="flex-1 text-left">{label}</span>
              {badge !== undefined && badge > 0 && (
                <span className="text-xs bg-white/10 text-gray-400 px-1.5 py-0.5 rounded-full">{badge}</span>
              )}
            </button>
          )
        })}
      </div>

      {/* Projects */}
      <div className="px-2 pb-3 flex-1">
        <div className="flex items-center justify-between px-2.5 mb-1.5">
          <span className="text-xs font-semibold text-gray-600 uppercase tracking-widest">Projects</span>
          <button
            className="text-gray-500 hover:text-gray-300 transition-colors"
            onClick={onNewProject}
          >
            <Plus size={12} />
          </button>
        </div>
        {projects.map(p => {
          const active = location.pathname === `/project/${p.id}`
          const openCount = (p.sections || []).flatMap(s => s.tasks || []).filter(t => !t.done).length
          return (
            <button
              key={p.id}
              className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs mb-0.5 transition-all ${
                active ? 'bg-white/10 text-white font-medium' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`}
              onClick={() => navigate(`/project/${p.id}`)}
            >
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: p.color }} />
              <span className="flex-1 text-left truncate">{p.name}</span>
              {openCount > 0 && (
                <span className="text-xs bg-white/10 text-gray-500 px-1.5 py-0.5 rounded-full flex-shrink-0">{openCount}</span>
              )}
            </button>
          )
        })}
        {projects.length === 0 && (
          <button
            className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-gray-600 hover:text-gray-400 transition-colors"
            onClick={onNewProject}
          >
            <Plus size={11} />
            New project
          </button>
        )}
      </div>

      {/* Bottom */}
      <div className="px-2 py-3 border-t border-white/5">
        <button
          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs mb-0.5 transition-all ${
            location.pathname === '/settings' ? 'bg-white/10 text-white font-medium' : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
          }`}
          onClick={() => navigate('/settings')}
        >
          <Settings size={13} />
          Settings
        </button>

        {user && (
          <div className="flex items-center gap-2 px-2.5 py-1.5 mt-1">
            <Avatar profile={user} size={22} />
            <span className="flex-1 text-xs text-gray-500 truncate">{user.full_name}</span>
            <button
              className="text-gray-600 hover:text-gray-300 transition-colors"
              onClick={handleSignOut}
              title="Sign out"
            >
              <LogOut size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
