import { useEffect, useState } from 'react'
import {
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Center,
  Container,
  Divider,
  Flex,
  Heading,
  HStack,
  Image,
  Link,
  List,
  ListIcon,
  ListItem,
  Progress,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ArrowLeft, ArrowRight, CheckCircle, ExternalLink, FolderGit2, Layers, Users } from 'lucide-react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Project, ProjectService } from '../services/projectService'
import { Commission, CommissionService } from '../services/commissionService'

const ProjectDetail = () => {
  const { id } = useParams()
  const [project, setProject] = useState<Project | null>(null)
  const [commission, setCommission] = useState<Commission | undefined>(undefined)
  const [otherProjects, setOtherProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const numericId = id ? parseInt(id, 10) : NaN
      const [item, allProjects, commissions] = await Promise.all([
        !Number.isNaN(numericId) ? ProjectService.getById(numericId) : Promise.resolve(undefined),
        ProjectService.getAll(),
        CommissionService.getAll(),
      ])
      setProject(item || null)
      setCommission(item ? commissions.find((c) => c.slug === item.commission_slug) : undefined)
      setOtherProjects(allProjects.filter((p) => p.id !== item?.id).slice(0, 3))
      setLoading(false)
    }
    load()
  }, [id])

  if (loading) {
    return (
      <Center py={24}>
        <Spinner size="xl" color="#00529C" />
      </Center>
    )
  }

  if (!project) {
    return (
      <Container maxW="container.md" py={20} px={{ base: 4, md: 6 }} textAlign="center">
        <Heading size="lg" color="#132F42" mb={3}>
          Proyecto no encontrado
        </Heading>
        <Text color="gray.600" mb={6}>
          Es posible que este proyecto haya sido movido o eliminado del portafolio.
        </Text>
        <Button as={RouterLink} to="/proyectos" colorScheme="brand" leftIcon={<ArrowLeft size={16} />}>
          Volver al Portafolio
        </Button>
      </Container>
    )
  }

  const stageColor =
    project.stage === 'Completado'
      ? 'green'
      : project.stage === 'Pruebas'
      ? 'purple'
      : project.stage === 'Desarrollo'
      ? 'orange'
      : 'blue'

  const detailLines = (project.full_description || project.description).split('\n')

  return (
    <Box pb={20}>
      {/* Hero */}
      <Box bg="#132F42" color="white" py={{ base: 8, md: 14 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Button
            as={RouterLink}
            to="/proyectos"
            variant="ghost"
            size="sm"
            color="gray.300"
            _hover={{ bg: 'whiteAlpha.100', color: 'white' }}
            leftIcon={<ArrowLeft size={16} />}
            mb={6}
          >
            Volver al Portafolio de Proyectos
          </Button>

          <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={{ base: 6, lg: 10 }} alignItems="center">
            <Box gridColumn={{ lg: 'span 7' }}>
              <HStack spacing={2} flexWrap="wrap" mb={3}>
                <Badge bg={commission?.color || '#00529C'} color="white" px={3} py={1} borderRadius="full">
                  {commission?.short_name || project.commission_slug.toUpperCase()}
                </Badge>
                <Badge colorScheme={stageColor} px={3} py={1} borderRadius="full">
                  Fase: {project.stage}
                </Badge>
              </HStack>

              <Heading as="h1" size={{ base: 'xl', md: '2xl' }} mb={4} lineHeight="shorter" fontWeight="800">
                {project.title}
              </Heading>

              <Text fontSize={{ base: 'sm', md: 'lg' }} color="gray.200" lineHeight="tall" mb={6}>
                {project.description}
              </Text>

              <HStack spacing={2} flexWrap="wrap">
                {project.tags.map((tag, idx) => (
                  <Badge key={idx} bg="whiteAlpha.200" color="white" px={2.5} py={1} borderRadius="md" fontSize="xs">
                    #{tag}
                  </Badge>
                ))}
              </HStack>
            </Box>

            <Box gridColumn={{ lg: 'span 5' }}>
              <Image
                src={project.image_url}
                alt={project.title}
                w="full"
                h={{ base: '220px', sm: '280px', md: '320px' }}
                objectFit="cover"
                borderRadius="2xl"
                border="2px solid"
                borderColor="whiteAlpha.200"
                boxShadow="0 20px 40px rgba(0,0,0,0.35)"
              />
            </Box>
          </SimpleGrid>
        </Container>
      </Box>

      {/* Body + Sidebar */}
      <Container maxW="container.xl" px={{ base: 4, md: 6 }} mt={{ base: 8, md: 12 }}>
        <SimpleGrid columns={{ base: 1, lg: 12 }} spacing={{ base: 6, lg: 8 }} alignItems="start">
          {/* Documentación principal */}
          <VStack gridColumn={{ lg: 'span 8' }} spacing={6} align="stretch">
            <Box bg="white" p={{ base: 5, md: 8 }} borderRadius="2xl" boxShadow="sm" border="1px solid" borderColor="gray.200">
              <Heading size={{ base: 'md', md: 'lg' }} color="#132F42" mb={4}>
                Descripción y Documentación Técnica
              </Heading>
              {detailLines.map((line, i) => {
                const trimmed = line.trim()
                if (!trimmed) return null
                if (trimmed.startsWith('##')) {
                  return (
                    <Heading key={i} as="h3" size={{ base: 'sm', md: 'md' }} color="#132F42" mt={6} mb={2.5}>
                      {trimmed.replace(/^##\s*/, '')}
                    </Heading>
                  )
                }
                return (
                  <Text key={i} fontSize={{ base: 'sm', md: 'md' }} color="gray.700" lineHeight="tall" mb={4}>
                    {trimmed}
                  </Text>
                )
              })}
            </Box>

            {project.objectives && project.objectives.length > 0 && (
              <Box bg="white" p={{ base: 5, md: 8 }} borderRadius="2xl" boxShadow="sm" border="1px solid" borderColor="gray.200">
                <Heading size={{ base: 'md', md: 'lg' }} color="#132F42" mb={4}>
                  Objetivos y Entregables Clave
                </Heading>
                <List spacing={3}>
                  {project.objectives.map((obj, idx) => (
                    <ListItem key={idx} display="flex" alignItems="flex-start" fontSize={{ base: 'sm', md: 'md' }} color="gray.700">
                      <ListIcon as={CheckCircle} color="#007A3D" mt={1} flexShrink={0} />
                      <Text>{obj}</Text>
                    </ListItem>
                  ))}
                </List>
              </Box>
            )}
          </VStack>

          {/* Ficha técnica lateral */}
          <Box gridColumn={{ lg: 'span 4' }}>
            <Box
              bg="white"
              p={{ base: 5, md: 6 }}
              borderRadius="2xl"
              boxShadow="sm"
              border="1px solid"
              borderColor="gray.200"
              position={{ lg: 'sticky' }}
              top={{ lg: 24 }}
            >
              <Heading size="md" color="#132F42" mb={4}>
                Ficha del Proyecto
              </Heading>

              {/* Progreso */}
              <Box p={4} bg="gray.50" borderRadius="xl" mb={5}>
                <Flex justify="space-between" fontSize="xs" fontWeight="700" mb={1.5}>
                  <Text color="#132F42">Nivel de Madurez Tecnológica</Text>
                  <Text color="#00529C">{project.progress_pct}%</Text>
                </Flex>
                <Progress
                  value={project.progress_pct}
                  size="md"
                  borderRadius="full"
                  colorScheme={project.progress_pct >= 80 ? 'green' : 'blue'}
                />
              </Box>

              <VStack spacing={4} align="stretch" fontSize="sm">
                <Box>
                  <HStack spacing={1.5} color="gray.500" fontSize="xs" mb={0.5}>
                    <Layers size={14} />
                    <Text fontWeight="700" textTransform="uppercase">Comisión</Text>
                  </HStack>
                  <Text fontWeight="600" color="#132F42">
                    {commission?.name || project.commission_slug.toUpperCase()}
                  </Text>
                </Box>

                <Box>
                  <HStack spacing={1.5} color="gray.500" fontSize="xs" mb={0.5}>
                    <Users size={14} />
                    <Text fontWeight="700" textTransform="uppercase">Responsable / Líder</Text>
                  </HStack>
                  <Text fontWeight="600" color="#132F42">{project.leader}</Text>
                </Box>

                {project.team_members && (
                  <Box>
                    <Text color="gray.500" fontSize="xs" fontWeight="700" textTransform="uppercase" mb={0.5}>
                      Equipo Participante
                    </Text>
                    <Text color="gray.700" fontSize="xs" lineHeight="tall">
                      {project.team_members}
                    </Text>
                  </Box>
                )}

                <Divider />

                <VStack spacing={2.5} align="stretch">
                  {project.repository_url && (
                    <Button
                      as={Link}
                      href={project.repository_url}
                      isExternal
                      colorScheme="brand"
                      size="sm"
                      w="full"
                      leftIcon={<FolderGit2 size={16} />}
                      rightIcon={<ExternalLink size={14} />}
                      _hover={{ textDecoration: 'none', bg: '#004380' }}
                    >
                      Ver Repositorio / Documentación
                    </Button>
                  )}

                  {project.demo_url && (
                    <Button
                      as={Link}
                      href={project.demo_url}
                      isExternal
                      variant="outline"
                      colorScheme="blue"
                      size="sm"
                      w="full"
                      rightIcon={<ExternalLink size={14} />}
                      _hover={{ textDecoration: 'none' }}
                    >
                      Ver Demo en Vivo
                    </Button>
                  )}

                  <Button as={RouterLink} to="/contacto" variant="outline" colorScheme="gray" size="sm" w="full">
                    Quiero colaborar en este proyecto
                  </Button>
                </VStack>
              </VStack>
            </Box>
          </Box>
        </SimpleGrid>

        {/* Otros Proyectos */}
        {otherProjects.length > 0 && (
          <Box mt={14}>
            <Divider mb={8} />
            <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={2}>
              <Heading size="md" color="#132F42">
                Otros Proyectos en Avance
              </Heading>
              <Button as={RouterLink} to="/proyectos" variant="link" color="#00529C" size="sm" rightIcon={<ArrowRight size={14} />}>
                Ver portafolio completo
              </Button>
            </Flex>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
              {otherProjects.map((p) => (
                <Card
                  key={p.id}
                  as={RouterLink}
                  to={`/proyectos/${p.id}`}
                  bg="white"
                  borderRadius="xl"
                  boxShadow="sm"
                  border="1px solid"
                  borderColor="gray.200"
                  _hover={{ borderColor: '#00529C', transform: 'translateY(-2px)', textDecoration: 'none' }}
                  transition="all 0.2s"
                >
                  <CardBody p={5}>
                    <Flex justify="space-between" align="center" mb={2} gap={2} flexWrap="wrap">
                      <Badge colorScheme="blue" fontSize="2xs" textTransform="uppercase">
                        {p.commission_slug}
                      </Badge>
                      <Badge colorScheme="purple" fontSize="2xs">
                        {p.progress_pct}% · {p.stage}
                      </Badge>
                    </Flex>
                    <Heading size="xs" color="#132F42" mb={1.5} noOfLines={2}>
                      {p.title}
                    </Heading>
                    <Text fontSize="xs" color="gray.600" noOfLines={2}>
                      {p.description}
                    </Text>
                  </CardBody>
                </Card>
              ))}
            </SimpleGrid>
          </Box>
        )}
      </Container>
    </Box>
  )
}

export default ProjectDetail
