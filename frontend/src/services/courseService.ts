import { API_BASE_URL } from '../config/api'

export interface Course {
  id: number
  commission_slug: string
  title: string
  description: string
  image: string
  price: number
  instructor: string
  duration: string
  schedule: string
  modality: string
  category: string
  badges?: string[]
  created_at?: string
}

export interface EnrollmentData {
  course_id: number
  student_name: string
  student_email: string
  student_phone: string
}

export const CourseService = {
  getAll: async (commissionSlug?: string): Promise<Course[]> => {
    try {
      const qs = commissionSlug ? `?commission=${encodeURIComponent(commissionSlug)}` : ''
      const res = await fetch(`${API_BASE_URL}/api/courses${qs}`)
      if (res.ok) {
        const json = await res.json()
        if (Array.isArray(json.data)) return json.data
      }
      return []
    } catch {
      return []
    }
  },

  getByCommission: async (commissionSlug: string): Promise<Course[]> => {
    return CourseService.getAll(commissionSlug)
  },

  getById: async (id: number): Promise<Course | null> => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/courses/${id}`)
      if (res.ok) {
        const json = await res.json()
        return json.data || null
      }
      return null
    } catch {
      return null
    }
  },

  enroll: async (data: EnrollmentData) => {
    const res = await fetch(`${API_BASE_URL}/api/enrollments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || 'No se pudo completar la inscripción')
    }
    return true
  },
}
