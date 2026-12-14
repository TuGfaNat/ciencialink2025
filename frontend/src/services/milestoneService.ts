import { API_BASE_URL } from '../config/api'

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

const DEFAULT_MILESTONES: Milestone[] = [
  {
    id: 4,
    year: '2026',
    date_str: 'Enero 2026',
    title: 'Lanzamiento del Torneo LINKUP & Alianza MakerLink',
    description: 'Certamen interdepartamental de prototipado tecnológico y articulación con MakerLink para manufactura y fabricación aditiva.',
    author: 'Ing. Carlos Mamani',
    content:
      'El inicio de 2026 marcó un punto de inflexión para la comunidad con el lanzamiento del Torneo LINKUP y la articulación oficial con MakerLink.\n\n## 40 equipos resolviendo desafíos reales\nEstudiantes de distintas regiones presentaron prototipos funcionales en robótica autónoma, sensórica ambiental IoT e inteligencia artificial aplicada.',
    category: 'Evento',
    impact_metric: '40 Equipos Competidores',
    image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900',
  },
  {
    id: 3,
    year: '2025',
    date_str: 'Agosto 2025',
    title: 'Convenio con Fundación Patiño y UMSA',
    description: 'Acuerdos de cooperación académica para facilitación de espacios de laboratorio, mentores y certámenes formativos.',
    author: 'MSc. Roberto Mendoza',
    content:
      'En agosto de 2025 se formalizaron alianzas estratégicas clave con espacios culturales y académicos de referencia en Bolivia.\n\n## Espacios y mentoría especializada\nLos equipos de robótica, IoT e inteligencia artificial accedieron a ambientes equipados para prácticas presenciales y revisión técnica.',
    category: 'Convenio',
    impact_metric: '2 Convenios Clave',
    image_url: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900',
  },
  {
    id: 2,
    year: '2025',
    date_str: 'Mayo 2025',
    title: 'Primera Semana STEM Bolivia',
    description: 'Jornada nacional de talleres prácticos de robótica, electrónica, diseño 3D e inteligencia artificial para jóvenes escolares.',
    author: 'Lic. Gabriela Paz',
    content:
      'Más de 600 estudiantes de secundaria y universidad participaron en cinco días de talleres prácticos de electrónica, diseño 3D, robótica móvil e IA.',
    category: 'Evento',
    impact_metric: '+600 Estudiantes',
    image_url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
  },
  {
    id: 1,
    year: '2024',
    date_str: 'Noviembre 2024',
    title: 'Nacimiento de CienciaLink Bolivia',
    description: 'Consolidación del núcleo fundador de estudiantes, docentes e ingenieros apasionados por democratizar la educación científica en el país.',
    author: 'Comité Fundador CienciaLink',
    content:
      'Un núcleo de 15 estudiantes, docentes e ingenieros decidió articular una comunidad científica abierta y práctica para democratizar la educación STEM en Bolivia.',
    category: 'Logro',
    impact_metric: '15 Pioneros Fundadores',
    image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
  },
]

export const MilestoneService = {
  async getAll(): Promise<Milestone[]> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/milestones`)
      if (res.ok) {
        const json = await res.json()
        if (json.data && json.data.length > 0) {
          return json.data
        }
      }
      return DEFAULT_MILESTONES
    } catch {
      return DEFAULT_MILESTONES
    }
  },

  async getById(id: number): Promise<Milestone | undefined> {
    try {
      const res = await fetch(`${API_BASE_URL}/api/milestones/${id}`)
      if (res.ok) {
        const json = await res.json()
        if (json.data) return json.data
      }
    } catch {
      // Fallback local
    }
    return DEFAULT_MILESTONES.find((m) => m.id === id)
  },
}
