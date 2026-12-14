export interface Commission {
  id: number
  slug: string
  name: string
  short_name: string
  description: string
  color: string
  icon: string
  leader_name: string
  leader_role: string
  leader_avatar?: string
  members_count: number
  active_projects_count: number
  created_at?: string
}

export interface CommissionPost {
  id: number
  commission_slug: string
  author_name: string
  author_role: string
  content: string
  tags: string[]
  likes_count: number
  created_at: string
}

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
  created_at?: string
}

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
  is_published: boolean
  views_count: number
  created_at?: string
}

export interface Project {
  id: number
  title: string
  description: string
  full_description?: string
  objectives?: string[]
  team_members?: string
  repository_url?: string
  demo_url?: string
  commission_slug: string
  stage: 'Ideación' | 'Desarrollo' | 'Pruebas' | 'Completado'
  progress_pct: number
  image_url: string
  leader: string
  tags: string[]
  created_at?: string
}

export interface ScientificPaper {
  id: number
  title: string
  abstract: string
  authors: string
  commission_slug: string
  category: string
  published_date: string
  doi?: string
  pdf_url?: string
  downloads_count: number
  created_at?: string
}

export interface Enrollment {
  id: number
  course_id: number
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

export interface NewsletterSubscriber {
  id: number
  email: string
  full_name: string
  interest_area: string
  created_at: string
}

export interface Milestone {
  id: number
  year: string
  date_str: string
  title: string
  description: string
  content?: string
  author?: string
  category: 'Evento' | 'Convenio' | 'Logro' | 'Expansión'
  impact_metric?: string
  image_url?: string
  created_at?: string
}

export interface AdminUser {
  email: string
  name: string
  role: 'superadmin' | 'coordinator'
  commission_slug?: string | null
}
