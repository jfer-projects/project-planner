import type { Priority } from '../types'

const PRIORITY_STYLES: Record<Priority, { bg: string; color: string }> = {
  High:   { bg: '#FCEBEB', color: '#A32D2D' },
  Medium: { bg: '#FAEEDA', color: '#633806' },
  Low:    { bg: '#EAF3DE', color: '#27500A' },
}

interface PriorityBadgeProps {
  priority: Priority | null | undefined
}

export default function PriorityBadge({ priority }: PriorityBadgeProps) {
  if (!priority) return null
  const style = PRIORITY_STYLES[priority]
  return (
    <span
      className="text-xs font-medium px-1.5 py-0.5 rounded-full flex-shrink-0 whitespace-nowrap"
      style={{ background: style.bg, color: style.color, fontSize: 10 }}
    >
      {priority}
    </span>
  )
}
