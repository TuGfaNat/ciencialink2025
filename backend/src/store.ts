import fs from 'fs'
import path from 'path'
import { Pool } from 'pg'
import {
  Commission,
  CommissionPost,
  CommunityMember,
  Course,
  Enrollment,
  Milestone,
  NewsletterSubscriber,
  Project,
  RecordedClass,
  ScientificPaper,
  VideoSource,
} from './types'

interface LocalDatabase {
  commissions: Commission[]
  commission_wall_posts: CommissionPost[]
  courses: Course[]
  recorded_classes: RecordedClass[]
  projects: Project[]
  scientific_papers: ScientificPaper[]
  enrollments: Enrollment[]
  community_members: CommunityMember[]
  newsletter_subscribers: NewsletterSubscriber[]
  milestones: Milestone[]
}

const DATA_DIR = path.resolve(__dirname, '../data')
const DB_FILE = path.join(DATA_DIR, 'db.json')

export const SEED_COMMISSIONS: Commission[] = [
  {
    id: 1,
    slug: 'ia',
    name: 'Inteligencia Artificial y Aprendizaje Automático',
    short_name: 'IA & Machine Learning',
    description: 'Investigación y aplicación de modelos de lenguaje, visión por computadora y automatización cognitiva para desafíos locales.',
    color: '#00529C',
    icon: 'Bot',
    leader_name: 'MSc. Roberto Mendoza',
    leader_role: 'Coordinador de IA',
    leader_avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    members_count: 34,
    active_projects_count: 4,
  },
  {
    id: 2,
    slug: 'robotica',
    name: 'Robótica, Automatización y Mecatrónica',
    short_name: 'Robótica & Mecatrónica',
    description: 'Diseño de robots educativos, brazos mecánicos y sistemas autónomos aplicados a la industria y la educación boliviana.',
    color: '#F80034',
    icon: 'Cpu',
    leader_name: 'Ing. Carlos Mamani',
    leader_role: 'Coordinador de Robótica',
    leader_avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200',
    members_count: 42,
    active_projects_count: 6,
  },
  {
    id: 3,
    slug: 'iot',
    name: 'Internet de las Cosas y Sistemas Embebidos',
    short_name: 'IoT & Hardware',
    description: 'Desarrollo de estaciones de monitoreo ambiental, sensores agrícolas e integración con microcontroladores.',
    color: '#007A3D',
    icon: 'Wifi',
    leader_name: 'Ing. Pamela Flores',
    leader_role: 'Coordinadora de IoT',
    leader_avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200',
    members_count: 28,
    active_projects_count: 3,
  },
  {
    id: 4,
    slug: 'software',
    name: 'Desarrollo de Software y Plataformas Web',
    short_name: 'Software & Web',
    description: 'Creación de plataformas escalables, arquitecturas cloud, sistemas de gestión y herramientas de código abierto.',
    color: '#132F42',
    icon: 'Code',
    leader_name: 'Lic. Alejandro Choque',
    leader_role: 'Coordinador de Software',
    leader_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200',
    members_count: 45,
    active_projects_count: 5,
  },
  {
    id: 5,
    slug: 'biotec',
    name: 'Biotecnología y Bioingeniería',
    short_name: 'Biotecnología',
    description: 'Exploración de bioprocesos, modelado computacional molecular y soluciones biotecnológicas sostenibles.',
    color: '#0D9488',
    icon: 'Dna',
    leader_name: 'Dra. Valeria Ramos',
    leader_role: 'Coordinadora de Bio',
    leader_avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200',
    members_count: 21,
    active_projects_count: 2,
  },
  {
    id: 6,
    slug: '3d',
    name: 'Diseño 3D y Fabricación Digital',
    short_name: 'Diseño 3D & FabLab',
    description: 'Modelado asistido por computadora, prototipado rápido en resina/filamento y articulación directa con MakerLink.',
    color: '#EA580C',
    icon: 'Box',
    leader_name: 'Arq. Luis Pérez',
    leader_role: 'Coordinador 3D',
    leader_avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200',
    members_count: 30,
    active_projects_count: 4,
  },
  {
    id: 7,
    slug: 'telecom',
    name: 'Telecomunicaciones y Redes',
    short_name: 'Telecom & Conectividad',
    description: 'Sistemas de comunicación, antenas de largo alcance y democratización de conectividad en comunidades.',
    color: '#4F46E5',
    icon: 'Radio',
    leader_name: 'Ing. Sofía Méndez',
    leader_role: 'Coordinadora de Telecom',
    leader_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200',
    members_count: 18,
    active_projects_count: 2,
  },
  {
    id: 8,
    slug: 'divulgacion',
    name: 'Divulgación Científica y Educación STEM',
    short_name: 'Educación STEM',
    description: 'Estrategias pedagógicas activas, talleres prácticos para colegios y generación de contenidos de impacto masivo.',
    color: '#CA8A04',
    icon: 'GraduationCap',
    leader_name: 'Lic. Gabriela Paz',
    leader_role: 'Coordinadora STEM',
    leader_avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200',
    members_count: 50,
    active_projects_count: 7,
  },
]

const SEED_COURSES: Course[] = [
  {
    id: 1,
    commission_slug: 'ia',
    title: 'Programación en Python para Ciencia de Datos e IA',
    description: 'Domina Python desde cero hasta análisis de datos, notebooks y modelos predictivos aplicados.',
    image: 'https://images.unsplash.com/photo-1526379095098-d400fd0bf935?auto=format&fit=crop&w=1000&q=80',
    price: 150,
    instructor: 'MSc. Roberto Mendoza',
    duration: '6 Semanas',
    schedule: 'Lun-Mie-Vie 19:00 - 21:00',
    modality: 'Virtual',
    category: 'programacion',
  },
  {
    id: 2,
    commission_slug: 'ia',
    title: 'Inteligencia Artificial Aplicada y LLMs',
    description: 'Fundamentos de redes neuronales, embeddings, prompting avanzado y despliegue de agentes.',
    image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&w=1000&q=80',
    price: 220,
    instructor: 'MSc. Juan Pablo Lima',
    duration: '5 Semanas',
    schedule: 'Vie 18:00 - 21:00',
    modality: 'Virtual',
    category: 'programacion',
  },
  {
    id: 3,
    commission_slug: 'robotica',
    title: 'Robótica con Arduino y Control de Actuadores',
    description: 'Construye y programa tus propios robots autónomos. Incluye guía práctica con sensores y servomotores.',
    image: 'https://images.unsplash.com/photo-1555679427-1f6dfcce943b?auto=format&fit=crop&w=1000&q=80',
    price: 250,
    instructor: 'Ing. Carlos Mamani',
    duration: '4 Semanas',
    schedule: 'Sábados 09:00 - 13:00',
    modality: 'Presencial',
    category: 'robotica',
  },
  {
    id: 4,
    commission_slug: 'iot',
    title: 'Sistemas Embebidos con ESP32 y Redes LoRaWAN',
    description: 'Telemetría ambiental, protocolos MQTT, bajo consumo energético y despliegue de sensores en campo.',
    image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1000&q=80',
    price: 200,
    instructor: 'Ing. Pamela Flores',
    duration: '6 Semanas',
    schedule: 'Sábados 14:00 - 18:00',
    modality: 'Híbrido',
    category: 'robotica',
  },
  {
    id: 5,
    commission_slug: 'software',
    title: 'Desarrollo Web Full-Stack con React y TypeScript',
    description: 'Diseña aplicaciones web modernas, APIs REST en Node.js y despliegue productivo en la nube.',
    image: 'https://images.unsplash.com/photo-1593720213428-28a5b9e94613?auto=format&fit=crop&w=1000&q=80',
    price: 180,
    instructor: 'Lic. Alejandro Choque',
    duration: '8 Semanas',
    schedule: 'Lun-Mie 19:00 - 21:00',
    modality: 'Virtual',
    category: 'programacion',
  },
  {
    id: 6,
    commission_slug: '3d',
    title: 'Diseño CAD e Impresión 3D Funcional',
    description: 'Modelado paramétrico en Fusion/FreeCAD, laminado profesional y prototipado mecánico junto a MakerLink.',
    image: 'https://images.unsplash.com/photo-1631541909061-71e349d1f203?auto=format&fit=crop&w=1000&q=80',
    price: 200,
    instructor: 'Arq. Luis Pérez',
    duration: '4 Semanas',
    schedule: 'Mar-Jue 18:30 - 20:30',
    modality: 'Presencial',
    category: 'diseno',
  },
  {
    id: 7,
    commission_slug: 'biotec',
    title: 'Bioinformática y Modelado Molecular Introductorio',
    description: 'Herramientas computacionales abiertas para análisis de secuencias y visualización de proteínas.',
    image: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1000&q=80',
    price: 190,
    instructor: 'Dra. Valeria Ramos',
    duration: '5 Semanas',
    schedule: 'Jue 19:00 - 21:30',
    modality: 'Virtual',
    category: 'ciencia',
  },
  {
    id: 8,
    commission_slug: 'divulgacion',
    title: 'Metodologías Activas y Laboratorios STEM Escolares',
    description: 'Diseño de talleres experimentales de bajo costo y comunicación científica para docentes y mentores.',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1000&q=80',
    price: 120,
    instructor: 'Lic. Gabriela Paz',
    duration: '4 Semanas',
    schedule: 'Mar 19:00 - 21:00',
    modality: 'Virtual',
    category: 'educacion',
  },
]

