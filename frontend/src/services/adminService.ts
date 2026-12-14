import { API_BASE_URL } from '../config/api'
import { Commission } from './commissionService'
import { Course } from './courseService'
import { Project } from './projectService'
import { RecordedClass } from './recordedClassService'
import { ScientificPaper } from './scientificPaperService'
import { Milestone } from './milestoneService'

export interface AdminUser {
  email: string
  name: string
  role: 'superadmin' | 'coordinator'
  commission_slug?: string | null
}

export interface AdminStats {
  commissions: number
  courses: number
  recorded_classes: number
  published_classes: number
  total_views: number
  projects: number
  papers: number
  enrollments: number
  pending_enrollments: number
  subscribers: number
}

export interface AdminEnrollment {
  id: number
  course_id: number
  course_title: string
  commission_slug: string
  student_name: string
  student_email: string
  student_phone: string
  status: 'pending' | 'confirmed' | 'paid'
  has_class_access?: boolean
  created_at: string
}

export interface CommunityMember {
  id: number
  full_name: string
  email: string
  role_label: string
  commission_slug?: string | null
  can_watch_classes: boolean
  created_at: string
}

export interface NewsletterSubscriber {
  id: number
  email: string
  full_name: string
  interest_area: string
  created_at: string
}

const TOKEN_KEY = 'ciencialink_admin_token'
const USER_KEY = 'ciencialink_admin_user'

const getHeaders = (extra?: Record<string, string>): Record<string, string> => {
  const token = localStorage.getItem(TOKEN_KEY)
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  }
}

const handleResponse = async <T>(res: Response): Promise<T> => {
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401) {
      AdminService.logout()
    }
    throw new Error(json.error || `Error HTTP ${res.status}`)
  }
  return json
}

