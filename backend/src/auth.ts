import crypto from 'crypto'
import { Request, Response, NextFunction } from 'express'
import { AdminUser } from './types'

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'ciencialink-bolivia-admin-secret-2026'
const SUPERADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@ciencialink.bo').toLowerCase()
const SUPERADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'CienciaLink2026!'
const COORDINATOR_PASSWORD = process.env.COORDINATOR_PASSWORD || 'Comision2026!'

const COORDINATOR_ACCOUNTS: Record<string, { name: string; commission_slug: string }> = {
  'ia@ciencialink.bo': { name: 'MSc. Roberto Mendoza', commission_slug: 'ia' },
  'robotica@ciencialink.bo': { name: 'Ing. Carlos Mamani', commission_slug: 'robotica' },
  'iot@ciencialink.bo': { name: 'Ing. Pamela Flores', commission_slug: 'iot' },
  'software@ciencialink.bo': { name: 'Lic. Alejandro Choque', commission_slug: 'software' },
  'biotec@ciencialink.bo': { name: 'Dra. Valeria Ramos', commission_slug: 'biotec' },
  '3d@ciencialink.bo': { name: 'Arq. Luis Pérez', commission_slug: '3d' },
  'telecom@ciencialink.bo': { name: 'Ing. Sofía Méndez', commission_slug: 'telecom' },
  'divulgacion@ciencialink.bo': { name: 'Lic. Gabriela Paz', commission_slug: 'divulgacion' },
}

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminUser
}

interface TokenPayload extends AdminUser {
  exp: number
}

const base64UrlEncode = (str: string) =>
  Buffer.from(str, 'utf8').toString('base64url')

const base64UrlDecode = (str: string) =>
  Buffer.from(str, 'base64url').toString('utf8')

const sign = (data: string) =>
  crypto.createHmac('sha256', ADMIN_SECRET).update(data).digest('base64url')

export const createAdminToken = (user: AdminUser): string => {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload: TokenPayload = {
    ...user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 días
  }
  const body = base64UrlEncode(JSON.stringify(payload))
  const signature = sign(`${header}.${body}`)
  return `${header}.${body}.${signature}`
}

export const verifyAdminToken = (token: string): AdminUser | null => {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const [header, body, signature] = parts
    const expected = sign(`${header}.${body}`)
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null
    }
    const payload = JSON.parse(base64UrlDecode(body)) as TokenPayload
    if (!payload.exp || Date.now() > payload.exp) return null
    return {
      email: payload.email,
      name: payload.name,
      role: payload.role,
      commission_slug: payload.commission_slug ?? null,
    }
  } catch {
    return null
  }
}

export const authenticateAdmin = (email: string, password: string): AdminUser | null => {
  const normalized = email.trim().toLowerCase()
  if (normalized === SUPERADMIN_EMAIL && password === SUPERADMIN_PASSWORD) {
    return {
      email: normalized,
      name: 'Administrador General',
      role: 'superadmin',
      commission_slug: null,
    }
  }
  const coord = COORDINATOR_ACCOUNTS[normalized]
  if (coord && password === COORDINATOR_PASSWORD) {
    return {
      email: normalized,
      name: coord.name,
      role: 'coordinator',
      commission_slug: coord.commission_slug,
    }
  }
  return null
}

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!token) {
    return res.status(401).json({ error: 'Sesión administrativa requerida.' })
  }
  const user = verifyAdminToken(token)
  if (!user) {
    return res.status(401).json({ error: 'Token inválido o expirado.' })
  }
  req.adminUser = user
  return next()
}

export const ensureCommissionScope = (
  user: AdminUser | undefined,
  commissionSlug?: string | null
): boolean => {
  if (!user) return false
  if (user.role === 'superadmin') return true
  if (!commissionSlug) return false
  return user.commission_slug === commissionSlug
}

interface ViewerTokenPayload {
  email: string
  type: 'viewer'
  exp: number
}

export const createViewerToken = (email: string): string => {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const payload: ViewerTokenPayload = {
    email: email.trim().toLowerCase(),
    type: 'viewer',
    exp: Date.now() + 1000 * 60 * 60 * 24 * 14, // 14 días
  }
  const body = base64UrlEncode(JSON.stringify(payload))
  const signature = sign(`${header}.${body}`)
  return `${header}.${body}.${signature}`
}

export const verifyViewerToken = (token: string): string | null => {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const [header, body, signature] = parts
    const expected = sign(`${header}.${body}`)
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null
    }
    const payload = JSON.parse(base64UrlDecode(body)) as ViewerTokenPayload
    if (payload.type !== 'viewer' || !payload.email || !payload.exp || Date.now() > payload.exp) {
      return null
    }
    return payload.email.trim().toLowerCase()
  } catch {
    return null
  }
}

export const getOptionalAdminUser = (req: Request): AdminUser | null => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''
  if (!token) return null
  return verifyAdminToken(token)
}

export const getOptionalViewerEmail = (req: Request): string | null => {
  const raw = req.headers['x-viewer-token']
  const token = typeof raw === 'string' ? raw.trim() : ''
  if (!token) return null
  return verifyViewerToken(token)
}
