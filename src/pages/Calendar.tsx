import { useStore } from '../store/useStore'
import Topbar from '../components/Topbar'
import CalendarGrid from '../components/CalendarGrid'

export default function Calendar() {
  const { projects, myTasks, setSelectedTaskId } = useStore()

  return (
    <div className="flex flex-col min-h-full">
      <Topbar title="Calendar" />
      <div className="flex-1 p-4">
        <CalendarGrid
          projects={projects}
          myTasks={myTasks}
          onTaskClick={(id) => setSelectedTaskId(id)}
        />
      </div>
    </div>
  )
}
