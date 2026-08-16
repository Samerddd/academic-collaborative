import type { NextFunction, Request, Response } from 'express'
import { prisma } from '../utils/prisma'
import { AppError } from '../utils/AppError'
import type { Role } from '@prisma/client'

const ROLE_RANK: Record<Role, number> = { MEMBER: 0, MODERATOR: 1, ADMIN: 2 }

/**
 * Ensures req.userId belongs to the course referenced by req.params.courseId
 * (or resolved via a resource lookup) with at least `minRole`.
 * Attaches req.membership for downstream handlers.
 */
export function requireCourseRole(minRole: Role = 'MEMBER') {
  return async (req: Request, _res: Response, next: NextFunction) => {
    try {
      const courseId = req.params.courseId
      if (!courseId) throw new AppError('Course context missing.', 400)

      const membership = await prisma.membership.findUnique({
        where: { userId_courseId: { userId: req.userId!, courseId } },
      })
      if (!membership) throw new AppError('You are not a member of this course.', 403)
      if (ROLE_RANK[membership.role] < ROLE_RANK[minRole]) {
        throw new AppError('You do not have permission to perform this action.', 403)
      }
      ;(req as Request & { membership?: typeof membership }).membership = membership
      next()
    } catch (err) {
      next(err)
    }
  }
}
