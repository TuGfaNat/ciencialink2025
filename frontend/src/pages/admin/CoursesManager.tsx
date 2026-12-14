import { useMemo, useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Badge,
  HStack,
  Select,
  Input,
  Textarea,
  FormControl,
  FormLabel,
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  IconButton,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useDisclosure,
  useToast,
  SimpleGrid,
  VStack,
} from '@chakra-ui/react'
import { Plus, Edit2, Trash2, Video } from 'lucide-react'
import { Commission } from '../../services/commissionService'
import { Course } from '../../services/courseService'
import { RecordedClass } from '../../services/recordedClassService'
import { AdminService, AdminUser } from '../../services/adminService'

interface CoursesManagerProps {
  user: AdminUser
  commissions: Commission[]
  courses: Course[]
  classes: RecordedClass[]
  onRefresh: () => Promise<void>
}

export const CoursesManager = ({
  user,
  commissions,
  courses,
  classes,
  onRefresh,
}: CoursesManagerProps) => {
  const isCoordinator = user.role === 'coordinator' && Boolean(user.commission_slug)
  const lockedSlug = isCoordinator ? user.commission_slug || '' : ''

  const [filterCommission, setFilterCommission] = useState(lockedSlug)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const emptyForm = () => ({
    commission_slug: lockedSlug || filterCommission || commissions[0]?.slug || 'ia',
    title: '',
    description: '',
    image: 'https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?auto=format&fit=crop&w=1000&q=80',
    price: 150,
    instructor: user.name,
    duration: '4 Semanas',
    schedule: 'Sábados 09:00 - 12:00',
    modality: 'Virtual',
    category: 'programacion',
  })

  const [form, setForm] = useState(emptyForm)

  const visibleCourses = useMemo(() => {
    if (!filterCommission) return courses
    return courses.filter((c) => c.commission_slug === filterCommission)
  }, [courses, filterCommission])

  const openCreate = () => {
    setEditingId(null)
    setForm(emptyForm())
    onOpen()
  }

  const openEdit = (course: Course) => {
    setEditingId(course.id)
    setForm({
      commission_slug: course.commission_slug || 'ia',
      title: course.title,
      description: course.description,
      image: course.image,
      price: course.price,
      instructor: course.instructor,
      duration: course.duration,
      schedule: course.schedule,
      modality: course.modality,
      category: course.category,
    })
    onOpen()
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast({ title: 'Completa título y descripción', status: 'warning' })
      return
    }
    setSaving(true)
    try {
      if (editingId) {
        await AdminService.updateCourse(editingId, form)
        toast({ title: 'Curso actualizado', status: 'success' })
      } else {
        await AdminService.createCourse(form)
        toast({ title: 'Curso creado y vinculado a la comisión', status: 'success' })
      }
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (course: Course) => {
    const linked = classes.filter((rc) => rc.course_id === course.id).length
    if (
      !window.confirm(
        `¿Eliminar el curso "${course.title}"?${linked > 0 ? ` También se eliminarán sus ${linked} clases grabadas.` : ''}`
      )
    ) {
      return
    }
    try {
      await AdminService.deleteCourse(course.id)
      toast({ title: 'Curso eliminado', status: 'info' })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    }
  }

  const getCommission = (slug: string) => commissions.find((c) => c.slug === slug)

  return (
    <Box>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={6}>
        <Box>
          <Heading size="lg" color="#132F42">
            Gestión de Cursos por Comisión
          </Heading>
          <Text fontSize="sm" color="gray.600">
            Cada curso pertenece a una comisión y agrupa sus propias clases grabadas.
          </Text>
        </Box>
        <Button colorScheme="brand" leftIcon={<Plus size={18} />} onClick={openCreate}>
          Crear Nuevo Curso
        </Button>
      </Flex>

      <Flex mb={5} bg="white" p={4} borderRadius="xl" boxShadow="sm" justify="space-between" align="center" flexWrap="wrap" gap={4}>
        <Select
          size="sm"
          maxW="300px"
          value={filterCommission}
          isDisabled={isCoordinator}
          onChange={(e) => setFilterCommission(e.target.value)}
        >
          {!isCoordinator && <option value="">Todas las Comisiones</option>}
          {commissions.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.short_name}
            </option>
          ))}
        </Select>
        <Badge colorScheme="blue" p={2} borderRadius="md">
          {visibleCourses.length} cursos registrados
        </Badge>
      </Flex>

      <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead bg="gray.50">
              <Tr>
                <Th>Curso</Th>
                <Th>Comisión</Th>
                <Th>Modalidad / Horario</Th>
                <Th isNumeric>Precio</Th>
                <Th isNumeric>Clases Grabadas</Th>
                <Th textAlign="right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {visibleCourses.map((course) => {
                const comm = getCommission(course.commission_slug)
                const classCount = classes.filter((rc) => rc.course_id === course.id).length
                return (
                  <Tr key={course.id} _hover={{ bg: 'gray.50' }}>
                    <Td maxW="280px">
                      <Text fontWeight="700" color="#132F42" noOfLines={1}>
                        {course.title}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        Docente: {course.instructor}
                      </Text>
                    </Td>
                    <Td>
                      {comm ? (
                        <Badge bg={comm.color} color="white" fontSize="2xs">
                          {comm.short_name}
                        </Badge>
                      ) : (
                        <Badge colorScheme="gray">{course.commission_slug}</Badge>
                      )}
                    </Td>
                    <Td>
                      <Text fontSize="xs" fontWeight="600">{course.modality} · {course.duration}</Text>
                      <Text fontSize="2xs" color="gray.500">{course.schedule}</Text>
                    </Td>
                    <Td isNumeric fontWeight="700" color="#00529C">
                      {course.price} Bs
                    </Td>
                    <Td isNumeric>
                      <HStack justify="flex-end" spacing={1}>
                        <Video size={14} color="#6B46C1" />
                        <Badge colorScheme="purple">{classCount}</Badge>
                      </HStack>
                    </Td>
                    <Td textAlign="right">
                      <HStack justify="flex-end" spacing={1}>
                        <IconButton aria-label="Editar" icon={<Edit2 size={15} />} size="xs" variant="ghost" onClick={() => openEdit(course)} />
                        <IconButton aria-label="Eliminar" icon={<Trash2 size={15} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDelete(course)} />
                      </HStack>
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>

      {/* Modal Crear / Editar Curso */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingId ? 'Editar Curso' : 'Nuevo Curso'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Comisión a la que pertenece</FormLabel>
                <Select
                  value={form.commission_slug}
                  isDisabled={isCoordinator}
                  onChange={(e) => setForm({ ...form, commission_slug: e.target.value })}
                >
                  {commissions.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.short_name} — {c.name}
                    </option>
                  ))}
                </Select>
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm">Título del Curso</FormLabel>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm">Descripción</FormLabel>
                <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </FormControl>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Instructor</FormLabel>
                  <Input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Precio (Bs)</FormLabel>
                  <Input type="number" min={0} value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Modalidad</FormLabel>
                  <Select value={form.modality} onChange={(e) => setForm({ ...form, modality: e.target.value })}>
                    <option value="Virtual">Virtual</option>
                    <option value="Presencial">Presencial</option>
                    <option value="Híbrido">Híbrido</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Duración</FormLabel>
                  <Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Categoría</FormLabel>
                  <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel fontSize="sm">Horario</FormLabel>
                <Input value={form.schedule} onChange={(e) => setForm({ ...form, schedule: e.target.value })} />
              </FormControl>

              <FormControl>
                <FormLabel fontSize="sm">Imagen de portada (URL)</FormLabel>
                <Input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancelar</Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving}>
              {editingId ? 'Guardar Cambios' : 'Crear Curso'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

export default CoursesManager
