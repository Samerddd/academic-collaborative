import { create } from 'zustand'
import type { Course, User } from '@/types'

interface AppState {
  // Auth
  user: User | null
  isAuthenticated: boolean
  setSession: (user: User, token: string) => void
  clearSession: () => void

  // Active workspace
  courses: Course[]
  activeCourseId: string | null
  activeCategoryId: string | null
  sidebarCollapsed: boolean

  setCourses: (courses: Course[]) => void
  setActiveCourse: (courseId: string | null) => void
  setActiveCategory: (categoryId: string | null) => void
  toggleSidebar: () => void
}

const storedUser = localStorage.getItem('acv_user')

export const useAppStore = create<AppState>((set) => ({
  user: storedUser ? (JSON.parse(storedUser) as User) : null,
  isAuthenticated: Boolean(localStorage.getItem('acv_token')),

  setSession: (user, token) => {
    localStorage.setItem('acv_token', token)
    localStorage.setItem('acv_user', JSON.stringify(user))
    set({ user, isAuthenticated: true })
  },

  clearSession: () => {
    localStorage.removeItem('acv_token')
    localStorage.removeItem('acv_user')
    set({ user: null, isAuthenticated: false, courses: [], activeCourseId: null })
  },

  courses: [],
  activeCourseId: null,
  activeCategoryId: null,
  sidebarCollapsed: false,

  setCourses: (courses) => set({ courses }),
  setActiveCourse: (courseId) => set({ activeCourseId: courseId, activeCategoryId: null }),
  setActiveCategory: (categoryId) => set({ activeCategoryId: categoryId }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}))
