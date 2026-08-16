import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../utils/prisma'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'

const createCourseSchema = z.object({
  code: z.string().min(2).max(32),
  title: z.string().min(2),
  description: z.string().optional(),
})

const joinCourseSchema = z.object({
  code: z.string().min(2),
})

export const getMyCourses = asyncHandler(async (req: Request, res: Response) => {
  const memberships = await prisma.membership.findMany({
    where: { userId: req.userId! },
    include: { course: { include: { _count: { select: { memberships: true } } } } },
    orderBy: { createdAt: 'desc' },
  })

  res.json(
    memberships.map((m: (typeof memberships)[number]) => ({
      id: m.course.id,
      code: m.course.code,
      title: m.course.title,
      description: m.course.description,
      createdAt: m.course.createdAt,
      updatedAt: m.course.updatedAt,
      membersCount: m.course._count.memberships,
      myRole: m.role,
    })),
  )
})

export const getCourseById = asyncHandler(async (req: Request, res: Response) => {
  const course = await prisma.course.findUnique({
    where: { id: req.params.courseId },
    include: { _count: { select: { memberships: true } } },
  })
  if (!course) throw new AppError('Course not found.', 404)

  const membership = await prisma.membership.findUnique({
    where: { userId_courseId: { userId: req.userId!, courseId: course.id } },
  })

  res.json({
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
    membersCount: course._count.memberships,
    myRole: membership?.role ?? null,
  })
})

export const createCourse = asyncHandler(async (req: Request, res: Response) => {
  const parsed = createCourseSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)
  const { code, title, description } = parsed.data

  const existing = await prisma.course.findUnique({ where: { code } })
  if (existing) throw new AppError('A course with this code already exists.', 409)

  const course = await prisma.course.create({
    data: {
      code,
      title,
      description,
      memberships: { create: { userId: req.userId!, role: 'ADMIN' } },
    },
  })

  res.status(201).json({ ...course, membersCount: 1, myRole: 'ADMIN' })
})

export const joinCourse = asyncHandler(async (req: Request, res: Response) => {
  const parsed = joinCourseSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)

  const course = await prisma.course.findUnique({
    where: { code: parsed.data.code },
    include: { _count: { select: { memberships: true } } },
  })
  if (!course) throw new AppError('No course found with that invite code.', 404)

  const existing = await prisma.membership.findUnique({
    where: { userId_courseId: { userId: req.userId!, courseId: course.id } },
  })
  if (existing) throw new AppError('You are already a member of this course.', 409)

  await prisma.membership.create({ data: { userId: req.userId!, courseId: course.id, role: 'MEMBER' } })

  res.status(201).json({
    id: course.id,
    code: course.code,
    title: course.title,
    description: course.description,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
    membersCount: course._count.memberships + 1,
    myRole: 'MEMBER',
  })
})

export const updateCourse = asyncHandler(async (req: Request, res: Response) => {
  const parsed = createCourseSchema.partial().safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)

  const course = await prisma.course.update({
    where: { id: req.params.courseId },
    data: parsed.data,
  })
  res.json(course)
})

export const deleteCourse = asyncHandler(async (req: Request, res: Response) => {
  await prisma.course.delete({ where: { id: req.params.courseId } })
  res.status(204).send()
})

export const getMembers = asyncHandler(async (req: Request, res: Response) => {
  const members = await prisma.membership.findMany({
    where: { courseId: req.params.courseId },
    include: { user: true },
    orderBy: { createdAt: 'asc' },
  })
  res.json(
    members.map((m: (typeof members)[number]) => ({
      id: m.id,
      userId: m.userId,
      courseId: m.courseId,
      role: m.role,
      createdAt: m.createdAt,
      user: {
        id: m.user.id,
        email: m.user.email,
        fullName: m.user.fullName,
        avatarUrl: m.user.avatarUrl,
        createdAt: m.user.createdAt,
      },
    })),
  )
})

export const updateMemberRole = asyncHandler(async (req: Request, res: Response) => {
  const roleSchema = z.object({ role: z.enum(['ADMIN', 'MODERATOR', 'MEMBER']) })
  const parsed = roleSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError('Invalid role.', 400)

  const membership = await prisma.membership.update({
    where: { id: req.params.membershipId },
    data: { role: parsed.data.role },
  })
  res.json(membership)
})

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await prisma.membership.delete({ where: { id: req.params.membershipId } })
  res.status(204).send()
})

export const leaveCourse = asyncHandler(async (req: Request, res: Response) => {
  await prisma.membership.delete({
    where: { userId_courseId: { userId: req.userId!, courseId: req.params.courseId } },
  })
  res.status(204).send()
})
