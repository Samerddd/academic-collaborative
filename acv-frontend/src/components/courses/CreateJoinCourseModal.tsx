import { useState } from 'react'
import { BookPlus, LogIn } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { Input, TextArea } from '@/components/common/Input'
import { courseService } from '@/api/services/courseService'
import { useAppStore } from '@/store/useAppStore'
import { cn } from '@/lib/utils'
import type { ApiErrorShape } from '@/api/client'

type Tab = 'create' | 'join'

export function CreateJoinCourseModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>('create')
  const [code, setCode] = useState('')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { setCourses, setActiveCourse, courses } = useAppStore()

  function reset() {
    setCode('')
    setTitle('')
    setDescription('')
    setJoinCode('')
    setError('')
    setTab('create')
  }

  function handleClose() {
    reset()
    onClose()
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!code.trim() || !title.trim()) {
      setError('Course code and title are required.')
      return
    }
    setIsSubmitting(true)
    try {
      const newCourse = await courseService.createCourse({ code: code.trim(), title: title.trim(), description })
      setCourses([...courses, newCourse])
      setActiveCourse(newCourse.id)
      handleClose()
    } catch (err) {
      setError((err as ApiErrorShape).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleJoin(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!joinCode.trim()) {
      setError('Enter the course invite code.')
      return
    }
    setIsSubmitting(true)
    try {
      const joined = await courseService.joinCourse({ code: joinCode.trim() })
      setCourses([...courses.filter((c) => c.id !== joined.id), joined])
      setActiveCourse(joined.id)
      handleClose()
    } catch (err) {
      setError((err as ApiErrorShape).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add a course" description="Create a new course workspace or join an existing one.">
      <div className="mb-5 flex rounded-lg bg-gray-100 p-1">
        <button
          onClick={() => setTab('create')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition-colors',
            tab === 'create' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500',
          )}
        >
          <BookPlus className="h-4 w-4" /> Create
        </button>
        <button
          onClick={() => setTab('join')}
          className={cn(
            'flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm font-medium transition-colors',
            tab === 'join' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500',
          )}
        >
          <LogIn className="h-4 w-4" /> Join
        </button>
      </div>

      {tab === 'create' ? (
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Course code" placeholder="e.g. CS401" value={code} onChange={(e) => setCode(e.target.value)} />
          <Input label="Course title" placeholder="e.g. Distributed Systems" value={title} onChange={(e) => setTitle(e.target.value)} />
          <TextArea label="Description (optional)" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Create course</Button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleJoin} className="space-y-4">
          <Input
            label="Invite code"
            placeholder="Enter the code shared by your instructor"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
            <Button type="submit" isLoading={isSubmitting}>Join course</Button>
          </div>
        </form>
      )}
    </Modal>
  )
}
