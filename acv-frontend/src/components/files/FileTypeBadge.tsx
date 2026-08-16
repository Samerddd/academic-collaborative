import { FileText, Code2, PlayCircle, Link2, File } from 'lucide-react'
import type { FileType } from '@/types'
import { Badge } from '@/components/common/Badge'

const config: Record<FileType, { label: string; tone: 'red' | 'blue' | 'purple' | 'green' | 'gray'; icon: JSX.Element }> = {
  PDF: { label: 'PDF', tone: 'red', icon: <FileText className="h-3 w-3" /> },
  CODE: { label: 'Code', tone: 'blue', icon: <Code2 className="h-3 w-3" /> },
  MEDIA: { label: 'Media', tone: 'purple', icon: <PlayCircle className="h-3 w-3" /> },
  LINK: { label: 'Link', tone: 'green', icon: <Link2 className="h-3 w-3" /> },
  OTHER: { label: 'File', tone: 'gray', icon: <File className="h-3 w-3" /> },
}

export function FileTypeBadge({ type }: { type: FileType }) {
  const c = config[type] ?? config.OTHER
  return (
    <Badge tone={c.tone} className="gap-1">
      {c.icon}
      {c.label}
    </Badge>
  )
}

export function FileTypeIcon({ type, className }: { type: FileType; className?: string }) {
  const map: Record<FileType, JSX.Element> = {
    PDF: <FileText className={className} />,
    CODE: <Code2 className={className} />,
    MEDIA: <PlayCircle className={className} />,
    LINK: <Link2 className={className} />,
    OTHER: <File className={className} />,
  }
  return map[type] ?? map.OTHER
}
