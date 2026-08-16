import { useState } from 'react'
import { Download, Eye, History, UploadCloud, MoreVertical, Trash2, ExternalLink } from 'lucide-react'
import type { FileRecord } from '@/types'
import { FileTypeBadge, FileTypeIcon } from './FileTypeBadge'
import { VersionBadge } from './VersionBadge'
import { fileService } from '@/api/services/fileService'
import { formatBytes, formatDate, initials, getFileUrl } from '@/lib/utils'

interface FileTableProps {
  files: FileRecord[]
  onUploadNewVersion: (file: FileRecord) => void
  onShowHistory: (file: FileRecord) => void
  onDeleted: () => void
}

export function FileTable({ files, onUploadNewVersion, onShowHistory, onDeleted }: FileTableProps) {
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)

  async function handleDownload(file: FileRecord) {
    if (file.type === 'LINK' && file.metadata?.url) {
      window.open(file.metadata.url, '_blank', 'noopener,noreferrer')
      return
    }
    const blob = await fileService.downloadVersion(file.id)
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.currentVersion?.originalName ?? file.title
    a.click()
    window.URL.revokeObjectURL(url)
  }

  async function handleDelete(file: FileRecord) {
    if (!confirm(`Delete "${file.title}" and all of its versions? This cannot be undone.`)) return
    await fileService.deleteFile(file.id)
    onDeleted()
  }

  function handleView(file: FileRecord) {
    if (file.type === 'LINK' && file.metadata?.url) {
      window.open(file.metadata.url, '_blank', 'noopener,noreferrer')
    } else if (file.currentVersion) {
      window.open(getFileUrl(file.currentVersion.storagePath), '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50/60 text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Type</th>
            <th className="px-4 py-3 font-medium">Version</th>
            <th className="px-4 py-3 font-medium">Size</th>
            <th className="px-4 py-3 font-medium">Uploaded by</th>
            <th className="px-4 py-3 font-medium">Updated</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {files.map((file) => (
            <tr key={file.id} className="group transition-colors hover:bg-gray-50/60">
              <td className="max-w-xs px-4 py-3">
                <button onClick={() => handleView(file)} className="flex items-center gap-2.5 text-left">
                  <FileTypeIcon type={file.type} className="h-4 w-4 flex-shrink-0 text-gray-400" />
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-800 group-hover:text-brand-700">{file.title}</p>
                    {file.tags.length > 0 && (
                      <p className="truncate text-xs text-gray-400">{file.tags.map((t) => `#${t.name}`).join(' ')}</p>
                    )}
                  </div>
                </button>
              </td>
              <td className="px-4 py-3">
                <FileTypeBadge type={file.type} />
              </td>
              <td className="px-4 py-3">
                <button onClick={() => onShowHistory(file)} className="hover:opacity-80">
                  <VersionBadge version={file.currentVersionNumber} />
                </button>
              </td>
              <td className="px-4 py-3 text-gray-500">
                {file.currentVersion ? formatBytes(file.currentVersion.sizeBytes) : '—'}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-[10px] font-semibold text-gray-600">
                    {file.createdBy ? initials(file.createdBy.fullName) : '?'}
                  </div>
                  <span className="text-gray-600">{file.createdBy?.fullName ?? 'Unknown'}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-500">{formatDate(file.updatedAt)}</td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-1">
                  <button
                    onClick={() => handleView(file)}
                    className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    title={file.type === 'LINK' ? 'Open link' : 'View'}
                  >
                    {file.type === 'LINK' ? <ExternalLink className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                  {file.type !== 'LINK' && (
                    <button
                      onClick={() => handleDownload(file)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                      title="Download"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                  )}
                  <div className="relative">
                    <button
                      onClick={() => setOpenMenuId(openMenuId === file.id ? null : file.id)}
                      className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                    {openMenuId === file.id && (
                      <div className="absolute right-0 z-20 mt-1 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                        {file.type !== 'LINK' && (
                          <button
                            onClick={() => {
                              setOpenMenuId(null)
                              onUploadNewVersion(file)
                            }}
                            className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-gray-50"
                          >
                            <UploadCloud className="h-3.5 w-3.5" /> Upload new version
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setOpenMenuId(null)
                            onShowHistory(file)
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs hover:bg-gray-50"
                        >
                          <History className="h-3.5 w-3.5" /> Version history
                        </button>
                        <button
                          onClick={() => {
                            setOpenMenuId(null)
                            handleDelete(file)
                          }}
                          className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-xs text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
