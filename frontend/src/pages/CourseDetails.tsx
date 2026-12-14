import { Box, Button, Container, Flex, Heading, Image, List, ListIcon, ListItem, SimpleGrid, Stack, Text, VStack, Badge, Spinner, Center, Modal, ModalOverlay, ModalContent, ModalHeader, ModalFooter, ModalBody, ModalCloseButton, useDisclosure, FormControl, FormLabel, Input, useToast, Select, HStack, Card, CardBody } from '@chakra-ui/react'
import { CheckCircle, Clock, Calendar, Video, PlayCircle, ExternalLink, Lock } from 'lucide-react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { CourseService, Course } from '../services/courseService'
import { RecordedClass, RecordedClassService } from '../services/recordedClassService'
import VideoPlayer from '../components/VideoPlayer'

const CourseDetails = () => {
  const { id } = useParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [recordedClasses, setRecordedClasses] = useState<RecordedClass[]>([])
  const [previewClass, setPreviewClass] = useState<RecordedClass | null>(null)
  const [loading, setLoading] = useState(true)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    countryCode: '+591'
  })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const loadCourse = async () => {
      if (id) {
        const courseId = parseInt(id, 10)
        const [data, classesData] = await Promise.all([
          CourseService.getById(courseId),
          RecordedClassService.getAll({ courseId }),
        ])
        setCourse(data)
        setRecordedClasses(classesData)
      }
      setLoading(false)
    }
    loadCourse()
  }, [id])

  const handleEnroll = async () => {
    if (!course || !formData.name || !formData.email || !formData.phone) {
      toast({ title: 'Error', description: 'Por favor completa todos los campos', status: 'error' })
      return
    }

    setSubmitting(true)
    try {
      await CourseService.enroll({
        course_id: course.id,
        student_name: formData.name,
        student_email: formData.email,
        student_phone: `${formData.countryCode} ${formData.phone}`
      })
      toast({ title: '¡Inscripción Exitosa!', description: 'Nos pondremos en contacto contigo pronto.', status: 'success', duration: 5000 })
      onClose()
      setFormData({ name: '', email: '', phone: '', countryCode: '+591' })
    } catch {
      toast({ title: 'Error', description: 'Hubo un problema al inscribirte. Intenta de nuevo.', status: 'error' })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <Center py={20}><Spinner size="xl" color="brand.500" /></Center>
  if (!course) return <Center py={20}><Text>Curso no encontrado</Text></Center>

  return (
    <Box>
      {/* Hero */}
      <Box bg="brand.900" color="white" py={{ base: 10, md: 16 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <SimpleGrid columns={{ base: 1, md: 2 }} spacing={{ base: 8, md: 10 }} alignItems="center">
            <VStack align="flex-start" spacing={{ base: 4, md: 6 }}>
              <Badge colorScheme="green" fontSize={{ base: 'xs', md: 'md' }} px={3} py={1} borderRadius="full">Inscripciones Abiertas</Badge>
              <Heading size={{ base: 'xl', md: '2xl' }}>{course.title}</Heading>
              <Text fontSize={{ base: 'md', md: 'xl' }} color="gray.300">
                {course.description}
              </Text>
              <Stack direction="row" spacing={4} flexWrap="wrap" color="brand.200" fontSize={{ base: 'sm', md: 'md' }}>
                <Flex align="center"><Clock size={18} style={{ marginRight: '8px', flexShrink: 0 }} /> {course.duration}</Flex>
                <Flex align="center"><Video size={18} style={{ marginRight: '8px', flexShrink: 0 }} /> {course.modality}</Flex>
                <Flex align="center"><Calendar size={18} style={{ marginRight: '8px', flexShrink: 0 }} /> {course.schedule}</Flex>
              </Stack>
            </VStack>
            <Box>
              <Image 
                src={course.image} 
                borderRadius="xl" 
                boxShadow="2xl"
                border="4px solid white"
                maxH="400px"
                objectFit="cover"
                w="full"
              />
            </Box>
          </SimpleGrid>
        </Container>
      </Box>

      <Container maxW="container.xl" py={16}>
        <SimpleGrid columns={{ base: 1, lg: 3 }} spacing={10}>
          {/* Main Content */}
          <Box gridColumn={{ lg: 'span 2' }}>
            <Heading size="lg" mb={6}>Lo que aprenderás</Heading>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} mb={10}>
              <List spacing={3}>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Fundamentos sólidos</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Proyectos prácticos</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Metodología STEM</ListItem>
              </List>
              <List spacing={3}>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Uso de herramientas profesionales</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Trabajo en equipo</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Resolución de problemas</ListItem>
              </List>
            </SimpleGrid>

            <Heading size="lg" mb={6}>Instructor</Heading>
            <Box p={6} bg="gray.50" borderRadius="lg" mb={10}>
              <Text fontWeight="bold" fontSize="lg" mb={2}>{course.instructor}</Text>
              <Text color="gray.600">Experto en el área con años de experiencia enseñando a jóvenes y adultos.</Text>
            </Box>

            {/* Clases Grabadas del Curso */}
            <Flex justify="space-between" align="center" mb={4} flexWrap="wrap" gap={3}>
              <Heading size="lg" display="flex" alignItems="center" gap={2}>
                <PlayCircle size={24} color="#00529C" />
                Clases Grabadas ({recordedClasses.length})
              </Heading>
              <Button
                as={RouterLink}
                to={`/clases?comision=${course.commission_slug}&curso=${course.id}`}
                size="sm"
                variant="outline"
                colorScheme="blue"
                rightIcon={<ExternalLink size={14} />}
              >
                Abrir en Videoteca
              </Button>
            </Flex>

            {previewClass && (
              <Box mb={6} bg="white" p={4} borderRadius="xl" boxShadow="md">
                <VideoPlayer videoUrl={previewClass.video_url} title={previewClass.title} poster={previewClass.thumbnail_url} />
                <Flex justify="space-between" align="center" mt={3}>
                  <Box>
                    <Badge colorScheme="blue" mb={1}>{previewClass.module_name} · Clase #{previewClass.class_number}</Badge>
                    <Text fontWeight="700" color="#132F42">{previewClass.title}</Text>
                  </Box>
                  <Button size="xs" variant="ghost" onClick={() => setPreviewClass(null)}>Cerrar reproductor</Button>
                </Flex>
              </Box>
            )}

            {recordedClasses.length === 0 ? (
              <Box p={6} bg="white" borderRadius="xl" border="1px solid" borderColor="gray.200">
                <Text color="gray.500" fontSize="sm">
                  Aún no hay sesiones grabadas publicadas para este curso.
                </Text>
              </Box>
            ) : (
              <VStack spacing={3} align="stretch">
                {recordedClasses.map((rc) => (
                  <Card key={rc.id} bg="white" shadow="sm" borderRadius="xl" _hover={{ shadow: 'md' }}>
                    <CardBody p={4}>
                      <Flex justify="space-between" align="center" gap={4} flexWrap="wrap">
                        <Box flex={1} minW={0}>
                          <HStack spacing={2} mb={1} flexWrap="wrap">
                            <Badge colorScheme="blue" fontSize="2xs">{rc.module_name}</Badge>
                            <Badge colorScheme="gray" fontSize="2xs">Clase #{rc.class_number}</Badge>
                            <Badge
                              colorScheme={
                                rc.access_level === 'public'
                                  ? 'green'
                                  : rc.access_level === 'members'
                                  ? 'purple'
                                  : 'orange'
                              }
                              fontSize="2xs"
                            >
                              {rc.access_level === 'public'
                                ? 'Gratis'
                                : rc.access_level === 'members'
                                ? 'Miembros / Pagados'
                                : 'Solo Pagados'}
                            </Badge>
                            <Text fontSize="xs" color="gray.500">{rc.duration}</Text>
                          </HStack>
                          <Text fontWeight="700" color="#132F42" fontSize="sm">{rc.title}</Text>
                          {rc.description && (
                            <Text fontSize="xs" color="gray.600" mt={1} noOfLines={2}>{rc.description}</Text>
                          )}
                        </Box>
                        {rc.locked ? (
                          <Button
                            as={RouterLink}
                            to={`/clases?comision=${course.commission_slug}&curso=${course.id}`}
                            size="sm"
                            variant="outline"
                            colorScheme="orange"
                            leftIcon={<Lock size={14} />}
                          >
                            Validar acceso
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            colorScheme="brand"
                            leftIcon={<PlayCircle size={15} />}
                            onClick={() => {
                              setPreviewClass(rc)
                              RecordedClassService.registerView(rc.id)
                            }}
                          >
                            Reproducir
                          </Button>
                        )}
                      </Flex>
                    </CardBody>
                  </Card>
                ))}
              </VStack>
            )}
          </Box>

          {/* Sidebar */}
          <Box>
            <Box p={6} border="1px" borderColor="gray.200" borderRadius="xl" position="sticky" top={24} bg="white" boxShadow="sm">
              <Heading size="xl" mb={2} color="brand.600">{course.price} Bs</Heading>
              <Text color="gray.500" mb={6}>Pago único</Text>
              
              <Button size="lg" colorScheme="brand" w="full" mb={4} onClick={onOpen}>Inscribirme Ahora</Button>
              <Text fontSize="sm" color="gray.500" textAlign="center" mb={6}>Cupos limitados</Text>

              <Heading size="md" mb={4}>Este curso incluye:</Heading>
              <List spacing={3}>
                <ListItem><ListIcon as={Video} color="brand.500" />Clases en vivo</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Material digital</ListItem>
                <ListItem><ListIcon as={CheckCircle} color="brand.500" />Certificado de finalización</ListItem>
              </List>
            </Box>
          </Box>
        </SimpleGrid>
      </Container>

      {/* Enrollment Modal */}
      <Modal isOpen={isOpen} onClose={onClose} isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Inscripción al Curso</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={4}>
            <Text mb={4} fontSize={{ base: 'sm', md: 'md' }} color="gray.600">
              Completa tus datos para reservar tu cupo en <strong>{course.title}</strong>.
            </Text>

            <FormControl mb={4} isRequired>
              <FormLabel fontSize="sm">Nombre Completo</FormLabel>
              <Input placeholder="Ej. Juan Perez" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel fontSize="sm">Correo Electrónico</FormLabel>
              <Input type="email" placeholder="ejemplo@correo.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            </FormControl>

            <FormControl mb={2} isRequired>
              <FormLabel fontSize="sm">Teléfono / WhatsApp</FormLabel>
              <HStack spacing={2} align="stretch">
                <Box w="124px" flexShrink={0}>
                  <Select
                    w="full"
                    value={formData.countryCode}
                    onChange={(e) => setFormData({ ...formData, countryCode: e.target.value })}
                  >
                    <option value="+591">🇧🇴 +591</option>
                    <option value="+51">🇵🇪 +51</option>
                    <option value="+56">🇨🇱 +56</option>
                    <option value="+54">🇦🇷 +54</option>
                    <option value="+55">🇧🇷 +55</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+34">🇪🇸 +34</option>
                  </Select>
                </Box>
                <Input flex={1} minW={0} placeholder="Ej. 77712345" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
              </HStack>
            </FormControl>
          </ModalBody>

          <ModalFooter pt={2}>
            <Stack direction={{ base: 'column', sm: 'row-reverse' }} spacing={3} w="full">
              <Button colorScheme="brand" w={{ base: 'full', sm: 'auto' }} onClick={handleEnroll} isLoading={submitting}>
                Confirmar Inscripción
              </Button>
              <Button variant="outline" w={{ base: 'full', sm: 'auto' }} onClick={onClose}>
                Cancelar
              </Button>
            </Stack>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

export default CourseDetails
