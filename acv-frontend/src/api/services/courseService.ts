import apiClient from '../client'
import type { Course, CreateCoursePayload, JoinCoursePayload, Membership } from '@/types'

export const courseService = {
  /** Get all courses the current user is a member of */
  async getMyCourses(): Promise<Course[]> {
    const { data } = await apiClient.get<Course[]>('/courses')
    return data
  },

  async getCourseById(courseId: string): Promise<Course> {
    const { data } = await apiClient.get<Course>(`/courses/${courseId}`)
    return data
  },

  async createCourse(payload: CreateCoursePayload): Promise<Course> {
    const { data } = await apiClient.post<Course>('/courses', payload)
    return data
  },

  async joinCourse(payload: JoinCoursePayload): Promise<Course> {
    const { data } = await apiClient.post<Course>('/courses/join', payload)
    return data
  },

  async updateCourse(courseId: string, payload: Partial<CreateCoursePayload>): Promise<Course> {
    const { data } = await apiClient.patch<Course>(`/courses/${courseId}`, payload)
    return data
  },

  async deleteCourse(courseId: string): Promise<void> {
    await apiClient.delete(`/courses/${courseId}`)
  },

  async getMembers(courseId: string): Promise<Membership[]> {
    const { data } = await apiClient.get<Membership[]>(`/courses/${courseId}/members`)
    return data
  },

  async updateMemberRole(courseId: string, membershipId: string, role: string): Promise<Membership> {
    const { data } = await apiClient.patch<Membership>(
      `/courses/${courseId}/members/${membershipId}`,
      { role },
    )
    return data
  },

  async removeMember(courseId: string, membershipId: string): Promise<void> {
    await apiClient.delete(`/courses/${courseId}/members/${membershipId}`)
  },

  async leaveCourse(courseId: string): Promise<void> {
    await apiClient.post(`/courses/${courseId}/leave`)
  },
}
