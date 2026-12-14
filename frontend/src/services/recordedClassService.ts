import { API_BASE_URL } from '../config/api'

export type VideoSource = 'youtube' | 'vimeo' | 'drive' | 'upload' | 'external'
export type ClassAccessLevel = 'public' | 'members' | 'paid'

export interface RecordedClass {
  id: number
  commission_slug: string
  course_id: number
  title: string
  description: string
  module_name: string
  class_number: number
  video_url: string
  video_source: VideoSource
  thumbnail_url?: string
  duration: string
  instructor: string
  resources_url?: string
  recorded_date: string
  access_level?: ClassAccessLevel
  has_access?: boolean
  locked?: boolean
  is_published: boolean
  views_count: number
  created_at?: string
}

export interface ViewerInfo {
  authenticated: boolean
  email?: string
  name?: string
  role_type: 'guest' | 'admin' | 'coordinator' | 'member' | 'student'
  role_label?: string
  commission_slug?: string | null
  can_watch_all: boolean
  can_watch_members: boolean
  paid_course_ids: number[]
}

const ADMIN_TOKEN_KEY = 'ciencialink_admin_token'
const VIEWER_TOKEN_KEY = 'ciencialink_viewer_token'

const getAuthHeaders = (): Record<string, string> => {
  const headers: Record<string, string> = {}
  const adminToken = localStorage.getItem(ADMIN_TOKEN_KEY)
  const viewerToken = localStorage.getItem(VIEWER_TOKEN_KEY)
  if (adminToken) headers.Authorization = `Bearer ${adminToken}`
  if (viewerToken) headers['X-Viewer-Token'] = viewerToken
  return headers
}

export interface VideoEmbedInfo {
  type: 'iframe' | 'video'
  src: string
  thumbnail?: string
}

export const resolveVideoEmbed = (videoUrl: string): VideoEmbedInfo => {
  const trimmed = (videoUrl || '').trim()

  // YouTube
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  )
  if (ytMatch?.[1]) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      thumbnail: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
    }
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vimeoMatch?.[1]) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    }
  }

  // Google Drive
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (driveMatch?.[1]) {
    return {
      type: 'iframe',
      src: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
    }
  }

  // Subido al backend (/uploads/...)
  if (trimmed.startsWith('/uploads/')) {
    return {
      type: 'video',
      src: `${API_BASE_URL}${trimmed}`,
    }
  }

  // Video directo (.mp4, .webm, etc.)
  if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(trimmed)) {
    return {
      type: 'video',
      src: trimmed,
    }
  }

  // Fallback iframe para otros proveedores embebibles
  return {
    type: 'iframe',
    src: trimmed,
  }
}

export const RecordedClassService = {
  async getCatalog(filters?: {
    commissionSlug?: string
    courseId?: number
  }): Promise<{ classes: RecordedClass[]; viewer: ViewerInfo }> {
    const defaultViewer: ViewerInfo = {
      authenticated: false,
      role_type: 'guest',
      can_watch_all: false,
      can_watch_members: false,
      paid_course_ids: [],
    }
    try {
      const params = new URLSearchParams()
      if (filters?.commissionSlug) params.set('commission', filters.commissionSlug)
      if (filters?.courseId) params.set('courseId', String(filters.courseId))
      const qs = params.toString() ? `?${params.toString()}` : ''
      const res = await fetch(`${API_BASE_URL}/api/recorded-classes${qs}`, {
        headers: getAuthHeaders(),
      })
      if (res.ok) {
        const json = await res.json()
        return {
          classes: Array.isArray(json.data) ? json.data : [],
          viewer: json.viewer || defaultViewer,
        }
      }
      return { classes: [], viewer: defaultViewer }
    } catch {
      return { classes: [], viewer: defaultViewer }
    }
  },

  async getAll(filters?: { commissionSlug?: string; courseId?: number }): Promise<RecordedClass[]> {
    const res = await this.getCatalog(filters)
    return res.classes
  },

  async verifyViewerAccess(email: string): Promise<ViewerInfo> {
    const res = await fetch(`${API_BASE_URL}/api/access/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.trim() }),
    })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) {
      throw new Error(json.error || 'No se pudo validar tu acceso.')
    }
    if (json.token) {
      localStorage.setItem(VIEWER_TOKEN_KEY, json.token)
    }
    return json.viewer
  },

  logoutViewer(): void {
    localStorage.removeItem(VIEWER_TOKEN_KEY)
  },

  hasViewerToken(): boolean {
    return Boolean(localStorage.getItem(VIEWER_TOKEN_KEY))
  },

  async registerView(id: number): Promise<number | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/recorded-classes/${id}/view`, {
        method: 'POST',
        headers: getAuthHeaders(),
      })
      if (res.ok) {
        const json = await res.json()
        return json.views_count
      }
      return null
    } catch {
      return null
    }
  },
}
