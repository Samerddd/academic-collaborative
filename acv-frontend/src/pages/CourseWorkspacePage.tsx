import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search, Upload, FolderTree, FileX } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { CategoryTree } from '@/components/categories/CategoryTree'
import { FileTable } from '@/components/files/FileTable'
import { FileUploadModal } from '@/components/files/FileUploadModal'
import { VersionHistoryModal } from '@/components/files/VersionHistoryModal'
import { Spinner } from '@/components/common/Spinner'
import { EmptyState } from '@/components/common/EmptyState'
import { Button } from '@/components/common/Button'
import { categoryService } from '@/api/services/categoryService'
import { fileService } from '@/api/services/fileService'
import { useAppStore } from '@/store/useAppStore'
import type { Category, FileRecord } from '@/types'

export function CourseWorkspacePage() {
  const activeCourseId = useAppStore((s) => s.activeCourseId)
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)
  const [flatCategories, setFlatCategories] = useState<Category[]>([])
  const [files, setFiles] = useState<FileRecord[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const [uploadModalOpen, setUploadModalOpen] = useState(false)
  const [versionTargetFile, setVersionTargetFile] = useState<FileRecord | null>(null)
  const [historyFile, setHistoryFile] = useState<FileRecord | null>(null)

  const loadFiles = useCallback(async () => {
    if (!activeCourseId) return
    setIsLoading(true)
    setError('')
    try {
      const [fileData, catData] = await Promise.all([
        fileService.getFiles({ courseId: activeCourseId, categoryId: activeCategory?.id }),
        categoryService.getFlatList(activeCourseId),
      ])
      setFiles(fileData)
      setFlatCategories(catData)
    } catch (err) {
      setError((err as { message?: string }).message ?? 'Failed to load files')
    } finally {
      setIsLoading(false)
    }
  }, [activeCourseId, activeCategory])

  useEffect(() => {
    loadFiles()
  }, [loadFiles])

  const filteredFiles = useMemo(() => {
    if (!search.trim()) return files
    const q = search.toLowerCase()
    return files.filter(
      (f) => f.title.toLowerCase().includes(q) || f.tags.some((t) => t.name.toLowerCase().includes(q)),
    )
  }, [files, search])

  if (!activeCourseId) return <Navigate to="/" replace />

  return (
    <div className="grid h-full grid-cols-[260px_1fr] gap-5">
      <CategoryTree courseId={activeCourseId} activeCategoryId={activeCategory?.id ?? null} onSelect={setActiveCategory} />

      <div className="min-w-0">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-gray-900">{activeCategory ? activeCategory.name : 'All files'}</h2>
            <p className="text-sm text-gray-500">{filteredFiles.length} file{filteredFiles.length !== 1 && 's'}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search files or tags..."
                className="w-56 rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm placeholder:text-gray-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>
            <Button icon={<Upload className="h-4 w-4" />} onClick={() => setUploadModalOpen(true)}>
              Upload
            </Button>
          </div>
        </div>

        {isLoading ? (
          <Spinner label="Loading files..." />
        ) : error ? (
          <EmptyState icon={<FolderTree className="h-5 w-5" />} title="Couldn't load files" description={error} />
        ) : filteredFiles.length === 0 ? (
          <EmptyState
            icon={<FileX className="h-5 w-5" />}
            title={search ? 'No matching files' : 'No files here yet'}
            description={
              search
                ? 'Try a different search term.'
                : 'Upload the first file to this category to get your classmates started.'
            }
            action={
              !search && (
                <Button icon={<Upload className="h-4 w-4" />} onClick={() => setUploadModalOpen(true)}>
                  Upload a file
                </Button>
              )
            }
          />
        ) : (
          <FileTable
            files={filteredFiles}
            onUploadNewVersion={setVersionTargetFile}
            onShowHistory={setHistoryFile}
            onDeleted={loadFiles}
          />
        )}
      </div>

      <FileUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        courseId={activeCourseId}
        categories={flatCategories}
        defaultCategoryId={activeCategory?.id}
        onUploaded={loadFiles}
      />

      <FileUploadModal
        isOpen={Boolean(versionTargetFile)}
        onClose={() => setVersionTargetFile(null)}
        courseId={activeCourseId}
        categories={flatCategories}
        existingFile={versionTargetFile}
        onUploaded={loadFiles}
      />

      <VersionHistoryModal file={historyFile} isOpen={Boolean(historyFile)} onClose={() => setHistoryFile(null)} />
    </div>
  )
}
