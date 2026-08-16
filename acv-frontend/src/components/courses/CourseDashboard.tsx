import { useEffect, useState } from 'react'
import { LayoutGrid, List, GraduationCap, Plus } from 'lucide-react'
import { CourseCard } from './CourseCard'
import { CreateJoinCourseModal } from './CreateJoinCourseModal'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/common/Button'
import { courseService } from '@/api/services/courseService'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'
import type { ApiErrorShape } from '@/api/client'

type ViewMode = 'grid' | 'list'

export function CourseDashboard() {
  const { courses, setCourses } = useAppStore()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await courseService.getMyCourses()
        if (!cancelled) setCourses(data)
      } catch (err) {
        if (!cancelled) setError((err as ApiErrorShape).message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [setCourses])

  if (isLoading) return <Spinner label="Loading your courses..." />

  if (error) {
    return (
      <EmptyState
        icon={<GraduationCap className="h-6 w-6" />}
        title="Couldn't load your courses"
        description={error}
        action={<Button onClick={() => window.location.reload()}>Retry</Button>}
      />
    )
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-gray-500">{courses.length} course{courses.length !== 1 && 's'} enrolled</p>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-gray-200 bg-white p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={cn('rounded-md p-1.5', viewMode === 'grid' ? 'bg-gray-100 text-gray-900' : 'text-gray-400')}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn('rounded-md p-1.5', viewMode === 'list' ? 'bg-gray-100 text-gray-900' : 'text-gray-400')}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
          <Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>
            Add course
          </Button>
        </div>
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="No courses yet"
          description="Create your first course workspace, or join one with an invite code from your instructor."
          action={<Button icon={<Plus className="h-4 w-4" />} onClick={() => setModalOpen(true)}>Add course</Button>}
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      ) : (
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
          {courses.map((course) => (
            <div key={course.id} className="px-2 py-1">
              <CourseCard course={course} />
            </div>
          ))}
        </div>
      )}

      <CreateJoinCourseModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
