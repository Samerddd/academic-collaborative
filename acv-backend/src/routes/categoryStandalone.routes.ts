import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import { getCategoryById, updateCategory, deleteCategory } from '../controllers/category.controller'

// Standalone /categories/:categoryId routes (rename, move, delete) — not nested under a course
export const categoryStandaloneRouter = Router()
categoryStandaloneRouter.use(requireAuth)

categoryStandaloneRouter.get('/:categoryId', getCategoryById)
categoryStandaloneRouter.patch('/:categoryId', updateCategory)
categoryStandaloneRouter.delete('/:categoryId', deleteCategory)
