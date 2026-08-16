import type { Request, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../utils/prisma'
import { AppError } from '../utils/AppError'
import { asyncHandler } from '../utils/asyncHandler'

const createCategorySchema = z.object({
  parentId: z.string().uuid().nullable().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
})

interface FlatCategory {
  id: string
  courseId: string
  parentId: string | null
  name: string
  description: string | null
  createdAt: Date
  filesCount: number
}

type TreeCategory = FlatCategory & { children: TreeCategory[] }

function buildTree(flat: FlatCategory[]): TreeCategory[] {
  const byId = new Map<string, TreeCategory>(flat.map((c) => [c.id, { ...c, children: [] }]))
  const roots: TreeCategory[] = []

  for (const cat of byId.values()) {
    if (cat.parentId && byId.has(cat.parentId)) {
      byId.get(cat.parentId)!.children.push(cat)
    } else {
      roots.push(cat)
    }
  }
  return roots
}

async function loadFlatCategories(courseId: string): Promise<FlatCategory[]> {
  const categories = await prisma.category.findMany({
    where: { courseId },
    include: { _count: { select: { files: true } } },
    orderBy: { name: 'asc' },
  })
  return categories.map((c: (typeof categories)[number]) => ({
    id: c.id,
    courseId: c.courseId,
    parentId: c.parentId,
    name: c.name,
    description: c.description,
    createdAt: c.createdAt,
    filesCount: c._count.files,
  }))
}

export const getTree = asyncHandler(async (req: Request, res: Response) => {
  const flat = await loadFlatCategories(req.params.courseId)
  res.json(buildTree(flat))
})

export const getFlatList = asyncHandler(async (req: Request, res: Response) => {
  const flat = await loadFlatCategories(req.params.courseId)
  res.json(flat)
})

export const getCategoryById = asyncHandler(async (req: Request, res: Response) => {
  const category = await prisma.category.findUnique({ where: { id: req.params.categoryId } })
  if (!category) throw new AppError('Category not found.', 404)
  res.json(category)
})

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const parsed = createCategorySchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)

  if (parsed.data.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: parsed.data.parentId } })
    if (!parent || parent.courseId !== req.params.courseId) {
      throw new AppError('Parent category not found in this course.', 400)
    }
  }

  const category = await prisma.category.create({
    data: {
      courseId: req.params.courseId,
      parentId: parsed.data.parentId ?? null,
      name: parsed.data.name,
      description: parsed.data.description,
    },
  })
  res.status(201).json(category)
})

const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  parentId: z.string().uuid().nullable().optional(),
})

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
  const parsed = updateCategorySchema.safeParse(req.body)
  if (!parsed.success) throw new AppError(parsed.error.errors[0].message, 400)

  if (parsed.data.parentId === req.params.categoryId) {
    throw new AppError('A category cannot be its own parent.', 400)
  }

  const category = await prisma.category.update({
    where: { id: req.params.categoryId },
    data: parsed.data,
  })
  res.json(category)
})

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  await prisma.category.delete({ where: { id: req.params.categoryId } })
  res.status(204).send()
})
