import { useMemo, useRef, useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Badge,
  HStack,
  VStack,
  Select,
  Input,
  Textarea,
  Switch,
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
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  SimpleGrid,
  Alert,
  AlertIcon,
} from '@chakra-ui/react'
import {
  Plus,
  Edit2,
  Trash2,
  Upload,
  Link as LinkIcon,
  PlayCircle,
  Eye,
  CheckCircle2,
  Film,
} from 'lucide-react'
import { Commission } from '../../services/commissionService'
import { Course } from '../../services/courseService'
import { ClassAccessLevel, RecordedClass, VideoSource } from '../../services/recordedClassService'
import { AdminService, AdminUser } from '../../services/adminService'
import VideoPlayer from '../../components/VideoPlayer'

interface RecordedClassesManagerProps {
  user: AdminUser
  commissions: Commission[]
  courses: Course[]
  classes: RecordedClass[]
  onRefresh: () => Promise<void>
}

interface ClassFormState {
  commission_slug: string
  course_id: string
  title: string
  description: string
  module_name: string
  class_number: number
  video_url: string
  video_source: VideoSource
  thumbnail_url: string
  duration: string
  instructor: string
  resources_url: string
  recorded_date: string
  access_level: ClassAccessLevel
  is_published: boolean
}

export const RecordedClassesManager = ({
  user,
  commissions,
  courses,
  classes,
  onRefresh,
}: RecordedClassesManagerProps) => {
  const isCoordinator = user.role === 'coordinator' && Boolean(user.commission_slug)
  const lockedSlug = isCoordinator ? user.commission_slug || '' : ''

  const [filterCommission, setFilterCommission] = useState(lockedSlug)
  const [filterCourseId, setFilterCourseId] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [previewClass, setPreviewClass] = useState<RecordedClass | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadedFileName, setUploadedFileName] = useState('')

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const emptyForm = (defaultComm?: string): ClassFormState => {
    const commSlug = lockedSlug || defaultComm || commissions[0]?.slug || 'ia'
    const firstCourse = courses.find((c) => c.commission_slug === commSlug)
    return {
      commission_slug: commSlug,
      course_id: firstCourse ? String(firstCourse.id) : '',
      title: '',
      description: '',
      module_name: 'Módulo 1',
      class_number: 1,
      video_url: '',
      video_source: 'youtube',
      thumbnail_url: '',
      duration: '45 min',
      instructor: firstCourse?.instructor || user.name,
      resources_url: '',
      recorded_date: new Date().toISOString().slice(0, 10),
      access_level: 'paid',
      is_published: true,
    }
  }

  const [form, setForm] = useState<ClassFormState>(() => emptyForm())

  const filterCourses = useMemo(() => {
    if (!filterCommission) return courses
    return courses.filter((c) => c.commission_slug === filterCommission)
  }, [courses, filterCommission])

  const modalCourses = useMemo(() => {
    return courses.filter((c) => c.commission_slug === form.commission_slug)
  }, [courses, form.commission_slug])

  const visibleClasses = useMemo(() => {
    return classes.filter((rc) => {
      if (filterCommission && rc.commission_slug !== filterCommission) return false
      if (filterCourseId && String(rc.course_id) !== filterCourseId) return false
      return true
    })
  }, [classes, filterCommission, filterCourseId])

  const openCreateModal = () => {
    setEditingId(null)
    setUploadedFileName('')
    const nextForm = emptyForm(filterCommission || undefined)
    if (filterCourseId) {
      const c = courses.find((item) => String(item.id) === filterCourseId)
      if (c) {
        nextForm.commission_slug = c.commission_slug
        nextForm.course_id = String(c.id)
        nextForm.instructor = c.instructor
        const existingInCourse = classes.filter((rc) => rc.course_id === c.id)
        nextForm.class_number = existingInCourse.length + 1
      }
    }
    setForm(nextForm)
    onOpen()
  }

  const openEditModal = (rc: RecordedClass) => {
    setEditingId(rc.id)
    setUploadedFileName(rc.video_source === 'upload' ? rc.video_url.split('/').pop() || '' : '')
    setForm({
      commission_slug: rc.commission_slug,
      course_id: String(rc.course_id),
      title: rc.title,
      description: rc.description,
      module_name: rc.module_name,
      class_number: rc.class_number,
      video_url: rc.video_url,
      video_source: rc.video_source,
      thumbnail_url: rc.thumbnail_url || '',
      duration: rc.duration,
      instructor: rc.instructor,
      resources_url: rc.resources_url || '',
      recorded_date: rc.recorded_date,
      access_level: rc.access_level || 'paid',
      is_published: rc.is_published,
    })
    onOpen()
  }

  const handleCommissionChangeInModal = (newSlug: string) => {
    const commCourses = courses.filter((c) => c.commission_slug === newSlug)
    const first = commCourses[0]
    const nextClassNum = first ? classes.filter((rc) => rc.course_id === first.id).length + 1 : 1
    setForm((prev) => ({
      ...prev,
      commission_slug: newSlug,
      course_id: first ? String(first.id) : '',
      instructor: first?.instructor || prev.instructor,
      class_number: editingId ? prev.class_number : nextClassNum,
    }))
  }

  const handleCourseChangeInModal = (newCourseId: string) => {
    const selected = courses.find((c) => String(c.id) === newCourseId)
    const nextClassNum = selected ? classes.filter((rc) => rc.course_id === selected.id).length + 1 : 1
    setForm((prev) => ({
      ...prev,
      course_id: newCourseId,
      instructor: selected?.instructor || prev.instructor,
      class_number: editingId ? prev.class_number : nextClassNum,
    }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingVideo(true)
    try {
      const res = await AdminService.uploadVideoFile(file)
      setForm((prev) => ({
        ...prev,
        video_url: res.url,
        video_source: 'upload',
      }))
      setUploadedFileName(res.filename)
      toast({
        title: 'Video subido al servidor',
        description: `${file.name} (${(res.size / (1024 * 1024)).toFixed(2)} MB)`,
        status: 'success',
        duration: 4000,
      })
    } catch (err: unknown) {
      toast({
        title: 'Error subiendo video',
        description: err instanceof Error ? err.message : 'No se pudo subir el video.',
        status: 'error',
        duration: 5000,
      })
    } finally {
      setUploadingVideo(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleSave = async () => {
    if (!form.course_id || !form.title.trim() || !form.video_url.trim()) {
      toast({
        title: 'Campos requeridos',
        description: 'Selecciona un curso, ingresa el título y pega un enlace o sube un video.',
        status: 'warning',
      })
      return
    }
    setSaving(true)
    try {
      const payload = {
        commission_slug: form.commission_slug,
        course_id: Number(form.course_id),
        title: form.title.trim(),
        description: form.description.trim(),
        module_name: form.module_name.trim() || 'Módulo 1',
        class_number: Number(form.class_number) || 1,
        video_url: form.video_url.trim(),
        video_source: form.video_source,
        thumbnail_url: form.thumbnail_url.trim() || undefined,
        duration: form.duration.trim() || '45 min',
        instructor: form.instructor.trim() || user.name,
        resources_url: form.resources_url.trim() || '',
        recorded_date: form.recorded_date,
        access_level: form.access_level,
        is_published: form.is_published,
      }
      if (editingId) {
        await AdminService.updateRecordedClass(editingId, payload)
        toast({ title: 'Clase grabada actualizada', status: 'success' })
      } else {
        await AdminService.createRecordedClass(payload)
        toast({ title: 'Clase grabada publicada', status: 'success' })
      }
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error al guardar', description: err instanceof Error ? err.message : 'No se pudo guardar.', status: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleTogglePublished = async (rc: RecordedClass) => {
    try {
      await AdminService.updateRecordedClass(rc.id, { is_published: !rc.is_published })
      await onRefresh()
      toast({
        title: !rc.is_published ? 'Clase visible en la Videoteca' : 'Clase movida a borrador',
        status: 'info',
        duration: 2000,
      })
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    }
  }

  const handleDelete = async (rc: RecordedClass) => {
    if (!window.confirm(`¿Eliminar la clase "${rc.title}"?`)) return
    try {
      await AdminService.deleteRecordedClass(rc.id)
      toast({ title: 'Clase eliminada', status: 'info' })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error al eliminar', description: err instanceof Error ? err.message : 'No se pudo eliminar.', status: 'error' })
    }
  }

  const getCommission = (slug: string) => commissions.find((c) => c.slug === slug)
  const getCourse = (id: number) => courses.find((c) => c.id === id)

  return (
    <Box>
      <Flex justify="space-between" align={{ base: 'flex-start', md: 'center' }} direction={{ base: 'column', md: 'row' }} gap={4} mb={6}>
        <Box>
          <Heading size="lg" color="#132F42">
            Gestión de Clases Grabadas
          </Heading>
          <Text fontSize="sm" color="gray.600">
            Sube o enlaza grabaciones organizadas por Comisión y Curso.
          </Text>
        </Box>
        <Button colorScheme="brand" leftIcon={<Plus size={18} />} onClick={openCreateModal}>
          Subir Nueva Clase Grabada
        </Button>
      </Flex>

      {/* Filtros en Cascada */}
      <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4} mb={6} bg="white" p={4} borderRadius="xl" boxShadow="sm">
        <FormControl>
          <FormLabel fontSize="xs" color="gray.500" mb={1}>
            Comisión
          </FormLabel>
          <Select
            size="sm"
            value={filterCommission}
            isDisabled={isCoordinator}
            onChange={(e) => {
              setFilterCommission(e.target.value)
              setFilterCourseId('')
            }}
          >
            {!isCoordinator && <option value="">Todas las Comisiones</option>}
            {commissions.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.short_name}
              </option>
            ))}
          </Select>
        </FormControl>

        <FormControl>
          <FormLabel fontSize="xs" color="gray.500" mb={1}>
            Curso de la Comisión
          </FormLabel>
          <Select
            size="sm"
            value={filterCourseId}
            onChange={(e) => setFilterCourseId(e.target.value)}
          >
            <option value="">Todos los Cursos ({filterCourses.length})</option>
            {filterCourses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </Select>
        </FormControl>

        <Flex align="flex-end" justify="flex-end">
          <Badge colorScheme="blue" p={2} borderRadius="md">
            Mostrando {visibleClasses.length} de {classes.length} clases
          </Badge>
        </Flex>
      </SimpleGrid>

      {/* Tabla de Clases Grabadas */}
      <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
        <TableContainer>
          <Table size="sm" variant="simple">
            <Thead bg="gray.50">
              <Tr>
                <Th>Clase</Th>
                <Th>Comisión / Curso</Th>
                <Th>Acceso</Th>
                <Th>Fuente</Th>
                <Th isNumeric>Vistas</Th>
                <Th>Publicada</Th>
                <Th textAlign="right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {visibleClasses.map((rc) => {
                const comm = getCommission(rc.commission_slug)
                const course = getCourse(rc.course_id)
                return (
                  <Tr key={rc.id} _hover={{ bg: 'gray.50' }}>
                    <Td maxW="300px">
                      <Text fontWeight="700" color="#132F42" noOfLines={1}>
                        #{rc.class_number} · {rc.title}
                      </Text>
                      <Text fontSize="xs" color="gray.500">
                        {rc.module_name} · {rc.duration} · {rc.recorded_date}
                      </Text>
                    </Td>
                    <Td maxW="240px">
                      <VStack align="flex-start" spacing={1}>
                        {comm && (
                          <Badge bg={comm.color} color="white" fontSize="2xs">
                            {comm.short_name}
                          </Badge>
                        )}
                        <Text fontSize="xs" color="gray.700" noOfLines={1}>
                          {course?.title || `Curso #${rc.course_id}`}
                        </Text>
                      </VStack>
                    </Td>
                    <Td>
                      <Badge
                        colorScheme={
                          rc.access_level === 'public'
                            ? 'green'
                            : rc.access_level === 'members'
                            ? 'blue'
                            : 'orange'
                        }
                        fontSize="2xs"
                      >
                        {rc.access_level === 'public'
                          ? 'Pública'
                          : rc.access_level === 'members'
                          ? 'Miembros'
                          : 'Solo Pagados'}
                      </Badge>
                    </Td>
                    <Td>
                      <Badge colorScheme={rc.video_source === 'upload' ? 'green' : 'purple'} fontSize="2xs">
                        {rc.video_source}
                      </Badge>
                    </Td>
                    <Td isNumeric>
                      <HStack justify="flex-end" spacing={1} color="gray.600">
                        <Eye size={13} />
                        <Text fontSize="xs">{rc.views_count}</Text>
                      </HStack>
                    </Td>
                    <Td>
                      <Switch
                        size="sm"
                        colorScheme="green"
                        isChecked={rc.is_published}
                        onChange={() => handleTogglePublished(rc)}
                      />
                    </Td>
                    <Td textAlign="right">
                      <HStack justify="flex-end" spacing={1}>
                        <IconButton
                          aria-label="Previsualizar"
                          icon={<PlayCircle size={15} />}
                          size="xs"
                          colorScheme="blue"
                          variant="ghost"
                          onClick={() => setPreviewClass(rc)}
                        />
                        <IconButton
                          aria-label="Editar"
                          icon={<Edit2 size={15} />}
                          size="xs"
                          variant="ghost"
                          onClick={() => openEditModal(rc)}
                        />
                        <IconButton
                          aria-label="Eliminar"
                          icon={<Trash2 size={15} />}
                          size="xs"
                          colorScheme="red"
                          variant="ghost"
                          onClick={() => handleDelete(rc)}
                        />
                      </HStack>
                    </Td>
                  </Tr>
                )
              })}
              {visibleClasses.length === 0 && (
                <Tr>
                  <Td colSpan={7} textAlign="center" py={10} color="gray.500">
                    No hay clases grabadas para este filtro. Haz clic en "Subir Nueva Clase Grabada".
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>

      {/* Modal de Previsualización Rápida */}
      <Modal isOpen={Boolean(previewClass)} onClose={() => setPreviewClass(null)} size="3xl" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{previewClass?.title}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {previewClass && (
              <VideoPlayer
                videoUrl={previewClass.video_url}
                title={previewClass.title}
                poster={previewClass.thumbnail_url}
              />
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Modal Crear / Editar Clase Grabada */}
      <Modal isOpen={isOpen} onClose={onClose} size="3xl" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="#132F42">
            {editingId ? 'Editar Clase Grabada' : 'Nueva Clase Grabada'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4} align="stretch">
              {/* Paso 1: Comisión y Curso */}
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl isRequired>
                  <FormLabel fontSize="sm">1. Comisión</FormLabel>
                  <Select
                    value={form.commission_slug}
                    isDisabled={isCoordinator}
                    onChange={(e) => handleCommissionChangeInModal(e.target.value)}
                  >
                    {commissions.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.short_name}
                      </option>
                    ))}
                  </Select>
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="sm">2. Curso de la Comisión</FormLabel>
                  <Select
                    placeholder={modalCourses.length ? 'Selecciona un curso' : 'Sin cursos en esta comisión'}
                    value={form.course_id}
                    onChange={(e) => handleCourseChangeInModal(e.target.value)}
                  >
                    {modalCourses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </SimpleGrid>

              {modalCourses.length === 0 && (
                <Alert status="warning" borderRadius="lg" fontSize="xs">
                  <AlertIcon />
                  Esta comisión aún no tiene cursos creados. Crea primero un curso en la pestaña "Cursos".
                </Alert>
              )}

              {/* Paso 2: Video (Enlace o Subida de Archivo) */}
              <Box border="1px solid" borderColor="gray.200" borderRadius="xl" p={4} bg="gray.50">
                <FormLabel fontSize="sm" fontWeight="700" color="#132F42" mb={2}>
                  3. Video de la Clase
                </FormLabel>
                <Tabs variant="enclosed" size="sm" colorScheme="blue">
                  <TabList>
                    <Tab gap={2}>
                      <LinkIcon size={14} /> Enlace (YouTube / Drive / Vimeo / MP4)
                    </Tab>
                    <Tab gap={2}>
                      <Upload size={14} /> Subir Archivo (.mp4 / .webm)
                    </Tab>
                  </TabList>
                  <TabPanels bg="white" border="1px solid" borderColor="gray.200" borderTop="none" borderBottomRadius="md">
                    <TabPanel>
                      <FormControl isRequired>
                        <FormLabel fontSize="xs" color="gray.600">
                          Pega el enlace de YouTube (puede ser "No listado"), Google Drive, Vimeo o MP4 directo:
                        </FormLabel>
                        <Input
                          size="sm"
                          placeholder="https://www.youtube.com/watch?v=... o https://drive.google.com/file/d/..."
                          value={form.video_url}
                          onChange={(e) => {
                            const url = e.target.value
                            const lower = url.toLowerCase()
                            let src: VideoSource = 'external'
                            if (lower.includes('youtube.com') || lower.includes('youtu.be')) src = 'youtube'
                            else if (lower.includes('vimeo.com')) src = 'vimeo'
                            else if (lower.includes('drive.google.com')) src = 'drive'
                            else if (lower.startsWith('/uploads/')) src = 'upload'
                            setForm({ ...form, video_url: url, video_source: src })
                          }}
                        />
                      </FormControl>
                    </TabPanel>
                    <TabPanel>
                      <VStack spacing={3} align="stretch">
                        <Text fontSize="xs" color="gray.600">
                          Sube un archivo de video directamente al servidor (máx. 250 MB, formatos MP4, WebM, MOV).
                        </Text>
                        <Input
                          ref={fileInputRef}
                          type="file"
                          accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                          display="none"
                          onChange={handleFileUpload}
                        />
                        <Button
                          size="sm"
                          colorScheme="blue"
                          variant="outline"
                          leftIcon={<Film size={16} />}
                          isLoading={uploadingVideo}
                          loadingText="Subiendo video..."
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Seleccionar archivo de video
                        </Button>
                        {uploadedFileName && (
                          <HStack fontSize="xs" color="green.600">
                            <CheckCircle2 size={15} />
                            <Text>Archivo listo: {uploadedFileName}</Text>
                          </HStack>
                        )}
                      </VStack>
                    </TabPanel>
                  </TabPanels>
                </Tabs>

                {form.video_url && (
                  <Box mt={4}>
                    <Text fontSize="xs" fontWeight="600" color="gray.600" mb={2}>
                      Vista previa del reproductor:
                    </Text>
                    <VideoPlayer videoUrl={form.video_url} title={form.title || 'Vista previa'} />
                  </Box>
                )}
              </Box>

              {/* Paso 3: Metadatos de la Clase */}
              <FormControl isRequired>
                <FormLabel fontSize="sm">Título de la Clase</FormLabel>
                <Input
                  placeholder="Ej. Clase 3: Control PID en Motores DC"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </FormControl>

              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Módulo / Semana</FormLabel>
                  <Input
                    value={form.module_name}
                    onChange={(e) => setForm({ ...form, module_name: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Nº de Clase</FormLabel>
                  <Input
                    type="number"
                    min={1}
                    value={form.class_number}
                    onChange={(e) => setForm({ ...form, class_number: Number(e.target.value) })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Duración</FormLabel>
                  <Input
                    placeholder="Ej. 55 min"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  />
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Docente / Expositor</FormLabel>
                  <Input
                    value={form.instructor}
                    onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Fecha de Grabación</FormLabel>
                  <Input
                    type="date"
                    value={form.recorded_date}
                    onChange={(e) => setForm({ ...form, recorded_date: e.target.value })}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel fontSize="sm">Descripción / Temario de la Sesión</FormLabel>
                <Textarea
                  rows={3}
                  placeholder="Resumen de lo visto en la clase..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </FormControl>

              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Enlace de Recursos (Diapositivas / GitHub / PDF)</FormLabel>
                  <Input
                    placeholder="https://github.com/..."
                    value={form.resources_url}
                    onChange={(e) => setForm({ ...form, resources_url: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Miniatura personalizada (Opcional)</FormLabel>
                  <Input
                    placeholder="Auto-detectada si es YouTube"
                    value={form.thumbnail_url}
                    onChange={(e) => setForm({ ...form, thumbnail_url: e.target.value })}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel fontSize="sm">Control de Acceso (Quién puede ver esta clase)</FormLabel>
                <Select
                  value={form.access_level}
                  onChange={(e) => setForm({ ...form, access_level: e.target.value as ClassAccessLevel })}
                >
                  <option value="paid">Solo Inscritos Pagados del Curso (y Admins / Líderes / Encargados)</option>
                  <option value="members">Miembros de Comunidad Habilitados o Pagados (y Admins / Líderes)</option>
                  <option value="public">Pública / Clase Muestra Gratuita (todos los visitantes)</option>
                </Select>
              </FormControl>

              <FormControl display="flex" alignItems="center">
                <FormLabel mb="0" fontSize="sm">
                  Publicar inmediatamente en la Videoteca pública
                </FormLabel>
                <Switch
                  colorScheme="green"
                  isChecked={form.is_published}
                  onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving} isDisabled={modalCourses.length === 0}>
              {editingId ? 'Guardar Cambios' : 'Publicar Clase'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

export default RecordedClassesManager
