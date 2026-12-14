import { useState } from 'react'
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Badge,
  HStack,
  VStack,
  SimpleGrid,
  Card,
  CardBody,
  Input,
  Textarea,
  Select,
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
  Progress,
} from '@chakra-ui/react'
import { Edit2, Plus, Trash2 } from 'lucide-react'
import { Commission } from '../../services/commissionService'
import { Project } from '../../services/projectService'
import { ScientificPaper } from '../../services/scientificPaperService'
import {
  AdminEnrollment,
  AdminService,
  AdminUser,
  NewsletterSubscriber,
} from '../../services/adminService'

// ============================================================================
// 1. GESTOR DE COMISIONES
// ============================================================================
export const CommissionsManager = ({
  user,
  commissions,
  onRefresh,
}: {
  user: AdminUser
  commissions: Commission[]
  onRefresh: () => Promise<void>
}) => {
  const [editing, setEditing] = useState<Commission | null>(null)
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  const visible =
    user.role === 'coordinator' && user.commission_slug
      ? commissions.filter((c) => c.slug === user.commission_slug)
      : commissions

  const handleSave = async () => {
    if (!editing) return
    setSaving(true)
    try {
      await AdminService.updateCommission(editing.slug, editing)
      toast({ title: 'Comisión actualizada', status: 'success' })
      setEditing(null)
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box>
      <Heading size="lg" color="#132F42" mb={1}>
        Gestión de Comisiones Tecnológicas
      </Heading>
      <Text fontSize="sm" color="gray.600" mb={6}>
        Actualiza coordinadores, descripción y métricas oficiales de cada comisión.
      </Text>

      <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
        {visible.map((comm) => (
          <Card key={comm.slug} bg="white" borderRadius="xl" boxShadow="sm" borderTop={`4px solid ${comm.color}`}>
            <CardBody>
              <Flex justify="space-between" align="flex-start" mb={2}>
                <Box>
                  <Badge bg={comm.color} color="white" mb={1}>
                    {comm.short_name}
                  </Badge>
                  <Heading size="sm" color="#132F42">
                    {comm.name}
                  </Heading>
                </Box>
                <IconButton
                  aria-label="Editar comisión"
                  icon={<Edit2 size={15} />}
                  size="sm"
                  variant="ghost"
                  onClick={() => setEditing({ ...comm })}
                />
              </Flex>
              <Text fontSize="xs" color="gray.600" mb={3} noOfLines={3}>
                {comm.description}
              </Text>
              <Flex justify="space-between" fontSize="xs" color="gray.500">
                <Text fontWeight="600" color="#132F42">
                  {comm.leader_name} ({comm.leader_role})
                </Text>
                <Text>
                  {comm.members_count} miembros · {comm.active_projects_count} proy.
                </Text>
              </Flex>
            </CardBody>
          </Card>
        ))}
      </SimpleGrid>

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Editar Comisión: {editing?.short_name}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {editing && (
              <VStack spacing={4}>
                <FormControl>
                  <FormLabel fontSize="sm">Nombre completo</FormLabel>
                  <Input
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Descripción</FormLabel>
                  <Textarea
                    rows={3}
                    value={editing.description}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  />
                </FormControl>
                <SimpleGrid columns={2} spacing={4} w="full">
                  <FormControl>
                    <FormLabel fontSize="sm">Coordinador/a</FormLabel>
                    <Input
                      value={editing.leader_name}
                      onChange={(e) => setEditing({ ...editing, leader_name: e.target.value })}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize="sm">Cargo</FormLabel>
                    <Input
                      value={editing.leader_role}
                      onChange={(e) => setEditing({ ...editing, leader_role: e.target.value })}
                    />
                  </FormControl>
                </SimpleGrid>
                <SimpleGrid columns={2} spacing={4} w="full">
                  <FormControl>
                    <FormLabel fontSize="sm">Miembros</FormLabel>
                    <Input
                      type="number"
                      value={editing.members_count}
                      onChange={(e) => setEditing({ ...editing, members_count: Number(e.target.value) })}
                    />
                  </FormControl>
                  <FormControl>
                    <FormLabel fontSize="sm">Proyectos activos</FormLabel>
                    <Input
                      type="number"
                      value={editing.active_projects_count}
                      onChange={(e) =>
                        setEditing({ ...editing, active_projects_count: Number(e.target.value) })
                      }
                    />
                  </FormControl>
                </SimpleGrid>
              </VStack>
            )}
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={() => setEditing(null)}>
              Cancelar
            </Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving}>
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

// ============================================================================
// 2. GESTOR DE PROYECTOS
// ============================================================================
export const ProjectsManager = ({
  user,
  commissions,
  projects,
  onRefresh,
}: {
  user: AdminUser
  commissions: Commission[]
  projects: Project[]
  onRefresh: () => Promise<void>
}) => {
  const isCoordinator = user.role === 'coordinator' && Boolean(user.commission_slug)
  const lockedSlug = isCoordinator ? user.commission_slug || '' : ''
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const empty = () => ({
    title: '',
    description: '',
    commission_slug: lockedSlug || commissions[0]?.slug || 'ia',
    stage: 'Desarrollo' as Project['stage'],
    progress_pct: 50,
    image_url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
    leader: user.name,
    tagsText: 'STEM, Innovación',
  })

  const [form, setForm] = useState(empty)

  const openCreate = () => {
    setEditingId(null)
    setForm(empty())
    onOpen()
  }

  const openEdit = (p: Project) => {
    setEditingId(p.id)
    setForm({
      title: p.title,
      description: p.description,
      commission_slug: p.commission_slug,
      stage: p.stage,
      progress_pct: p.progress_pct,
      image_url: p.image_url,
      leader: p.leader,
      tagsText: (p.tags || []).join(', '),
    })
    onOpen()
  }

  const handleSave = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    try {
      const payload = {
        title: form.title,
        description: form.description,
        commission_slug: form.commission_slug,
        stage: form.stage,
        progress_pct: Number(form.progress_pct),
        image_url: form.image_url,
        leader: form.leader,
        tags: form.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
      }
      if (editingId) {
        await AdminService.updateProject(editingId, payload)
        toast({ title: 'Proyecto actualizado', status: 'success' })
      } else {
        await AdminService.createProject(payload)
        toast({ title: 'Proyecto creado', status: 'success' })
      }
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (p: Project) => {
    if (!window.confirm(`¿Eliminar el proyecto "${p.title}"?`)) return
    try {
      await AdminService.deleteProject(p.id)
      toast({ title: 'Proyecto eliminado', status: 'info' })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error al eliminar', description: err instanceof Error ? err.message : 'No se pudo eliminar.', status: 'error' })
    }
  }

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
        <Box>
          <Heading size="lg" color="#132F42">Portafolio de Proyectos</Heading>
          <Text fontSize="sm" color="gray.600">Administra etapas y avance porcentual de cada proyecto.</Text>
        </Box>
        <Button colorScheme="brand" leftIcon={<Plus size={18} />} onClick={openCreate}>
          Nuevo Proyecto
        </Button>
      </Flex>

      <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead bg="gray.50">
              <Tr>
                <Th>Proyecto</Th>
                <Th>Comisión</Th>
                <Th>Etapa</Th>
                <Th>Progreso</Th>
                <Th textAlign="right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {projects.map((p) => {
                const comm = commissions.find((c) => c.slug === p.commission_slug)
                return (
                  <Tr key={p.id}>
                    <Td maxW="300px">
                      <Text fontWeight="700" color="#132F42" noOfLines={1}>{p.title}</Text>
                      <Text fontSize="xs" color="gray.500">Líder: {p.leader}</Text>
                    </Td>
                    <Td>
                      <Badge bg={comm?.color || 'gray.500'} color="white" fontSize="2xs">
                        {comm?.short_name || p.commission_slug}
                      </Badge>
                    </Td>
                    <Td><Badge colorScheme="blue">{p.stage}</Badge></Td>
                    <Td minW="140px">
                      <HStack>
                        <Progress value={p.progress_pct} size="xs" w="80px" borderRadius="full" colorScheme="blue" />
                        <Text fontSize="xs" fontWeight="700">{p.progress_pct}%</Text>
                      </HStack>
                    </Td>
                    <Td textAlign="right">
                      <IconButton aria-label="Editar" icon={<Edit2 size={15} />} size="xs" variant="ghost" onClick={() => openEdit(p)} />
                      <IconButton aria-label="Eliminar" icon={<Trash2 size={15} />} size="xs" colorScheme="red" variant="ghost" onClick={() => handleDelete(p)} />
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingId ? 'Editar Proyecto' : 'Nuevo Proyecto'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Comisión</FormLabel>
                <Select value={form.commission_slug} isDisabled={isCoordinator} onChange={(e) => setForm({ ...form, commission_slug: e.target.value })}>
                  {commissions.map((c) => <option key={c.slug} value={c.slug}>{c.short_name}</option>)}
                </Select>
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Título</FormLabel>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Descripción</FormLabel>
                <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </FormControl>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Etapa</FormLabel>
                  <Select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as Project['stage'] })}>
                    <option value="Ideación">Ideación</option>
                    <option value="Desarrollo">Desarrollo</option>
                    <option value="Pruebas">Pruebas</option>
                    <option value="Completado">Completado</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Avance (%)</FormLabel>
                  <Input type="number" min={0} max={100} value={form.progress_pct} onChange={(e) => setForm({ ...form, progress_pct: Number(e.target.value) })} />
                </FormControl>
              </SimpleGrid>
              <FormControl>
                <FormLabel fontSize="sm">Líder del Proyecto</FormLabel>
                <Input value={form.leader} onChange={(e) => setForm({ ...form, leader: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Etiquetas (separadas por coma)</FormLabel>
                <Input value={form.tagsText} onChange={(e) => setForm({ ...form, tagsText: e.target.value })} />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancelar</Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving}>Guardar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

// ============================================================================
// 3. GESTOR DE REPOSITORIO CIENTÍFICO (PAPERS)
// ============================================================================
export const PapersManager = ({
  user,
  commissions,
  papers,
  onRefresh,
}: {
  user: AdminUser
  commissions: Commission[]
  papers: ScientificPaper[]
  onRefresh: () => Promise<void>
}) => {
  const isCoordinator = user.role === 'coordinator' && Boolean(user.commission_slug)
  const lockedSlug = isCoordinator ? user.commission_slug || '' : ''
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const empty = () => ({
    title: '',
    abstract: '',
    authors: user.name,
    commission_slug: lockedSlug || commissions[0]?.slug || 'ia',
    category: 'Investigación Aplicada',
    published_date: 'Diciembre 2026',
    doi: '',
    pdf_url: '',
  })

  const [form, setForm] = useState(empty)

  const handleSave = async () => {
    if (!form.title.trim() || !form.authors.trim()) return
    setSaving(true)
    try {
      if (editingId) {
        await AdminService.updatePaper(editingId, form)
        toast({ title: 'Publicación actualizada', status: 'success' })
      } else {
        await AdminService.createPaper(form)
        toast({ title: 'Publicación agregada al Repositorio', status: 'success' })
      }
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
        <Box>
          <Heading size="lg" color="#132F42">Repositorio Científico (Papers)</Heading>
          <Text fontSize="sm" color="gray.600">Publica artículos, revisiones técnicas y documentos académicos.</Text>
        </Box>
        <Button
          colorScheme="brand"
          leftIcon={<Plus size={18} />}
          onClick={() => {
            setEditingId(null)
            setForm(empty())
            onOpen()
          }}
        >
          Nuevo Artículo
        </Button>
      </Flex>

      <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead bg="gray.50">
              <Tr>
                <Th>Título / Autores</Th>
                <Th>Comisión</Th>
                <Th>Categoría</Th>
                <Th>Fecha</Th>
                <Th textAlign="right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {papers.map((p) => {
                const comm = commissions.find((c) => c.slug === p.commission_slug)
                return (
                  <Tr key={p.id}>
                    <Td maxW="340px">
                      <Text fontWeight="700" color="#132F42" noOfLines={1}>{p.title}</Text>
                      <Text fontSize="xs" color="gray.500" noOfLines={1}>{p.authors}</Text>
                    </Td>
                    <Td>
                      <Badge bg={comm?.color || 'gray.500'} color="white" fontSize="2xs">
                        {comm?.short_name || p.commission_slug}
                      </Badge>
                    </Td>
                    <Td><Badge colorScheme="blue" fontSize="2xs">{p.category}</Badge></Td>
                    <Td fontSize="xs">{p.published_date}</Td>
                    <Td textAlign="right">
                      <IconButton
                        aria-label="Editar"
                        icon={<Edit2 size={15} />}
                        size="xs"
                        variant="ghost"
                        onClick={() => {
                          setEditingId(p.id)
                          setForm({
                            title: p.title,
                            abstract: p.abstract,
                            authors: p.authors,
                            commission_slug: p.commission_slug,
                            category: p.category,
                            published_date: p.published_date,
                            doi: p.doi || '',
                            pdf_url: p.pdf_url || '',
                          })
                          onOpen()
                        }}
                      />
                      <IconButton
                        aria-label="Eliminar"
                        icon={<Trash2 size={15} />}
                        size="xs"
                        colorScheme="red"
                        variant="ghost"
                        onClick={async () => {
                          if (!window.confirm(`¿Eliminar "${p.title}"?`)) return
                          try {
                            await AdminService.deletePaper(p.id)
                            toast({ title: 'Publicación eliminada', status: 'info' })
                            await onRefresh()
                          } catch (err: unknown) {
                            toast({
                              title: 'Error al eliminar',
                              description: err instanceof Error ? err.message : 'No se pudo eliminar.',
                              status: 'error',
                            })
                          }
                        }}
                      />
                    </Td>
                  </Tr>
                )
              })}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingId ? 'Editar Artículo' : 'Nuevo Artículo Científico'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Comisión</FormLabel>
                <Select value={form.commission_slug} isDisabled={isCoordinator} onChange={(e) => setForm({ ...form, commission_slug: e.target.value })}>
                  {commissions.map((c) => <option key={c.slug} value={c.slug}>{c.short_name}</option>)}
                </Select>
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Título</FormLabel>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Autores</FormLabel>
                <Input value={form.authors} onChange={(e) => setForm({ ...form, authors: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Resumen (Abstract)</FormLabel>
                <Textarea rows={3} value={form.abstract} onChange={(e) => setForm({ ...form, abstract: e.target.value })} />
              </FormControl>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Categoría</FormLabel>
                  <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Fecha</FormLabel>
                  <Input value={form.published_date} onChange={(e) => setForm({ ...form, published_date: e.target.value })} />
                </FormControl>
              </SimpleGrid>
              <SimpleGrid columns={2} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">DOI (Opcional)</FormLabel>
                  <Input value={form.doi} onChange={(e) => setForm({ ...form, doi: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">URL del PDF</FormLabel>
                  <Input value={form.pdf_url} onChange={(e) => setForm({ ...form, pdf_url: e.target.value })} />
                </FormControl>
              </SimpleGrid>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>Cancelar</Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving}>Guardar</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}

// ============================================================================
// 4. INSCRIPCIONES Y NEWSLETTER
// ============================================================================
export const EnrollmentsManager = ({
  enrollments,
  subscribers,
  onRefresh,
}: {
  enrollments: AdminEnrollment[]
  subscribers: NewsletterSubscriber[]
  onRefresh: () => Promise<void>
}) => {
  const toast = useToast()

  const handleStatusChange = async (id: number, status: 'pending' | 'confirmed' | 'paid') => {
    try {
      await AdminService.updateEnrollmentStatus(id, status)
      toast({ title: 'Estado de inscripción actualizado', status: 'success', duration: 2000 })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    }
  }

  return (
    <VStack spacing={8} align="stretch">
      <Box>
        <Heading size="lg" color="#132F42" mb={1}>
          Inscripciones a Cursos ({enrollments.length})
        </Heading>
        <Text fontSize="sm" color="gray.600" mb={4}>
          Gestiona el estado de confirmación y pago de estudiantes inscritos.
        </Text>

        <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
          <TableContainer>
            <Table size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th>Estudiante</Th>
                  <Th>Contacto</Th>
                  <Th>Curso</Th>
                  <Th>Estado</Th>
                  <Th textAlign="right">Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {enrollments.map((e) => (
                  <Tr key={e.id}>
                    <Td fontWeight="700" color="#132F42">{e.student_name}</Td>
                    <Td>
                      <Text fontSize="xs">{e.student_email}</Text>
                      <Text fontSize="2xs" color="gray.500">{e.student_phone}</Text>
                    </Td>
                    <Td fontSize="xs">{e.course_title}</Td>
                    <Td>
                      <Select
                        size="xs"
                        w="130px"
                        value={e.status}
                        onChange={(ev) =>
                          handleStatusChange(e.id, ev.target.value as 'pending' | 'confirmed' | 'paid')
                        }
                      >
                        <option value="pending">Pendiente</option>
                        <option value="confirmed">Confirmado</option>
                        <option value="paid">Pagado</option>
                      </Select>
                    </Td>
                    <Td textAlign="right">
                      <IconButton
                        aria-label="Eliminar inscripción"
                        icon={<Trash2 size={15} />}
                        size="xs"
                        colorScheme="red"
                        variant="ghost"
                        onClick={async () => {
                          if (!window.confirm('¿Eliminar esta inscripción?')) return
                          try {
                            await AdminService.deleteEnrollment(e.id)
                            toast({ title: 'Inscripción eliminada', status: 'info' })
                            await onRefresh()
                          } catch (err: unknown) {
                            toast({
                              title: 'Error al eliminar',
                              description: err instanceof Error ? err.message : 'No se pudo eliminar.',
                              status: 'error',
                            })
                          }
                        }}
                      />
                    </Td>
                  </Tr>
                ))}
                {enrollments.length === 0 && (
                  <Tr>
                    <Td colSpan={5} textAlign="center" py={8} color="gray.500">
                      Sin inscripciones registradas todavía.
                    </Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      <Box>
        <Heading size="md" color="#132F42" mb={3}>
          Suscriptores Newsletter STEM ({subscribers.length})
        </Heading>
        <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
          <TableContainer>
            <Table size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th>Correo</Th>
                  <Th>Nombre</Th>
                  <Th>Área de interés</Th>
                </Tr>
              </Thead>
              <Tbody>
                {subscribers.map((s) => (
                  <Tr key={s.id}>
                    <Td fontWeight="600">{s.email}</Td>
                    <Td fontSize="xs">{s.full_name || '—'}</Td>
                    <Td><Badge colorScheme="blue" fontSize="2xs">{s.interest_area}</Badge></Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      </Box>
    </VStack>
  )
}