const SEED_RECORDED_CLASSES: RecordedClass[] = [
  {
    id: 1,
    commission_slug: 'ia',
    course_id: 1,
    title: 'Clase 1: Entorno Python, Jupyter Notebooks y Estructuras de Datos',
    description: 'Instalación del entorno, manejo de listas, diccionarios y primeros scripts de análisis científico.',
    module_name: 'Módulo 1: Fundamentos',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=_uQrJ0TkZlc',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/_uQrJ0TkZlc/hqdefault.jpg',
    duration: '54 min',
    instructor: 'MSc. Roberto Mendoza',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-12',
    access_level: 'public',
    is_published: true,
    views_count: 148,
  },
  {
    id: 2,
    commission_slug: 'ia',
    course_id: 1,
    title: 'Clase 2: Manipulación de Datasets con Pandas y NumPy',
    description: 'Limpieza de datos abiertos de Bolivia, filtrado vectorizado y generación de gráficos exploratorios.',
    module_name: 'Módulo 1: Fundamentos',
    class_number: 2,
    video_url: 'https://www.youtube.com/watch?v=vmEHCJofslg',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/vmEHCJofslg/hqdefault.jpg',
    duration: '62 min',
    instructor: 'MSc. Roberto Mendoza',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-15',
    access_level: 'paid',
    is_published: true,
    views_count: 112,
  },
  {
    id: 3,
    commission_slug: 'ia',
    course_id: 2,
    title: 'Clase 1: Arquitectura Transformer y Modelos de Lenguaje Abiertos',
    description: 'Cómo funcionan los tokens, embeddings y atención en LLMs locales aplicados a educación.',
    module_name: 'Módulo 1: Bases de IA Generativa',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=aircAruvnKk',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/aircAruvnKk/hqdefault.jpg',
    duration: '48 min',
    instructor: 'MSc. Juan Pablo Lima',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-20',
    access_level: 'members',
    is_published: true,
    views_count: 204,
  },
  {
    id: 4,
    commission_slug: 'robotica',
    course_id: 3,
    title: 'Clase 1: Electrónica Base, PWM y Control de Servomotores',
    description: 'Conexión segura en protoboard, calibración de servos y control de trayectoria en Arduino UNO.',
    module_name: 'Módulo 1: Hardware y Actuadores',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=fJWR7dBuc18',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/fJWR7dBuc18/hqdefault.jpg',
    duration: '58 min',
    instructor: 'Ing. Carlos Mamani',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-18',
    access_level: 'paid',
    is_published: true,
    views_count: 175,
  },
  {
    id: 5,
    commission_slug: 'iot',
    course_id: 4,
    title: 'Clase 1: Configuración de ESP32 y Lectura de Sensores PM2.5',
    description: 'Primer firmware en ESP-IDF/Arduino para monitoreo de calidad de aire en La Paz y El Alto.',
    module_name: 'Módulo 1: Nodos Sensores',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=fJWR7dBuc18',
    video_source: 'youtube',
    thumbnail_url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=640',
    duration: '51 min',
    instructor: 'Ing. Pamela Flores',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-22',
    access_level: 'paid',
    is_published: true,
    views_count: 96,
  },
  {
    id: 6,
    commission_slug: 'software',
    course_id: 5,
    title: 'Clase 1: Componentes, Estado y Tipado Estricto en React + TS',
    description: 'Arquitectura modular de interfaces, manejo de hooks y consumo de APIs REST.',
    module_name: 'Módulo 1: Frontend Moderno',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=SqcY0GlETPk',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/SqcY0GlETPk/hqdefault.jpg',
    duration: '65 min',
    instructor: 'Lic. Alejandro Choque',
    resources_url: 'https://github.com/ciencialink-bolivia',
    recorded_date: '2026-10-25',
    access_level: 'members',
    is_published: true,
    views_count: 134,
  },
  {
    id: 7,
    commission_slug: '3d',
    course_id: 6,
    title: 'Clase 1: Modelado Paramétrico de Piezas Mecánicas para FDM',
    description: 'Tolerancias de impresión, orientación de capas y exportación STL lista para producción.',
    module_name: 'Módulo 1: CAD Funcional',
    class_number: 1,
    video_url: 'https://www.youtube.com/watch?v=d3qGQ2utl2A',
    video_source: 'youtube',
    thumbnail_url: 'https://img.youtube.com/vi/d3qGQ2utl2A/hqdefault.jpg',
    duration: '47 min',
    instructor: 'Arq. Luis Pérez',
    resources_url: 'https://makerlink.bo',
    recorded_date: '2026-10-27',
    access_level: 'paid',
    is_published: true,
    views_count: 89,
  },
]

const SEED_PROJECTS: Project[] = [
  {
    id: 1,
    title: 'Brazo Robótico Inclusivo de Bajo Costo',
    description: 'Prótesis funcional impresa en 3D con control mioeléctrico y servomotores para personas con amputación en extremidad superior.',
    full_description:
      'Este proyecto desarrolla una prótesis transradial accesible y personalizable utilizando manufactura aditiva (impresión 3D en PLA+ y PETG) junto con sensores EMG de superficie que interpretan contracciones musculares del antebrazo.\n\n## Arquitectura y Metodología\nEl sistema emplea un microcontrolador ESP32 encargado de filtrar las señales mioeléctricas en tiempo real y accionar cinco servomotores de alto torque mediante tendones de nailon trenzado.\n\n## Estado Actual y Próximos Pasos\nActualmente se encuentra en fase de pruebas ergonómicas de agarre fino y resistencia mecánica junto con voluntarios, reduciendo en más de un 80% el costo frente a alternativas comerciales.',
    objectives: [
      'Reducir el costo total de fabricación por debajo de los 900 Bs.',
      'Implementar al menos 4 patrones de agarre configurables mediante sensores EMG.',
      'Publicar los planos STL y firmware bajo licencia abierta para replicabilidad en Bolivia.',
    ],
    team_members: 'Ing. Carlos Mamani, Arq. Luis Pérez y 6 estudiantes de Robótica y Diseño 3D',
    repository_url: 'https://github.com/ciencialink-bolivia',
    demo_url: '',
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
      'Diseñamos y desplegamos estaciones meteorológicas y de calidad del aire de bajo consumo energético, orientadas a generar datos abiertos en tiempo real sobre material particulado (PM2.5 y PM10), CO₂, temperatura y humedad en zonas urbanas y periurbanas.\n\n## Conectividad en Altura\nLos nodos utilizan módulos LoRa de 915 MHz alimentados con paneles solares compactos, enviando telemetría cada 5 minutos hacia gateways comunitarios sin depender de planes celulares costosos.\n\n## Impacto Comunitario\nLos datos recopilados se comparten con escuelas, investigadores y ciudadanía para visibilizar episodios de contaminación atmosférica y fomentar decisiones informadas.',
    objectives: [
      'Desplegar 12 nodos autónomos con alimentación solar en puntos estratégicos de La Paz y El Alto.',
      'Calibrar sensores ópticos de partículas PM2.5 frente a estaciones de referencia.',
      'Publicar un tablero abierto con históricos diarios descargables en formato CSV/JSON.',
    ],
    team_members: 'Ing. Pamela Flores, Ing. Sofía Méndez y equipo de Comisión IoT',
    repository_url: 'https://github.com/ciencialink-bolivia',
    demo_url: '',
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
      'Iniciativa de investigación aplicada para construir un tutor educativo abierto capaz de explicar conceptos de matemáticas, física, programación y ciencias naturales combinando castellano con quechua y aymara.\n\n## Corpus y Evaluación Pedagógica\nTrabajamos junto a docentes y hablantes nativos para curar glosarios científicos, ejemplos contextualizados a la realidad boliviana y pares de preguntas-respuestas revisados pedagógicamente.\n\n## Accesibilidad Offline\nEl objetivo técnico es cuantizar los modelos para que puedan ejecutarse en computadoras escolares modestas incluso en unidades educativas con conectividad limitada.',
    objectives: [
      'Construir un dataset educativo abierto con más de 10.000 ejemplos STEM bilingües.',
      'Evaluar la precisión pedagógica con docentes de secundaria en zonas rurales y urbanas.',
      'Empaquetar una versión ligera ejecutable sin conexión permanente a internet.',
    ],
    team_members: 'MSc. Roberto Mendoza, Lic. Gabriela Paz y 8 investigadores de IA',
    repository_url: 'https://github.com/ciencialink-bolivia',
    demo_url: '',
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
      'Plataforma institucional integral desarrollada por la Comisión de Software para centralizar la gestión de las 8 Comisiones Tecnológicas, el Hub de Cursos, la Videoteca de Clases Grabadas, el Repositorio Científico y la Memoria Institucional.\n\n## Arquitectura Técnica\nConstruida con React, TypeScript y Chakra UI en el frontend junto a una API Express en TypeScript con soporte dual para PostgreSQL y almacenamiento JSON local, preparada para despliegue ligero en contenedores sobre Coolify.\n\n## Enfoque Mobile-First\nOptimizada para consumo eficiente de datos y lectura fluida desde dispositivos móviles en todo el país, incluyendo panel administrativo con control por comisión.',
    objectives: [
      'Unificar cursos, videoteca, proyectos, papers y memorias en una sola plataforma administrable.',
      'Garantizar rendimiento ligero y diseño 100% responsivo para celulares y escritorio.',
      'Proveer gestión descentralizada por roles para cada coordinador de comisión.',
    ],
    team_members: 'Lic. Alejandro Choque y colaboradores de Comisión de Software',
    repository_url: 'https://github.com/TuGfaNat/ciencialink2025',
    demo_url: '',
    commission_slug: 'software',
    stage: 'Pruebas',
    progress_pct: 90,
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    leader: 'Lic. Alejandro Choque',
    tags: ['React', 'TypeScript', 'Coolify', 'Open Source'],
  },
]

