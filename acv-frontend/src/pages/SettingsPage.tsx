import { Navigate } from 'react-router-dom'
import { useAppStore } from '@/store/useAppStore'
import { Input } from '@/components/common/Input'
import { Button } from '@/components/common/Button'

export function SettingsPage() {
  const activeCourseId = useAppStore((s) => s.activeCourseId)
  const course = useAppStore((s) => s.courses.find((c) => c.id === activeCourseId))

  if (!activeCourseId) return <Navigate to="/" replace />

  return (
    <div className="max-w-lg space-y-6">
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">Course details</h3>
        <div className="space-y-4">
          <Input label="Course code" defaultValue={course?.code} disabled />
          <Input label="Course title" defaultValue={course?.title} />
          <Button size="sm">Save changes</Button>
        </div>
      </div>

      <div className="rounded-xl border border-red-100 bg-red-50/40 p-5">
        <h3 className="mb-1 text-sm font-semibold text-red-700">Danger zone</h3>
        <p className="mb-3 text-sm text-red-600/80">Leaving this course removes your access to all its files and categories.</p>
        <Button variant="danger" size="sm">Leave course</Button>
      </div>
    </div>
  )
}
