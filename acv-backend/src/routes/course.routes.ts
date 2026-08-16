import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import { requireCourseRole } from '../middleware/requireCourseRole'
import {
  getMyCourses,
  getCourseById,
  createCourse,
  joinCourse,
  updateCourse,
  deleteCourse,
  getMembers,
  updateMemberRole,
  removeMember,
  leaveCourse,
} from '../controllers/course.controller'
import { categoryRouter } from './category.routes'

export const courseRouter = Router()
courseRouter.use(requireAuth)

courseRouter.get('/', getMyCourses)
courseRouter.post('/', createCourse)
courseRouter.post('/join', joinCourse)

courseRouter.get('/:courseId', requireCourseRole('MEMBER'), getCourseById)
courseRouter.patch('/:courseId', requireCourseRole('ADMIN'), updateCourse)
courseRouter.delete('/:courseId', requireCourseRole('ADMIN'), deleteCourse)

courseRouter.get('/:courseId/members', requireCourseRole('MEMBER'), getMembers)
courseRouter.patch('/:courseId/members/:membershipId', requireCourseRole('ADMIN'), updateMemberRole)
courseRouter.delete('/:courseId/members/:membershipId', requireCourseRole('ADMIN'), removeMember)
courseRouter.post('/:courseId/leave', requireCourseRole('MEMBER'), leaveCourse)

// Nested category routes: /courses/:courseId/categories...
courseRouter.use('/:courseId/categories', requireCourseRole('MEMBER'), categoryRouter)
