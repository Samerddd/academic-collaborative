import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import path from 'path'
import { env } from './config/env'
import { authRouter } from './routes/auth.routes'
import { courseRouter } from './routes/course.routes'
import { categoryStandaloneRouter } from './routes/categoryStandalone.routes'
import { fileRouter } from './routes/file.routes'
import { errorHandler, notFoundHandler } from './middleware/errorHandler'

export const app = express()

app.use(
  helmet({
    // Allow the frontend (different origin) to load uploaded files/images
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
)
app.use(cors({ origin: env.clientOrigin, credentials: true }))
app.use(express.json({ limit: '2mb' }))
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files statically, e.g. GET /uploads/<courseId>/<file>.pdf
app.use('/uploads', express.static(path.join(process.cwd(), env.uploadDir)))

app.get('/health', (_req, res) => res.json({ status: 'ok' }))

app.use('/api/auth', authRouter)
app.use('/api/courses', courseRouter)
app.use('/api/categories', categoryStandaloneRouter)
app.use('/api/files', fileRouter)

app.use(notFoundHandler)
app.use(errorHandler)
