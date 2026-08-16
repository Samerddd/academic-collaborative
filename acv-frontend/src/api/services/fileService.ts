import apiClient from '../client'
import type {
  FileRecord,
  FileVersion,
  UploadFilePayload,
  UploadNewVersionPayload,
} from '@/types'

export interface GetFilesParams {
  categoryId?: string
  courseId?: string
  tagIds?: string[]
  search?: string
  type?: string
}

export const fileService = {
  async getFiles(params: GetFilesParams): Promise<FileRecord[]> {
    const { data } = await apiClient.get<FileRecord[]>('/files', {
      params: {
        ...params,
        tagIds: params.tagIds?.join(','),
      },
    })
    return data
  },

  async getFileById(fileId: string): Promise<FileRecord> {
    const { data } = await apiClient.get<FileRecord>(`/files/${fileId}`)
    return data
  },

  async getVersionHistory(fileId: string): Promise<FileVersion[]> {
    const { data } = await apiClient.get<FileVersion[]>(`/files/${fileId}/versions`)
    return data
  },

  /**
   * Upload a brand-new file (creates the File record + its V1 FileVersion).
   * Uses multipart/form-data via Multer on the backend.
   */
  async uploadFile(
    payload: UploadFilePayload,
    onProgress?: (percent: number) => void,
  ): Promise<FileRecord> {
    const form = new FormData()
    form.append('courseId', payload.courseId)
    form.append('categoryId', payload.categoryId)
    form.append('title', payload.title)
    form.append('type', payload.type)
    if (payload.description) form.append('description', payload.description)
    payload.tags.forEach((tag) => form.append('tags[]', tag))

    if (payload.type === 'LINK') {
      form.append('linkUrl', payload.linkUrl ?? '')
    } else {
      form.append('file', payload.file)
    }

    const { data } = await apiClient.post<FileRecord>('/files', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded * 100) / evt.total))
        }
      },
    })
    return data
  },

  /**
   * Upload a new version (V2, V3, ...) of an existing file, with a required changelog.
   */
  async uploadNewVersion(
    payload: UploadNewVersionPayload,
    onProgress?: (percent: number) => void,
  ): Promise<FileVersion> {
    const form = new FormData()
    form.append('file', payload.file)
    form.append('changelog', payload.changelog)

    const { data } = await apiClient.post<FileVersion>(
      `/files/${payload.fileId}/versions`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (onProgress && evt.total) {
            onProgress(Math.round((evt.loaded * 100) / evt.total))
          }
        },
      },
    )
    return data
  },

  async updateFileMeta(
    fileId: string,
    payload: Partial<{ title: string; description: string; categoryId: string; tags: string[] }>,
  ): Promise<FileRecord> {
    const { data } = await apiClient.patch<FileRecord>(`/files/${fileId}`, payload)
    return data
  },

  async deleteFile(fileId: string): Promise<void> {
    await apiClient.delete(`/files/${fileId}`)
  },

  /** Returns a blob download for a specific version (defaults to current) */
  async downloadVersion(fileId: string, versionId?: string): Promise<Blob> {
    const url = versionId ? `/files/${fileId}/versions/${versionId}/download` : `/files/${fileId}/download`
    const { data } = await apiClient.get<Blob>(url, { responseType: 'blob' })
    return data
  },
}