const SEED_PAPERS: ScientificPaper[] = [
  {
    id: 1,
    title: 'Análisis de viabilidad para redes LoRaWAN en topografía accidentada de la hoyada paceña',
    abstract: 'Este estudio presenta un análisis empírico de propagación de radiofrecuencia a 915 MHz en entornos urbanos con fuertes desniveles topográficos en La Paz, demostrando una cobertura efectiva de hasta 6.8 km mediante repetidores solares autónomos.',
    authors: 'Ing. Pamela Flores, Lic. Alejandro Choque, Ing. Sofía Méndez',
    commission_slug: 'iot',
    category: 'Investigación Aplicada',
    published_date: 'Septiembre 2026',
    doi: '10.5281/zenodo.ciencialink.001',
    pdf_url: '#',
    downloads_count: 142,
  },
  {
    id: 2,
    title: 'Implementación de cinemática inversa con microcontroladores ESP32 en robótica manipuladora accesible',
    abstract: 'Se detalla el algoritmo simplificado para la resolución de cinemática inversa en tiempo real sobre microcontroladores de 32 bits, reduciendo el costo de controladores industriales en un 80% para prótesis y robots de entrenamiento.',
    authors: 'Ing. Carlos Mamani, Arq. Luis Pérez',
    commission_slug: 'robotica',
    category: 'Investigación Técnica',
    published_date: 'Agosto 2026',
    doi: '10.5281/zenodo.ciencialink.002',
    pdf_url: '#',
    downloads_count: 218,
  },
  {
    id: 3,
    title: 'Evaluación del impacto de metodologías activas STEM en escuelas secundarias públicas de Bolivia',
    abstract: 'Estudio cuantitativo longitudinal sobre 450 estudiantes tras 12 semanas de talleres prácticos de robótica y programación, evidenciando un incremento del 42% en el interés por carreras científicas y tecnológicas.',
    authors: 'Lic. Gabriela Paz, MSc. Roberto Mendoza',
    commission_slug: 'divulgacion',
    category: 'Divulgación y Pedagogía',
    published_date: 'Julio 2026',
    doi: '10.5281/zenodo.ciencialink.003',
    pdf_url: '#',
    downloads_count: 310,
  },
  {
    id: 4,
    title: 'Optimización de topologías de filamento reciclado PET en manufactura aditiva FDM',
    abstract: 'Caracterización de esfuerzos mecánicos y temperatura de extrusión óptima para piezas estructurales utilizando filamento fabricado a partir de botellas PET recicladas en el altiplano boliviano.',
    authors: 'Arq. Luis Pérez, Dra. Valeria Ramos',
    commission_slug: '3d',
    category: 'Sostenibilidad y Manufactura',
    published_date: 'Junio 2026',
    doi: '10.5281/zenodo.ciencialink.004',
    pdf_url: '#',
    downloads_count: 185,
  },
]

const SEED_ENROLLMENTS: Enrollment[] = [
  {
    id: 1,
    course_id: 1,
    student_name: 'Lucía Fernández Quispe',
    student_email: 'lucia.fernandez@umsa.bo',
    student_phone: '+591 71234567',
    status: 'confirmed',
    created_at: '2026-11-18T14:20:00.000Z',
  },
  {
    id: 2,
    course_id: 3,
    student_name: 'Mateo Condori Vargas',
    student_email: 'mateo.condori@gmail.com',
    student_phone: '+591 76543210',
    status: 'pending',
    created_at: '2026-11-25T19:05:00.000Z',
  },
]

const SEED_MILESTONES: Milestone[] = [
  {
    id: 1,
    year: '2024',
    date_str: 'Noviembre 2024',
    title: 'Nacimiento de CienciaLink Bolivia',
    description: 'Consolidación del núcleo fundador de estudiantes, docentes e ingenieros apasionados por democratizar la educación científica en el país.',
    author: 'Comité Fundador CienciaLink',
    content:
      'En noviembre de 2024, un grupo de 15 estudiantes universitarios, docentes e ingenieros bolivianos decidió unir esfuerzos para cerrar la brecha entre la teoría académica y la práctica tecnológica real.\n\n## El origen de una comunidad en movimiento\nCienciaLink Bolivia nació con una convicción clara: la ciencia y la tecnología no deben quedarse encerradas en aulas ni laboratorios inaccesibles. Desde el primer encuentro se definió una estructura abierta, colaborativa y orientada a proyectos tangibles.\n\n## Primeros pasos y visión\nDurante los primeros meses se diseñó el plan de comisiones técnicas, el enfoque pedagógico práctico con kits accesibles y la hoja de ruta para articular universidades, colegios y talento joven en todo el país.',
    category: 'Logro',
    impact_metric: '15 Pioneros Fundadores',
    image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
  },
  {
    id: 2,
    year: '2025',
    date_str: 'Mayo 2025',
    title: 'Primera Semana STEM Bolivia',
    description: 'Jornada nacional de talleres prácticos de robótica, electrónica, diseño 3D e inteligencia artificial para jóvenes escolares.',
    author: 'Lic. Gabriela Paz',
    content:
      'Durante cinco días consecutivos en mayo de 2025, más de 600 estudiantes de secundaria y primeros semestres universitarios participaron en la Primera Semana STEM organizada por CienciaLink Bolivia.\n\n## Talleres prácticos y prototipado en vivo\nCada jornada combinó sesiones de electrónica básica con Arduino, modelado 3D, introducción a inteligencia artificial y demostraciones de robótica móvil. Los participantes armaron y programaron sus propios circuitos desde cero.\n\n## Impacto en la comunidad educativa\nDocentes y padres de familia destacaron el formato práctico y cercano de las sesiones, consolidando la demanda por ciclos formativos continuos y clubes tecnológicos escolares.',
    category: 'Evento',
    impact_metric: '+600 Estudiantes',
    image_url: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
  },
  {
    id: 3,
    year: '2025',
    date_str: 'Agosto 2025',
    title: 'Convenio con Fundación Patiño y UMSA',
    description: 'Acuerdos de cooperación académica para facilitación de espacios de laboratorio, mentores y certámenes formativos.',
    author: 'MSc. Roberto Mendoza',
    content:
      'En agosto de 2025 se formalizaron alianzas estratégicas clave con espacios culturales y académicos de referencia en Bolivia, fortaleciendo la capacidad operativa y formativa de nuestras comisiones.\n\n## Espacios y mentoría especializada\nGracias a esta cooperación, los equipos de robótica, IoT e inteligencia artificial accedieron a ambientes equipados para prácticas presenciales, charlas magistrales y revisión técnica de proyectos.\n\n## Proyección institucional\nEstos acuerdos sentaron las bases para certámenes interdepartamentales y para la apertura del Repositorio Científico abierto de CienciaLink Bolivia.',
    category: 'Convenio',
    impact_metric: '2 Convenios Clave',
    image_url: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=900',
  },
  {
    id: 4,
    year: '2026',
    date_str: 'Enero 2026',
    title: 'Lanzamiento del Torneo LINKUP & Alianza MakerLink',
    description: 'Certamen interdepartamental de prototipado tecnológico y articulación con MakerLink para manufactura y fabricación aditiva.',
    author: 'Ing. Carlos Mamani',
    content:
      'El inicio de 2026 marcó un punto de inflexión para la comunidad con el lanzamiento del Torneo LINKUP y la articulación oficial con nuestra startup aliada de manufactura digital, MakerLink.\n\n## 40 equipos resolviendo desafíos reales\nEstudiantes de distintas regiones presentaron prototipos funcionales en robótica autónoma, sensórica ambiental IoT e inteligencia artificial aplicada, acompañados por mentores de las 8 Comisiones Tecnológicas.\n\n## Del diseño digital a la fabricación real\nLa alianza con MakerLink permitió a los equipos fabricar chasis en corte láser e impresión 3D industrial, elevando la calidad de los prototipos presentados y acercando a los jóvenes a procesos reales de ingeniería.',
    category: 'Evento',
    impact_metric: '40 Equipos Competidores',
    image_url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=900',
  },
]

