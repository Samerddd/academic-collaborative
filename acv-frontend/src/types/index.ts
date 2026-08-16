// ==========================================================================
// Domain types — mirror the Prisma schema 1:1 so API responses map cleanly
// ==========================================================================

export type Role = 'ADMIN' | 'MODERATOR' | 'MEMBER'

export type FileType = 'PDF' | 'CODE' | 'MEDIA' | 'LINK' | 'OTHER'

export interface User {
  id: string
  email: string
  fullName: string
  avatarUrl?: string | null
  createdAt: string
}

export interface Course {
  id: string
  code: string
  title: string
  description?: string | null
  createdAt: string
  updatedAt: string
  membersCount?: number
  myRole?: Role
}

export interface Membership {
  id: string
  userId: string
  courseId: string
  role: Role
  user?: User
  createdAt: string
}

export interface Category {
  id: string
  courseId: string
  parentId: string | null
  name: string
  description?: string | null
  createdAt: string
  children?: Category[]
  filesCount?: number
}

export interface Tag {
  id: string
  name: string
  courseId: string
}

// Polymorphic JSONB metadata — narrowed by `type`
export interface PdfMetadata {
  pageCount?: number
}
export interface CodeMetadata {
  language?: string
  lineCount?: number
}
export interface MediaMetadata {
  durationSeconds?: number
  width?: number
  height?: number
}
export interface LinkMetadata {
  url: string
  faviconUrl?: string
}

export type FileMetadata = PdfMetadata & CodeMetadata & MediaMetadata & Partial<LinkMetadata>

export interface FileVersion {
  id: string
  fileId: string
  versionNumber: number
  changelog: string
  storagePath: string
  originalName: string
  sizeBytes: number
  mimeType: string
  uploadedById: string
  uploadedBy?: User
  createdAt: string
}

export interface FileRecord {
  id: string
  courseId: string
  categoryId: string
  type: FileType
  title: string
  description?: string | null
  metadata?: FileMetadata
  currentVersionNumber: number
  createdById: string
  createdBy?: User
  tags: Tag[]
  versions?: FileVersion[]
  currentVersion?: FileVersion
  createdAt: string
  updatedAt: string
}

// ==========================================================================
// Request DTOs
// ==========================================================================

export interface CreateCoursePayload {
  code: string
  title: string
  description?: string
}

export interface JoinCoursePayload {
  code: string
}

export interface CreateCategoryPayload {
  courseId: string
  parentId: string | null
  name: string
  description?: string
}

export interface UploadFilePayload {
  file: File
  courseId: string
  categoryId: string
  title: string
  description?: string
  type: FileType
  tags: string[]
  linkUrl?: string // used when type === 'LINK' (no binary file)
}

export interface UploadNewVersionPayload {
  fileId: string
  file: File
  changelog: string
}

export interface AuthResponse {
  token: string
  user: User
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  fullName: string
}
