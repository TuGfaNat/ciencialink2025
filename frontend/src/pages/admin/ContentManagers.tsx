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
  Switch,
} from '@chakra-ui/react'
import { Edit2, ExternalLink, Plus, Trash2 } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { Commission } from '../../services/commissionService'
import { Project } from '../../services/projectService'
import { ScientificPaper } from '../../services/scientificPaperService'
import { Milestone } from '../../services/milestoneService'
import {
  AdminEnrollment,
  AdminService,
  AdminUser,
  CommunityMember,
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

      <Modal isOpen={Boolean(editing)} onClose={() => setEditing(null)} size="lg" isCentered scrollBehavior="inside">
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
                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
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
                <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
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
    full_description: '',
    objectivesText: '',
    team_members: '',
    repository_url: '',
    demo_url: '',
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
      full_description: p.full_description || '',
      objectivesText: (p.objectives || []).join('\n'),
      team_members: p.team_members || '',
      repository_url: p.repository_url || '',
      demo_url: p.demo_url || '',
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
        full_description: form.full_description,
        objectives: form.objectivesText.split('\n').map((o) => o.trim()).filter(Boolean),
        team_members: form.team_members,
        repository_url: form.repository_url,
        demo_url: form.demo_url,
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
                    <Td textAlign="right" whiteSpace="nowrap">
                      <IconButton as={RouterLink} to={`/proyectos/${p.id}`} aria-label="Ver ficha" icon={<ExternalLink size={14} />} size="xs" variant="ghost" colorScheme="blue" />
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

      <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered scrollBehavior="inside">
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
                <FormLabel fontSize="sm">Resumen breve (se muestra en la tarjeta)</FormLabel>
                <Textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Descripción detallada / Documentación (usa &quot;## Subtítulo&quot; para secciones)</FormLabel>
                <Textarea
                  rows={5}
                  placeholder={'Explica el problema, arquitectura técnica y avances del proyecto...\n\n## Metodología\nDetalles técnicos...'}
                  value={form.full_description}
                  onChange={(e) => setForm({ ...form, full_description: e.target.value })}
                />
              </FormControl>
              <FormControl>
                <FormLabel fontSize="sm">Objetivos clave (uno por línea)</FormLabel>
                <Textarea
                  rows={3}
                  placeholder={'Construir el prototipo funcional\nValidar en pruebas de campo\nPublicar documentación abierta'}
                  value={form.objectivesText}
                  onChange={(e) => setForm({ ...form, objectivesText: e.target.value })}
                />
              </FormControl>
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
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
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Líder del Proyecto</FormLabel>
                  <Input value={form.leader} onChange={(e) => setForm({ ...form, leader: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Equipo participante</FormLabel>
                  <Input placeholder="Ej. 5 estudiantes de Robótica y 3D" value={form.team_members} onChange={(e) => setForm({ ...form, team_members: e.target.value })} />
                </FormControl>
              </SimpleGrid>
              <FormControl>
                <FormLabel fontSize="sm">Imagen de portada (URL)</FormLabel>
                <Input value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} />
              </FormControl>
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Repositorio / Documentación (URL)</FormLabel>
                  <Input placeholder="https://github.com/..." value={form.repository_url} onChange={(e) => setForm({ ...form, repository_url: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Demo / Video (URL)</FormLabel>
                  <Input placeholder="https://..." value={form.demo_url} onChange={(e) => setForm({ ...form, demo_url: e.target.value })} />
                </FormControl>
              </SimpleGrid>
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

      <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered scrollBehavior="inside">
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
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Categoría</FormLabel>
                  <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Fecha</FormLabel>
                  <Input value={form.published_date} onChange={(e) => setForm({ ...form, published_date: e.target.value })} />
                </FormControl>
              </SimpleGrid>
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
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
// 4. INSCRIPCIONES, BANDERAS DE ACCESO (MIEMBROS / ENCARGADOS) Y NEWSLETTER
// ============================================================================
export const EnrollmentsManager = ({
  user,
  commissions,
  enrollments,
  members,
  subscribers,
  onRefresh,
}: {
  user: AdminUser
  commissions: Commission[]
  enrollments: AdminEnrollment[]
  members: CommunityMember[]
  subscribers: NewsletterSubscriber[]
  onRefresh: () => Promise<void>
}) => {
  const toast = useToast()
  const isCoordinator = user.role === 'coordinator' && Boolean(user.commission_slug)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const [savingMember, setSavingMember] = useState(false)
  const [memberForm, setMemberForm] = useState({
    full_name: '',
    email: '',
    role_label: 'Miembro de Comunidad',
    commission_slug: isCoordinator ? user.commission_slug || '' : '',
    can_watch_classes: true,
  })

  const handleStatusChange = async (id: number, status: 'pending' | 'confirmed' | 'paid') => {
    try {
      await AdminService.updateEnrollmentStatus(id, status)
      toast({
        title: status === 'paid' ? 'Pago confirmado y acceso a clases habilitado' : 'Estado de inscripción actualizado',
        status: 'success',
        duration: 2500,
      })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'Ocurrió un error.', status: 'error' })
    }
  }

  const handleToggleEnrollmentAccess = async (e: AdminEnrollment) => {
    const nextVal = !(e.has_class_access || e.status === 'paid')
    try {
      await AdminService.updateEnrollmentAccess(e.id, nextVal)
      toast({
        title: nextVal ? `Acceso a clases activado para ${e.student_name}` : `Acceso desactivado para ${e.student_name}`,
        status: 'info',
        duration: 2000,
      })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'No se pudo cambiar la bandera.', status: 'error' })
    }
  }

  const handleToggleMemberAccess = async (m: CommunityMember) => {
    try {
      await AdminService.updateMember(m.id, { can_watch_classes: !m.can_watch_classes })
      toast({
        title: !m.can_watch_classes
          ? `Bandera activada: ${m.full_name} ya puede ver clases`
          : `Bandera desactivada: ${m.full_name} sin acceso a clases`,
        status: 'info',
        duration: 2200,
      })
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'No se pudo actualizar.', status: 'error' })
    }
  }

  const handleCreateMember = async () => {
    if (!memberForm.full_name.trim() || !memberForm.email.trim()) {
      toast({ title: 'Completa nombre y correo electrónico', status: 'warning' })
      return
    }
    setSavingMember(true)
    try {
      await AdminService.createMember({
        full_name: memberForm.full_name.trim(),
        email: memberForm.email.trim().toLowerCase(),
        role_label: memberForm.role_label.trim() || 'Miembro de Comunidad',
        commission_slug: memberForm.commission_slug || null,
        can_watch_classes: memberForm.can_watch_classes,
      })
      toast({ title: 'Miembro / encargado registrado', status: 'success' })
      setMemberForm({
        full_name: '',
        email: '',
        role_label: 'Miembro de Comunidad',
        commission_slug: isCoordinator ? user.commission_slug || '' : '',
        can_watch_classes: true,
      })
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({ title: 'Error', description: err instanceof Error ? err.message : 'No se pudo registrar.', status: 'error' })
    } finally {
      setSavingMember(false)
    }
  }

  return (
    <VStack spacing={8} align="stretch">
      {/* 1. Banderas de Miembros de Comunidad & Encargados */}
      <Box>
        <Flex justify="space-between" align="center" mb={4} flexWrap="wrap" gap={3}>
          <Box>
            <Heading size="lg" color="#132F42" mb={1}>
              Miembros de Comunidad & Encargados ({members.length})
            </Heading>
            <Text fontSize="sm" color="gray.600">
              Controla con la bandera quién SÍ y quién NO puede ver las clases grabadas (Admins y Líderes de Comisión ya tienen acceso automático).
            </Text>
          </Box>
          <Button colorScheme="brand" size="sm" leftIcon={<Plus size={16} />} onClick={onOpen}>
            Agregar Miembro / Encargado
          </Button>
        </Flex>

        <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
          <TableContainer>
            <Table size="sm">
              <Thead bg="gray.50">
                <Tr>
                  <Th>Nombre / Correo</Th>
                  <Th>Rol</Th>
                  <Th>Alcance</Th>
                  <Th>Bandera Acceso Clases</Th>
                  <Th textAlign="right">Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {members.map((m) => {
                  const comm = commissions.find((c) => c.slug === m.commission_slug)
                  return (
                    <Tr key={m.id}>
                      <Td>
                        <Text fontWeight="700" color="#132F42">{m.full_name}</Text>
                        <Text fontSize="xs" color="gray.500">{m.email}</Text>
                      </Td>
                      <Td>
                        <Badge colorScheme="purple" fontSize="2xs">{m.role_label}</Badge>
                      </Td>
                      <Td fontSize="xs">
                        {comm ? (
                          <Badge bg={comm.color} color="white" fontSize="2xs">{comm.short_name}</Badge>
                        ) : (
                          <Badge colorScheme="blue" fontSize="2xs">Todas las comisiones</Badge>
                        )}
                      </Td>
                      <Td>
                        <HStack spacing={2}>
                          <Switch
                            size="sm"
                            colorScheme="green"
                            isChecked={m.can_watch_classes}
                            onChange={() => handleToggleMemberAccess(m)}
                          />
                          <Badge colorScheme={m.can_watch_classes ? 'green' : 'red'} fontSize="2xs">
                            {m.can_watch_classes ? 'Habilitado' : 'Bloqueado'}
                          </Badge>
                        </HStack>
                      </Td>
                      <Td textAlign="right">
                        <IconButton
                          aria-label="Eliminar miembro"
                          icon={<Trash2 size={15} />}
                          size="xs"
                          colorScheme="red"
                          variant="ghost"
                          onClick={async () => {
                            if (!window.confirm(`¿Eliminar a "${m.full_name}"?`)) return
                            try {
                              await AdminService.deleteMember(m.id)
                              toast({ title: 'Miembro eliminado', status: 'info' })
                              await onRefresh()
                            } catch (err: unknown) {
                              toast({
                                title: 'Error',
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
                {members.length === 0 && (
                  <Tr>
                    <Td colSpan={5} textAlign="center" py={8} color="gray.500">
                      Sin miembros registrados todavía.
                    </Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      {/* 2. Inscripciones a Cursos + Bandera Acceso a Clases */}
      <Box>
        <Heading size="lg" color="#132F42" mb={1}>
          Inscripciones a Cursos ({enrollments.length})
        </Heading>
        <Text fontSize="sm" color="gray.600" mb={4}>
          Al marcar como &quot;Pagado&quot; o activar la bandera, el estudiante puede ingresar con su correo en /clases para ver las grabaciones de su curso.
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
                  <Th>Acceso Clases</Th>
                  <Th textAlign="right">Acciones</Th>
                </Tr>
              </Thead>
              <Tbody>
                {enrollments.map((e) => {
                  const hasAccess = Boolean(e.has_class_access || e.status === 'paid')
                  return (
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
                      <Td>
                        <HStack spacing={2}>
                          <Switch
                            size="sm"
                            colorScheme="green"
                            isChecked={hasAccess}
                            onChange={() => handleToggleEnrollmentAccess(e)}
                          />
                          <Badge colorScheme={hasAccess ? 'green' : 'gray'} fontSize="2xs">
                            {hasAccess ? 'Sí' : 'No'}
                          </Badge>
                        </HStack>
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
                  )
                })}
                {enrollments.length === 0 && (
                  <Tr>
                    <Td colSpan={6} textAlign="center" py={8} color="gray.500">
                      Sin inscripciones registradas todavía.
                    </Td>
                  </Tr>
                )}
              </Tbody>
            </Table>
          </TableContainer>
        </Box>
      </Box>

      {/* Modal Nuevo Miembro / Encargado */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Agregar Miembro de Comunidad o Encargado</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Nombre completo</FormLabel>
                <Input
                  placeholder="Ej. Camila Rocha"
                  value={memberForm.full_name}
                  onChange={(e) => setMemberForm({ ...memberForm, full_name: e.target.value })}
                />
              </FormControl>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Correo electrónico (con el que validará su acceso)</FormLabel>
                <Input
                  type="email"
                  placeholder="nombre@ejemplo.com"
                  value={memberForm.email}
                  onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                />
              </FormControl>
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Rol / Etiqueta</FormLabel>
                  <Select
                    value={memberForm.role_label}
                    onChange={(e) => setMemberForm({ ...memberForm, role_label: e.target.value })}
                  >
                    <option value="Miembro de Comunidad">Miembro de Comunidad</option>
                    <option value="Gente Encargada / Mentor">Gente Encargada / Mentor (acceso total)</option>
                    <option value="Docente Invitado">Docente Invitado (acceso total)</option>
                    <option value="Becado STEM">Becado STEM</option>
                  </Select>
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Comisión (opcional)</FormLabel>
                  <Select
                    value={memberForm.commission_slug}
                    isDisabled={isCoordinator}
                    onChange={(e) => setMemberForm({ ...memberForm, commission_slug: e.target.value })}
                  >
                    <option value="">Todas las comisiones</option>
                    {commissions.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.short_name}
                      </option>
                    ))}
                  </Select>
                </FormControl>
              </SimpleGrid>
              <FormControl display="flex" alignItems="center">
                <FormLabel mb="0" fontSize="sm">
                  Bandera activa: permitir ver clases grabadas
                </FormLabel>
                <Switch
                  colorScheme="green"
                  isChecked={memberForm.can_watch_classes}
                  onChange={(e) => setMemberForm({ ...memberForm, can_watch_classes: e.target.checked })}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button colorScheme="brand" onClick={handleCreateMember} isLoading={savingMember}>
              Guardar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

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

// ============================================================================
// 5. GESTOR DE MEMORIAS INSTITUCIONALES / BLOG
// ============================================================================
export const MilestonesManager = ({
  user,
  milestones,
  onRefresh,
}: {
  user: AdminUser
  milestones: Milestone[]
  onRefresh: () => Promise<void>
}) => {
  const [editingId, setEditingId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const { isOpen, onOpen, onClose } = useDisclosure()
  const toast = useToast()

  const currentYear = String(new Date().getFullYear())
  const empty = () => ({
    year: currentYear,
    date_str: '',
    title: '',
    description: '',
    content: '',
    author: user.name,
    category: 'Logro' as Milestone['category'],
    impact_metric: '',
    image_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900',
  })

  const [form, setForm] = useState(empty)

  const openCreate = () => {
    setEditingId(null)
    setForm(empty())
    onOpen()
  }

  const openEdit = (m: Milestone) => {
    setEditingId(m.id)
    setForm({
      year: m.year,
      date_str: m.date_str,
      title: m.title,
      description: m.description,
      content: m.content || '',
      author: m.author || user.name,
      category: m.category,
      impact_metric: m.impact_metric || '',
      image_url: m.image_url || '',
    })
    onOpen()
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.description.trim()) {
      toast({ title: 'Completa título y resumen', status: 'warning' })
      return
    }
    setSaving(true)
    try {
      const payload = {
        ...form,
        date_str: form.date_str.trim() || form.year,
      }
      if (editingId) {
        await AdminService.updateMilestone(editingId, payload)
        toast({ title: 'Memoria institucional actualizada', status: 'success' })
      } else {
        await AdminService.createMilestone(payload)
        toast({ title: 'Nueva memoria publicada en el blog y en Inicio', status: 'success' })
      }
      onClose()
      await onRefresh()
    } catch (err: unknown) {
      toast({
        title: 'Error',
        description: err instanceof Error ? err.message : 'No se pudo guardar la memoria.',
        status: 'error',
      })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (m: Milestone) => {
    if (!window.confirm(`¿Eliminar la memoria "${m.title}"?`)) return
    try {
      await AdminService.deleteMilestone(m.id)
      toast({ title: 'Memoria eliminada', status: 'info' })
      await onRefresh()
    } catch (err: unknown) {
      toast({
        title: 'Error al eliminar',
        description: err instanceof Error ? err.message : 'No se pudo eliminar.',
        status: 'error',
      })
    }
  }

  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={3}>
        <Box>
          <Heading size="lg" color="#132F42">
            Memorias Institucionales & Blog ({milestones.length})
          </Heading>
          <Text fontSize="sm" color="gray.600">
            Publica hitos, crónicas y novedades: aparecen como fichas en Inicio y como artículos completos en /memorias.
          </Text>
        </Box>
        <HStack spacing={2} flexWrap="wrap">
          <Button
            as={RouterLink}
            to="/memorias"
            size="sm"
            variant="outline"
            colorScheme="blue"
            rightIcon={<ExternalLink size={14} />}
          >
            Ver Blog Público
          </Button>
          <Button colorScheme="brand" size="sm" leftIcon={<Plus size={16} />} onClick={openCreate}>
            Nueva Memoria
          </Button>
        </HStack>
      </Flex>

      <Box bg="white" borderRadius="xl" boxShadow="sm" overflow="hidden">
        <TableContainer>
          <Table size="sm">
            <Thead bg="gray.50">
              <Tr>
                <Th>Año / Fecha</Th>
                <Th>Memoria / Artículo</Th>
                <Th>Categoría</Th>
                <Th>Impacto</Th>
                <Th textAlign="right">Acciones</Th>
              </Tr>
            </Thead>
            <Tbody>
              {milestones.map((m) => (
                <Tr key={m.id}>
                  <Td whiteSpace="nowrap">
                    <Badge bg="#132F42" color="white" mr={1.5}>{m.year}</Badge>
                    <Text fontSize="2xs" color="gray.500" mt={0.5}>{m.date_str}</Text>
                  </Td>
                  <Td maxW="320px">
                    <Text fontWeight="700" color="#132F42" noOfLines={1}>{m.title}</Text>
                    <Text fontSize="xs" color="gray.500" noOfLines={1}>{m.author || 'Equipo CienciaLink'}</Text>
                  </Td>
                  <Td>
                    <Badge colorScheme="blue" fontSize="2xs">{m.category}</Badge>
                  </Td>
                  <Td>
                    {m.impact_metric ? (
                      <Badge colorScheme="green" fontSize="2xs">{m.impact_metric}</Badge>
                    ) : (
                      <Text fontSize="xs" color="gray.400">—</Text>
                    )}
                  </Td>
                  <Td textAlign="right" whiteSpace="nowrap">
                    <IconButton
                      as={RouterLink}
                      to={`/memorias/${m.id}`}
                      aria-label="Ver artículo"
                      icon={<ExternalLink size={14} />}
                      size="xs"
                      variant="ghost"
                      colorScheme="blue"
                    />
                    <IconButton
                      aria-label="Editar"
                      icon={<Edit2 size={15} />}
                      size="xs"
                      variant="ghost"
                      onClick={() => openEdit(m)}
                    />
                    <IconButton
                      aria-label="Eliminar"
                      icon={<Trash2 size={15} />}
                      size="xs"
                      colorScheme="red"
                      variant="ghost"
                      onClick={() => handleDelete(m)}
                    />
                  </Td>
                </Tr>
              ))}
              {milestones.length === 0 && (
                <Tr>
                  <Td colSpan={5} textAlign="center" py={8} color="gray.500">
                    Aún no hay memorias registradas. Publica la primera entrada del blog institucional.
                  </Td>
                </Tr>
              )}
            </Tbody>
          </Table>
        </TableContainer>
      </Box>

      <Modal isOpen={isOpen} onClose={onClose} size="xl" isCentered scrollBehavior="inside">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>{editingId ? 'Editar Memoria Institucional' : 'Nueva Memoria Institucional'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm">Título del hito o artículo</FormLabel>
                <Input
                  placeholder="Ej. Torneo Nacional de Robótica LINKUP 2026"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </FormControl>

              <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={4} w="full">
                <FormControl isRequired>
                  <FormLabel fontSize="sm">Año</FormLabel>
                  <Input
                    placeholder="2026"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Fecha descriptiva</FormLabel>
                  <Input
                    placeholder="Diciembre 2026"
                    value={form.date_str}
                    onChange={(e) => setForm({ ...form, date_str: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Categoría</FormLabel>
                  <Select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as Milestone['category'] })}
                  >
                    <option value="Evento">Evento</option>
                    <option value="Convenio">Convenio</option>
                    <option value="Logro">Logro</option>
                    <option value="Expansión">Expansión</option>
                  </Select>
                </FormControl>
              </SimpleGrid>

              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} w="full">
                <FormControl>
                  <FormLabel fontSize="sm">Métrica de impacto (etiqueta verde)</FormLabel>
                  <Input
                    placeholder="Ej. +250 Estudiantes"
                    value={form.impact_metric}
                    onChange={(e) => setForm({ ...form, impact_metric: e.target.value })}
                  />
                </FormControl>
                <FormControl>
                  <FormLabel fontSize="sm">Autor / Responsable</FormLabel>
                  <Input
                    placeholder="Equipo CienciaLink Bolivia"
                    value={form.author}
                    onChange={(e) => setForm({ ...form, author: e.target.value })}
                  />
                </FormControl>
              </SimpleGrid>

              <FormControl>
                <FormLabel fontSize="sm">Imagen de portada (URL)</FormLabel>
                <Input
                  placeholder="https://images.unsplash.com/..."
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm">Resumen breve (se muestra en la ficha de Inicio)</FormLabel>
                <Textarea
                  rows={2}
                  placeholder="Resumen corto del hito institucional..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </FormControl>

              <FormControl>
                <FormLabel fontSize="sm">
                  Contenido completo del artículo (usa líneas con &quot;## Subtítulo&quot; para secciones)
                </FormLabel>
                <Textarea
                  rows={7}
                  placeholder={'Relata el contexto, actividades y resultados de este hito...\n\n## Impacto en la comunidad\nDetalla los logros alcanzados...'}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </FormControl>
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose}>
              Cancelar
            </Button>
            <Button colorScheme="brand" onClick={handleSave} isLoading={saving}>
              {editingId ? 'Guardar Cambios' : 'Publicar Memoria'}
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  )
}
