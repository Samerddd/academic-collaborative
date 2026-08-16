import type { NextFunction, Request, Response } from 'express'
import { verifyToken } from '../utils/jwt'
import { prisma } from '../utils/prisma'
import { AppError } from '../utils/AppError'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
      throw new AppError('Authentication required.', 401)
    }
    const token = header.slice('Bearer '.length)
    const payload = verifyToken(token)

    const user = await prisma.user.findUnique({ where: { id: payload.userId } })
    if (!user) throw new AppError('User no longer exists.', 401)

    req.userId = user.id
    next()
  } catch {
    next(new AppError('Invalid or expired session.', 401))
  }
}
