import { Box, Container, Heading, Text, VStack } from '@chakra-ui/react'
import { ReactNode } from 'react'

interface SectionProps {
  title?: string
  subtitle?: string
  children: ReactNode
  bg?: string
  id?: string
}

export const Section = ({ title, subtitle, children, bg = 'white', id }: SectionProps) => {
  return (
    <Box as="section" py={{ base: 10, md: 16 }} bg={bg} id={id}>
      <Container maxW="container.xl" px={{ base: 4, md: 6 }}>
        {(title || subtitle) && (
          <VStack spacing={{ base: 3, md: 4 }} mb={{ base: 8, md: 12 }} textAlign="center">
            {title && (
              <Heading as="h2" size={{ base: 'lg', md: 'xl' }} color="brand.800">
                {title}
              </Heading>
            )}
            {subtitle && (
              <Text fontSize={{ base: 'md', md: 'lg' }} color="gray.600" maxW="2xl">
                {subtitle}
              </Text>
            )}
          </VStack>
        )}
        {children}
      </Container>
    </Box>
  )
}
