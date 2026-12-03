import { API_BASE_URL } from '../config/api'

export type VideoSource = 'youtube' | 'vimeo' | 'drive' | 'upload' | 'external'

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
  is_published: boolean
  views_count: number
  created_at?: string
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
  async getAll(filters?: { commissionSlug?: string; courseId?: number }): Promise<RecordedClass[]> {
    try {
      const params = new URLSearchParams()
      if (filters?.commissionSlug) params.set('commission', filters.commissionSlug)
      if (filters?.courseId) params.set('courseId', String(filters.courseId))
      const qs = params.toString() ? `?${params.toString()}` : ''
      const res = await fetch(`${API_BASE_URL}/api/recorded-classes${qs}`)
      if (res.ok) {
        const json = await res.json()
        if (Array.isArray(json.data)) return json.data
      }
      return []
    } catch {
      return []
    }
  },

  async registerView(id: number): Promise<number | null> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/recorded-classes/${id}/view`, {
        method: 'POST',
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
