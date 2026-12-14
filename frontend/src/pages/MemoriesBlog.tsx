import { useEffect, useMemo, useState } from 'react'
import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Center,
  Container,
  Flex,
  Heading,
  HStack,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Spinner,
  Text,
  VStack,
} from '@chakra-ui/react'
import { ArrowRight, Calendar, PlusCircle, Search } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import { Milestone, MilestoneService } from '../services/milestoneService'

const CATEGORIES: ('Todas' | Milestone['category'])[] = [
  'Todas',
  'Evento',
  'Convenio',
  'Logro',
  'Expansión',
]

const CATEGORY_COLORS: Record<Milestone['category'], string> = {
  Evento: 'red',
  Convenio: 'purple',
  Logro: 'green',
  Expansión: 'blue',
}

const MemoriesBlog = () => {
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<'Todas' | Milestone['category']>('Todas')

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const data = await MilestoneService.getAll()
      setMilestones(data)
      setLoading(false)
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    return milestones.filter((m) => {
      const matchesCat = selectedCategory === 'Todas' || m.category === selectedCategory
      const q = search.trim().toLowerCase()
      const matchesQuery =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        (m.content || '').toLowerCase().includes(q) ||
        (m.author || '').toLowerCase().includes(q) ||
        m.year.includes(q)
      return matchesCat && matchesQuery
    })
  }, [milestones, selectedCategory, search])

  return (
    <Box pb={20}>
      {/* Hero */}
      <Box bg="#132F42" color="white" py={{ base: 10, md: 16 }}>
        <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
          <Flex
            direction={{ base: 'column', md: 'row' }}
            justify="space-between"
            align={{ base: 'flex-start', md: 'center' }}
            gap={6}
          >
            <Box maxW="2xl">
              <Badge bg="#F80034" color="white" px={3} py={1} borderRadius="full" mb={3} textTransform="uppercase">
                Blog & Crónicas Institucionales
              </Badge>
              <Heading as="h1" size={{ base: 'xl', md: '2xl' }} mb={3} fontWeight="800">
                Memoria Institucional
              </Heading>
              <Text fontSize={{ base: 'sm', md: 'lg' }} color="gray.300" lineHeight="tall">
                Historial vivo de hitos, convenios, torneos y crónicas escritas por la comunidad de CienciaLink Bolivia.
              </Text>
            </Box>

            <Button
              as={RouterLink}
              to="/admin"
              bg="#00529C"
              color="white"
              size={{ base: 'md', md: 'md' }}
              w={{ base: 'full', md: 'auto' }}
              flexShrink={0}
              leftIcon={<PlusCircle size={17} />}
              _hover={{ bg: '#004380' }}
            >
              Publicar nueva memoria
            </Button>
          </Flex>
        </Container>
      </Box>

      <Container maxW="container.xl" px={{ base: 4, md: 6 }} mt={-6}>
        {/* Buscador y Filtros */}
        <Box bg="white" p={{ base: 4, md: 6 }} borderRadius="2xl" boxShadow="md" mb={8}>
          <VStack spacing={4} align="stretch">
            <InputGroup>
              <InputLeftElement pointerEvents="none">
                <Search size={18} color="#00529C" />
              </InputLeftElement>
              <Input
                placeholder="Buscar por título, año, autor o palabra clave..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                bg="gray.50"
              />
            </InputGroup>

            <Flex gap={2} flexWrap="wrap">
              {CATEGORIES.map((cat) => {
                const active = selectedCategory === cat
                return (
                  <Button
                    key={cat}
                    size="xs"
                    borderRadius="full"
                    px={3.5}
                    py={4}
                    bg={active ? '#00529C' : 'gray.100'}
                    color={active ? 'white' : '#132F42'}
                    _hover={{ bg: active ? '#004380' : 'gray.200' }}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </Button>
                )
              })}
            </Flex>
          </VStack>
        </Box>

        {loading ? (
          <Center py={20}>
            <Spinner size="xl" color="#00529C" />
          </Center>
        ) : filtered.length === 0 ? (
          <Card bg="white" p={10} textAlign="center" borderRadius="2xl" boxShadow="sm">
            <Text color="gray.500">No se encontraron memorias institucionales con ese filtro.</Text>
          </Card>
        ) : (
          <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={{ base: 6, md: 8 }}>
            {filtered.map((m) => (
              <Card
                key={m.id}
                as={RouterLink}
                to={`/memorias/${m.id}`}
                bg="white"
                borderRadius="2xl"
                overflow="hidden"
                boxShadow="sm"
                border="1px solid"
                borderColor="gray.200"
                transition="all 0.25s"
                display="flex"
                flexDirection="column"
                _hover={{ transform: 'translateY(-4px)', boxShadow: 'lg', borderColor: '#00529C', textDecoration: 'none' }}
              >
                <Box position="relative" h="200px" bg="#132F42" overflow="hidden">
                  <Image
                    src={m.image_url || 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=900'}
                    alt={m.title}
                    w="100%"
                    h="100%"
                    objectFit="cover"
                  />
                  <HStack position="absolute" top={3} left={3} right={3} justify="space-between" flexWrap="wrap" gap={1.5}>
                    <Badge bg="#132F42" color="white" px={2.5} py={1} borderRadius="md" fontWeight="800">
                      {m.year}
                    </Badge>
                    <Badge colorScheme={CATEGORY_COLORS[m.category] || 'blue'} px={2.5} py={1} borderRadius="full">
                      {m.category}
                    </Badge>
                  </HStack>
                </Box>

                <CardBody p={{ base: 5, md: 6 }} display="flex" flexDirection="column" flex={1}>
                  <HStack justify="space-between" flexWrap="wrap" gap={2} mb={2}>
                    <HStack spacing={1.5} fontSize="xs" color="gray.500">
                      <Calendar size={13} />
                      <Text>{m.date_str}</Text>
                    </HStack>
                    {m.impact_metric && (
                      <Badge colorScheme="green" fontSize="2xs">
                        {m.impact_metric}
                      </Badge>
                    )}
                  </HStack>

                  <Heading size="md" color="#132F42" mb={2} lineHeight="short">
                    {m.title}
                  </Heading>

                  <Text fontSize="sm" color="gray.600" lineHeight="tall" noOfLines={3} mb={5} flex={1}>
                    {m.description}
                  </Text>

                  <Flex justify="space-between" align="center" pt={3} borderTop="1px solid" borderColor="gray.100" gap={2}>
                    <HStack spacing={2} minW={0}>
                      <Avatar size="xs" name={m.author || 'CienciaLink Bolivia'} />
                      <Text fontSize="xs" fontWeight="600" color="gray.600" noOfLines={1}>
                        {m.author || 'Equipo CienciaLink'}
                      </Text>
                    </HStack>
                    <HStack spacing={1} color="#00529C" fontSize="xs" fontWeight="700" flexShrink={0}>
                      <Text>Leer más</Text>
                      <ArrowRight size={14} />
                    </HStack>
                  </Flex>
                </CardBody>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </Container>
    </Box>
  )
}

export default MemoriesBlog
