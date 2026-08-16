import { BookOpen, Users, ChevronRight, ShieldCheck, Star } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { Course } from '@/types'
import { Badge } from '@/components/common/Badge'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'

const roleTone: Record<string, { tone: 'purple' | 'blue' | 'gray'; icon: React.ReactNode }> = {
  ADMIN: { tone: 'purple', icon: <ShieldCheck className="h-3 w-3" /> },
  MODERATOR: { tone: 'blue', icon: <Star className="h-3 w-3" /> },
  MEMBER: { tone: 'gray', icon: null },
}

export function CourseCard({ course }: { course: Course }) {
  const navigate = useNavigate()
  const setActiveCourse = useAppStore((s) => s.setActiveCourse)
  const role = course.myRole ?? 'MEMBER'
  const roleStyle = roleTone[role] ?? roleTone.MEMBER

  function handleOpen() {
    setActiveCourse(course.id)
    navigate('/workspace')
  }

  return (
    <button
      onClick={handleOpen}
      className={cn(
        'group flex flex-col items-start rounded-xl border border-gray-200 bg-white p-5 text-left shadow-card transition-all',
        'hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg',
      )}
    >
      <div className="mb-4 flex w-full items-start justify-between">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
          <BookOpen className="h-5 w-5" />
        </div>
        <Badge tone={roleStyle.tone} className="gap-1">
          {roleStyle.icon}
          {role}
        </Badge>
      </div>

      <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">{course.code}</p>
      <h3 className="mt-1 line-clamp-2 text-base font-semibold text-gray-900">{course.title}</h3>
      {course.description && (
        <p className="mt-1.5 line-clamp-2 text-sm text-gray-500">{course.description}</p>
      )}

      <div className="mt-4 flex w-full items-center justify-between border-t border-gray-100 pt-3">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <Users className="h-3.5 w-3.5" />
          {course.membersCount ?? 0} members
        </div>
        <span className="flex items-center gap-1 text-xs font-medium text-brand-600 opacity-0 transition-opacity group-hover:opacity-100">
          Open <ChevronRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </button>
  )
}
