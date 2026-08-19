'use client'

import {
  Database,
  FileText,
  Music,
  Video,
} from 'lucide-react'

import type {
  DetailedResource,
} from './ResourceDetailsModal'

interface Props {
  resource: DetailedResource
}

export function ResourceCardPreview({
  resource,
}: Props) {
  const contentUrl =
    `/api/resources/${encodeURIComponent(
      resource.id
    )}/content`

  if (
    resource.type ===
    'image'
  ) {
    return (
      <img
        src={
          contentUrl
        }
        alt={
          resource.name
        }
        loading="lazy"
        className="
          h-full
          w-full
          object-cover
        "
      />
    )
  }

  if (
    resource.type ===
    'video'
  ) {
    return (
      <div className="
        relative
        h-full
        w-full
      ">
        <video
          src={
            contentUrl
          }
          muted
          preload="metadata"
          className="
            h-full
            w-full
            object-cover
          "
        />

        <div className="
          pointer-events-none
          absolute
          inset-0
          flex
          items-center
          justify-center
          bg-black/20
        ">
          <Video
            size={34}
            className="
              text-white
              drop-shadow
            "
          />
        </div>
      </div>
    )
  }

  if (
    resource.type ===
    'audio'
  ) {
    return (
      <div className="
        flex
        flex-col
        items-center
        gap-2
      ">
        <Music
          size={34}
          strokeWidth={1.2}
        />

        <span className="
          text-xs
          uppercase
        ">
          Audio
        </span>
      </div>
    )
  }

  if (
    resource.type ===
    'txt'
  ) {
    return (
      <div className="
        flex
        flex-col
        items-center
        gap-2
      ">
        <FileText
          size={34}
          strokeWidth={1.2}
        />

        <span className="
          text-xs
          uppercase
        ">
          Text
        </span>
      </div>
    )
  }

  return (
    <Database
      size={28}
    />
  )
}
