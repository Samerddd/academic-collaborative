import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { ShieldCheck, Star, UserMinus } from 'lucide-react'
import { Spinner } from '@/components/common/Spinner'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { courseService } from '@/api/services/courseService'
import { useAppStore } from '@/store/useAppStore'
import type { Membership } from '@/types'
import { initials, formatDate } from '@/lib/utils'

const roleTone = { ADMIN: 'purple', MODERATOR: 'blue', MEMBER: 'gray' } as const

export function MembersPage() {
  const activeCourseId = useAppStore((s) => s.activeCourseId)
  const [members, setMembers] = useState<Membership[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!activeCourseId) return
    setIsLoading(true)
    courseService
      .getMembers(activeCourseId)
      .then(setMembers)
      .finally(() => setIsLoading(false))
  }, [activeCourseId])

  if (!activeCourseId) return <Navigate to="/" replace />
  if (isLoading) return <Spinner label="Loading members..." />

  if (members.length === 0) {
    return <EmptyState icon={<ShieldCheck className="h-5 w-5" />} title="No members found" />
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-gray-100 bg-gray-50/60 text-xs uppercase tracking-wide text-gray-500">
            <th className="px-4 py-3 font-medium">Member</th>
            <th className="px-4 py-3 font-medium">Role</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {members.map((m) => (
            <tr key={m.id} className="hover:bg-gray-50/60">
              <td className="px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {m.user ? initials(m.user.fullName) : '?'}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{m.user?.fullName}</p>
                    <p className="text-xs text-gray-400">{m.user?.email}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <Badge tone={roleTone[m.role]} className="gap-1">
                  {m.role === 'ADMIN' && <ShieldCheck className="h-3 w-3" />}
                  {m.role === 'MODERATOR' && <Star className="h-3 w-3" />}
                  {m.role}
                </Badge>
              </td>
              <td className="px-4 py-3 text-gray-500">{formatDate(m.createdAt)}</td>
              <td className="px-4 py-3 text-right">
                <button className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600" title="Remove member">
                  <UserMinus className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
