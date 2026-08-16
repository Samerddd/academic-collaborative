import { useState, useRef, useEffect } from 'react'
import { ChevronDown, GraduationCap, Plus, Check } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

export function CourseSwitcher({ onCreateJoinClick }: { onCreateJoinClick: () => void }) {
  const { courses, activeCourseId, setActiveCourse } = useAppStore()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const activeCourse = courses.find((c) => c.id === activeCourseId)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left shadow-sm transition-colors hover:border-gray-300"
      >
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-brand-600 text-white">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-gray-900">
              {activeCourse?.title ?? 'Select a course'}
            </p>
            <p className="truncate text-xs text-gray-500">{activeCourse?.code ?? 'No course selected'}</p>
          </div>
        </div>
        <ChevronDown className={cn('h-4 w-4 flex-shrink-0 text-gray-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute left-0 right-0 z-20 mt-1.5 max-h-72 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg scrollbar-thin">
          {courses.length === 0 && (
            <p className="px-2 py-3 text-center text-xs text-gray-400">No courses yet</p>
          )}
          {courses.map((course) => (
            <button
              key={course.id}
              onClick={() => {
                setActiveCourse(course.id)
                setOpen(false)
              }}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm hover:bg-gray-50"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-gray-800">{course.title}</p>
                <p className="truncate text-xs text-gray-500">{course.code}</p>
              </div>
              {course.id === activeCourseId && <Check className="h-4 w-4 flex-shrink-0 text-brand-600" />}
            </button>
          ))}
          <div className="mt-1 border-t border-gray-100 pt-1">
            <button
              onClick={() => {
                setOpen(false)
                onCreateJoinClick()
              }}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-medium text-brand-600 hover:bg-brand-50"
            >
              <Plus className="h-4 w-4" /> Create or join a course
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