export const AdminService = {
  getToken: () => localStorage.getItem(TOKEN_KEY),

  getStoredUser: (): AdminUser | null => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  },

  async login(email: string, password: string): Promise<{ token: string; user: AdminUser }> {
    const res = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await handleResponse<{ token: string; user: AdminUser }>(res)
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    return data
  },

  async me(): Promise<AdminUser> {
    const res = await fetch(`${API_BASE_URL}/api/admin/me`, { headers: getHeaders() })
    const data = await handleResponse<{ user: AdminUser }>(res)
    localStorage.setItem(USER_KEY, JSON.stringify(data.user))
    return data.user
  },

  async getStats(): Promise<AdminStats> {
    const res = await fetch(`${API_BASE_URL}/api/admin/stats`, { headers: getHeaders() })
    const json = await handleResponse<{ data: AdminStats }>(res)
    return json.data
  },

  // ---- Clases Grabadas ----
  async getRecordedClasses(filters?: { commissionSlug?: string; courseId?: number }): Promise<RecordedClass[]> {
    const params = new URLSearchParams()
    if (filters?.commissionSlug) params.set('commission', filters.commissionSlug)
    if (filters?.courseId) params.set('courseId', String(filters.courseId))
    const qs = params.toString() ? `?${params.toString()}` : ''
    const res = await fetch(`${API_BASE_URL}/api/admin/recorded-classes${qs}`, {
      headers: getHeaders(),
    })
    const json = await handleResponse<{ data: RecordedClass[] }>(res)
    return json.data
  },

  async createRecordedClass(payload: Omit<RecordedClass, 'id' | 'views_count' | 'created_at'>): Promise<RecordedClass> {
    const res = await fetch(`${API_BASE_URL}/api/admin/recorded-classes`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: RecordedClass }>(res)
    return json.data
  },

  async updateRecordedClass(id: number, payload: Partial<RecordedClass>): Promise<RecordedClass> {
    const res = await fetch(`${API_BASE_URL}/api/admin/recorded-classes/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: RecordedClass }>(res)
    return json.data
  },

  async deleteRecordedClass(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/recorded-classes/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  async uploadVideoFile(file: File): Promise<{ url: string; filename: string; size: number }> {
    const token = localStorage.getItem(TOKEN_KEY)
    const res = await fetch(`${API_BASE_URL}/api/admin/upload-video`, {
      method: 'POST',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-File-Name': encodeURIComponent(file.name),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: file,
    })
    return handleResponse<{ url: string; filename: string; size: number }>(res)
  },

  // ---- Cursos ----
  async createCourse(payload: Omit<Course, 'id' | 'created_at'>): Promise<Course> {
    const res = await fetch(`${API_BASE_URL}/api/admin/courses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Course }>(res)
    return json.data
  },

  async updateCourse(id: number, payload: Partial<Course>): Promise<Course> {
    const res = await fetch(`${API_BASE_URL}/api/admin/courses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Course }>(res)
    return json.data
  },

  async deleteCourse(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/courses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  // ---- Comisiones ----
  async updateCommission(slug: string, payload: Partial<Commission>): Promise<Commission> {
    const res = await fetch(`${API_BASE_URL}/api/admin/commissions/${slug}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Commission }>(res)
    return json.data
  },

  // ---- Proyectos ----
  async createProject(payload: Omit<Project, 'id'>): Promise<Project> {
    const res = await fetch(`${API_BASE_URL}/api/admin/projects`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Project }>(res)
    return json.data
  },

  async updateProject(id: number, payload: Partial<Project>): Promise<Project> {
    const res = await fetch(`${API_BASE_URL}/api/admin/projects/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Project }>(res)
    return json.data
  },

  async deleteProject(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/projects/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  // ---- Papers ----
  async createPaper(payload: Omit<ScientificPaper, 'id' | 'downloads_count'>): Promise<ScientificPaper> {
    const res = await fetch(`${API_BASE_URL}/api/admin/papers`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: ScientificPaper }>(res)
    return json.data
  },

  async updatePaper(id: number, payload: Partial<ScientificPaper>): Promise<ScientificPaper> {
    const res = await fetch(`${API_BASE_URL}/api/admin/papers/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: ScientificPaper }>(res)
    return json.data
  },

  async deletePaper(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/papers/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  // ---- Memorias Institucionales / Blog ----
  async createMilestone(payload: Omit<Milestone, 'id' | 'created_at'>): Promise<Milestone> {
    const res = await fetch(`${API_BASE_URL}/api/admin/milestones`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Milestone }>(res)
    return json.data
  },

  async updateMilestone(id: number, payload: Partial<Milestone>): Promise<Milestone> {
    const res = await fetch(`${API_BASE_URL}/api/admin/milestones/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: Milestone }>(res)
    return json.data
  },

  async deleteMilestone(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/milestones/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  // ---- Inscripciones & Newsletter ----
  async getEnrollments(): Promise<AdminEnrollment[]> {
    const res = await fetch(`${API_BASE_URL}/api/admin/enrollments`, { headers: getHeaders() })
    const json = await handleResponse<{ data: AdminEnrollment[] }>(res)
    return json.data
  },

  async updateEnrollmentStatus(id: number, status: 'pending' | 'confirmed' | 'paid'): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/enrollments/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    })
    await handleResponse(res)
  },

  async updateEnrollmentAccess(id: number, has_class_access: boolean): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/enrollments/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ has_class_access }),
    })
    await handleResponse(res)
  },

  // ---- Miembros de Comunidad & Encargados (Banderas de Acceso) ----
  async getMembers(): Promise<CommunityMember[]> {
    const res = await fetch(`${API_BASE_URL}/api/admin/members`, { headers: getHeaders() })
    const json = await handleResponse<{ data: CommunityMember[] }>(res)
    return json.data
  },

  async createMember(payload: Omit<CommunityMember, 'id' | 'created_at'>): Promise<CommunityMember> {
    const res = await fetch(`${API_BASE_URL}/api/admin/members`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: CommunityMember }>(res)
    return json.data
  },

  async updateMember(
    id: number,
    payload: Partial<Omit<CommunityMember, 'id' | 'created_at'>>
  ): Promise<CommunityMember> {
    const res = await fetch(`${API_BASE_URL}/api/admin/members/${id}`, {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify(payload),
    })
    const json = await handleResponse<{ data: CommunityMember }>(res)
    return json.data
  },

  async deleteMember(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/members/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  async deleteEnrollment(id: number): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/api/admin/enrollments/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    })
    await handleResponse(res)
  },

  async getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    const res = await fetch(`${API_BASE_URL}/api/admin/newsletter`, { headers: getHeaders() })
    const json = await handleResponse<{ data: NewsletterSubscriber[] }>(res)
    return json.data
  },
}
