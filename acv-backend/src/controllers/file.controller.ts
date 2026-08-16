import type { Request, Response } from 'express'
import path from 'path'
import fs from 'fs'
import { z } from 'zod'
import { prisma } from '../utils/prisma'
import { Prisma } from '@prisma/client'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'
import { env } from '../config/env'

const FILE_INCLUDE = {
  createdBy: true,
  tags: { include: { tag: true } },
  versions: { orderBy: { versionNumber: 'desc' as const } },
}

function serializeFile(file: any) {
  const currentVersion = file.versions.find((v: any) => v.versionNumber === file.currentVersionNumber)
  return {
    id: file.id,
    courseId: file.courseId,
    categoryId: file.categoryId,
    type: file.type,
    title: file.title,
    description: file.description,
    metadata: file.metadata,
    currentVersionNumber: file.currentVersionNumber,
    createdById: file.createdById,
    createdBy: file.createdBy
      ? {
          id: file.createdBy.id,
          fullName: file.createdBy.fullName,
          email: file.createdBy.email,
          avatarUrl: file.createdBy.avatarUrl,
        }
      : undefined,
    tags: file.tags.map((ft: any) => ({ id: ft.tag.id, name: ft.tag.name, courseId: ft.tag.courseId })),
    currentVersion,
    versions: file.versions,
    createdAt: file.createdAt,
    updatedAt: file.updatedAt,
  }
}

async function resolveTags(courseId: string, names: string[]) {
  const tagIds: string[] = []
  for (const rawName of names) {
    const name = rawName.trim()
    if (!name) continue
    const tag = await prisma.tag.upsert({
      where: { courseId_name: { courseId, name } },
      update: {},
      create: { courseId, name },
    })
    tagIds.push(tag.id)
  }
  return tagIds
}

const uploadFileSchema = z.object({
  courseId: z.string().uuid(),
  categoryId: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().optional(),
  type: z.enum(['PDF', 'CODE', 'MEDIA', 'LINK', 'OTHER']),
  linkUrl: z.string().url().optional(),
})

export const getFiles = asyncHandler(async (req: Request, res: Response) => {
  const { courseId, categoryId, search, type } = req.query as Record<string, string | undefined>
  if (!courseId) throw new AppError('courseId is required.', 400)

  const files = await prisma.file.findMany({
    where: {
      courseId,
      ...(categoryId ? { categoryId } : {}),
      ...(type ? { type: type as any } : {}),
      ...(search
        ? { title: { contains: search, mode: 'insensitive' } }
        : {}),
    },
    include: FILE_INCLUDE,
    orderBy: { updatedAt: 'desc' },
  })

  res.json(files.map(serializeFile))
})

export const getFileById = asyncHandler(async (req: Request, res: Response) => {
  const file = await prisma.file.findUnique({ where: { id: req.params.fileId }, include: FILE_INCLUDE })
  if (!file) throw new AppError('File not found.', 404)
  res.json(serializeFile(file))
})

export const getVersionHistory = asyncHandler(async (req: Request, res: Response) => {
  const versions = await prisma.fileVersion.findMany({
    where: { fileId: req.params.fileId },
    include: { uploadedBy: true },
    orderBy: { versionNumber: 'desc' },
  })
  res.json(
    versions.map((v: (typeof versions)[number]) => ({
      id: v.id,
      fileId: v.fileId,
      versionNumber: v.versionNumber,
      changelog: v.changelog,
      storagePath: v.storagePath,
      originalName: v.originalName,
      sizeBytes: v.sizeBytes,
      mimeType: v.mimeType,
      uploadedById: v.uploadedById,
      uploadedBy: {
        id: v.uploadedBy.id,
        fullName: v.uploadedBy.fullName,
        email: v.uploadedBy.email,
      },
      createdAt: v.createdAt,
    })),
  )
})

export const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, string>
  const parsed = uploadFileSchema.safeParse(body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)
  const { courseId, categoryId, title, description, type, linkUrl } = parsed.data

  const category = await prisma.category.findUnique({ where: { id: categoryId } })
  if (!category || category.courseId !== courseId) throw new AppError('Category not found in this course.', 400)

  const rawTags = body['tags[]'] ?? body.tags
  const tagNames = Array.isArray(rawTags) ? rawTags : rawTags ? [rawTags] : []

  let storagePath = ''
  let originalName = title
  let sizeBytes = 0
  let mimeType = 'application/octet-stream'
  let metadata: Prisma.InputJsonValue = {}

  if (type === 'LINK') {
    if (!linkUrl) throw new AppError('linkUrl is required for link-type files.', 400)
    metadata = { url: linkUrl }
  } else {
    const file = req.file
    if (!file) throw new AppError('No file was uploaded.', 400)
    storagePath = path.relative(process.cwd(), file.path).replace(/\\/g, '/')
    originalName = file.originalname
    sizeBytes = file.size
    mimeType = file.mimetype
  }

  const created = await prisma.file.create({
    data: {
      courseId,
      categoryId,
      type,
      title,
      description,
      metadata,
      currentVersionNumber: 1,
      createdById: req.userId!,
      tags: { create: (await resolveTags(courseId, tagNames)).map((tagId) => ({ tagId })) },
      ...(type !== 'LINK'
        ? {
            versions: {
              create: {
                versionNumber: 1,
                changelog: 'Initial upload.',
                storagePath,
                originalName,
                sizeBytes,
                mimeType,
                uploadedById: req.userId!,
              },
            },
          }
        : {}),
    },
    include: FILE_INCLUDE,
  })

  res.status(201).json(serializeFile(created))
})

