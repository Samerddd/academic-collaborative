import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '../utils/prisma'
import { signToken } from '../utils/jwt'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is too short.'),
  email: z.string().email('Enter a valid email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

function toPublicUser(user: { id: string; email: string; fullName: string; avatarUrl: string | null; createdAt: Date }) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  }
}

export const register = asyncHandler(async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)
  const { fullName, email, password } = parsed.data

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new AppError('An account with this email already exists.', 409)

  const passwordHash = await bcrypt.hash(password, 10)
  const user = await prisma.user.create({ data: { fullName, email, passwordHash } })

  const token = signToken({ userId: user.id })
  res.status(201).json({ token, user: toPublicUser(user) })
})

export const login = asyncHandler(async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)
  const { email, password } = parsed.data

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user) throw new AppError('Invalid email or password.', 401)

  const valid = await bcrypt.compare(password, user.passwordHash)
  if (!valid) throw new AppError('Invalid email or password.', 401)

  const token = signToken({ userId: user.id })
  res.json({ token, user: toPublicUser(user) })
})

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: req.userId! } })
  res.json(toPublicUser(user))
})
