import { useEffect, useMemo, useState } from 'react'
import {
  Box,
  Container,
  Heading,
  Text,
  Badge,
  Flex,
  SimpleGrid,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  HStack,
  VStack,
  Button,
  Card,
  CardBody,
  Image,
  Divider,
  Spinner,
  Center,
  Link,
} from '@chakra-ui/react'
import {
  PlayCircle,
  Search,
  Clock,
  Calendar,
  Eye,
  ExternalLink,
  BookOpen,
  Video,
  User,
  Layers,
} from 'lucide-react'
import { Link as RouterLink, useSearchParams } from 'react-router-dom'
import { Commission, CommissionService } from '../services/commissionService'
import { Course, CourseService } from '../services/courseService'
import { RecordedClass, RecordedClassService } from '../services/recordedClassService'
import VideoPlayer from '../components/VideoPlayer'

const RecordedClasses = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCommission = searchParams.get('comision') || ''
  const initialCourse = searchParams.get('curso') || ''

  const [commissions, setCommissions] = useState<Commission[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [classes, setClasses] = useState<RecordedClass[]>([])
  const [loading, setLoading] = useState(true)

  const [selectedCommission, setSelectedCommission] = useState<string>(initialCommission)
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourse)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeClass, setActiveClass] = useState<RecordedClass | null>(null)

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true)
      const [commData, courseData, classData] = await Promise.all([
        CommissionService.getAll(),
        CourseService.getAll(),
        RecordedClassService.getAll(),
      ])
      setCommissions(commData)
      setCourses(courseData)
      setClasses(classData)
      setLoading(false)
    }
    loadAll()
  }, [])

  // Cursos filtrados por la comisión seleccionada
  const availableCourses = useMemo(() => {
    if (!selectedCommission) return courses
    return courses.filter((c) => c.commission_slug === selectedCommission)
  }, [courses, selectedCommission])

  // Si el curso seleccionado ya no pertenece a la comisión elegida, resetearlo
  useEffect(() => {
    if (selectedCourseId && !availableCourses.some((c) => String(c.id) === selectedCourseId)) {
      setSelectedCourseId('')
    }
  }, [availableCourses, selectedCourseId])

  // Sincronizar URL query params
  useEffect(() => {
    const next = new URLSearchParams()
    if (selectedCommission) next.set('comision', selectedCommission)
    if (selectedCourseId) next.set('curso', selectedCourseId)
    setSearchParams(next, { replace: true })
  }, [selectedCommission, selectedCourseId, setSearchParams])

  const filteredClasses = useMemo(() => {
    return classes.filter((rc) => {
      if (selectedCommission && rc.commission_slug !== selectedCommission) return false
      if (selectedCourseId && String(rc.course_id) !== selectedCourseId) return false
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase()
        const course = courses.find((c) => c.id === rc.course_id)
        const match =
          rc.title.toLowerCase().includes(q) ||
          rc.description.toLowerCase().includes(q) ||
          rc.module_name.toLowerCase().includes(q) ||
          rc.instructor.toLowerCase().includes(q) ||
          (course?.title.toLowerCase().includes(q) ?? false)
        if (!match) return false
      }
      return true
    })
  }, [classes, selectedCommission, selectedCourseId, searchTerm, courses])

  // Seleccionar automáticamente la primera clase visible si no hay activa o quedó fuera del filtro
  useEffect(() => {
    if (filteredClasses.length === 0) {
      setActiveClass(null)
    } else if (!activeClass || !filteredClasses.some((c) => c.id === activeClass.id)) {
      setActiveClass(filteredClasses[0])
    }
  }, [filteredClasses, activeClass])

  const handleSelectClass = async (rc: RecordedClass) => {
    setActiveClass(rc)
    const updatedViews = await RecordedClassService.registerView(rc.id)
    if (updatedViews !== null) {
      setClasses((prev) =>
        prev.map((item) => (item.id === rc.id ? { ...item, views_count: updatedViews } : item))
      )
      setActiveClass((prev) => (prev && prev.id === rc.id ? { ...prev, views_count: updatedViews } : prev))
    }
  }

  const getCommission = (slug: string) => commissions.find((c) => c.slug === slug)
  const getCourse = (id: number) => courses.find((c) => c.id === id)

  const activeCommission = activeClass ? getCommission(activeClass.commission_slug) : undefined
  const activeCourse = activeClass ? getCourse(activeClass.course_id) : undefined

  return (
    <Box pb={20}>
      {/* Hero Institucional */}
      <Box bg="#132F42" color="white" py={{ base: 10, md: 16 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Flex direction={{ base: 'column', md: 'row' }} justify="space-between" align={{ md: 'center' }} gap={6}>
            <Box maxW="2xl">
              <Badge bg="#F80034" color="white" px={3} py={1} borderRadius="full" mb={3} textTransform="uppercase">
                Videoteca Académica 2026
              </Badge>
              <Heading as="h1" size={{ base: 'xl', md: '2xl' }} mb={3} fontWeight="800">
                Clases Grabadas por Comisión
              </Heading>
              <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.300">
                Accede a las sesiones grabadas organizadas por cada una de las 8 Comisiones Tecnológicas y sus cursos oficiales.
              </Text>
            </Box>
            <HStack spacing={4} flexWrap="wrap">
              <Box bg="whiteAlpha.100" px={5} py={3} borderRadius="xl" textAlign="center">
                <Text fontSize="2xl" fontWeight="800" color="#60A1E8">
                  {classes.length}
                </Text>
                <Text fontSize="xs" color="gray.300">
                  Clases Grabadas
                </Text>
              </Box>
              <Box bg="whiteAlpha.100" px={5} py={3} borderRadius="xl" textAlign="center">
                <Text fontSize="2xl" fontWeight="800" color="#FFD100">
                  {courses.length}
                </Text>
                <Text fontSize="xs" color="gray.300">
                  Cursos Activos
                </Text>
              </Box>
            </HStack>
          </Flex>
        </Container>
      </Box>

      <Container maxW="container.xl" mt={-6}>
        {/* Barra de Filtros en Cascada: Comisión -> Curso -> Búsqueda */}
        <Box bg="white" p={5} borderRadius="2xl" boxShadow="md" mb={8}>
          {/* Pills de Comisiones */}
          <Text fontSize="xs" fontWeight="700" color="gray.500" textTransform="uppercase" mb={3}>
            1. Selecciona una Comisión
          </Text>
          <Flex gap={2} overflowX="auto" pb={3} mb={4}>
            <Button
              size="sm"
              flexShrink={0}
              borderRadius="full"
              bg={!selectedCommission ? '#00529C' : 'gray.100'}
              color={!selectedCommission ? 'white' : '#132F42'}
              _hover={{ bg: !selectedCommission ? '#004380' : 'gray.200' }}
              onClick={() => {
                setSelectedCommission('')
                setSelectedCourseId('')
              }}
            >
              Todas ({classes.length})
            </Button>
            {commissions.map((comm) => {
              const count = classes.filter((rc) => rc.commission_slug === comm.slug).length
              const isSelected = selectedCommission === comm.slug
              return (
                <Button
                  key={comm.slug}
                  size="sm"
                  flexShrink={0}
                  borderRadius="full"
                  bg={isSelected ? comm.color : 'gray.100'}
                  color={isSelected ? 'white' : '#132F42'}
                  _hover={{ bg: isSelected ? comm.color : 'gray.200', opacity: 0.95 }}
                  onClick={() => {
                    setSelectedCommission(comm.slug)
                    setSelectedCourseId('')
                  }}
                >
                  {comm.short_name} ({count})
                </Button>
              )
            })}
          </Flex>

          {/* Selector de Curso + Búsqueda */}
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
            <Box>
              <Text fontSize="xs" fontWeight="700" color="gray.500" textTransform="uppercase" mb={2}>
                2. Filtrar por Curso de la Comisión
              </Text>
              <Select
                placeholder={
                  selectedCommission
                    ? `Todos los cursos de ${getCommission(selectedCommission)?.short_name || selectedCommission} (${availableCourses.length})`
                    : `Todos los cursos (${availableCourses.length})`
                }
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                bg="gray.50"
              >
                {availableCourses.map((course) => {
                  const classCount = classes.filter((rc) => rc.course_id === course.id).length
                  return (
                    <option key={course.id} value={course.id}>
                      {course.title} ({classCount} {classCount === 1 ? 'clase' : 'clases'})
                    </option>
                  )
                })}
              </Select>
            </Box>

            <Box>
              <Text fontSize="xs" fontWeight="700" color="gray.500" textTransform="uppercase" mb={2}>
                3. Buscar por tema, módulo o docente
              </Text>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Search size={16} color="gray" />
                </InputLeftElement>
                <Input
                  placeholder="Ej. Python, ESP32, Módulo 1..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  bg="gray.50"
                />
              </InputGroup>
            </Box>
          </SimpleGrid>
        </Box>

        {loading ? (
          <Center py={20}>
            <Spinner size="xl" color="#00529C" />
          </Center>
        ) : filteredClasses.length === 0 ? (
          <Card bg="white" p={12} textAlign="center" borderRadius="2xl" boxShadow="sm">
            <VStack spacing={4}>
              <Video size={48} color="#94A3B8" />
              <Heading size="md" color="#132F42">
                Aún no hay clases grabadas para este filtro
              </Heading>
              <Text color="gray.500" maxW="md">
                Prueba seleccionando otra comisión o curso, o sube una nueva clase desde el Panel de Administración.
              </Text>
              <HStack spacing={3} flexWrap="wrap" justify="center">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelectedCommission('')
                    setSelectedCourseId('')
                    setSearchTerm('')
                  }}
                >
                  Ver todas las clases
                </Button>
                <Button as={RouterLink} to="/admin" size="sm" colorScheme="brand">
                  Ir al Panel Admin
                </Button>
              </HStack>
            </VStack>
          </Card>
        ) : (
          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={8} alignItems="start">
            {/* Reproductor Principal (8 columnas) */}
            <Box gridColumn={{ lg: 'span 8' }}>
              {activeClass && (
                <Box bg="white" p={{ base: 4, md: 6 }} borderRadius="2xl" boxShadow="md">
                  <VideoPlayer
                    videoUrl={activeClass.video_url}
                    title={activeClass.title}
                    poster={activeClass.thumbnail_url}
                  />

                  <Box mt={5}>
                    <HStack spacing={2} flexWrap="wrap" mb={2}>
                      {activeCommission && (
                        <Badge bg={activeCommission.color} color="white" px={2.5} py={0.5} borderRadius="full">
                          {activeCommission.short_name}
                        </Badge>
                      )}
                      {activeCourse && (
                        <Badge colorScheme="blue" variant="subtle" px={2.5} py={0.5} borderRadius="full">
                          {activeCourse.title}
                        </Badge>
                      )}
                      <Badge colorScheme="gray" px={2.5} py={0.5} borderRadius="full">
                        {activeClass.module_name} · Clase #{activeClass.class_number}
                      </Badge>
                    </HStack>

                    <Heading size={{ base: 'md', md: 'lg' }} color="#132F42" mb={2}>
                      {activeClass.title}
                    </Heading>

                    <HStack spacing={5} fontSize="xs" color="gray.500" flexWrap="wrap" mb={4}>
                      <HStack spacing={1}>
                        <User size={14} />
                        <Text fontWeight="600">{activeClass.instructor}</Text>
                      </HStack>
                      <HStack spacing={1}>
                        <Clock size={14} />
                        <Text>{activeClass.duration}</Text>
                      </HStack>
                      <HStack spacing={1}>
                        <Calendar size={14} />
                        <Text>{activeClass.recorded_date}</Text>
                      </HStack>
                      <HStack spacing={1}>
                        <Eye size={14} />
                        <Text>{activeClass.views_count} vistas</Text>
                      </HStack>
                    </HStack>

                    <Text color="gray.700" fontSize="sm" lineHeight="tall" mb={5}>
                      {activeClass.description || 'Sesión grabada oficial del curso en CienciaLink Bolivia.'}
                    </Text>

                    <Divider mb={4} />

                    <Flex justify="space-between" align="center" flexWrap="wrap" gap={3}>
                      <HStack spacing={3} flexWrap="wrap">
                        {activeClass.resources_url && (
                          <Button
                            as={Link}
                            href={activeClass.resources_url}
                            isExternal
                            size="sm"
                            colorScheme="brand"
                            rightIcon={<ExternalLink size={14} />}
                            _hover={{ textDecoration: 'none', bg: '#004380' }}
                          >
                            Material y Recursos
                          </Button>
                        )}
                        {activeCourse && (
                          <Button
                            as={RouterLink}
                            to={`/cursos/${activeCourse.id}`}
                            size="sm"
                            variant="outline"
                            colorScheme="blue"
                            leftIcon={<BookOpen size={14} />}
                          >
                            Ver Curso Completo
                          </Button>
                        )}
                      </HStack>

                      <Badge colorScheme="purple" variant="outline" textTransform="uppercase">
                        Fuente: {activeClass.video_source}
                      </Badge>
                    </Flex>
                  </Box>
                </Box>
              )}
            </Box>

            {/* Lista de Reproducción / Playlist (4 columnas) */}
            <Box gridColumn={{ lg: 'span 4' }}>
              <Box bg="white" p={5} borderRadius="2xl" boxShadow="md">
                <Flex justify="space-between" align="center" mb={4}>
                  <Heading size="sm" color="#132F42" display="flex" alignItems="center" gap={2}>
                    <Layers size={18} color="#00529C" />
                    Sesiones Disponibles
                  </Heading>
                  <Badge colorScheme="blue">{filteredClasses.length}</Badge>
                </Flex>

                <VStack spacing={3} align="stretch" maxH="620px" overflowY="auto" pr={1}>
                  {filteredClasses.map((rc) => {
                    const isCurrent = activeClass?.id === rc.id
                    const comm = getCommission(rc.commission_slug)
                    const course = getCourse(rc.course_id)
                    return (
                      <Card
                        key={rc.id}
                        cursor="pointer"
                        onClick={() => handleSelectClass(rc)}
                        bg={isCurrent ? '#EBF4FC' : 'gray.50'}
                        border="2px solid"
                        borderColor={isCurrent ? '#00529C' : 'transparent'}
                        borderRadius="xl"
                        transition="all 0.2s"
                        _hover={{ bg: '#EBF4FC', transform: 'translateY(-1px)' }}
                      >
                        <CardBody p={3}>
                          <Flex gap={3} align="flex-start">
                            <Box
                              position="relative"
                              w="92px"
                              h="58px"
                              borderRadius="lg"
                              overflow="hidden"
                              bg="#132F42"
                              flexShrink={0}
                            >
                              {rc.thumbnail_url ? (
                                <Image
                                  src={rc.thumbnail_url}
                                  alt={rc.title}
                                  w="100%"
                                  h="100%"
                                  objectFit="cover"
                                />
                              ) : (
                                <Center w="100%" h="100%">
                                  <PlayCircle size={24} color="white" />
                                </Center>
                              )}
                              <Badge
                                position="absolute"
                                bottom={1}
                                right={1}
                                bg="blackAlpha.800"
                                color="white"
                                fontSize="2xs"
                                px={1.5}
                              >
                                {rc.duration}
                              </Badge>
                            </Box>

                            <Box flex={1} minW={0}>
                              <HStack spacing={1} mb={1} flexWrap="wrap">
                                {comm && (
                                  <Badge
                                    bg={comm.color}
                                    color="white"
                                    fontSize="2xs"
                                    borderRadius="sm"
                                  >
                                    {comm.short_name}
                                  </Badge>
                                )}
                                <Text fontSize="2xs" color="gray.500" fontWeight="600">
                                  #{rc.class_number}
                                </Text>
                              </HStack>
                              <Text
                                fontSize="xs"
                                fontWeight="700"
                                color="#132F42"
                                noOfLines={2}
                                lineHeight="short"
                              >
                                {rc.title}
                              </Text>
                              {course && (
                                <Text fontSize="2xs" color="gray.500" noOfLines={1} mt={1}>
                                  {course.title}
                                </Text>
                              )}
                            </Box>
                          </Flex>
                        </CardBody>
                      </Card>
                    )
                  })}
                </VStack>
              </Box>
            </Box>
          </SimpleGrid>
        )}
      </Container>
    </Box>
  )
}

export default RecordedClasses
