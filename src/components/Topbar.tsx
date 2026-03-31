interface TopbarProps {
  title: string
  children?: React.ReactNode
}

export default function Topbar({ title, children }: TopbarProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-200 bg-white flex-shrink-0 flex-wrap">
      <div className="text-sm font-semibold text-gray-900 flex-shrink-0">{title}</div>
      {children && (
        <div className="ml-auto flex items-center gap-2 flex-wrap">
          {children}
        </div>
      )}
    </div>
  )
}