const uploadVersionSchema = z.object({
  changelog: z.string().min(1, 'A changelog is required.'),
})

export const uploadNewVersion = asyncHandler(async (req: Request, res: Response) => {
  const parsed = uploadVersionSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)

  const file = await prisma.file.findUnique({ where: { id: req.params.fileId } })
  if (!file) throw new AppError('File not found.', 404)
  if (file.type === 'LINK') throw new AppError('Link files do not support versioning.', 400)

  const uploaded = req.file
  if (!uploaded) throw new AppError('No file was uploaded.', 400)

  const nextVersion = file.currentVersionNumber + 1
  const storagePath = path.relative(process.cwd(), uploaded.path).replace(/\\/g, '/')

  const [version] = await prisma.$transaction([
    prisma.fileVersion.create({
      data: {
        fileId: file.id,
        versionNumber: nextVersion,
        changelog: parsed.data.changelog,
        storagePath,
        originalName: uploaded.originalname,
        sizeBytes: uploaded.size,
        mimeType: uploaded.mimetype,
        uploadedById: req.userId!,
      },
      include: { uploadedBy: true },
    }),
    prisma.file.update({ where: { id: file.id }, data: { currentVersionNumber: nextVersion } }),
  ])

  res.status(201).json({
    id: version.id,
    fileId: version.fileId,
    versionNumber: version.versionNumber,
    changelog: version.changelog,
    storagePath: version.storagePath,
    originalName: version.originalName,
    sizeBytes: version.sizeBytes,
    mimeType: version.mimeType,
    uploadedById: version.uploadedById,
    uploadedBy: { id: version.uploadedBy.id, fullName: version.uploadedBy.fullName, email: version.uploadedBy.email },
    createdAt: version.createdAt,
  })
})

const updateFileSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  tags: z.array(z.string()).optional(),
})

export const updateFile = asyncHandler(async (req: Request, res: Response) => {
  const parsed = updateFileSchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)
  const { tags, ...rest } = parsed.data

  const file = await prisma.file.findUnique({ where: { id: req.params.fileId } })
  if (!file) throw new AppError('File not found.', 404)

  if (tags) {
    const tagIds = await resolveTags(file.courseId, tags)
    await prisma.fileTag.deleteMany({ where: { fileId: file.id } })
    await prisma.fileTag.createMany({ data: tagIds.map((tagId) => ({ fileId: file.id, tagId })) })
  }

  const updated = await prisma.file.update({ where: { id: file.id }, data: rest, include: FILE_INCLUDE })
  res.json(serializeFile(updated))
})

export const deleteFile = asyncHandler(async (req: Request, res: Response) => {
  const file = await prisma.file.findUnique({ where: { id: req.params.fileId }, include: { versions: true } })
  if (!file) throw new AppError('File not found.', 404)

  for (const v of file.versions) {
    const abs = path.join(process.cwd(), v.storagePath)
    fs.promises.unlink(abs).catch(() => undefined)
  }

  await prisma.file.delete({ where: { id: file.id } })
  res.status(204).send()
})

async function streamVersion(res: Response, versionStoragePath: string, originalName: string) {
  const abs = path.join(process.cwd(), versionStoragePath)
  if (!fs.existsSync(abs)) throw new AppError('File is missing from disk.', 404)
  res.download(abs, originalName)
}

export const downloadCurrentVersion = asyncHandler(async (req: Request, res: Response) => {
  const file = await prisma.file.findUnique({
    where: { id: req.params.fileId },
    include: { versions: true },
  })
  if (!file) throw new AppError('File not found.', 404)
  const current = file.versions.find((v: (typeof file.versions)[number]) => v.versionNumber === file.currentVersionNumber)
  if (!current) throw new AppError('Current version not found.', 404)
  await streamVersion(res, current.storagePath, current.originalName)
})

export const downloadSpecificVersion = asyncHandler(async (req: Request, res: Response) => {
  const version = await prisma.fileVersion.findUnique({ where: { id: req.params.versionId } })
  if (!version || version.fileId !== req.params.fileId) throw new AppError('Version not found.', 404)
  await streamVersion(res, version.storagePath, version.originalName)
})
