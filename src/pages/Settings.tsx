import { useState } from 'react'
import { useStore } from '../store/useStore'
import { supabase } from '../lib/supabase'
import Topbar from '../components/Topbar'
import Avatar from '../components/Avatar'

export default function Settings() {
  const { user, allProfiles, setUser, defaultView, setDefaultView } = useStore()
  const [displayName, setDisplayName] = useState(user?.full_name || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault()
    if (!displayName.trim() || !user) return
    setSaving(true)
    const { data, error } = await supabase
      .from('profiles')
      .update({ full_name: displayName.trim() })
      .eq('id', user.id)
      .select()
      .single()
    setSaving(false)
    if (!error && data) {
      setUser(data)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut()
  }

  const viewOptions = [
    { key: 'home', label: 'Home' },
    { key: 'tasks', label: 'My tasks' },
    { key: 'calendar', label: 'Calendar' },
  ]

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title="Settings" />

      <div className="flex-1 p-4">
        <div className="max-w-lg">

          {/* Profile */}
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Profile</div>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
            <div className="p-4">
              <div className="flex items-center gap-3 mb-4">
                <Avatar profile={user} size={40} />
                <div>
                  <div className="text-sm font-medium text-gray-900">{user?.full_name}</div>
                  <div className="text-xs text-gray-400">Your account</div>
                </div>
              </div>
              <form onSubmit={handleSaveName} className="flex gap-2">
                <input
                  className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gray-400"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder="Display name"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50"
                >
                  {saved ? 'Saved!' : saving ? 'Saving...' : 'Save'}
                </button>
              </form>
            </div>
          </div>

          {/* Preferences */}
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Preferences</div>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div>
                <div className="text-sm font-medium text-gray-800">Default view on open</div>
                <div className="text-xs text-gray-400 mt-0.5">Which page loads first when you open the app</div>
              </div>
              <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
                {viewOptions.map(opt => (
                  <button
                    key={opt.key}
                    className={`px-2.5 py-1 rounded-md text-xs transition-all ${defaultView === opt.key ? 'bg-white text-gray-900 font-medium shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    onClick={() => setDefaultView(opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Team */}
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-2">Team</div>
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden mb-4">
            {allProfiles.length === 0 ? (
              <div className="p-4 text-xs text-gray-400">No team members found.</div>
            ) : (
              allProfiles.map((profile, i) => (
                <div
                  key={profile.id}
                  className={`flex items-center gap-3 p-3 ${i < allProfiles.length - 1 ? 'border-b border-gray-100' : ''}`}
                >
                  <Avatar profile={profile} size={32} />
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-800">{profile.full_name}</div>
                    <div className="text-xs text-gray-400">
                      {profile.id === user?.id ? 'You' : 'Team member'}
                    </div>
                  </div>
                </div>
              ))
            )}
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <div className="text-xs text-gray-400">
                To invite team members, share your Supabase project URL and have them sign up.
              </div>
            </div>
          </div>

          {/* Sign out */}
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4">
              <div>
                <div className="text-sm font-medium text-gray-800">Sign out</div>
                <div className="text-xs text-gray-400 mt-0.5">Sign out of your account</div>
              </div>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
