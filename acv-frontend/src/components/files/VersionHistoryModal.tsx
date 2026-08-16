import { useEffect, useState } from 'react'
import { Download, History } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { Spinner } from '@/components/common/Spinner'
import { VersionBadge } from './VersionBadge'
import { fileService } from '@/api/services/fileService'
import type { FileRecord, FileVersion } from '@/types'
import { formatBytes, formatDateTime } from '@/lib/utils'

export function VersionHistoryModal({
  file,
  isOpen,
  onClose,
}: {
  file: FileRecord | null
  isOpen: boolean
  onClose: () => void
}) {
  const [versions, setVersions] = useState<FileVersion[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (isOpen && file) {
      setIsLoading(true)
      fileService
        .getVersionHistory(file.id)
        .then(setVersions)
        .finally(() => setIsLoading(false))
    }
  }, [isOpen, file])

  async function handleDownload(versionId: string, name: string) {
    if (!file) return
    const blob = await fileService.downloadVersion(file.id, versionId)
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = name
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={file ? `Version history — ${file.title}` : 'Version history'} size="lg">
      {isLoading ? (
        <Spinner />
      ) : versions.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-400">No version history found.</p>
      ) : (
        <ol className="relative space-y-5 border-l border-gray-200 pl-5">
          {versions
            .slice()
            .sort((a, b) => b.versionNumber - a.versionNumber)
            .map((v) => (
              <li key={v.id} className="relative">
                <span className="absolute -left-[27px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-brand-500 ring-4 ring-white" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="mb-1 flex items-center gap-2">
                      <VersionBadge version={v.versionNumber} />
                      <span className="text-xs text-gray-400">{formatDateTime(v.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-700">{v.changelog || 'No changelog provided.'}</p>
                    <p className="mt-1 text-xs text-gray-400">
                      {v.uploadedBy?.fullName ?? 'Unknown'} &middot; {formatBytes(v.sizeBytes)} &middot; {v.originalName}
                    </p>
                  </div>
                  <button
                    onClick={() => handleDownload(v.id, v.originalName)}
                    className="flex-shrink-0 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-brand-600"
                    title="Download this version"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
        </ol>
      )}
    </Modal>
  )
}