const SEED_WALL_POSTS: CommissionPost[] = [
  {
    id: 1,
    commission_slug: 'ia',
    author_name: 'MSc. Roberto Mendoza',
    author_role: 'Coordinador de IA',
    content: 'Ya están disponibles las clases grabadas del Módulo 1 de Python y el inicio de LLMs en la nueva Videoteca.',
    tags: ['Anuncio', 'Clases', 'IA'],
    likes_count: 14,
    created_at: new Date().toLocaleDateString('es-BO'),
  },
]

const SEED_COMMUNITY_MEMBERS: CommunityMember[] = [
  {
    id: 1,
    full_name: 'Camila Rocha (Miembro Activo)',
    email: 'miembro@ciencialink.bo',
    role_label: 'Miembro de Comunidad',
    commission_slug: null,
    can_watch_classes: true,
    created_at: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 2,
    full_name: 'Diego Quispe (Encargado de Apoyo)',
    email: 'encargado@ciencialink.bo',
    role_label: 'Gente Encargada / Mentor',
    commission_slug: null,
    can_watch_classes: true,
    created_at: '2026-11-12T10:00:00.000Z',
  },
]

const createInitialLocalDb = (): LocalDatabase => ({
  commissions: [...SEED_COMMISSIONS],
  commission_wall_posts: [...SEED_WALL_POSTS],
  courses: [...SEED_COURSES],
  recorded_classes: [...SEED_RECORDED_CLASSES],
  projects: [...SEED_PROJECTS],
  scientific_papers: [...SEED_PAPERS],
  enrollments: [...SEED_ENROLLMENTS],
  community_members: [...SEED_COMMUNITY_MEMBERS],
  newsletter_subscribers: [
    {
      id: 1,
      email: 'comunidad@ciencialink.bo',
      full_name: 'Comunidad CienciaLink',
      interest_area: 'STEM General',
      created_at: '2026-11-01T12:00:00.000Z',
    },
  ],
  milestones: [...SEED_MILESTONES],
})

export const detectVideoSource = (url: string): VideoSource => {
  const lower = url.toLowerCase()
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube'
  if (lower.includes('vimeo.com')) return 'vimeo'
  if (lower.includes('drive.google.com')) return 'drive'
  if (lower.startsWith('/uploads/') || lower.includes('/uploads/videos/')) return 'upload'
  return 'external'
}

