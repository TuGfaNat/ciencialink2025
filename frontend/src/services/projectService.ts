import { API_BASE_URL } from '../config/api'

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
}

const DEFAULT_PROJECTS: Project[] = [
  {
    id: 1,
    title: 'Brazo Robótico Inclusivo de Bajo Costo',
    description: 'Prótesis funcional impresa en 3D con control mioeléctrico y servomotores para personas con amputación en extremidad superior.',
    full_description:
      'Este proyecto desarrolla una prótesis transradial accesible y personalizable utilizando manufactura aditiva (impresión 3D) junto con sensores EMG de superficie.\n\n## Arquitectura y Metodología\nUn microcontrolador ESP32 procesa las señales mioeléctricas y acciona cinco servomotores mediante tendones de nailon trenzado.',
    objectives: [
      'Reducir el costo total de fabricación por debajo de los 900 Bs.',
      'Implementar al menos 4 patrones de agarre configurables mediante sensores EMG.',
      'Publicar los planos STL y firmware bajo licencia abierta.',
    ],
    team_members: 'Ing. Carlos Mamani, Arq. Luis Pérez y equipo de Robótica',
    repository_url: 'https://github.com/ciencialink-bolivia',
    commission_slug: 'robotica',
    stage: 'Pruebas',
    progress_pct: 85,
    image_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800',
    leader: 'Ing. Carlos Mamani',
    tags: ['Robótica', '3D', 'Salud', 'Inclusión'],
  },
  {
    id: 2,
    title: 'Red IoT de Monitoreo de Calidad de Aire para La Paz y El Alto',
    description: 'Red comunitaria de nodos con sensores de material particulado PM2.5, temperatura, humedad y transmisión abierta LoRaWAN.',
    full_description:
      'Estaciones meteorológicas y de calidad del aire de bajo consumo energético orientadas a generar datos abiertos en tiempo real sobre PM2.5, temperatura y humedad.\n\n## Conectividad en Altura\nLos nodos usan LoRa 915 MHz con alimentación solar enviando telemetría cada 5 minutos.',
    objectives: [
      'Desplegar 12 nodos autónomos solares en La Paz y El Alto.',
      'Calibrar sensores ópticos PM2.5 frente a estaciones de referencia.',
      'Publicar un tablero abierto con históricos descargables.',
    ],
    team_members: 'Ing. Pamela Flores, Ing. Sofía Méndez y equipo IoT',
    repository_url: 'https://github.com/ciencialink-bolivia',
    commission_slug: 'iot',
    stage: 'Desarrollo',
    progress_pct: 70,
    image_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
    leader: 'Ing. Pamela Flores',
    tags: ['IoT', 'Medio Ambiente', 'LoRaWAN', 'Datos Abiertos'],
  },
  {
    id: 3,
    title: 'LLM Asistente Educativo STEM en Lenguas Originarias',
    description: 'Alineación y entrenamiento de modelos de lenguaje abierto para soporte escolar en quechua, aymara y castellano.',
    full_description:
      'Iniciativa de investigación aplicada para construir un tutor educativo abierto que explique matemáticas, física y programación combinando castellano, quechua y aymara.',
    objectives: [
      'Construir un dataset educativo abierto con más de 10.000 ejemplos STEM bilingües.',
      'Evaluar la precisión pedagógica con docentes de secundaria.',
      'Empaquetar una versión ligera ejecutable sin conexión permanente.',
    ],
    team_members: 'MSc. Roberto Mendoza, Lic. Gabriela Paz y 8 investigadores de IA',
    repository_url: 'https://github.com/ciencialink-bolivia',
    commission_slug: 'ia',
    stage: 'Desarrollo',
    progress_pct: 60,
    image_url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800',
    leader: 'MSc. Roberto Mendoza',
    tags: ['IA', 'NLP', 'Lenguas Originarias', 'STEM'],
  },
  {
    id: 4,
    title: 'Portal Unificado Modular CienciaLink Bolivia',
    description: 'Arquitectura web modular responsiva (mobile-first) con soporte de caché y sincronización para las 8 comisiones tecnológicas.',
    full_description:
      'Plataforma institucional integral desarrollada por la Comisión de Software para centralizar las 8 Comisiones Tecnológicas, Cursos, Videoteca, Repositorio Científico y Memoria Institucional.',
    objectives: [
      'Unificar cursos, videoteca, proyectos, papers y memorias en una sola plataforma.',
      'Garantizar rendimiento ligero y diseño 100% responsivo.',
      'Proveer gestión descentralizada por roles para cada coordinador.',
    ],
    team_members: 'Lic. Alejandro Choque y colaboradores de Comisión de Software',
    repository_url: 'https://github.com/TuGfaNat/ciencialink2025',
    commission_slug: 'software',
    stage: 'Pruebas',
    progress_pct: 90,
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    leader: 'Lic. Alejandro Choque',
    tags: ['React', 'TypeScript', 'Coolify', 'Open Source'],
  },
]

export const ProjectService = {
  async getAll(): Promise<Project[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects`)
      if (res.ok) {
        const json = await res.json()
        if (json.data && json.data.length > 0) {
          return json.data
        }
      }
      return DEFAULT_PROJECTS
    } catch {
      return DEFAULT_PROJECTS
    }
  },

  async getById(id: number): Promise<Project | undefined> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/projects/${id}`)
      if (res.ok) {
        const json = await res.json()
        if (json.data) return json.data
      }
    } catch {
      // Fallback local
    }
    return DEFAULT_PROJECTS.find((p) => p.id === id)
  },

  async getByCommission(commissionSlug: string): Promise<Project[]> {
    const list = await this.getAll()
    return list.filter((p) => p.commission_slug === commissionSlug)
  },
}
