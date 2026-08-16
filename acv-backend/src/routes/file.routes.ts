import { Router } from 'express'
import { requireAuth } from '../middleware/auth'
import { upload } from '../middleware/upload'
import {
  getFiles,
  getFileById,
  getVersionHistory,
  uploadFile,
  uploadNewVersion,
  updateFile,
  deleteFile,
  downloadCurrentVersion,
  downloadSpecificVersion,
} from '../controllers/file.controller'

export const fileRouter = Router()
fileRouter.use(requireAuth)

fileRouter.get('/', getFiles)
fileRouter.post('/', upload.single('file'), uploadFile)

fileRouter.get('/:fileId', getFileById)
fileRouter.patch('/:fileId', updateFile)
fileRouter.delete('/:fileId', deleteFile)

fileRouter.get('/:fileId/versions', getVersionHistory)
fileRouter.post('/:fileId/versions', upload.single('file'), uploadNewVersion)

fileRouter.get('/:fileId/download', downloadCurrentVersion)
fileRouter.get('/:fileId/versions/:versionId/download', downloadSpecificVersion)
