import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { CreateJoinCourseModal } from '@/components/courses/CreateJoinCourseModal'

const TITLES: Record<string, string> = {
  '/': 'My Courses',
  '/workspace': 'Category Explorer',
  '/members': 'Course Members',
  '/settings': 'Settings',
}

function resolveTitle(pathname: string): string {
  if (TITLES[pathname]) return TITLES[pathname]
  if (pathname.startsWith('/workspace')) return 'Category Explorer'
  return 'Academic Collaborative Vault'
}

export function MainLayout() {
  const [courseModalOpen, setCourseModalOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="flex h-screen w-full overflow-hidden bg-gray-50">
      <Sidebar onCreateJoinClick={() => setCourseModalOpen(true)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={resolveTitle(location.pathname)} />
        <main className="flex-1 overflow-y-auto p-6 scrollbar-thin">
          <Outlet />
        </main>
      </div>

      <CreateJoinCourseModal isOpen={courseModalOpen} onClose={() => setCourseModalOpen(false)} />
    </div>
  )
}
