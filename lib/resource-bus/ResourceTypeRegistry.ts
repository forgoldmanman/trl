export interface ResourceTypeDefinition {
  type: string

  mimeTypes: string[]

  extensions: string[]

  schemaFile: string
}

const definitions:
  ResourceTypeDefinition[] = [
    {
      type: 'txt',

      mimeTypes: [
        'text/plain',
      ],

      extensions: [
        '.txt',
      ],

      schemaFile:
        'txt.json',
    },

    {
      type: 'image',

      mimeTypes: [
        'image/jpeg',
        'image/png',
        'image/webp',
        'image/gif',
        'image/svg+xml',
        'image/bmp',
        'image/tiff',
        'image/avif',
        'image/heic',
        'image/heif',
      ],

      extensions: [
        '.jpg',
        '.jpeg',
        '.png',
        '.webp',
        '.gif',
        '.svg',
        '.bmp',
        '.tif',
        '.tiff',
        '.avif',
        '.heic',
        '.heif',
      ],

      schemaFile:
        'image.json',
    },

    {
      type: 'video',

      mimeTypes: [
        'video/mp4',
        'video/webm',
        'video/ogg',
        'video/quicktime',
        'video/x-msvideo',
        'video/x-matroska',
        'video/mpeg',
        'video/3gpp',
        'video/3gpp2',
      ],

      extensions: [
        '.mp4',
        '.m4v',
        '.webm',
        '.ogv',
        '.mov',
        '.avi',
        '.mkv',
        '.mpeg',
        '.mpg',
        '.3gp',
        '.3g2',
      ],

      schemaFile:
        'video.json',
    },

    {
      type: 'audio',

      mimeTypes: [
        'audio/mpeg',
        'audio/mp4',
        'audio/aac',
        'audio/ogg',
        'audio/wav',
        'audio/x-wav',
        'audio/webm',
        'audio/flac',
        'audio/x-flac',
        'audio/opus',
        'audio/3gpp',
      ],

      extensions: [
        '.mp3',
        '.m4a',
        '.aac',
        '.ogg',
        '.oga',
        '.wav',
        '.webm',
        '.flac',
        '.opus',
        '.3gp',
      ],

      schemaFile:
        'audio.json',
    },
  ]

export class ResourceTypeRegistry {
  list():
    ResourceTypeDefinition[] {
    return definitions.map(
      (definition) => ({
        ...definition,

        mimeTypes: [
          ...definition.mimeTypes,
        ],

        extensions: [
          ...definition.extensions,
        ],
      })
    )
  }

  getByType(
    type: string
  ): ResourceTypeDefinition | null {
    return (
      definitions.find(
        (definition) =>
          definition.type === type
      ) ?? null
    )
  }

  detect(
    file: File
  ): ResourceTypeDefinition | null {
    const mimeType =
      file.type
        .trim()
        .toLowerCase()

    if (mimeType) {
      const byMime =
        definitions.find(
          (definition) =>
            definition.mimeTypes.includes(
              mimeType
            )
        )

      if (byMime) {
        return byMime
      }
    }

    const name =
      file.name.toLowerCase()

    return (
      definitions.find(
        (definition) =>
          definition.extensions.some(
            (extension) =>
              name.endsWith(
                extension
              )
          )
      ) ?? null
    )
  }

  extensionFor(
    file: File,
    definition:
      ResourceTypeDefinition
  ): string {
    const name =
      file.name.toLowerCase()

    const extension =
      definition.extensions.find(
        (candidate) =>
          name.endsWith(
            candidate
          )
      )

    if (extension) {
      return extension
    }

    return ''
  }
}

export const resourceTypeRegistry =
  new ResourceTypeRegistry()
