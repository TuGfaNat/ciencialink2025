import express, { Request, Response } from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'
import { store, detectVideoSource } from './store'
import {
  AuthenticatedRequest,
  authenticateAdmin,
  createAdminToken,
  createViewerToken,
  ensureCommissionScope,
  getOptionalAdminUser,
  getOptionalViewerEmail,
  requireAdmin,
} from './auth'
import { ClassAccessLevel, RecordedClass, ViewerInfo } from './types'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000
const FRONTEND_URL = process.env.FRONTEND_URL || '*'

// Directorio para videos subidos localmente
const UPLOADS_DIR = path.resolve(__dirname, '../uploads')
const VIDEOS_DIR = path.join(UPLOADS_DIR, 'videos')
if (!fs.existsSync(VIDEOS_DIR)) {
  fs.mkdirSync(VIDEOS_DIR, { recursive: true })
}

// Middlewares
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
)
app.use(
  cors({
    origin: FRONTEND_URL === '*' ? true : FRONTEND_URL.split(',').map((s) => s.trim()),
    credentials: true,
  })
)
app.use(express.json({ limit: '10mb' }))
app.use(morgan('dev'))

// Servir archivos subidos (con soporte nativo de HTTP Range para video)
app.use('/uploads', express.static(UPLOADS_DIR))

// ============================================================================
// HEALTH CHECK
// ============================================================================
app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    mode: store.getMode(),
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'CienciaLink Bolivia API',
  })
})

// ============================================================================
// ENDPOINTS PÚBLICOS
// ============================================================================

