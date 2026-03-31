import { useState } from 'react'
import { Home, CheckSquare, Calendar } from 'lucide-react'
import { useStore } from '../store/useStore'
import { useNavigate } from 'react-router-dom'

interface OnboardingModalProps {
  onDone: () => void
}

const OPTIONS = [
  { key: 'home', label: 'Home', sub: 'Projects + due today', Icon: Home, path: '/' },
  { key: 'tasks', label: 'My tasks', sub: 'Daily to-do list', Icon: CheckSquare, path: '/tasks' },
  { key: 'calendar', label: 'Calendar', sub: 'All deadlines at a glance', Icon: Calendar, path: '/calendar' },
]

export default function OnboardingModal({ onDone }: OnboardingModalProps) {
  const [selected, setSelected] = useState('home')
  const { setDefaultView } = useStore()
  const navigate = useNavigate()

  function handleStart() {
    setDefaultView(selected)
    localStorage.setItem('pp_onboarded', '1')
    onDone()
    const opt = OPTIONS.find(o => o.key === selected)
    if (opt) navigate(opt.path)
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(2px)' }}>
      <div className="bg-white rounded-2xl p-7 w-[420px] shadow-2xl">
        <h2 className="text-base font-semibold text-gray-900 mb-1">Welcome to Project Planner</h2>
        <p className="text-sm text-gray-400 mb-5">What would you like to see first?</p>

        <div className="grid grid-cols-3 gap-2 mb-6">
          {OPTIONS.map(({ key, label, sub, Icon }) => (
            <button
              key={key}
              className={`border rounded-xl p-3.5 text-center cursor-pointer transition-all ${
                selected === key
                  ? 'border-2 border-brand-green bg-green-50'
                  : 'border-gray-200 hover:border-brand-green hover:bg-green-50'
              }`}
              onClick={() => setSelected(key)}
            >
              <Icon size={20} className="mx-auto mb-1.5 text-gray-600" />
              <div className="text-xs font-semibold text-gray-800 mb-0.5">{label}</div>
              <div className="text-xs text-gray-400">{sub}</div>
            </button>
          ))}
        </div>

        <button
          onClick={handleStart}
          className="w-full bg-gray-900 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-gray-800 transition-colors"
        >
          Get started
        </button>
      </div>
    </div>
  )
}
