import { Router } from 'express'
import { getTree, getFlatList, createCategory } from '../controllers/category.controller'

// Mounted at /courses/:courseId/categories (mergeParams to access :courseId)
export const categoryRouter = Router({ mergeParams: true })

categoryRouter.get('/tree', getTree)
categoryRouter.get('/', getFlatList)
categoryRouter.post('/', createCategory)