// 1. Comisiones
app.get('/api/commissions', async (_req: Request, res: Response) => {
  try {
    const data = await store.getCommissions()
    return res.json({ source: store.getMode(), data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 2. Muro interactivo por comisión
app.get('/api/commissions/:slug/wall', async (req: Request, res: Response) => {
  try {
    const data = await store.getWallPosts(req.params.slug)
    return res.json(data)
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.post('/api/commissions/:slug/wall', async (req: Request, res: Response) => {
  try {
    const { author_name, author_role, content, tags } = req.body
    if (!content?.trim()) return res.status(400).json({ error: 'El contenido es obligatorio.' })
    const created = await store.addWallPost({
      commission_slug: req.params.slug,
      author_name: author_name || 'Miembro',
      author_role: author_role || 'Colaborador',
      content: content.trim(),
      tags: Array.isArray(tags) && tags.length ? tags : ['Aporte'],
    })
    return res.status(201).json(created)
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 3. Cursos (con filtro opcional por comisión)
app.get('/api/courses', async (req: Request, res: Response) => {
  try {
    const commission = typeof req.query.commission === 'string' ? req.query.commission : undefined
    const data = await store.getCourses(commission)
    return res.json({ source: store.getMode(), data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.get('/api/courses/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' })
    const course = await store.getCourseById(id)
    if (!course) return res.status(404).json({ error: 'Curso no encontrado' })
    return res.json({ data: course })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.post('/api/enrollments', async (req: Request, res: Response) => {
  try {
    const { course_id, student_name, student_email, student_phone } = req.body
    if (!course_id || !student_name || !student_email || !student_phone) {
      return res.status(400).json({ error: 'Todos los campos son obligatorios.' })
    }
    const created = await store.createEnrollment({
      course_id: Number(course_id),
      student_name,
      student_email,
      student_phone,
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ============================================================================
// RESOLUCIÓN DE ACCESO A CLASES GRABADAS (Banderas: Miembros / Pagados / Staff)
// ============================================================================
const resolveViewerByEmail = async (email: string): Promise<{
  viewer: ViewerInfo
  hasRecord: boolean
  isFlagDisabled: boolean
}> => {
  const normalized = email.trim().toLowerCase()
  const [member, enrollments] = await Promise.all([
    store.getCommunityMemberByEmail(normalized),
    store.getEnrollmentsByEmail(normalized),
  ])

  const paidCourseIds = Array.from(
    new Set(
      enrollments
        .filter((e) => e.status === 'paid' || Boolean(e.has_class_access))
        .map((e) => Number(e.course_id))
    )
  )

  const memberActive = Boolean(member && member.can_watch_classes)
  const isStaffMember = Boolean(
    memberActive &&
      member?.role_label &&
      /encargad|mentor|coordinad|líder|lider|docente|staff/i.test(member.role_label)
  )

  if (memberActive) {
    return {
      hasRecord: true,
      isFlagDisabled: false,
      viewer: {
        authenticated: true,
        email: normalized,
        name: member!.full_name,
        role_type: 'member',
        role_label: member!.role_label || 'Miembro de Comunidad',
        commission_slug: member!.commission_slug ?? null,
        can_watch_all: isStaffMember && !member!.commission_slug,
        can_watch_members: true,
        paid_course_ids: paidCourseIds,
      },
    }
  }

  if (paidCourseIds.length > 0) {
    return {
      hasRecord: true,
      isFlagDisabled: false,
      viewer: {
        authenticated: true,
        email: normalized,
        name: enrollments[0]?.student_name || normalized,
        role_type: 'student',
        role_label: 'Estudiante con Acceso Habilitado',
        commission_slug: null,
        can_watch_all: false,
        can_watch_members: true,
        paid_course_ids: paidCourseIds,
      },
    }
  }

  const hasRecord = Boolean(member || enrollments.length > 0)
  return {
    hasRecord,
    isFlagDisabled: hasRecord,
    viewer: {
      authenticated: false,
      role_type: 'guest',
      can_watch_all: false,
      can_watch_members: false,
      paid_course_ids: [],
    },
  }
}

const resolveRequestViewer = async (req: Request): Promise<ViewerInfo> => {
  const adminUser = getOptionalAdminUser(req)
  if (adminUser) {
    return {
      authenticated: true,
      email: adminUser.email,
      name: adminUser.name,
      role_type: adminUser.role === 'superadmin' ? 'admin' : 'coordinator',
      role_label:
        adminUser.role === 'superadmin'
          ? 'Administrador General'
          : `Coordinador (${adminUser.commission_slug?.toUpperCase()})`,
      commission_slug: adminUser.commission_slug ?? null,
      can_watch_all: true,
      can_watch_members: true,
      paid_course_ids: [],
    }
  }

  const viewerEmail = getOptionalViewerEmail(req)
  if (viewerEmail) {
    const resolved = await resolveViewerByEmail(viewerEmail)
    return resolved.viewer
  }

  return {
    authenticated: false,
    role_type: 'guest',
    can_watch_all: false,
    can_watch_members: false,
    paid_course_ids: [],
  }
}

const canViewerWatchClass = (viewer: ViewerInfo, rc: RecordedClass): boolean => {
  const level: ClassAccessLevel = rc.access_level || 'paid'
  if (level === 'public') return true
  if (viewer.role_type === 'admin' || viewer.role_type === 'coordinator' || viewer.can_watch_all) {
    return true
  }
  if (viewer.paid_course_ids.includes(Number(rc.course_id))) {
    return true
  }
  if (level === 'members' && viewer.can_watch_members) {
    if (!viewer.commission_slug || viewer.commission_slug === rc.commission_slug) {
      return true
    }
  }
  return false
}

// ============================================================================
// VERIFICACIÓN DE ACCESO PARA MIEMBROS Y ESTUDIANTES PAGADOS
// ============================================================================
app.post('/api/access/verify', async (req: Request, res: Response) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Ingresa un correo electrónico válido.' })
    }
    const { viewer, hasRecord, isFlagDisabled } = await resolveViewerByEmail(email)
    if (!viewer.authenticated) {
      if (hasRecord && isFlagDisabled) {
        return res.status(403).json({
          error:
            'Tu correo está registrado, pero aún no tiene habilitado el acceso a clases grabadas (pago pendiente o bandera de miembro desactivada). Contacta a coordinación.',
        })
      }
      return res.status(404).json({
        error:
          'No encontramos una membresía activa ni inscripción pagada con este correo. Inscríbete en un curso o solicita tu habilitación a coordinación.',
      })
    }
    const token = createViewerToken(email)
    return res.json({ token, viewer })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.get('/api/access/me', async (req: Request, res: Response) => {
  try {
    const viewer = await resolveRequestViewer(req)
    return res.json({ viewer })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 4. Clases Grabadas (públicas = solo publicadas, con control de acceso real por bandera)
app.get('/api/recorded-classes', async (req: Request, res: Response) => {
  try {
    const commission = typeof req.query.commission === 'string' && req.query.commission ? req.query.commission : undefined
    const courseIdRaw = typeof req.query.courseId === 'string' && req.query.courseId ? parseInt(req.query.courseId, 10) : undefined
    const courseId = courseIdRaw && !Number.isNaN(courseIdRaw) ? courseIdRaw : undefined
    const [viewer, rawClasses] = await Promise.all([
      resolveRequestViewer(req),
      store.getRecordedClasses({
        commissionSlug: commission,
        courseId,
        onlyPublished: true,
      }),
    ])
    const data = rawClasses.map((rc) => {
      const hasAccess = canViewerWatchClass(viewer, rc)
      return {
        ...rc,
        access_level: rc.access_level || 'paid',
        has_access: hasAccess,
        locked: !hasAccess,
        video_url: hasAccess ? rc.video_url : '',
        resources_url: hasAccess ? rc.resources_url : '',
      }
    })
    return res.json({ source: store.getMode(), viewer, data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.post('/api/recorded-classes/:id/view', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido' })
    const rc = await store.getRecordedClassById(id)
    if (!rc) return res.status(404).json({ error: 'Clase no encontrada.' })
    const viewer = await resolveRequestViewer(req)
    if (!canViewerWatchClass(viewer, rc)) {
      return res.status(403).json({ error: 'Acceso restringido a miembros o estudiantes pagados.' })
    }
    const views = await store.incrementRecordedClassViews(id)
    return res.json({ views_count: views })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 5. Proyectos
app.get('/api/projects', async (req: Request, res: Response) => {
  try {
    const commission = typeof req.query.commission === 'string' ? req.query.commission : undefined
    const data = await store.getProjects(commission)
    return res.json({ source: store.getMode(), data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.get('/api/projects/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const project = await store.getProjectById(id)
    if (!project) return res.status(404).json({ error: 'Proyecto no encontrado.' })
    return res.json({ data: project })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 6. Repositorio Científico (Papers)
app.get('/api/papers', async (req: Request, res: Response) => {
  try {
    const commission = typeof req.query.commission === 'string' ? req.query.commission : undefined
    const data = await store.getPapers(commission)
    return res.json({ source: store.getMode(), data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 6b. Hitos Institucionales / Blog de Memorias (Milestones)
app.get('/api/milestones', async (_req: Request, res: Response) => {
  try {
    const data = await store.getMilestones()
    return res.json({ source: store.getMode(), data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.get('/api/milestones/:id', async (req: Request, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const item = await store.getMilestoneById(id)
    if (!item) return res.status(404).json({ error: 'Memoria institucional no encontrada.' })
    return res.json({ data: item })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// 7. Newsletter
app.post('/api/newsletter', async (req: Request, res: Response) => {
  try {
    const { email, full_name, interest_area } = req.body
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Ingresa un correo válido.' })
    }
    await store.addNewsletterSubscriber(email, full_name || '', interest_area || 'STEM General')
    return res.status(201).json({ message: '¡Registro exitoso en CienciaLink Bolivia!' })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ============================================================================
// AUTENTICACIÓN Y PANEL DE ADMINISTRACIÓN (/api/admin/*)
// ============================================================================

app.post('/api/admin/login', (req: Request, res: Response) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Ingresa correo y contraseña.' })
  }
  const user = authenticateAdmin(email, password)
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas.' })
  }
  const token = createAdminToken(user)
  return res.json({ token, user })
})

app.get('/api/admin/me', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  return res.json({ user: req.adminUser })
})

app.get('/api/admin/stats', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const scopeSlug = req.adminUser?.role === 'coordinator' ? req.adminUser.commission_slug || undefined : undefined
    const [commissions, courses, classes, projects, papers, enrollments, subscribers] = await Promise.all([
      store.getCommissions(),
      store.getCourses(scopeSlug),
      store.getRecordedClasses({ commissionSlug: scopeSlug, onlyPublished: false }),
      store.getProjects(scopeSlug),
      store.getPapers(scopeSlug),
      store.getEnrollments(),
      store.getNewsletterSubscribers(),
    ])
    const courseIds = new Set(courses.map((c) => c.id))
    const scopedEnrollments = scopeSlug ? enrollments.filter((e) => courseIds.has(e.course_id)) : enrollments
    return res.json({
      data: {
        commissions: scopeSlug ? 1 : commissions.length,
        courses: courses.length,
        recorded_classes: classes.length,
        published_classes: classes.filter((c) => c.is_published).length,
        total_views: classes.reduce((sum, c) => sum + (c.views_count || 0), 0),
        projects: projects.length,
        papers: papers.length,
        enrollments: scopedEnrollments.length,
        pending_enrollments: scopedEnrollments.filter((e) => e.status === 'pending').length,
        subscribers: subscribers.length,
      },
    })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- Subida directa de archivo de video (MP4 / WebM / MOV) ----
app.post(
  '/api/admin/upload-video',
  requireAdmin,
  express.raw({ type: ['video/*', 'application/octet-stream'], limit: '250mb' }),
  (req: AuthenticatedRequest, res: Response) => {
    try {
      const buffer = req.body as Buffer
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        return res.status(400).json({ error: 'No se recibió ningún archivo de video.' })
      }
      const rawName = decodeURIComponent(String(req.headers['x-file-name'] || 'clase.mp4'))
      const ext = path.extname(rawName).toLowerCase() || '.mp4'
      const allowedExts = ['.mp4', '.webm', '.mov', '.m4v', '.ogg']
      if (!allowedExts.includes(ext)) {
        return res.status(400).json({ error: `Formato no soportado (${ext}). Usa MP4, WebM o MOV.` })
      }
      const base = path
        .basename(rawName, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .slice(0, 60)
      const filename = `${Date.now()}-${base || 'clase'}${ext}`
      const fullPath = path.join(VIDEOS_DIR, filename)
      fs.writeFileSync(fullPath, buffer)
      return res.status(201).json({
        url: `/uploads/videos/${filename}`,
        filename,
        size: buffer.length,
      })
    } catch (err: any) {
      return res.status(500).json({ error: err.message })
    }
  }
)

// ---- CRUD Clases Grabadas ----
app.get('/api/admin/recorded-classes', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const scopeSlug =
      req.adminUser?.role === 'coordinator'
        ? req.adminUser.commission_slug || undefined
        : typeof req.query.commission === 'string' && req.query.commission
        ? req.query.commission
        : undefined
    const courseIdRaw = typeof req.query.courseId === 'string' && req.query.courseId ? parseInt(req.query.courseId, 10) : undefined
    const data = await store.getRecordedClasses({
      commissionSlug: scopeSlug,
      courseId: courseIdRaw && !Number.isNaN(courseIdRaw) ? courseIdRaw : undefined,
      onlyPublished: false,
    })
    return res.json({ data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/recorded-classes', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      commission_slug,
      course_id,
      title,
      description,
      module_name,
      class_number,
      video_url,
      video_source,
      thumbnail_url,
      duration,
      instructor,
      resources_url,
      recorded_date,
      access_level,
      is_published,
    } = req.body

    if (!course_id || !title || !video_url) {
      return res.status(400).json({ error: 'Curso, título y enlace/archivo de video son obligatorios.' })
    }

    const course = await store.getCourseById(Number(course_id))
    if (!course) {
      return res.status(404).json({ error: 'El curso seleccionado no existe.' })
    }

    const resolvedCommission = commission_slug || course.commission_slug
    if (!ensureCommissionScope(req.adminUser, resolvedCommission)) {
      return res.status(403).json({ error: 'No tienes permiso para publicar en esta comisión.' })
    }

    const created = await store.createRecordedClass({
      commission_slug: resolvedCommission,
      course_id: Number(course_id),
      title: String(title).trim(),
      description: String(description || '').trim(),
      module_name: String(module_name || 'Módulo 1').trim(),
      class_number: Number(class_number) || 1,
      video_url: String(video_url).trim(),
      video_source: video_source || detectVideoSource(String(video_url)),
      thumbnail_url: thumbnail_url ? String(thumbnail_url).trim() : undefined,
      duration: String(duration || '45 min').trim(),
      instructor: String(instructor || course.instructor || 'Equipo CienciaLink').trim(),
      resources_url: resources_url ? String(resources_url).trim() : '',
      recorded_date: String(recorded_date || new Date().toISOString().slice(0, 10)),
      access_level: ['public', 'members', 'paid'].includes(access_level) ? access_level : 'paid',
      is_published: is_published !== undefined ? Boolean(is_published) : true,
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/recorded-classes/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getRecordedClassById(id)
    if (!existing) return res.status(404).json({ error: 'Clase grabada no encontrada.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para editar esta clase.' })
    }
    if (req.body.commission_slug && !ensureCommissionScope(req.adminUser, req.body.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para mover esta clase a otra comisión.' })
    }
    if (req.body.course_id !== undefined && Number(req.body.course_id) !== existing.course_id) {
      const targetCourse = await store.getCourseById(Number(req.body.course_id))
      if (!targetCourse) return res.status(404).json({ error: 'El curso seleccionado no existe.' })
      if (!ensureCommissionScope(req.adminUser, targetCourse.commission_slug)) {
        return res.status(403).json({ error: 'No tienes permiso para asignar esta clase al curso seleccionado.' })
      }
    }
    const updated = await store.updateRecordedClass(id, req.body)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/recorded-classes/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getRecordedClassById(id)
    if (!existing) return res.status(404).json({ error: 'Clase grabada no encontrada.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar esta clase.' })
    }
    await store.deleteRecordedClass(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- CRUD Cursos ----
app.post('/api/admin/courses', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { commission_slug, title, description, image, price, instructor, duration, schedule, modality, category } = req.body
    if (!commission_slug || !title || !description) {
      return res.status(400).json({ error: 'Comisión, título y descripción son obligatorios.' })
    }
    if (!ensureCommissionScope(req.adminUser, commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para crear cursos en esta comisión.' })
    }
    const created = await store.createCourse({
      commission_slug,
      title: String(title).trim(),
      description: String(description).trim(),
      image: image || 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1000&q=80',
      price: Number(price) || 0,
      instructor: instructor || req.adminUser?.name || 'Equipo CienciaLink',
      duration: duration || '4 Semanas',
      schedule: schedule || 'Por definir',
      modality: modality || 'Virtual',
      category: category || commission_slug,
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/courses/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getCourseById(id)
    if (!existing) return res.status(404).json({ error: 'Curso no encontrado.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para editar este curso.' })
    }
    if (req.body.commission_slug && !ensureCommissionScope(req.adminUser, req.body.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para mover este curso a otra comisión.' })
    }
    const updated = await store.updateCourse(id, req.body)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/courses/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getCourseById(id)
    if (!existing) return res.status(404).json({ error: 'Curso no encontrado.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este curso.' })
    }
    await store.deleteCourse(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- Actualizar Comisiones ----
app.put('/api/admin/commissions/:slug', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { slug } = req.params
    if (!ensureCommissionScope(req.adminUser, slug)) {
      return res.status(403).json({ error: 'No tienes permiso para editar esta comisión.' })
    }
    const updated = await store.updateCommission(slug, req.body)
    if (!updated) return res.status(404).json({ error: 'Comisión no encontrada.' })
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- CRUD Proyectos ----
app.post('/api/admin/projects', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      title,
      description,
      full_description,
      objectives,
      team_members,
      repository_url,
      demo_url,
      commission_slug,
      stage,
      progress_pct,
      image_url,
      leader,
      tags,
    } = req.body
    if (!title || !commission_slug) {
      return res.status(400).json({ error: 'Título y comisión son obligatorios.' })
    }
    if (!ensureCommissionScope(req.adminUser, commission_slug)) {
      return res.status(403).json({ error: 'Sin permisos para esta comisión.' })
    }
    const created = await store.createProject({
      title: String(title).trim(),
      description: String(description || '').trim(),
      full_description: String(full_description || '').trim(),
      objectives: Array.isArray(objectives)
        ? objectives.map((o: unknown) => String(o).trim()).filter(Boolean)
        : String(objectives || '')
            .split('\n')
            .map((o) => o.trim())
            .filter(Boolean),
      team_members: String(team_members || '').trim(),
      repository_url: String(repository_url || '').trim(),
      demo_url: String(demo_url || '').trim(),
      commission_slug,
      stage: stage || 'Desarrollo',
      progress_pct: Number(progress_pct) || 0,
      image_url: image_url || 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
      leader: leader || req.adminUser?.name || 'Equipo CienciaLink',
      tags: Array.isArray(tags) ? tags : String(tags || '').split(',').map((t) => t.trim()).filter(Boolean),
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/projects/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getProjectById(id)
    if (!existing) return res.status(404).json({ error: 'Proyecto no encontrado.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para editar este proyecto.' })
    }
    if (req.body.commission_slug && !ensureCommissionScope(req.adminUser, req.body.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para mover este proyecto a otra comisión.' })
    }
    const patch = { ...req.body }
    if (typeof patch.tags === 'string') {
      patch.tags = patch.tags.split(',').map((t: string) => t.trim()).filter(Boolean)
    }
    if (typeof patch.objectives === 'string') {
      patch.objectives = patch.objectives.split('\n').map((o: string) => o.trim()).filter(Boolean)
    }
    const updated = await store.updateProject(id, patch)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/projects/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getProjectById(id)
    if (!existing) return res.status(404).json({ error: 'Proyecto no encontrado.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este proyecto.' })
    }
    await store.deleteProject(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- CRUD Papers ----
app.post('/api/admin/papers', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, abstract, authors, commission_slug, category, published_date, doi, pdf_url } = req.body
    if (!title || !authors || !commission_slug) {
      return res.status(400).json({ error: 'Título, autores y comisión son obligatorios.' })
    }
    if (!ensureCommissionScope(req.adminUser, commission_slug)) {
      return res.status(403).json({ error: 'Sin permisos para esta comisión.' })
    }
    const created = await store.createPaper({
      title,
      abstract: abstract || '',
      authors,
      commission_slug,
      category: category || 'Investigación',
      published_date: published_date || new Date().toLocaleDateString('es-BO'),
      doi: doi || '',
      pdf_url: pdf_url || '#',
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/papers/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getPaperById(id)
    if (!existing) return res.status(404).json({ error: 'Publicación no encontrada.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para editar esta publicación.' })
    }
    if (req.body.commission_slug && !ensureCommissionScope(req.adminUser, req.body.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para mover esta publicación a otra comisión.' })
    }
    const updated = await store.updatePaper(id, req.body)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/papers/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getPaperById(id)
    if (!existing) return res.status(404).json({ error: 'Publicación no encontrada.' })
    if (!ensureCommissionScope(req.adminUser, existing.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar esta publicación.' })
    }
    await store.deletePaper(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- CRUD Memorias Institucionales / Blog ----
app.post('/api/admin/milestones', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { year, date_str, title, description, content, author, category, impact_metric, image_url } = req.body
    if (!title?.trim() || !description?.trim()) {
      return res.status(400).json({ error: 'Título y resumen son obligatorios.' })
    }
    const allowedCategories = ['Evento', 'Convenio', 'Logro', 'Expansión']
    const resolvedCategory = allowedCategories.includes(category) ? category : 'Logro'
    const resolvedYear = String(year || new Date().getFullYear()).trim()
    const created = await store.createMilestone({
      year: resolvedYear,
      date_str: String(date_str || `${resolvedYear}`).trim(),
      title: String(title).trim(),
      description: String(description).trim(),
      content: String(content || '').trim(),
      author: String(author || req.adminUser?.name || 'Equipo CienciaLink Bolivia').trim(),
      category: resolvedCategory,
      impact_metric: String(impact_metric || '').trim(),
      image_url:
        String(image_url || '').trim() ||
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/milestones/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getMilestoneById(id)
    if (!existing) return res.status(404).json({ error: 'Memoria institucional no encontrada.' })
    const updated = await store.updateMilestone(id, req.body)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/milestones/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const ok = await store.deleteMilestone(id)
    if (!ok) return res.status(404).json({ error: 'Memoria institucional no encontrada.' })
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- Inscripciones y Newsletter ----
app.get('/api/admin/enrollments', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const [enrollments, courses] = await Promise.all([store.getEnrollments(), store.getCourses()])
    const courseMap = new Map(courses.map((c) => [c.id, c]))
    let enriched = enrollments.map((e) => ({
      ...e,
      course_title: courseMap.get(e.course_id)?.title || `Curso #${e.course_id}`,
      commission_slug: courseMap.get(e.course_id)?.commission_slug || '',
    }))
    if (req.adminUser?.role === 'coordinator' && req.adminUser.commission_slug) {
      enriched = enriched.filter((e) => e.commission_slug === req.adminUser!.commission_slug)
    }
    return res.json({ data: enriched })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.patch('/api/admin/enrollments/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const { status, has_class_access } = req.body || {}
    if (status !== undefined && !['pending', 'confirmed', 'paid'].includes(status)) {
      return res.status(400).json({ error: 'Estado inválido.' })
    }
    if (status === undefined && has_class_access === undefined) {
      return res.status(400).json({ error: 'Envía status o has_class_access.' })
    }
    const existing = await store.getEnrollmentById(id)
    if (!existing) return res.status(404).json({ error: 'Inscripción no encontrada.' })
    const course = await store.getCourseById(existing.course_id)
    if (!ensureCommissionScope(req.adminUser, course?.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para gestionar esta inscripción.' })
    }
    const updated = await store.updateEnrollment(id, {
      status,
      has_class_access: has_class_access !== undefined ? Boolean(has_class_access) : undefined,
    })
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

// ---- CRUD Miembros de Comunidad & Encargados (Bandera de Acceso a Clases) ----
app.get('/api/admin/members', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    let data = await store.getCommunityMembers()
    if (req.adminUser?.role === 'coordinator' && req.adminUser.commission_slug) {
      data = data.filter(
        (m) => !m.commission_slug || m.commission_slug === req.adminUser!.commission_slug
      )
    }
    return res.json({ data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/members', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { full_name, email, role_label, commission_slug, can_watch_classes } = req.body || {}
    if (!full_name?.trim() || !email?.trim() || !String(email).includes('@')) {
      return res.status(400).json({ error: 'Nombre y correo válido son obligatorios.' })
    }
    const resolvedSlug =
      req.adminUser?.role === 'coordinator'
        ? req.adminUser.commission_slug || null
        : commission_slug || null
    const created = await store.createCommunityMember({
      full_name: String(full_name).trim(),
      email: String(email).trim().toLowerCase(),
      role_label: String(role_label || 'Miembro de Comunidad').trim(),
      commission_slug: resolvedSlug,
      can_watch_classes: can_watch_classes !== undefined ? Boolean(can_watch_classes) : true,
    })
    return res.status(201).json({ data: created })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.patch('/api/admin/members/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getCommunityMemberById(id)
    if (!existing) return res.status(404).json({ error: 'Miembro no encontrado.' })
    if (
      req.adminUser?.role === 'coordinator' &&
      existing.commission_slug &&
      existing.commission_slug !== req.adminUser.commission_slug
    ) {
      return res.status(403).json({ error: 'No tienes permiso para editar este miembro.' })
    }
    const updated = await store.updateCommunityMember(id, req.body)
    return res.json({ data: updated })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/members/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getCommunityMemberById(id)
    if (!existing) return res.status(404).json({ error: 'Miembro no encontrado.' })
    if (
      req.adminUser?.role === 'coordinator' &&
      existing.commission_slug &&
      existing.commission_slug !== req.adminUser.commission_slug
    ) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar este miembro.' })
    }
    await store.deleteCommunityMember(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/enrollments/:id', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id, 10)
    if (Number.isNaN(id)) return res.status(400).json({ error: 'ID inválido.' })
    const existing = await store.getEnrollmentById(id)
    if (!existing) return res.status(404).json({ error: 'Inscripción no encontrada.' })
    const course = await store.getCourseById(existing.course_id)
    if (!ensureCommissionScope(req.adminUser, course?.commission_slug)) {
      return res.status(403).json({ error: 'No tienes permiso para eliminar esta inscripción.' })
    }
    await store.deleteEnrollment(id)
    return res.json({ ok: true })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

app.get('/api/admin/newsletter', requireAdmin, async (_req: AuthenticatedRequest, res: Response) => {
  try {
    const data = await store.getNewsletterSubscribers()
    return res.json({ data })
  } catch (err: any) {
    return res.status(500).json({ error: err.message })
  }
})

const bootstrap = async () => {
  await store.init()
  app.listen(PORT, () => {
    console.log(`[CienciaLink API] Servidor corriendo en puerto ${PORT}`)
    console.log(`[CienciaLink API] Modo de base de datos: ${store.getMode()}`)
  })
}

bootstrap()
