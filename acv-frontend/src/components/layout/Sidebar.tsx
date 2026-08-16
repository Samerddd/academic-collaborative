import { NavLink } from 'react-router-dom'
import { LayoutGrid, FolderTree, Users, Settings, Vault } from 'lucide-react'
import { CourseSwitcher } from './CourseSwitcher'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/', label: 'My Courses', icon: LayoutGrid, end: true },
  { to: '/workspace', label: 'Category Explorer', icon: FolderTree, end: false },
  { to: '/members', label: 'Members', icon: Users, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
]

export function Sidebar({ onCreateJoinClick }: { onCreateJoinClick: () => void }) {
  const activeCourseId = useAppStore((s) => s.activeCourseId)

  return (
    <aside className="flex h-full w-64 flex-shrink-0 flex-col border-r border-gray-200 bg-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-900 text-white">
          <Vault className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-bold leading-tight text-gray-900">Academic Vault</p>
          <p className="text-[11px] leading-tight text-gray-400">Collaborative Vault</p>
        </div>
      </div>

      <div className="px-4 pb-4">
        <CourseSwitcher onCreateJoinClick={onCreateJoinClick} />
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {navItems.map((item) => {
          const disabled = !activeCourseId && item.to !== '/'
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={(e) => disabled && e.preventDefault()}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  disabled
                    ? 'cursor-not-allowed text-gray-300'
                    : isActive
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-gray-100 px-4 py-4">
        <p className="text-[11px] text-gray-400">Graduation Project &middot; v1.0.0</p>
      </div>
    </aside>
  )
}
