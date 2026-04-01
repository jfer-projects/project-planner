import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { supabase } from './lib/supabase'
import { useStore } from './store/useStore'
import Login from './pages/Login'
import Layout from './components/Layout'
import Home from './pages/Home'
import MyTasks from './pages/MyTasks'
import Calendar from './pages/Calendar'
import Project from './pages/Project'
import Settings from './pages/Settings'

export default function App() {
  const [loading, setLoading] = useState(true)
  const [authed, setAuthed] = useState(false)
  const { setUser, loadProjects, loadMyTasks, loadAllProfiles } = useStore()
  const navigate = useNavigate()

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session?.user) {
        await loadUserProfile(session.user.id)
        setAuthed(true)
      }
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        await loadUserProfile(session.user.id)
        setAuthed(true)
      } else if (event === 'SIGNED_OUT') {
        setAuthed(false)
        setUser(null)
        navigate('/')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function loadUserProfile(userId: string) {
    let { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    // Profile may not exist yet if trigger didn't fire — create it
    if (!data) {
      const { data: { user: authUser } } = await supabase.auth.getUser()
      const fallbackName = authUser?.user_metadata?.full_name
        || authUser?.email?.split('@')[0]
        || 'User'
      const { data: created } = await supabase
        .from('profiles')
        .upsert({ id: userId, full_name: fallbackName })
        .select()
        .single()
      data = created
    }

    if (data) {
      setUser(data)
      await Promise.all([loadProjects(), loadMyTasks(), loadAllProfiles()])
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="w-6 h-6 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
      </div>
    )
  }

  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tasks" element={<MyTasks />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/project/:id" element={<Project />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  )
}
