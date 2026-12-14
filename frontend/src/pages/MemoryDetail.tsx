import { useEffect, useState } from 'react'
import {
  Avatar,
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
  SimpleGrid,
  Spinner,
  Text,
} from '@chakra-ui/react'
import { ArrowLeft, ArrowRight, Calendar } from 'lucide-react'
import { Link as RouterLink, useParams } from 'react-router-dom'
import { Milestone, MilestoneService } from '../services/milestoneService'

const MemoryDetail = () => {
  const { id } = useParams()
  const [memory, setMemory] = useState<Milestone | null>(null)
  const [related, setRelated] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const numericId = id ? parseInt(id, 10) : NaN
      const [item, all] = await Promise.all([
        !Number.isNaN(numericId) ? MilestoneService.getById(numericId) : Promise.resolve(undefined),
        MilestoneService.getAll(),
      ])
      setMemory(item || null)
      setRelated(all.filter((m) => m.id !== item?.id).slice(0, 3))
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

  if (!memory) {
    return (
      <Container maxW="container.md" py={20} px={{ base: 4, md: 6 }} textAlign="center">
        <Heading size="lg" color="#132F42" mb={3}>
          Memoria institucional no encontrada
        </Heading>
        <Text color="gray.600" mb={6}>
          Es posible que esta entrada haya sido movida o eliminada.
        </Text>
        <Button as={RouterLink} to="/memorias" colorScheme="brand" leftIcon={<ArrowLeft size={16} />}>
          Volver a Memorias Institucionales
        </Button>
      </Container>
    )
  }

  const bodyLines = (memory.content || memory.description).split('\n')

  return (
    <Box pt={{ base: 6, md: 10 }} pb={20}>
      <Container maxW="container.md" px={{ base: 4, md: 6 }}>
        <Button
          as={RouterLink}
          to="/memorias"
          variant="ghost"
          size="sm"
          color="#132F42"
          leftIcon={<ArrowLeft size={16} />}
          mb={6}
        >
          Volver a Memorias Institucionales
        </Button>

        <HStack spacing={2} flexWrap="wrap" mb={3}>
          <Badge bg="#132F42" color="white" px={3} py={1} borderRadius="md" fontWeight="800">
            {memory.year}
          </Badge>
          <Badge colorScheme="blue" px={3} py={1} borderRadius="full">
            {memory.category}
          </Badge>
          {memory.impact_metric && (
            <Badge colorScheme="green" px={3} py={1} borderRadius="full">
              {memory.impact_metric}
            </Badge>
          )}
        </HStack>

        <Heading as="h1" size={{ base: 'xl', md: '2xl' }} color="#132F42" lineHeight="shorter" mb={4}>
          {memory.title}
        </Heading>

        <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.600" mb={6} lineHeight="tall">
          {memory.description}
        </Text>

        <Flex gap={5} flexWrap="wrap" align="center" mb={8} color="gray.500" fontSize="sm">
          <HStack spacing={2}>
            <Avatar size="sm" name={memory.author || 'Equipo CienciaLink Bolivia'} />
            <Text fontWeight="600" color="#132F42">
              {memory.author || 'Equipo CienciaLink Bolivia'}
            </Text>
          </HStack>
          <HStack spacing={1.5}>
            <Calendar size={15} />
            <Text>{memory.date_str}</Text>
          </HStack>
        </Flex>

        {memory.image_url && (
          <Image
            src={memory.image_url}
            alt={memory.title}
            borderRadius="2xl"
            w="full"
            h={{ base: '220px', sm: '300px', md: '380px' }}
            objectFit="cover"
            mb={8}
            boxShadow="md"
          />
        )}

        <Box bg="white" p={{ base: 5, md: 8 }} borderRadius="2xl" boxShadow="sm" border="1px solid" borderColor="gray.200">
          {bodyLines.map((line, i) => {
            const trimmed = line.trim()
            if (!trimmed) return null
            if (trimmed.startsWith('##')) {
              return (
                <Heading key={i} as="h2" size={{ base: 'md', md: 'lg' }} color="#132F42" mt={6} mb={3}>
                  {trimmed.replace(/^##\s*/, '')}
                </Heading>
              )
            }
            return (
              <Text key={i} fontSize={{ base: 'md', md: 'lg' }} color="gray.700" lineHeight="tall" mb={4}>
                {trimmed}
              </Text>
            )
          })}
        </Box>

        {related.length > 0 && (
          <Box mt={14}>
            <Divider mb={8} />
            <Flex justify="space-between" align="center" mb={6} flexWrap="wrap" gap={2}>
              <Heading size="md" color="#132F42">
                Otras Memorias Institucionales
              </Heading>
              <Button as={RouterLink} to="/memorias" variant="link" color="#00529C" size="sm" rightIcon={<ArrowRight size={14} />}>
                Ver todas
              </Button>
            </Flex>
            <SimpleGrid columns={{ base: 1, md: 3 }} spacing={5}>
              {related.map((item) => (
                <Card
                  key={item.id}
                  as={RouterLink}
                  to={`/memorias/${item.id}`}
                  bg="white"
                  borderRadius="xl"
                  boxShadow="sm"
                  border="1px solid"
                  borderColor="gray.200"
                  _hover={{ borderColor: '#00529C', transform: 'translateY(-2px)', textDecoration: 'none' }}
                  transition="all 0.2s"
                >
                  <CardBody p={4}>
                    <Badge bg="#132F42" color="white" fontSize="2xs" mb={2}>
                      {item.year} · {item.category}
                    </Badge>
                    <Heading size="xs" color="#132F42" mb={1.5} noOfLines={2}>
                      {item.title}
                    </Heading>
                    <Text fontSize="xs" color="gray.600" noOfLines={2}>
                      {item.description}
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

export default MemoryDetail
