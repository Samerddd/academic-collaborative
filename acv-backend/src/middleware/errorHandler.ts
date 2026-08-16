import type { NextFunction, Request, Response } from 'express'
import { AppError } from '../utils/AppError'
import multer from 'multer'

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ message: 'Route not found.' })
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    return res.status(err.status).json({ message: err.message })
  }
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: `Upload error: ${err.message}` })
  }
  console.error(err)
  const message = err instanceof Error ? err.message : 'Unexpected server error.'
  res.status(500).json({ message })
}
