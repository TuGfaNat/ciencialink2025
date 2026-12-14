import { useState } from 'react'
import {
  Box,
  Button,
  Container,
  FormControl,
  FormLabel,
  Heading,
  Input,
  VStack,
  Text,
  useToast,
  Badge,
  Divider,
  HStack,
  Flex,
} from '@chakra-ui/react'
import { Lock, ArrowLeft, ShieldCheck } from 'lucide-react'
import { Link as RouterLink } from 'react-router-dom'
import Logo from '../../components/Logo'
import { AdminService, AdminUser } from '../../services/adminService'

interface AdminLoginProps {
  onSuccess: (user: AdminUser) => void
}

const AdminLogin = ({ onSuccess }: AdminLoginProps) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim() || !password) return
    setLoading(true)
    try {
      const res = await AdminService.login(email.trim(), password)
      toast({
        title: `Bienvenido, ${res.user.name}`,
        description:
          res.user.role === 'superadmin'
            ? 'Acceso completo de Administrador General.'
            : `Panel asignado a la comisión: ${res.user.commission_slug?.toUpperCase()}`,
        status: 'success',
        duration: 3000,
      })
      onSuccess(res.user)
    } catch (err: unknown) {
      toast({
        title: 'Error de acceso',
        description: err instanceof Error ? err.message : 'Credenciales incorrectas.',
        status: 'error',
        duration: 4000,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Flex minH="100vh" bg="#132F42" align="center" justify="center" p={4}>
      <Container maxW="md">
        <Box bg="white" p={{ base: 6, md: 8 }} borderRadius="2xl" boxShadow="2xl">
          <VStack spacing={4} mb={6} textAlign="center">
            <Logo size="md" variant="horizontal" colorMode="dark" />
            <Badge colorScheme="blue" px={3} py={1} borderRadius="full">
              Panel de Administración 2026
            </Badge>
            <Heading size="lg" color="#132F42">
              Iniciar Sesión
            </Heading>
            <Text fontSize="sm" color="gray.500">
              Gestiona cursos, clases grabadas por comisión, proyectos, repositorio científico e inscripciones.
            </Text>
          </VStack>

          <Box as="form" onSubmit={handleSubmit}>
            <VStack spacing={4}>
              <FormControl isRequired>
                <FormLabel fontSize="sm" color="#132F42">
                  Correo Institucional
                </FormLabel>
                <Input
                  type="email"
                  placeholder="admin@ciencialink.bo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm" color="#132F42">
                  Contraseña
                </FormLabel>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </FormControl>

              <Button
                type="submit"
                w="full"
                size="lg"
                bg="#00529C"
                color="white"
                _hover={{ bg: '#004380' }}
                isLoading={loading}
                leftIcon={<Lock size={18} />}
              >
                Ingresar al Panel
              </Button>
            </VStack>
          </Box>

          <Divider my={6} />

          {/* Accesos rápidos de desarrollo */}
          <Box bg="gray.50" p={4} borderRadius="xl" fontSize="xs">
            <HStack mb={2} color="#132F42" fontWeight="700">
              <ShieldCheck size={15} color="#00529C" />
              <Text>Accesos rápidos (Entorno Dev)</Text>
            </HStack>
            <Text color="gray.600" mb={3}>
              Puedes ingresar como Administrador General o como Coordinador de una comisión específica:
            </Text>
            <HStack spacing={2} flexWrap="wrap">
              <Button
                size="xs"
                colorScheme="blue"
                variant="outline"
                onClick={() => {
                  setEmail('admin@ciencialink.bo')
                  setPassword('CienciaLink2026!')
                }}
              >
                SuperAdmin
              </Button>
              <Button
                size="xs"
                colorScheme="purple"
                variant="outline"
                onClick={() => {
                  setEmail('ia@ciencialink.bo')
                  setPassword('Comision2026!')
                }}
              >
                Coord. IA
              </Button>
              <Button
                size="xs"
                colorScheme="red"
                variant="outline"
                onClick={() => {
                  setEmail('robotica@ciencialink.bo')
                  setPassword('Comision2026!')
                }}
              >
                Coord. Robótica
              </Button>
            </HStack>
          </Box>

          <Flex justify="center" mt={6}>
            <Button
              as={RouterLink}
              to="/"
              size="sm"
              variant="ghost"
              leftIcon={<ArrowLeft size={15} />}
              color="gray.600"
            >
              Volver al sitio público
            </Button>
          </Flex>
        </Box>
      </Container>
    </Flex>
  )
}

export default AdminLogin