export const extractYoutubeThumbnail = (url: string): string | undefined => {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/)
  if (match?.[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`
  }
  return undefined
}

class DataStore {
  private pgPool: Pool | null = null
  private localDb: LocalDatabase

  constructor() {
    const databaseUrl = process.env.DATABASE_URL
    if (databaseUrl) {
      console.log('[DB] Conectando a PostgreSQL local...')
      this.pgPool = new Pool({
        connectionString: databaseUrl,
        max: 10,
        idleTimeoutMillis: 30000,
      })
    }
    this.localDb = this.loadLocalDb()
  }

  public getMode(): string {
    return this.pgPool ? 'PostgreSQL' : 'Local JSON Store'
  }

  private loadLocalDb(): LocalDatabase {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
      }
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf8')
        const parsed = JSON.parse(raw) as Partial<LocalDatabase>
        const fallback = createInitialLocalDb()
        return {
          commissions: parsed.commissions?.length ? parsed.commissions : fallback.commissions,
          commission_wall_posts: parsed.commission_wall_posts ?? fallback.commission_wall_posts,
          courses: parsed.courses ?? fallback.courses,
          recorded_classes: parsed.recorded_classes?.length
            ? parsed.recorded_classes.map((rc) => {
                const seed = SEED_RECORDED_CLASSES.find((s) => s.id === rc.id)
                const fixedThumb =
                  rc.thumbnail_url?.includes('xPlN_Tk3hfg')
                    ? 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=640'
                    : rc.thumbnail_url
                return {
                  ...rc,
                  thumbnail_url: fixedThumb,
                  access_level: rc.access_level || seed?.access_level || 'paid',
                }
              })
            : fallback.recorded_classes,
          projects: parsed.projects?.length
            ? parsed.projects.map((p) => {
                const seed = SEED_PROJECTS.find((s) => s.id === p.id)
                return {
                  ...p,
                  full_description: p.full_description || seed?.full_description || '',
                  objectives: p.objectives?.length ? p.objectives : seed?.objectives || [],
                  team_members: p.team_members || seed?.team_members || '',
                  repository_url: p.repository_url ?? seed?.repository_url ?? '',
                  demo_url: p.demo_url ?? seed?.demo_url ?? '',
                }
              })
            : fallback.projects,
          scientific_papers: parsed.scientific_papers ?? fallback.scientific_papers,
          enrollments: parsed.enrollments?.length
            ? parsed.enrollments.map((e) => ({
                ...e,
                has_class_access: e.has_class_access !== undefined ? Boolean(e.has_class_access) : e.status === 'paid',
              }))
            : fallback.enrollments,
          community_members: parsed.community_members?.length
            ? parsed.community_members
            : fallback.community_members,
          newsletter_subscribers: parsed.newsletter_subscribers ?? fallback.newsletter_subscribers,
          milestones: parsed.milestones?.length
            ? parsed.milestones.map((m) => {
                const seed = SEED_MILESTONES.find((s) => s.id === m.id)
                return {
                  ...m,
                  author: m.author || seed?.author || 'Equipo CienciaLink Bolivia',
                  content: m.content || seed?.content || '',
                }
              })
            : fallback.milestones,
        }
      }
      const initial = createInitialLocalDb()
      this.saveLocalDb(initial)
      return initial
    } catch (err) {
      console.error('[DB] Error cargando db.json, usando memoria inicial:', err)
      return createInitialLocalDb()
    }
  }

  private saveLocalDb(data: LocalDatabase = this.localDb) {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true })
      }
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8')
    } catch (err) {
      console.error('[DB] Error guardando db.json:', err)
    }
  }

  private nextId(items: { id: number }[]): number {
    return items.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1
  }

  public async init(): Promise<void> {
    if (!this.pgPool) return
    const maxAttempts = 5
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        await this.pgPool.query('select 1')
        break
      } catch (err: any) {
        if (attempt === maxAttempts) {
          console.error('[DB] No se pudo conectar a PostgreSQL tras varios intentos:', err.message)
          return
        }
        console.warn(`[DB] Esperando a PostgreSQL (intento ${attempt}/${maxAttempts})...`)
        await new Promise((resolve) => setTimeout(resolve, 2000))
      }
    }
    try {
      await this.pgPool.query(`
        create table if not exists commissions (
          id serial primary key,
          slug text unique not null,
          name text not null,
          short_name text not null,
          description text not null,
          color text not null,
          icon text not null,
          leader_name text not null,
          leader_role text not null,
          leader_avatar text,
          members_count integer default 0,
          active_projects_count integer default 0,
          created_at timestamp with time zone default now()
        );

        create table if not exists commission_wall_posts (
          id serial primary key,
          commission_slug text references commissions(slug) on delete cascade,
          author_name text not null,
          author_role text not null,
          content text not null,
          tags text[] default '{}',
          likes_count integer default 0,
          created_at timestamp with time zone default now()
        );

        create table if not exists courses (
          id serial primary key,
          commission_slug text references commissions(slug) on delete set null,
          title text not null,
          description text not null,
          image text not null,
          price numeric not null default 0,
          instructor text not null,
          duration text not null,
          schedule text not null,
          modality text not null,
          category text not null,
          created_at timestamp with time zone default now()
        );

        create table if not exists recorded_classes (
          id serial primary key,
          commission_slug text not null references commissions(slug) on delete cascade,
          course_id integer not null references courses(id) on delete cascade,
          title text not null,
          description text not null default '',
          module_name text not null default 'Módulo 1',
          class_number integer not null default 1,
          video_url text not null,
          video_source text not null default 'youtube',
          thumbnail_url text,
          duration text not null default '45 min',
          instructor text not null default 'Equipo CienciaLink',
          resources_url text,
          recorded_date text not null,
          access_level text not null default 'paid',
          is_published boolean not null default true,
          views_count integer not null default 0,
          created_at timestamp with time zone default now()
        );
        alter table recorded_classes add column if not exists access_level text not null default 'paid';

        create table if not exists scientific_papers (
          id serial primary key,
          title text not null,
          abstract text not null,
          authors text not null,
          commission_slug text,
          category text not null,
          published_date text not null,
          doi text,
          pdf_url text,
          downloads_count integer default 0,
          created_at timestamp with time zone default now()
        );

        create table if not exists projects (
          id serial primary key,
          title text not null,
          description text not null,
          full_description text default '',
          objectives text[] default '{}',
          team_members text default '',
          repository_url text default '',
          demo_url text default '',
          commission_slug text,
          stage text not null,
          progress_pct integer default 0,
          image_url text,
          leader text not null,
          tags text[] default '{}',
          created_at timestamp with time zone default now()
        );
        alter table projects add column if not exists full_description text default '';
        alter table projects add column if not exists objectives text[] default '{}';
        alter table projects add column if not exists team_members text default '';
        alter table projects add column if not exists repository_url text default '';
        alter table projects add column if not exists demo_url text default '';

        create table if not exists enrollments (
          id serial primary key,
          course_id integer references courses(id) on delete cascade,
          student_name text not null,
          student_email text not null,
          student_phone text not null,
          status text default 'pending',
          has_class_access boolean default false,
          created_at timestamp with time zone default now()
        );
        alter table enrollments add column if not exists has_class_access boolean default false;

        create table if not exists community_members (
          id serial primary key,
          full_name text not null,
          email text unique not null,
          role_label text not null default 'Miembro de Comunidad',
          commission_slug text,
          can_watch_classes boolean not null default true,
          created_at timestamp with time zone default now()
        );

        create table if not exists newsletter_subscribers (
          id serial primary key,
          email text unique not null,
          full_name text,
          interest_area text,
          created_at timestamp with time zone default now()
        );

        create table if not exists milestones (
          id serial primary key,
          year text not null,
          date_str text not null,
          title text not null,
          description text not null,
          content text default '',
          author text default 'Equipo CienciaLink Bolivia',
          category text not null,
          impact_metric text,
          image_url text,
          created_at timestamp with time zone default now()
        );
        alter table milestones add column if not exists content text default '';
        alter table milestones add column if not exists author text default 'Equipo CienciaLink Bolivia';
      `)

      const commCount = await this.pgPool.query('select count(*) from commissions')
      if (parseInt(commCount.rows[0].count, 10) === 0) {
        for (const c of SEED_COMMISSIONS) {
          await this.pgPool.query(
            `insert into commissions (slug, name, short_name, description, color, icon, leader_name, leader_role, leader_avatar, members_count, active_projects_count)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) on conflict (slug) do nothing`,
            [c.slug, c.name, c.short_name, c.description, c.color, c.icon, c.leader_name, c.leader_role, c.leader_avatar, c.members_count, c.active_projects_count]
          )
        }
      }

      const coursesCount = await this.pgPool.query('select count(*) from courses')
      if (parseInt(coursesCount.rows[0].count, 10) === 0) {
        for (const course of SEED_COURSES) {
          await this.pgPool.query(
            `insert into courses (commission_slug, title, description, image, price, instructor, duration, schedule, modality, category)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
            [course.commission_slug, course.title, course.description, course.image, course.price, course.instructor, course.duration, course.schedule, course.modality, course.category]
          )
        }
      }

      const classesCount = await this.pgPool.query('select count(*) from recorded_classes')
      if (parseInt(classesCount.rows[0].count, 10) === 0) {
        for (const rc of SEED_RECORDED_CLASSES) {
          await this.pgPool.query(
            `insert into recorded_classes (commission_slug, course_id, title, description, module_name, class_number, video_url, video_source, thumbnail_url, duration, instructor, resources_url, recorded_date, access_level, is_published, views_count)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
            [rc.commission_slug, rc.course_id, rc.title, rc.description, rc.module_name, rc.class_number, rc.video_url, rc.video_source, rc.thumbnail_url, rc.duration, rc.instructor, rc.resources_url, rc.recorded_date, rc.access_level || 'paid', rc.is_published, rc.views_count]
          )
        }
      }

      const membersCount = await this.pgPool.query('select count(*) from community_members')
      if (parseInt(membersCount.rows[0].count, 10) === 0) {
        for (const member of SEED_COMMUNITY_MEMBERS) {
          await this.pgPool.query(
            `insert into community_members (full_name, email, role_label, commission_slug, can_watch_classes)
             values ($1,$2,$3,$4,$5) on conflict (email) do nothing`,
            [member.full_name, member.email.toLowerCase(), member.role_label, member.commission_slug ?? null, member.can_watch_classes]
          )
        }
      }

      const projectsCount = await this.pgPool.query('select count(*) from projects')
      if (parseInt(projectsCount.rows[0].count, 10) === 0) {
        for (const p of SEED_PROJECTS) {
          await this.pgPool.query(
            `insert into projects (title, description, full_description, objectives, team_members, repository_url, demo_url, commission_slug, stage, progress_pct, image_url, leader, tags)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)`,
            [
              p.title,
              p.description,
              p.full_description || '',
              p.objectives || [],
              p.team_members || '',
              p.repository_url || '',
              p.demo_url || '',
              p.commission_slug,
              p.stage,
              p.progress_pct,
              p.image_url,
              p.leader,
              p.tags,
            ]
          )
        }
      }

      const papersCount = await this.pgPool.query('select count(*) from scientific_papers')
      if (parseInt(papersCount.rows[0].count, 10) === 0) {
        for (const paper of SEED_PAPERS) {
          await this.pgPool.query(
            `insert into scientific_papers (title, abstract, authors, commission_slug, category, published_date, doi, pdf_url, downloads_count)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [paper.title, paper.abstract, paper.authors, paper.commission_slug, paper.category, paper.published_date, paper.doi || '', paper.pdf_url || '#', paper.downloads_count || 0]
          )
        }
      }

      const wallCount = await this.pgPool.query('select count(*) from commission_wall_posts')
      if (parseInt(wallCount.rows[0].count, 10) === 0) {
        for (const post of SEED_WALL_POSTS) {
          await this.pgPool.query(
            `insert into commission_wall_posts (commission_slug, author_name, author_role, content, tags, likes_count)
             values ($1,$2,$3,$4,$5,$6)`,
            [post.commission_slug, post.author_name, post.author_role, post.content, post.tags, post.likes_count]
          )
        }
      }

      const milestonesCount = await this.pgPool.query('select count(*) from milestones')
      if (parseInt(milestonesCount.rows[0].count, 10) === 0) {
        for (const m of SEED_MILESTONES) {
          await this.pgPool.query(
            `insert into milestones (year, date_str, title, description, content, author, category, impact_metric, image_url)
             values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [m.year, m.date_str, m.title, m.description, m.content || '', m.author || 'Equipo CienciaLink Bolivia', m.category, m.impact_metric || '', m.image_url || '']
          )
        }
      }
    } catch (err: any) {
      console.error('[DB] Error inicializando PostgreSQL:', err.message)
    }
  }

  // ==================== COMMISSIONS ====================
  async getCommissions(): Promise<Commission[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from commissions order by id asc')
      return res.rows
    }
    return this.localDb.commissions
  }

  async updateCommission(slug: string, patch: Partial<Commission>): Promise<Commission | null> {
    if (this.pgPool) {
      const current = await this.pgPool.query('select * from commissions where slug = $1', [slug])
      if (current.rows.length === 0) return null
      const c = current.rows[0]
      const res = await this.pgPool.query(
        `update commissions set
           name = $1, short_name = $2, description = $3, color = $4,
           leader_name = $5, leader_role = $6, leader_avatar = $7,
           members_count = $8, active_projects_count = $9
         where slug = $10 returning *`,
        [
          patch.name ?? c.name,
          patch.short_name ?? c.short_name,
          patch.description ?? c.description,
          patch.color ?? c.color,
          patch.leader_name ?? c.leader_name,
          patch.leader_role ?? c.leader_role,
          patch.leader_avatar ?? c.leader_avatar,
          patch.members_count ?? c.members_count,
          patch.active_projects_count ?? c.active_projects_count,
          slug,
        ]
      )
      return res.rows[0]
    }
    const idx = this.localDb.commissions.findIndex((c) => c.slug === slug)
    if (idx === -1) return null
    this.localDb.commissions[idx] = { ...this.localDb.commissions[idx], ...patch, slug }
    this.saveLocalDb()
    return this.localDb.commissions[idx]
  }

  // ==================== WALL POSTS ====================
  async getWallPosts(slug: string): Promise<CommissionPost[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        'select * from commission_wall_posts where commission_slug = $1 order by created_at desc',
        [slug]
      )
      return res.rows
    }
    return this.localDb.commission_wall_posts.filter((p) => p.commission_slug === slug)
  }

  async addWallPost(post: Omit<CommissionPost, 'id' | 'likes_count' | 'created_at'>): Promise<CommissionPost> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into commission_wall_posts (commission_slug, author_name, author_role, content, tags)
         values ($1, $2, $3, $4, $5) returning *`,
        [post.commission_slug, post.author_name, post.author_role, post.content, post.tags]
      )
      return res.rows[0]
    }
    const created: CommissionPost = {
      id: this.nextId(this.localDb.commission_wall_posts),
      commission_slug: post.commission_slug,
      author_name: post.author_name,
      author_role: post.author_role,
      content: post.content,
      tags: post.tags,
      likes_count: 0,
      created_at: new Date().toLocaleDateString('es-BO'),
    }
    this.localDb.commission_wall_posts.unshift(created)
    this.saveLocalDb()
    return created
  }

  // ==================== COURSES ====================
  async getCourses(commissionSlug?: string): Promise<Course[]> {
    if (this.pgPool) {
      if (commissionSlug) {
        const res = await this.pgPool.query(
          'select * from courses where commission_slug = $1 order by id desc',
          [commissionSlug]
        )
        return res.rows.map((r) => ({ ...r, price: Number(r.price) }))
      }
      const res = await this.pgPool.query('select * from courses order by id desc')
      return res.rows.map((r) => ({ ...r, price: Number(r.price) }))
    }
    const list = commissionSlug
      ? this.localDb.courses.filter((c) => c.commission_slug === commissionSlug)
      : this.localDb.courses
    return [...list].sort((a, b) => b.id - a.id)
  }

  async getCourseById(id: number): Promise<Course | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from courses where id = $1', [id])
      if (!res.rows[0]) return null
      return { ...res.rows[0], price: Number(res.rows[0].price) }
    }
    return this.localDb.courses.find((c) => c.id === id) || null
  }

  async createCourse(input: Omit<Course, 'id' | 'created_at'>): Promise<Course> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into courses (commission_slug, title, description, image, price, instructor, duration, schedule, modality, category)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning *`,
        [
          input.commission_slug,
          input.title,
          input.description,
          input.image,
          Number(input.price) || 0,
          input.instructor,
          input.duration,
          input.schedule,
          input.modality,
          input.category,
        ]
      )
      return { ...res.rows[0], price: Number(res.rows[0].price) }
    }
    const created: Course = {
      ...input,
      id: this.nextId(this.localDb.courses),
      price: Number(input.price) || 0,
      created_at: new Date().toISOString(),
    }
    this.localDb.courses.push(created)
    this.saveLocalDb()
    return created
  }

  async updateCourse(id: number, patch: Partial<Course>): Promise<Course | null> {
    if (this.pgPool) {
      const current = await this.getCourseById(id)
      if (!current) return null
      const res = await this.pgPool.query(
        `update courses set
           commission_slug=$1, title=$2, description=$3, image=$4, price=$5,
           instructor=$6, duration=$7, schedule=$8, modality=$9, category=$10
         where id=$11 returning *`,
        [
          patch.commission_slug ?? current.commission_slug,
          patch.title ?? current.title,
          patch.description ?? current.description,
          patch.image ?? current.image,
          patch.price !== undefined ? Number(patch.price) : current.price,
          patch.instructor ?? current.instructor,
          patch.duration ?? current.duration,
          patch.schedule ?? current.schedule,
          patch.modality ?? current.modality,
          patch.category ?? current.category,
          id,
        ]
      )
      if (patch.commission_slug && patch.commission_slug !== current.commission_slug) {
        await this.pgPool.query(
          'update recorded_classes set commission_slug = $1 where course_id = $2',
          [patch.commission_slug, id]
        )
      }
      return { ...res.rows[0], price: Number(res.rows[0].price) }
    }
    const idx = this.localDb.courses.findIndex((c) => c.id === id)
    if (idx === -1) return null
    this.localDb.courses[idx] = {
      ...this.localDb.courses[idx],
      ...patch,
      id,
      price: patch.price !== undefined ? Number(patch.price) : this.localDb.courses[idx].price,
    }
    // Si cambió la comisión del curso, sincronizar las clases grabadas de ese curso
    if (patch.commission_slug) {
      this.localDb.recorded_classes = this.localDb.recorded_classes.map((rc) =>
        rc.course_id === id ? { ...rc, commission_slug: patch.commission_slug! } : rc
      )
    }
    this.saveLocalDb()
    return this.localDb.courses[idx]
  }

  async deleteCourse(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from courses where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.courses.length
    this.localDb.courses = this.localDb.courses.filter((c) => c.id !== id)
    this.localDb.recorded_classes = this.localDb.recorded_classes.filter((rc) => rc.course_id !== id)
    if (this.localDb.courses.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  // ==================== RECORDED CLASSES ====================
  async getRecordedClasses(filters: {
    commissionSlug?: string
    courseId?: number
    onlyPublished?: boolean
  } = {}): Promise<RecordedClass[]> {
    if (this.pgPool) {
      const conditions: string[] = []
      const params: any[] = []
      if (filters.commissionSlug) {
        params.push(filters.commissionSlug)
        conditions.push(`commission_slug = $${params.length}`)
      }
      if (filters.courseId) {
        params.push(filters.courseId)
        conditions.push(`course_id = $${params.length}`)
      }
      if (filters.onlyPublished) {
        conditions.push('is_published = true')
      }
      const where = conditions.length ? `where ${conditions.join(' and ')}` : ''
      const res = await this.pgPool.query(
        `select * from recorded_classes ${where} order by course_id asc, class_number asc, id desc`,
        params
      )
      return res.rows
    }
    let list = [...this.localDb.recorded_classes]
    if (filters.commissionSlug) {
      list = list.filter((rc) => rc.commission_slug === filters.commissionSlug)
    }
    if (filters.courseId) {
      list = list.filter((rc) => rc.course_id === filters.courseId)
    }
    if (filters.onlyPublished) {
      list = list.filter((rc) => rc.is_published)
    }
    return list.sort((a, b) => a.course_id - b.course_id || a.class_number - b.class_number || b.id - a.id)
  }

  async getRecordedClassById(id: number): Promise<RecordedClass | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from recorded_classes where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.recorded_classes.find((rc) => rc.id === id) || null
  }

  async createRecordedClass(input: Omit<RecordedClass, 'id' | 'views_count' | 'created_at'>): Promise<RecordedClass> {
    const videoSource = input.video_source || detectVideoSource(input.video_url)
    const thumbnail = input.thumbnail_url || extractYoutubeThumbnail(input.video_url) || ''

    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into recorded_classes (
          commission_slug, course_id, title, description, module_name, class_number,
          video_url, video_source, thumbnail_url, duration, instructor, resources_url,
          recorded_date, access_level, is_published
        ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) returning *`,
        [
          input.commission_slug,
          Number(input.course_id),
          input.title,
          input.description || '',
          input.module_name || 'Módulo 1',
          Number(input.class_number) || 1,
          input.video_url,
          videoSource,
          thumbnail,
          input.duration || '45 min',
          input.instructor || 'Equipo CienciaLink',
          input.resources_url || '',
          input.recorded_date || new Date().toISOString().slice(0, 10),
          input.access_level || 'paid',
          input.is_published !== undefined ? Boolean(input.is_published) : true,
        ]
      )
      return res.rows[0]
    }
    const created: RecordedClass = {
      ...input,
      id: this.nextId(this.localDb.recorded_classes),
      course_id: Number(input.course_id),
      class_number: Number(input.class_number) || 1,
      video_source: videoSource,
      thumbnail_url: thumbnail,
      access_level: input.access_level || 'paid',
      is_published: input.is_published !== undefined ? Boolean(input.is_published) : true,
      views_count: 0,
      created_at: new Date().toISOString(),
    }
    this.localDb.recorded_classes.push(created)
    this.saveLocalDb()
    return created
  }

  async updateRecordedClass(id: number, patch: Partial<RecordedClass>): Promise<RecordedClass | null> {
    const current = await this.getRecordedClassById(id)
    if (!current) return null
    const nextUrl = patch.video_url ?? current.video_url
    const nextSource = patch.video_source ?? (patch.video_url ? detectVideoSource(nextUrl) : current.video_source)
    const nextThumb =
      patch.thumbnail_url !== undefined
        ? patch.thumbnail_url
        : patch.video_url
        ? extractYoutubeThumbnail(nextUrl) || current.thumbnail_url
        : current.thumbnail_url

    if (this.pgPool) {
      const res = await this.pgPool.query(
        `update recorded_classes set
           commission_slug=$1, course_id=$2, title=$3, description=$4, module_name=$5,
           class_number=$6, video_url=$7, video_source=$8, thumbnail_url=$9,
           duration=$10, instructor=$11, resources_url=$12, recorded_date=$13, access_level=$14, is_published=$15
         where id=$16 returning *`,
        [
          patch.commission_slug ?? current.commission_slug,
          patch.course_id !== undefined ? Number(patch.course_id) : current.course_id,
          patch.title ?? current.title,
          patch.description ?? current.description,
          patch.module_name ?? current.module_name,
          patch.class_number !== undefined ? Number(patch.class_number) : current.class_number,
          nextUrl,
          nextSource,
          nextThumb || '',
          patch.duration ?? current.duration,
          patch.instructor ?? current.instructor,
          patch.resources_url ?? current.resources_url ?? '',
          patch.recorded_date ?? current.recorded_date,
          patch.access_level ?? current.access_level ?? 'paid',
          patch.is_published !== undefined ? Boolean(patch.is_published) : current.is_published,
          id,
        ]
      )
      return res.rows[0]
    }
    const idx = this.localDb.recorded_classes.findIndex((rc) => rc.id === id)
    if (idx === -1) return null
    this.localDb.recorded_classes[idx] = {
      ...current,
      ...patch,
      id,
      course_id: patch.course_id !== undefined ? Number(patch.course_id) : current.course_id,
      class_number: patch.class_number !== undefined ? Number(patch.class_number) : current.class_number,
      video_url: nextUrl,
      video_source: nextSource,
      thumbnail_url: nextThumb,
      access_level: patch.access_level ?? current.access_level ?? 'paid',
    }
    this.saveLocalDb()
    return this.localDb.recorded_classes[idx]
  }

  async deleteRecordedClass(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from recorded_classes where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.recorded_classes.length
    this.localDb.recorded_classes = this.localDb.recorded_classes.filter((rc) => rc.id !== id)
    if (this.localDb.recorded_classes.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  async incrementRecordedClassViews(id: number): Promise<number> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        'update recorded_classes set views_count = views_count + 1 where id = $1 returning views_count',
        [id]
      )
      return res.rows[0]?.views_count ?? 0
    }
    const item = this.localDb.recorded_classes.find((rc) => rc.id === id)
    if (!item) return 0
    item.views_count += 1
    this.saveLocalDb()
    return item.views_count
  }

  // ==================== PROJECTS ====================
  async getProjects(commissionSlug?: string): Promise<Project[]> {
    if (this.pgPool) {
      if (commissionSlug) {
        const res = await this.pgPool.query(
          'select * from projects where commission_slug = $1 order by progress_pct desc',
          [commissionSlug]
        )
        return res.rows
      }
      const res = await this.pgPool.query('select * from projects order by progress_pct desc')
      return res.rows
    }
    const list = commissionSlug
      ? this.localDb.projects.filter((p) => p.commission_slug === commissionSlug)
      : this.localDb.projects
    return [...list].sort((a, b) => b.progress_pct - a.progress_pct)
  }

  async getProjectById(id: number): Promise<Project | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from projects where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.projects.find((p) => p.id === id) || null
  }

  async createProject(input: Omit<Project, 'id' | 'created_at'>): Promise<Project> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into projects (title, description, full_description, objectives, team_members, repository_url, demo_url, commission_slug, stage, progress_pct, image_url, leader, tags)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning *`,
        [
          input.title,
          input.description,
          input.full_description || '',
          input.objectives || [],
          input.team_members || '',
          input.repository_url || '',
          input.demo_url || '',
          input.commission_slug,
          input.stage,
          Number(input.progress_pct) || 0,
          input.image_url,
          input.leader,
          input.tags || [],
        ]
      )
      return res.rows[0]
    }
    const created: Project = {
      ...input,
      id: this.nextId(this.localDb.projects),
      full_description: input.full_description || '',
      objectives: input.objectives || [],
      team_members: input.team_members || '',
      repository_url: input.repository_url || '',
      demo_url: input.demo_url || '',
      progress_pct: Number(input.progress_pct) || 0,
      tags: input.tags || [],
      created_at: new Date().toISOString(),
    }
    this.localDb.projects.push(created)
    this.saveLocalDb()
    return created
  }

  async updateProject(id: number, patch: Partial<Project>): Promise<Project | null> {
    if (this.pgPool) {
      const curRes = await this.pgPool.query('select * from projects where id = $1', [id])
      const c = curRes.rows[0]
      if (!c) return null
      const res = await this.pgPool.query(
        `update projects set title=$1, description=$2, full_description=$3, objectives=$4, team_members=$5, repository_url=$6, demo_url=$7, commission_slug=$8, stage=$9, progress_pct=$10, image_url=$11, leader=$12, tags=$13
         where id=$14 returning *`,
        [
          patch.title ?? c.title,
          patch.description ?? c.description,
          patch.full_description ?? c.full_description ?? '',
          patch.objectives ?? c.objectives ?? [],
          patch.team_members ?? c.team_members ?? '',
          patch.repository_url ?? c.repository_url ?? '',
          patch.demo_url ?? c.demo_url ?? '',
          patch.commission_slug ?? c.commission_slug,
          patch.stage ?? c.stage,
          patch.progress_pct !== undefined ? Number(patch.progress_pct) : c.progress_pct,
          patch.image_url ?? c.image_url,
          patch.leader ?? c.leader,
          patch.tags ?? c.tags,
          id,
        ]
      )
      return res.rows[0]
    }
    const idx = this.localDb.projects.findIndex((p) => p.id === id)
    if (idx === -1) return null
    this.localDb.projects[idx] = {
      ...this.localDb.projects[idx],
      ...patch,
      id,
      progress_pct: patch.progress_pct !== undefined ? Number(patch.progress_pct) : this.localDb.projects[idx].progress_pct,
    }
    this.saveLocalDb()
    return this.localDb.projects[idx]
  }

  async deleteProject(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from projects where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.projects.length
    this.localDb.projects = this.localDb.projects.filter((p) => p.id !== id)
    if (this.localDb.projects.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  // ==================== PAPERS ====================
  async getPapers(commissionSlug?: string): Promise<ScientificPaper[]> {
    if (this.pgPool) {
      if (commissionSlug) {
        const res = await this.pgPool.query(
          'select * from scientific_papers where commission_slug = $1 order by id desc',
          [commissionSlug]
        )
        return res.rows
      }
      const res = await this.pgPool.query('select * from scientific_papers order by id desc')
      return res.rows
    }
    const list = commissionSlug
      ? this.localDb.scientific_papers.filter((p) => p.commission_slug === commissionSlug)
      : this.localDb.scientific_papers
    return [...list].sort((a, b) => b.id - a.id)
  }

  async getPaperById(id: number): Promise<ScientificPaper | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from scientific_papers where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.scientific_papers.find((p) => p.id === id) || null
  }

  async createPaper(input: Omit<ScientificPaper, 'id' | 'downloads_count' | 'created_at'>): Promise<ScientificPaper> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into scientific_papers (title, abstract, authors, commission_slug, category, published_date, doi, pdf_url)
         values ($1,$2,$3,$4,$5,$6,$7,$8) returning *`,
        [input.title, input.abstract, input.authors, input.commission_slug, input.category, input.published_date, input.doi || '', input.pdf_url || '#']
      )
      return res.rows[0]
    }
    const created: ScientificPaper = {
      ...input,
      id: this.nextId(this.localDb.scientific_papers),
      downloads_count: 0,
      created_at: new Date().toISOString(),
    }
    this.localDb.scientific_papers.push(created)
    this.saveLocalDb()
    return created
  }

  async updatePaper(id: number, patch: Partial<ScientificPaper>): Promise<ScientificPaper | null> {
    if (this.pgPool) {
      const curRes = await this.pgPool.query('select * from scientific_papers where id = $1', [id])
      const c = curRes.rows[0]
      if (!c) return null
      const res = await this.pgPool.query(
        `update scientific_papers set title=$1, abstract=$2, authors=$3, commission_slug=$4, category=$5, published_date=$6, doi=$7, pdf_url=$8
         where id=$9 returning *`,
        [
          patch.title ?? c.title,
          patch.abstract ?? c.abstract,
          patch.authors ?? c.authors,
          patch.commission_slug ?? c.commission_slug,
          patch.category ?? c.category,
          patch.published_date ?? c.published_date,
          patch.doi ?? c.doi,
          patch.pdf_url ?? c.pdf_url,
          id,
        ]
      )
      return res.rows[0]
    }
    const idx = this.localDb.scientific_papers.findIndex((p) => p.id === id)
    if (idx === -1) return null
    this.localDb.scientific_papers[idx] = { ...this.localDb.scientific_papers[idx], ...patch, id }
    this.saveLocalDb()
    return this.localDb.scientific_papers[idx]
  }

  async deletePaper(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from scientific_papers where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.scientific_papers.length
    this.localDb.scientific_papers = this.localDb.scientific_papers.filter((p) => p.id !== id)
    if (this.localDb.scientific_papers.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  // ==================== ENROLLMENTS ====================
  async getEnrollments(): Promise<Enrollment[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from enrollments order by id desc')
      return res.rows
    }
    return [...this.localDb.enrollments].sort((a, b) => b.id - a.id)
  }

  async getEnrollmentById(id: number): Promise<Enrollment | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from enrollments where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.enrollments.find((e) => e.id === id) || null
  }

  async getEnrollmentsByEmail(email: string): Promise<Enrollment[]> {
    const normalized = email.trim().toLowerCase()
    if (this.pgPool) {
      const res = await this.pgPool.query(
        'select * from enrollments where lower(student_email) = $1 order by id desc',
        [normalized]
      )
      return res.rows
    }
    return this.localDb.enrollments.filter((e) => e.student_email.trim().toLowerCase() === normalized)
  }

  async createEnrollment(input: Omit<Enrollment, 'id' | 'status' | 'created_at'>): Promise<Enrollment> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into enrollments (course_id, student_name, student_email, student_phone, has_class_access)
         values ($1,$2,$3,$4,$5) returning *`,
        [Number(input.course_id), input.student_name, input.student_email, input.student_phone, false]
      )
      return res.rows[0]
    }
    const created: Enrollment = {
      id: this.nextId(this.localDb.enrollments),
      course_id: Number(input.course_id),
      student_name: input.student_name,
      student_email: input.student_email,
      student_phone: input.student_phone,
      status: 'pending',
      has_class_access: false,
      created_at: new Date().toISOString(),
    }
    this.localDb.enrollments.unshift(created)
    this.saveLocalDb()
    return created
  }

  async updateEnrollment(
    id: number,
    patch: { status?: Enrollment['status']; has_class_access?: boolean }
  ): Promise<Enrollment | null> {
    const existing = await this.getEnrollmentById(id)
    if (!existing) return null
    const nextStatus = patch.status ?? existing.status
    // Si pasa a 'paid' y no se indicó explícitamente has_class_access, habilitar acceso automáticamente
    const nextAccess =
      patch.has_class_access !== undefined
        ? Boolean(patch.has_class_access)
        : patch.status === 'paid'
        ? true
        : Boolean(existing.has_class_access)

    if (this.pgPool) {
      const res = await this.pgPool.query(
        'update enrollments set status = $1, has_class_access = $2 where id = $3 returning *',
        [nextStatus, nextAccess, id]
      )
      return res.rows[0] || null
    }
    const item = this.localDb.enrollments.find((e) => e.id === id)
    if (!item) return null
    item.status = nextStatus
    item.has_class_access = nextAccess
    this.saveLocalDb()
    return item
  }

  async updateEnrollmentStatus(id: number, status: Enrollment['status']): Promise<Enrollment | null> {
    return this.updateEnrollment(id, { status })
  }

  // ==================== COMMUNITY MEMBERS (BANDERA DE ACCESO) ====================
  async getCommunityMembers(): Promise<CommunityMember[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from community_members order by id desc')
      return res.rows
    }
    return [...this.localDb.community_members].sort((a, b) => b.id - a.id)
  }

  async getCommunityMemberById(id: number): Promise<CommunityMember | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from community_members where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.community_members.find((m) => m.id === id) || null
  }

  async getCommunityMemberByEmail(email: string): Promise<CommunityMember | null> {
    const normalized = email.trim().toLowerCase()
    if (this.pgPool) {
      const res = await this.pgPool.query(
        'select * from community_members where lower(email) = $1 limit 1',
        [normalized]
      )
      return res.rows[0] || null
    }
    return this.localDb.community_members.find((m) => m.email.trim().toLowerCase() === normalized) || null
  }

  async createCommunityMember(input: Omit<CommunityMember, 'id' | 'created_at'>): Promise<CommunityMember> {
    const email = input.email.trim().toLowerCase()
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into community_members (full_name, email, role_label, commission_slug, can_watch_classes)
         values ($1,$2,$3,$4,$5)
         on conflict (email) do update set
           full_name = excluded.full_name,
           role_label = excluded.role_label,
           commission_slug = excluded.commission_slug,
           can_watch_classes = excluded.can_watch_classes
         returning *`,
        [input.full_name, email, input.role_label || 'Miembro de Comunidad', input.commission_slug || null, Boolean(input.can_watch_classes)]
      )
      return res.rows[0]
    }
    const existing = this.localDb.community_members.find((m) => m.email.trim().toLowerCase() === email)
    if (existing) {
      existing.full_name = input.full_name
      existing.role_label = input.role_label || 'Miembro de Comunidad'
      existing.commission_slug = input.commission_slug || null
      existing.can_watch_classes = Boolean(input.can_watch_classes)
      this.saveLocalDb()
      return existing
    }
    const created: CommunityMember = {
      id: this.nextId(this.localDb.community_members),
      full_name: input.full_name,
      email,
      role_label: input.role_label || 'Miembro de Comunidad',
      commission_slug: input.commission_slug || null,
      can_watch_classes: Boolean(input.can_watch_classes),
      created_at: new Date().toISOString(),
    }
    this.localDb.community_members.unshift(created)
    this.saveLocalDb()
    return created
  }

  async updateCommunityMember(
    id: number,
    patch: Partial<Pick<CommunityMember, 'full_name' | 'email' | 'role_label' | 'commission_slug' | 'can_watch_classes'>>
  ): Promise<CommunityMember | null> {
    const existing = await this.getCommunityMemberById(id)
    if (!existing) return null
    const nextEmail = patch.email ? patch.email.trim().toLowerCase() : existing.email
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `update community_members
         set full_name=$1, email=$2, role_label=$3, commission_slug=$4, can_watch_classes=$5
         where id=$6 returning *`,
        [
          patch.full_name ?? existing.full_name,
          nextEmail,
          patch.role_label ?? existing.role_label,
          patch.commission_slug !== undefined ? patch.commission_slug || null : existing.commission_slug ?? null,
          patch.can_watch_classes !== undefined ? Boolean(patch.can_watch_classes) : existing.can_watch_classes,
          id,
        ]
      )
      return res.rows[0] || null
    }
    const idx = this.localDb.community_members.findIndex((m) => m.id === id)
    if (idx === -1) return null
    this.localDb.community_members[idx] = {
      ...existing,
      ...patch,
      email: nextEmail,
      commission_slug: patch.commission_slug !== undefined ? patch.commission_slug || null : existing.commission_slug ?? null,
      can_watch_classes:
        patch.can_watch_classes !== undefined ? Boolean(patch.can_watch_classes) : existing.can_watch_classes,
      id,
    }
    this.saveLocalDb()
    return this.localDb.community_members[idx]
  }

  async deleteCommunityMember(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from community_members where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.community_members.length
    this.localDb.community_members = this.localDb.community_members.filter((m) => m.id !== id)
    if (this.localDb.community_members.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  async deleteEnrollment(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from enrollments where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.enrollments.length
    this.localDb.enrollments = this.localDb.enrollments.filter((e) => e.id !== id)
    if (this.localDb.enrollments.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  // ==================== MILESTONES ====================
  async getMilestones(): Promise<Milestone[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from milestones order by year desc, id desc')
      return res.rows
    }
    return [...this.localDb.milestones].sort((a, b) => b.year.localeCompare(a.year) || b.id - a.id)
  }

  async getMilestoneById(id: number): Promise<Milestone | null> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from milestones where id = $1', [id])
      return res.rows[0] || null
    }
    return this.localDb.milestones.find((m) => m.id === id) || null
  }

  async createMilestone(input: Omit<Milestone, 'id' | 'created_at'>): Promise<Milestone> {
    if (this.pgPool) {
      const res = await this.pgPool.query(
        `insert into milestones (year, date_str, title, description, content, author, category, impact_metric, image_url)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9) returning *`,
        [
          input.year,
          input.date_str,
          input.title,
          input.description,
          input.content || '',
          input.author || 'Equipo CienciaLink Bolivia',
          input.category,
          input.impact_metric || '',
          input.image_url || '',
        ]
      )
      return res.rows[0]
    }
    const created: Milestone = {
      ...input,
      id: this.nextId(this.localDb.milestones),
      content: input.content || '',
      author: input.author || 'Equipo CienciaLink Bolivia',
      created_at: new Date().toISOString(),
    }
    this.localDb.milestones.push(created)
    this.saveLocalDb()
    return created
  }

  async updateMilestone(id: number, patch: Partial<Milestone>): Promise<Milestone | null> {
    if (this.pgPool) {
      const curRes = await this.pgPool.query('select * from milestones where id = $1', [id])
      const c = curRes.rows[0]
      if (!c) return null
      const res = await this.pgPool.query(
        `update milestones set year=$1, date_str=$2, title=$3, description=$4, content=$5, author=$6, category=$7, impact_metric=$8, image_url=$9
         where id=$10 returning *`,
        [
          patch.year ?? c.year,
          patch.date_str ?? c.date_str,
          patch.title ?? c.title,
          patch.description ?? c.description,
          patch.content ?? c.content,
          patch.author ?? c.author,
          patch.category ?? c.category,
          patch.impact_metric ?? c.impact_metric,
          patch.image_url ?? c.image_url,
          id,
        ]
      )
      return res.rows[0]
    }
    const idx = this.localDb.milestones.findIndex((m) => m.id === id)
    if (idx === -1) return null
    this.localDb.milestones[idx] = { ...this.localDb.milestones[idx], ...patch, id }
    this.saveLocalDb()
    return this.localDb.milestones[idx]
  }

  async deleteMilestone(id: number): Promise<boolean> {
    if (this.pgPool) {
      const res = await this.pgPool.query('delete from milestones where id = $1', [id])
      return (res.rowCount ?? 0) > 0
    }
    const before = this.localDb.milestones.length
    this.localDb.milestones = this.localDb.milestones.filter((m) => m.id !== id)
    if (this.localDb.milestones.length !== before) {
      this.saveLocalDb()
      return true
    }
    return false
  }

  // ==================== NEWSLETTER ====================
  async getNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
    if (this.pgPool) {
      const res = await this.pgPool.query('select * from newsletter_subscribers order by id desc')
      return res.rows
    }
    return [...this.localDb.newsletter_subscribers].sort((a, b) => b.id - a.id)
  }

  async addNewsletterSubscriber(email: string, full_name = '', interest_area = 'STEM General'): Promise<void> {
    if (this.pgPool) {
      await this.pgPool.query(
        'insert into newsletter_subscribers (email, full_name, interest_area) values ($1, $2, $3) on conflict (email) do nothing',
        [email, full_name, interest_area]
      )
      return
    }
    if (!this.localDb.newsletter_subscribers.some((s) => s.email.toLowerCase() === email.toLowerCase())) {
      this.localDb.newsletter_subscribers.unshift({
        id: this.nextId(this.localDb.newsletter_subscribers),
        email,
        full_name,
        interest_area,
        created_at: new Date().toISOString(),
      })
      this.saveLocalDb()
    }
  }
}

export const store = new DataStore()
