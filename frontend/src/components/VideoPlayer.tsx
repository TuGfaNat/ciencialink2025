import { AspectRatio, Box, Center, Text } from '@chakra-ui/react'
import { resolveVideoEmbed } from '../services/recordedClassService'

interface VideoPlayerProps {
  videoUrl: string
  title?: string
  poster?: string
}

export const VideoPlayer = ({ videoUrl, title = 'Clase grabada', poster }: VideoPlayerProps) => {
  if (!videoUrl?.trim()) {
    return (
      <AspectRatio ratio={16 / 9} bg="gray.900" borderRadius="xl" overflow="hidden">
        <Center color="gray.400" p={6}>
          <Text fontSize="sm">Sin video disponible</Text>
        </Center>
      </AspectRatio>
    )
  }

  const embed = resolveVideoEmbed(videoUrl)

  return (
    <AspectRatio ratio={16 / 9} bg="black" borderRadius="xl" overflow="hidden" boxShadow="lg">
      {embed.type === 'video' ? (
        <Box as="video" src={embed.src} poster={poster} controls preload="metadata" w="100%" h="100%" />
      ) : (
        <Box
          as="iframe"
          title={title}
          src={embed.src}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          border="0"
          w="100%"
          h="100%"
        />
      )}
    </AspectRatio>
  )
}

export default VideoPlayer
