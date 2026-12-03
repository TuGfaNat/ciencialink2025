import { Box, Button, Container, Flex, Heading, Input, InputGroup, InputLeftElement, SimpleGrid, Select, Stack, Text } from '@chakra-ui/react'
import { Search, PlayCircle } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { CourseCard } from '../components/CourseCard'
import { useEffect, useState } from 'react'
import { CourseService, Course } from '../services/courseService'
import { CommissionService, Commission } from '../services/commissionService'

const Courses = () => {
  const [courses, setCourses] = useState<Course[]>([])
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [filteredCourses, setFilteredCourses] = useState<Course[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [commissionFilter, setCommissionFilter] = useState('')

  useEffect(() => {
    const loadData = async () => {
      const [coursesData, commData] = await Promise.all([
        CourseService.getAll(),
        CommissionService.getAll(),
      ])
      setCourses(coursesData)
      setFilteredCourses(coursesData)
      setCommissions(commData)
    }
    loadData()
  }, [])

  useEffect(() => {
    const results = courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesCommission = commissionFilter ? course.commission_slug === commissionFilter : true
      return matchesSearch && matchesCommission
    })
    setFilteredCourses(results)
  }, [searchTerm, commissionFilter, courses])

  const getCommissionName = (slug: string) =>
    commissions.find((c) => c.slug === slug)?.short_name || slug

  return (
    <Box pt={10}>
      <Container maxW="container.xl">
        <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={8}>
          <Box>
            <Heading color="brand.800">Catálogo de Cursos por Comisión</Heading>
            <Text color="gray.600" mt={1}>
              Formación técnica oficial con acceso a sesiones grabadas y material práctico.
            </Text>
          </Box>
          <Button
            as={RouterLink}
            to={commissionFilter ? `/clases?comision=${commissionFilter}` : '/clases'}
            colorScheme="brand"
            leftIcon={<PlayCircle size={18} />}
          >
            Ver Clases Grabadas
          </Button>
        </Flex>

        {/* Filters */}
        <Stack direction={{ base: 'column', md: 'row' }} spacing={4} mb={10}>
          <InputGroup maxW={{ base: 'full', md: '400px' }}>
            <InputLeftElement pointerEvents="none">
              <Search size={18} color="gray" />
            </InputLeftElement>
            <Input
              placeholder="Buscar cursos o docentes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              bg="white"
            />
          </InputGroup>
          <Select
            placeholder="Todas las Comisiones"
            maxW={{ base: 'full', md: '280px' }}
            value={commissionFilter}
            onChange={(e) => setCommissionFilter(e.target.value)}
            bg="white"
          >
            {commissions.map((comm) => (
              <option key={comm.slug} value={comm.slug}>
                {comm.short_name}
              </option>
            ))}
          </Select>
        </Stack>

        {/* Course Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={8} mb={20}>
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              id={course.id}
              title={course.title}
              description={course.description}
              image={course.image}
              price={`${course.price} Bs`}
              badges={[getCommissionName(course.commission_slug), course.modality, course.duration]}
            />
          ))}
          {filteredCourses.length === 0 && (
            <Text color="gray.500" fontSize="lg">No se encontraron cursos para este filtro.</Text>
          )}
        </SimpleGrid>
      </Container>
    </Box>
  )
}

export default Courses
