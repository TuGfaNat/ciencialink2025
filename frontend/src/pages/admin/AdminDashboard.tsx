import { useCallback, useEffect, useState } from 'react'
import {
  Box,
  Flex,
  VStack,
  HStack,
  Text,
  Heading,
  Button,
  Badge,
  SimpleGrid,
  Card,
  CardBody,
  IconButton,
  Drawer,
  DrawerOverlay,
  DrawerContent,
  DrawerBody,
  DrawerCloseButton,
  useDisclosure,
  Spinner,
  Center,
  Divider,
} from '@chakra-ui/react'
import {
  LayoutDashboard,
  Video,
  BookOpen,
  Layers,
  FolderGit2,
  FileText,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  PlayCircle,
  Eye,
  Newspaper,
  type LucideIcon,
} from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import Logo from '../../components/Logo'
import AdminLogin from './AdminLogin'
import RecordedClassesManager from './RecordedClassesManager'
import CoursesManager from './CoursesManager'
import {
  CommissionsManager,
  EnrollmentsManager,
  MilestonesManager,
  PapersManager,
  ProjectsManager,
} from './ContentManagers'
import {
  AdminEnrollment,
  AdminService,
  AdminStats,
  AdminUser,
  CommunityMember,
  NewsletterSubscriber,
} from '../../services/adminService'
import { Commission, CommissionService } from '../../services/commissionService'
import { Course, CourseService } from '../../services/courseService'
import { RecordedClass } from '../../services/recordedClassService'
import { Project, ProjectService } from '../../services/projectService'
import { ScientificPaper, ScientificPaperService } from '../../services/scientificPaperService'
import { Milestone, MilestoneService } from '../../services/milestoneService'

type AdminSection =
  | 'overview'
  | 'classes'
  | 'courses'
  | 'commissions'
  | 'projects'
  | 'papers'
  | 'milestones'
  | 'enrollments'

const NAV_ITEMS: { id: AdminSection; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Resumen General', icon: LayoutDashboard },
  { id: 'classes', label: 'Clases Grabadas', icon: Video },
  { id: 'courses', label: 'Cursos por Comisión', icon: BookOpen },
  { id: 'commissions', label: '8 Comisiones', icon: Layers },
  { id: 'projects', label: 'Proyectos', icon: FolderGit2 },
  { id: 'papers', label: 'Repositorio Papers', icon: FileText },
  { id: 'milestones', label: 'Memorias & Blog', icon: Newspaper },
  { id: 'enrollments', label: 'Accesos & Inscripciones', icon: Users },
]

