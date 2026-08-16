import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { randomUUID } from 'crypto'
import { env } from '../config/env'

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    const courseId = req.params.courseId || req.body.courseId || 'misc'
    const dir = path.join(process.cwd(), env.uploadDir, courseId)
    fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${randomUUID()}${ext}`)
  },
})

export const upload = multer({
  storage,
  limits: { fileSize: 200 * 1024 * 1024 }, // 200MB
})
