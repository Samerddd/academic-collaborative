import { useRef, useState } from 'react'
import { UploadCloud, X, Tag as TagIcon, Link2 } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Button } from '@/components/common/Button'
import { Input, TextArea, Select } from '@/components/common/Input'
import { fileService } from '@/api/services/fileService'
import type { Category, FileRecord, FileType } from '@/types'
import { formatBytes } from '@/lib/utils'
import type { ApiErrorShape } from '@/api/client'

interface FileUploadModalProps {
  isOpen: boolean
  onClose: () => void
  courseId: string
  categories: Category[] // flat list, for the select dropdown
  defaultCategoryId?: string | null
  /** When set, this modal behaves as "upload a new version" of an existing file */
  existingFile?: FileRecord | null
  onUploaded: () => void
}

const TYPE_OPTIONS: { value: FileType; label: string }[] = [
  { value: 'PDF', label: 'PDF Document' },
  { value: 'CODE', label: 'Code File' },
  { value: 'MEDIA', label: 'Media (audio/video/image)' },
  { value: 'LINK', label: 'External Link' },
  { value: 'OTHER', label: 'Other' },
]

function flattenLabel(category: Category, depth = 0): string {
  return `${'\u00A0\u00A0'.repeat(depth)}${depth > 0 ? '↳ ' : ''}${category.name}`
}

/** Flattens a category tree (or already-flat list) into depth-labeled options */
function buildOptions(categories: Category[]): { id: string; label: string }[] {
  const hasNesting = categories.some((c) => c.children && c.children.length > 0)
  if (!hasNesting) return categories.map((c) => ({ id: c.id, label: c.name }))

  const out: { id: string; label: string }[] = []
  function walk(nodes: Category[], depth: number) {
    for (const node of nodes) {
      out.push({ id: node.id, label: flattenLabel(node, depth) })
      if (node.children?.length) walk(node.children, depth + 1)
    }
  }
  walk(categories, 0)
  return out
}

export function FileUploadModal({
  isOpen,
  onClose,
  courseId,
  categories,
  defaultCategoryId,
  existingFile,
  onUploaded,
}: FileUploadModalProps) {
  const isNewVersion = Boolean(existingFile)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState<FileType>('PDF')
  const [categoryId, setCategoryId] = useState(defaultCategoryId || '')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [linkUrl, setLinkUrl] = useState('')
  const [changelog, setChangelog] = useState('')
  const [progress, setProgress] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  const options = buildOptions(categories)

  function resetForm() {
    setSelectedFile(null)
    setTitle('')
    setDescription('')
    setType('PDF')
    setCategoryId(defaultCategoryId || '')
    setTagInput('')
    setTags([])
    setLinkUrl('')
    setChangelog('')
    setProgress(0)
    setError('')
  }

  function handleClose() {
    resetForm()
    onClose()
  }

  function handleFilePicked(f: File | null) {
    setSelectedFile(f)
    if (f && !title) setTitle(f.name.replace(/\.[^/.]+$/, ''))
  }

  function addTag() {
    const t = tagInput.trim().replace(/,$/, '')
    if (t && !tags.includes(t)) setTags([...tags, t])
    setTagInput('')
  }

  function removeTag(t: string) {
    setTags(tags.filter((x) => x !== t))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (isNewVersion) {
      if (!selectedFile) {
        setError('Select a file for the new version.')
        return
      }
      if (!changelog.trim()) {
        setError('A changelog describing what changed is required.')
        return
      }
    } else {
      if (!title.trim()) {
        setError('Title is required.')
        return
      }
      if (!categoryId) {
        setError('Choose a category for this file.')
        return
      }
      if (type === 'LINK' && !linkUrl.trim()) {
        setError('Enter the URL for this link.')
        return
      }
      if (type !== 'LINK' && !selectedFile) {
        setError('Select a file to upload.')
        return
      }
    }

    setIsSubmitting(true)
    try {
      if (isNewVersion && existingFile) {
        await fileService.uploadNewVersion(
          { fileId: existingFile.id, file: selectedFile!, changelog: changelog.trim() },
          setProgress,
        )
      } else {
        await fileService.uploadFile(
          {
            file: selectedFile as File,
            courseId,
            categoryId,
            title: title.trim(),
            description: description.trim() || undefined,
            type,
            tags,
            linkUrl: type === 'LINK' ? linkUrl.trim() : undefined,
          },
          setProgress,
        )
      }
      onUploaded()
      handleClose()
    } catch (err) {
      setError((err as ApiErrorShape).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isNewVersion ? `Upload new version — ${existingFile?.title}` : 'Upload a file'}
      description={
        isNewVersion
          ? `Current version is V${existingFile?.currentVersionNumber}. This upload will become V${(existingFile?.currentVersionNumber ?? 1) + 1}.`
          : 'Add a PDF, code file, media asset, or link to this category.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* File dropzone (hidden for LINK type on new uploads) */}
        {!(type === 'LINK' && !isNewVersion) && (
          <div
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDragOver(false)
              handleFilePicked(e.dataTransfer.files?.[0] ?? null)
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
              dragOver ? 'border-brand-400 bg-brand-50' : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <UploadCloud className="mb-2 h-7 w-7 text-gray-400" />
            {selectedFile ? (
              <div>
                <p className="text-sm font-medium text-gray-800">{selectedFile.name}</p>
                <p className="text-xs text-gray-400">{formatBytes(selectedFile.size)}</p>
              </div>
            ) : (
              <>
                <p className="text-sm font-medium text-gray-700">Click to browse or drag a file here</p>
                <p className="mt-0.5 text-xs text-gray-400">PDF, source code, images, audio, video</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={(e) => handleFilePicked(e.target.files?.[0] ?? null)}
            />
          </div>
        )}

        {isNewVersion ? (
          <TextArea
            label="Changelog"
            placeholder="What changed in this version? e.g. Fixed section 3 formatting, added references."
            rows={3}
            value={changelog}
            onChange={(e) => setChangelog(e.target.value)}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4">
              <Select label="File type" value={type} onChange={(e) => setType(e.target.value as FileType)}>
                {TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
              <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                <option value="">Select a category&hellip;</option>
                {options.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>

            {type === 'LINK' && (
              <Input
                label="URL"
                placeholder="https://..."
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                icon={<Link2 className="h-4 w-4" />}
              />
            )}

            <Input label="Title" placeholder="e.g. Lecture 4 Slides" value={title} onChange={(e) => setTitle(e.target.value)} />
            <TextArea label="Description (optional)" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-gray-700">Tags</label>
              <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-gray-300 px-2 py-1.5 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30">
                <TagIcon className="h-3.5 w-3.5 flex-shrink-0 text-gray-400" />
                {tags.map((t) => (
                  <span key={t} className="flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                    {t}
                    <button type="button" onClick={() => removeTag(t)}>
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
                <input
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ',') {
                      e.preventDefault()
                      addTag()
                    }
                  }}
                  onBlur={addTag}
                  placeholder={tags.length ? '' : 'Type a tag and press Enter'}
                  className="min-w-[100px] flex-1 border-none py-0.5 text-sm outline-none"
                />
              </div>
            </div>
          </>
        )}

        {isSubmitting && progress > 0 && (
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <div className="h-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="ghost" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting} icon={<UploadCloud className="h-4 w-4" />}>
            {isNewVersion ? 'Upload version' : 'Upload file'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
