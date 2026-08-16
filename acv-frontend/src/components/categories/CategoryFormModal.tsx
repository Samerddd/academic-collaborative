import { useEffect, useState } from 'react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'

interface CategoryFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (name: string) => Promise<void>
  title: string
  initialValue?: string
  submitLabel: string
}

export function CategoryFormModal({ isOpen, onClose, onSubmit, title, initialValue = '', submitLabel }: CategoryFormModalProps) {
  const [name, setName] = useState(initialValue)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setName(initialValue)
      setError('')
    }
  }, [isOpen, initialValue])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) {
      setError('Name is required.')
      return
    }
    setIsSubmitting(true)
    try {
      await onSubmit(name.trim())
      onClose()
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Something went wrong.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Name" autoFocus value={name} onChange={(e) => setName(e.target.value)} error={error} />
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" isLoading={isSubmitting}>{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  )
}
