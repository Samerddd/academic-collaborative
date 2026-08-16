import { Badge } from '@/components/common/Badge'

export function VersionBadge({ version }: { version: number }) {
  return <Badge tone="blue">V{version}</Badge>
}
