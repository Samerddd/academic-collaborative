import apiClient from '../client'
import type { Category, CreateCategoryPayload } from '@/types'

export const categoryService = {
  /** Fetch the full category tree for a course (nested children pre-built by backend) */
  async getTree(courseId: string): Promise<Category[]> {
    const { data } = await apiClient.get<Category[]>(`/courses/${courseId}/categories/tree`)
    return data
  },

  /** Fetch a flat list (useful for select dropdowns, breadcrumb building) */
  async getFlatList(courseId: string): Promise<Category[]> {
    const { data } = await apiClient.get<Category[]>(`/courses/${courseId}/categories`)
    return data
  },

  async getById(categoryId: string): Promise<Category> {
    const { data } = await apiClient.get<Category>(`/categories/${categoryId}`)
    return data
  },

  async create(payload: CreateCategoryPayload): Promise<Category> {
    const { data } = await apiClient.post<Category>(
      `/courses/${payload.courseId}/categories`,
      payload,
    )
    return data
  },

  async rename(categoryId: string, name: string): Promise<Category> {
    const { data } = await apiClient.patch<Category>(`/categories/${categoryId}`, { name })
    return data
  },

  async move(categoryId: string, newParentId: string | null): Promise<Category> {
    const { data } = await apiClient.patch<Category>(`/categories/${categoryId}`, {
      parentId: newParentId,
    })
    return data
  },

  async remove(categoryId: string): Promise<void> {
    await apiClient.delete(`/categories/${categoryId}`)
  },
}
