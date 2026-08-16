import { useEffect, useState, useCallback } from 'react'
import { FolderTree, Plus, Home } from 'lucide-react'
import { CategoryNode } from './CategoryNode'
import { CategoryFormModal } from './CategoryFormModal'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/common/Button'
import { categoryService } from '@/api/services/categoryService'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'

interface CategoryTreeProps {
  courseId: string
  activeCategoryId: string | null
  onSelect: (category: Category | null) => void
}

type PendingAction =
  | { type: 'create-root' }
  | { type: 'create-child'; parent: Category }
  | { type: 'rename'; category: Category }
  | null

export function CategoryTree({ courseId, activeCategoryId, onSelect }: CategoryTreeProps) {
  const [tree, setTree] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await categoryService.getTree(courseId)
      setTree(data)
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Failed to load categories')
    } finally {
      setIsLoading(false)
    }
  }, [courseId])

  useEffect(() => {
    load()
  }, [load])

  async function handleDelete(category: Category) {
    if (!confirm(`Delete "${category.name}" and everything inside it?`)) return
    try {
      await categoryService.remove(category.id)
      if (activeCategoryId === category.id) onSelect(null)
      load()
    } catch (err) {
      alert((err as { message?: string }).message ?? 'Failed to delete category')
    }
  }

  async function handleModalSubmit(name: string) {
    if (!pendingAction) return
    if (pendingAction.type === 'create-root') {
      await categoryService.create({ courseId, parentId: null, name })
    } else if (pendingAction.type === 'create-child') {
      await categoryService.create({ courseId, parentId: pendingAction.parent.id, name })
    } else if (pendingAction.type === 'rename') {
      await categoryService.rename(pendingAction.category.id, name)
    }
    await load()
  }

  if (isLoading) return <Spinner label="Loading categories..." />

  if (error) {
    return <EmptyState icon={<FolderTree className="h-5 w-5" />} title="Couldn't load categories" description={error} />
  }

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white">
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-2.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Categories</p>
        <button
          onClick={() => setPendingAction({ type: 'create-root' })}
          className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          title="Add top-level category"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 scrollbar-thin">
        <button
          onClick={() => onSelect(null)}
          className={cn(
            'mb-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm font-medium',
            activeCategoryId === null ? 'bg-brand-50 text-brand-700' : 'text-gray-700 hover:bg-gray-50',
          )}
        >
          <Home className="h-4 w-4" /> All files
        </button>

        {tree.length === 0 ? (
          <div className="px-2 py-6 text-center text-xs text-gray-400">
            No categories yet.
            <br />
            <button onClick={() => setPendingAction({ type: 'create-root' })} className="mt-1 font-medium text-brand-600 hover:underline">
              Create your first one
            </button>
          </div>
        ) : (
          tree.map((cat) => (
            <CategoryNode
              key={cat.id}
              category={cat}
              depth={0}
              activeCategoryId={activeCategoryId}
              onSelect={onSelect}
              onAddChild={(parent) => setPendingAction({ type: 'create-child', parent })}
              onRename={(category) => setPendingAction({ type: 'rename', category })}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <CategoryFormModal
        isOpen={pendingAction !== null}
        onClose={() => setPendingAction(null)}
        onSubmit={handleModalSubmit}
        title={
          pendingAction?.type === 'rename'
            ? 'Rename category'
            : pendingAction?.type === 'create-child'
              ? `New subcategory in "${pendingAction.parent.name}"`
              : 'New top-level category'
        }
        initialValue={pendingAction?.type === 'rename' ? pendingAction.category.name : ''}
        submitLabel={pendingAction?.type === 'rename' ? 'Save' : 'Create'}
      />
    </div>
  )
}
