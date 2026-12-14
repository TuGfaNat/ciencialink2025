import {
  Box,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Text,
  useToast,
  Select,
  HStack,
  Stack,
} from '@chakra-ui/react'
import { useState } from 'react'
import { PurchaseData } from '../services/kitService'

interface PurchaseModalProps {
  isOpen: boolean
  onClose: () => void
  itemTitle: string
  itemPrice: string
  onSubmit: (data: PurchaseData) => Promise<void>
}

const PurchaseModal = ({ isOpen, onClose, itemTitle, itemPrice, onSubmit }: PurchaseModalProps) => {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    countryCode: '+591'
  })
  const toast = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSubmit({
        kit_title: itemTitle,
        price: itemPrice,
        customer_name: formData.name,
        customer_email: formData.email,
        customer_phone: `${formData.countryCode} ${formData.phone}`,
        customer_address: formData.address
      })
      onClose()
      setFormData({ name: '', email: '', phone: '', address: '', countryCode: '+591' })
    } catch (error) {
      console.error(error)
      toast({
        title: 'Error',
        description: 'Hubo un problema al procesar tu solicitud.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} isCentered scrollBehavior="inside">
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>Comprar {itemTitle}</ModalHeader>
        <ModalCloseButton />
        <form onSubmit={handleSubmit}>
          <ModalBody>
            <VStack spacing={4}>
              <Text fontWeight="bold" color="brand.600">Precio: {itemPrice}</Text>
              
              <FormControl isRequired>
                <FormLabel fontSize="sm">Nombre Completo</FormLabel>
                <Input 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange} 
                  placeholder="Juan Pérez" 
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm">Correo Electrónico</FormLabel>
                <Input 
                  name="email" 
                  type="email" 
                  value={formData.email} 
                  onChange={handleChange} 
                  placeholder="juan@ejemplo.com" 
                />
              </FormControl>

              <FormControl isRequired>
                <FormLabel fontSize="sm">Teléfono / WhatsApp</FormLabel>
                <HStack spacing={2} align="stretch">
                  <Box w="124px" flexShrink={0}>
                    <Select 
                      name="countryCode" 
                      w="full" 
                      value={formData.countryCode} 
                      onChange={handleChange}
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
                  <Input 
                    flex={1}
                    minW={0}
                    name="phone" 
                    value={formData.phone} 
                    onChange={handleChange} 
                    placeholder="70000000" 
                  />
                </HStack>
              </FormControl>

              <FormControl>
                <FormLabel fontSize="sm">Dirección de Envío (Opcional)</FormLabel>
                <Input 
                  name="address" 
                  value={formData.address} 
                  onChange={handleChange} 
                  placeholder="Zona, Calle, #Casa" 
                />
              </FormControl>
            </VStack>
          </ModalBody>

          <ModalFooter>
            <Stack direction={{ base: 'column', sm: 'row-reverse' }} spacing={3} w="full">
              <Button colorScheme="brand" type="submit" w={{ base: 'full', sm: 'auto' }} isLoading={loading}>
                Confirmar Compra
              </Button>
              <Button variant="outline" w={{ base: 'full', sm: 'auto' }} onClick={onClose}>
                Cancelar
              </Button>
            </Stack>
          </ModalFooter>
        </form>
      </ModalContent>
    </Modal>
  )
}

export default PurchaseModal
