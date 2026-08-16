import { useState } from 'react'
import { ChevronRight, Folder, FolderOpen, Plus, MoreVertical, Trash2, Pencil } from 'lucide-react'
import type { Category } from '@/types'
import { cn } from '@/lib/utils'

interface CategoryNodeProps {
  category: Category
  depth: number
  activeCategoryId: string | null
  onSelect: (category: Category) => void
  onAddChild: (parent: Category) => void
  onRename: (category: Category) => void
  onDelete: (category: Category) => void
}

export function CategoryNode({
  category,
  depth,
  activeCategoryId,
  onSelect,
  onAddChild,
  onRename,
  onDelete,
}: CategoryNodeProps) {
  const [expanded, setExpanded] = useState(depth < 1)
  const [menuOpen, setMenuOpen] = useState(false)
  const hasChildren = Boolean(category.children && category.children.length > 0)
  const isActive = category.id === activeCategoryId

  return (
    <div>
      <div
        className={cn(
          'group flex items-center gap-1 rounded-md py-1.5 pr-1 text-sm transition-colors',
          isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-700 hover:bg-gray-50',
        )}
        style={{ paddingLeft: `${depth * 16 + 4}px` }}
      >
        <button
          onClick={() => setExpanded((e) => !e)}
          className={cn('flex h-5 w-5 flex-shrink-0 items-center justify-center rounded', !hasChildren && 'invisible')}
        >
          <ChevronRight className={cn('h-3.5 w-3.5 text-gray-400 transition-transform', expanded && 'rotate-90')} />
        </button>

        <button onClick={() => onSelect(category)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          {expanded && hasChildren ? (
            <FolderOpen className="h-4 w-4 flex-shrink-0 text-amber-500" />
          ) : (
            <Folder className="h-4 w-4 flex-shrink-0 text-amber-500" />
          )}
          <span className="truncate font-medium">{category.name}</span>
          {typeof category.filesCount === 'number' && (
            <span className="ml-auto flex-shrink-0 text-xs text-gray-400">{category.filesCount}</span>
          )}
        </button>

        <div className="relative flex-shrink-0 opacity-0 group-hover:opacity-100">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
          >
            <MoreVertical className="h-3.5 w-3.5" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 z-20 mt-1 w-40 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onAddChild(category)
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-gray-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add subcategory
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onRename(category)
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-gray-50"
              >
                <Pencil className="h-3.5 w-3.5" /> Rename
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onDelete(category)
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {expanded && hasChildren && (
        <div>
          {category.children!.map((child) => (
            <CategoryNode
              key={child.id}
              category={child}
              depth={depth + 1}
              activeCategoryId={activeCategoryId}
              onSelect={onSelect}
              onAddChild={onAddChild}
              onRename={onRename}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  )
}
