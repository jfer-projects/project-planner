import type { Profile } from '../types'

interface AvatarProps {
  profile?: Profile | null
  size?: number
  className?: string
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase()
}

export default function Avatar({ profile, size = 24, className = '' }: AvatarProps) {
  const bg = profile?.avatar_bg || '#E5E7EB'
  const color = profile?.avatar_color || '#374151'
  const initials = profile ? getInitials(profile.full_name) : '?'
  const fontSize = Math.max(8, Math.floor(size * 0.38))

  return (
    <div
      className={`rounded-full flex items-center justify-center font-semibold flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        background: bg,
        color,
        fontSize,
        border: '2px solid #fff',
      }}
      title={profile?.full_name}
    >
      {initials}
    </div>
  )
}