const AdminDashboard = () => {
  const [user, setUser] = useState<AdminUser | null>(() => AdminService.getStoredUser())
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [section, setSection] = useState<AdminSection>('overview')
  const [loadingData, setLoadingData] = useState(false)

  const [stats, setStats] = useState<AdminStats | null>(null)
  const [commissions, setCommissions] = useState<Commission[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [classes, setClasses] = useState<RecordedClass[]>([])
  const [projects, setProjects] = useState<Project[]>([])
  const [papers, setPapers] = useState<ScientificPaper[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [enrollments, setEnrollments] = useState<AdminEnrollment[]>([])
  const [members, setMembers] = useState<CommunityMember[]>([])
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([])

  const mobileNav = useDisclosure()

  useEffect(() => {
    const verify = async () => {
      if (!AdminService.getToken()) {
        setUser(null)
        setCheckingAuth(false)
        return
      }
      try {
        const verified = await AdminService.me()
        setUser(verified)
      } catch {
        setUser(null)
      } finally {
        setCheckingAuth(false)
      }
    }
    verify()
  }, [])

  const loadAllData = useCallback(async () => {
    if (!user) return
    setLoadingData(true)
    try {
      const scopeSlug = user.role === 'coordinator' ? user.commission_slug || undefined : undefined
      const [statsData, commData, courseData, classData, projData, paperData, milestoneData, enrollData, memberData, subData] =
        await Promise.all([
          AdminService.getStats(),
          CommissionService.getAll(),
          CourseService.getAll(scopeSlug),
          AdminService.getRecordedClasses({ commissionSlug: scopeSlug }),
          scopeSlug ? ProjectService.getByCommission(scopeSlug) : ProjectService.getAll(),
          scopeSlug ? ScientificPaperService.getByCommission(scopeSlug) : ScientificPaperService.getAll(),
          MilestoneService.getAll(),
          AdminService.getEnrollments(),
          AdminService.getMembers(),
          AdminService.getNewsletterSubscribers(),
        ])
      setStats(statsData)
      setCommissions(commData)
      setCourses(courseData)
      setClasses(classData)
      setProjects(projData)
      setPapers(paperData)
      setMilestones(milestoneData)
      setEnrollments(enrollData)
      setMembers(memberData)
      setSubscribers(subData)
    } finally {
      setLoadingData(false)
    }
  }, [user])

  useEffect(() => {
    if (user) {
      loadAllData()
    }
  }, [user, loadAllData])

  const handleLogout = () => {
    AdminService.logout()
    setUser(null)
  }

  if (checkingAuth) {
    return (
      <Center minH="100vh" bg="#132F42">
        <Spinner size="xl" color="white" />
      </Center>
    )
  }

  if (!user) {
    return <AdminLogin onSuccess={(loggedUser) => setUser(loggedUser)} />
  }

  const SidebarContent = (
    <Flex direction="column" h="full" bg="#132F42" color="white" p={5}>
      <Box mb={6}>
        <Logo size="sm" variant="horizontal" colorMode="light" />
        <Badge mt={3} bg="#F80034" color="white" fontSize="2xs" px={2} py={0.5} borderRadius="full">
          {user.role === 'superadmin'
            ? 'Administrador General'
            : `Coordinador: ${user.commission_slug?.toUpperCase()}`}
        </Badge>
      </Box>

      <VStack spacing={1.5} align="stretch" flex={1}>
        {NAV_ITEMS.map((item) => {
          const IconComp = item.icon
          const active = section === item.id
          return (
            <Button
              key={item.id}
              justifyContent="flex-start"
              leftIcon={<IconComp size={17} />}
              variant="ghost"
              size="sm"
              py={5}
              bg={active ? '#00529C' : 'transparent'}
              color={active ? 'white' : 'gray.300'}
              _hover={{ bg: active ? '#00529C' : 'whiteAlpha.100', color: 'white' }}
              onClick={() => {
                setSection(item.id)
                mobileNav.onClose()
              }}
            >
              {item.label}
            </Button>
          )
        })}
      </VStack>

      <Divider borderColor="whiteAlpha.200" my={4} />

      <VStack spacing={2} align="stretch">
        <Button
          as={RouterLink}
          to="/clases"
          size="sm"
          variant="outline"
          borderColor="whiteAlpha.300"
          color="gray.200"
          _hover={{ bg: 'whiteAlpha.100' }}
          rightIcon={<ExternalLink size={14} />}
        >
          Ver Videoteca Pública
        </Button>
        <Button
          as={RouterLink}
          to="/"
          size="sm"
          variant="ghost"
          color="gray.300"
          _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
        >
          Ir al Sitio Web
        </Button>
        <Button
          size="sm"
          colorScheme="red"
          variant="ghost"
          leftIcon={<LogOut size={15} />}
          onClick={handleLogout}
          justifyContent="flex-start"
        >
          Cerrar Sesión
        </Button>
      </VStack>
    </Flex>
  )

  return (
    <Flex minH="100vh" bg="#F3F3F3">
      {/* Sidebar Desktop */}
      <Box w="260px" flexShrink={0} display={{ base: 'none', lg: 'block' }} position="sticky" top={0} h="100vh">
        {SidebarContent}
      </Box>

      {/* Drawer Mobile */}
      <Drawer isOpen={mobileNav.isOpen} placement="left" onClose={mobileNav.onClose}>
        <DrawerOverlay />
        <DrawerContent bg="#132F42" maxW="260px">
          <DrawerCloseButton color="white" />
          <DrawerBody p={0}>{SidebarContent}</DrawerBody>
        </DrawerContent>
      </Drawer>

      {/* Main Content */}
      <Flex direction="column" flex={1} minW={0}>
        {/* Topbar */}
        <Flex
          bg="white"
          px={{ base: 4, md: 8 }}
          h="64px"
          align="center"
          justify="space-between"
          borderBottom="1px solid"
          borderColor="gray.200"
          position="sticky"
          top={0}
          zIndex={10}
        >
          <HStack spacing={3}>
            <IconButton
              aria-label="Abrir menú"
              icon={<Menu size={20} />}
              display={{ base: 'flex', lg: 'none' }}
              variant="ghost"
              onClick={mobileNav.onOpen}
            />
            <Text fontWeight="700" color="#132F42">
              {NAV_ITEMS.find((i) => i.id === section)?.label}
            </Text>
          </HStack>

          <HStack spacing={3}>
            <Box textAlign="right" display={{ base: 'none', sm: 'block' }}>
              <Text fontSize="xs" fontWeight="700" color="#132F42">
                {user.name}
              </Text>
              <Text fontSize="2xs" color="gray.500">
                {user.email}
              </Text>
            </Box>
            <Button
              size="xs"
              colorScheme="brand"
              leftIcon={<PlayCircle size={14} />}
              onClick={() => setSection('classes')}
            >
              Subir Clase
            </Button>
          </HStack>
        </Flex>

        {/* Body */}
        <Box p={{ base: 4, md: 8 }} flex={1}>
          {loadingData && !stats ? (
            <Center py={20}>
              <Spinner size="xl" color="#00529C" />
            </Center>
          ) : section === 'overview' ? (
            <Box>
              <Heading size="lg" color="#132F42" mb={1}>
                Panel de Control — CienciaLink Bolivia
              </Heading>
              <Text fontSize="sm" color="gray.600" mb={6}>
                Resumen general de comisiones, cursos, clases grabadas y comunidad.
              </Text>

              <SimpleGrid columns={{ base: 1, sm: 2, lg: 4 }} spacing={5} mb={8}>
                <Card bg="white" borderRadius="xl" boxShadow="sm" borderLeft="4px solid #00529C">
                  <CardBody>
                    <Text fontSize="xs" color="gray.500" fontWeight="700" textTransform="uppercase">
                      Clases Grabadas
                    </Text>
                    <Heading size="xl" color="#132F42" my={1}>
                      {stats?.recorded_classes ?? 0}
                    </Heading>
                    <HStack fontSize="xs" color="gray.500">
                      <Eye size={13} />
                      <Text>{stats?.total_views ?? 0} reproducciones totales</Text>
                    </HStack>
                  </CardBody>
                </Card>

                <Card bg="white" borderRadius="xl" boxShadow="sm" borderLeft="4px solid #007A3D">
                  <CardBody>
                    <Text fontSize="xs" color="gray.500" fontWeight="700" textTransform="uppercase">
                      Cursos Activos
                    </Text>
                    <Heading size="xl" color="#132F42" my={1}>
                      {stats?.courses ?? 0}
                    </Heading>
                    <Text fontSize="xs" color="gray.500">
                      En {stats?.commissions ?? 0} {stats?.commissions === 1 ? 'comisión' : 'comisiones'}
                    </Text>
                  </CardBody>
                </Card>

                <Card bg="white" borderRadius="xl" boxShadow="sm" borderLeft="4px solid #F80034">
                  <CardBody>
                    <Text fontSize="xs" color="gray.500" fontWeight="700" textTransform="uppercase">
                      Inscripciones
                    </Text>
                    <Heading size="xl" color="#132F42" my={1}>
                      {stats?.enrollments ?? 0}
                    </Heading>
                    <Text fontSize="xs" color="orange.600" fontWeight="600">
                      {stats?.pending_enrollments ?? 0} pendientes de revisión
                    </Text>
                  </CardBody>
                </Card>

                <Card bg="white" borderRadius="xl" boxShadow="sm" borderLeft="4px solid #6B46C1">
                  <CardBody>
                    <Text fontSize="xs" color="gray.500" fontWeight="700" textTransform="uppercase">
                      Proyectos & Papers
                    </Text>
                    <Heading size="xl" color="#132F42" my={1}>
                      {(stats?.projects ?? 0) + (stats?.papers ?? 0)}
                    </Heading>
                    <Text fontSize="xs" color="gray.500">
                      {stats?.projects ?? 0} proyectos · {stats?.papers ?? 0} papers
                    </Text>
                  </CardBody>
                </Card>
              </SimpleGrid>

              {/* Acciones rápidas */}
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={6}>
                <Card bg="white" borderRadius="xl" boxShadow="sm">
                  <CardBody>
                    <Heading size="md" color="#132F42" mb={2}>
                      Acciones Rápidas
                    </Heading>
                    <Text fontSize="sm" color="gray.600" mb={5}>
                      Gestiona el contenido educativo y científico directamente desde aquí:
                    </Text>
                    <VStack align="stretch" spacing={3}>
                      <Button colorScheme="brand" leftIcon={<Video size={17} />} onClick={() => setSection('classes')}>
                        Subir o enlazar Clase Grabada
                      </Button>
                      <Button variant="outline" colorScheme="blue" leftIcon={<BookOpen size={17} />} onClick={() => setSection('courses')}>
                        Crear / Editar Cursos de Comisiones
                      </Button>
                      <Button variant="outline" colorScheme="teal" leftIcon={<Newspaper size={17} />} onClick={() => setSection('milestones')}>
                        Publicar Memoria Institucional / Blog
                      </Button>
                      <Button variant="outline" colorScheme="purple" leftIcon={<Users size={17} />} onClick={() => setSection('enrollments')}>
                        Revisar Inscripciones ({stats?.pending_enrollments ?? 0} pendientes)
                      </Button>
                    </VStack>
                  </CardBody>
                </Card>

                <Card bg="white" borderRadius="xl" boxShadow="sm">
                  <CardBody>
                    <Heading size="md" color="#132F42" mb={3}>
                      Cobertura de Clases por Comisión
                    </Heading>
                    <VStack align="stretch" spacing={2.5}>
                      {commissions
                        .filter((c) => user.role === 'superadmin' || c.slug === user.commission_slug)
                        .map((comm) => {
                          const cCount = courses.filter((cr) => cr.commission_slug === comm.slug).length
                          const clCount = classes.filter((cl) => cl.commission_slug === comm.slug).length
                          return (
                            <Flex key={comm.slug} justify="space-between" align="center" fontSize="xs" p={2} bg="gray.50" borderRadius="md">
                              <HStack>
                                <Box w={2.5} h={2.5} borderRadius="full" bg={comm.color} />
                                <Text fontWeight="700" color="#132F42">{comm.short_name}</Text>
                              </HStack>
                              <HStack spacing={2}>
                                <Badge colorScheme="blue">{cCount} cursos</Badge>
                                <Badge colorScheme="purple">{clCount} clases</Badge>
                              </HStack>
                            </Flex>
                          )
                        })}
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>
            </Box>
          ) : section === 'classes' ? (
            <RecordedClassesManager
              user={user}
              commissions={commissions}
              courses={courses}
              classes={classes}
              onRefresh={loadAllData}
            />
          ) : section === 'courses' ? (
            <CoursesManager
              user={user}
              commissions={commissions}
              courses={courses}
              classes={classes}
              onRefresh={loadAllData}
            />
          ) : section === 'commissions' ? (
            <CommissionsManager user={user} commissions={commissions} onRefresh={loadAllData} />
          ) : section === 'projects' ? (
            <ProjectsManager
              user={user}
              commissions={commissions}
              projects={projects}
              onRefresh={loadAllData}
            />
          ) : section === 'papers' ? (
            <PapersManager
              user={user}
              commissions={commissions}
              papers={papers}
              onRefresh={loadAllData}
            />
          ) : section === 'milestones' ? (
            <MilestonesManager
              user={user}
              milestones={milestones}
              onRefresh={loadAllData}
            />
          ) : (
            <EnrollmentsManager
              user={user}
              commissions={commissions}
              enrollments={enrollments}
              members={members}
              subscribers={subscribers}
              onRefresh={loadAllData}
            />
          )}
        </Box>
      </Flex>
    </Flex>
  )
}

export default AdminDashboard
