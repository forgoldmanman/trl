'use client'

import {
  useEffect,
  useState,
} from 'react'

import {
  FileQuestion,
  Loader2,
  Music,
} from 'lucide-react'

import type {
  DetailedResource,
} from './ResourceDetailsModal'

interface Props {
  resource: DetailedResource
}

export function ResourceContentViewer({
  resource,
}: Props) {
  const contentUrl =
    `/api/resources/${encodeURIComponent(
      resource.id
    )}/content`

  const [
    text,
    setText,
  ] = useState('')

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null)

  useEffect(() => {
    if (
      resource.type !==
      'txt'
    ) {
      return
    }

    let cancelled =
      false

    const loadText =
      async () => {
        setLoading(true)
        setError(null)

        try {
          const response =
            await fetch(
              contentUrl,
              {
                cache:
                  'no-store',
              }
            )

          if (!response.ok) {
            throw new Error(
              `Failed to load content: HTTP ${response.status}`
            )
          }

          const value =
            await response.text()

          if (!cancelled) {
            setText(value)
          }
        } catch (error) {
          if (!cancelled) {
            setError(
              error instanceof Error
                ? error.message
                : 'Failed to load content'
            )
          }
        } finally {
          if (!cancelled) {
            setLoading(false)
          }
        }
      }

    void loadText()

    return () => {
      cancelled = true
    }
  }, [
    contentUrl,
    resource.type,
  ])

  if (
    resource.type ===
    'txt'
  ) {
    if (loading) {
      return (
        <div className="
          flex
          min-h-[420px]
          items-center
          justify-center
        ">
          <Loader2
            size={28}
            className="
              animate-spin
              text-slate-400
            "
          />
        </div>
      )
    }

    if (error) {
      return (
        <div className="
          rounded-lg
          border
          border-red-500/20
          bg-red-500/10
          px-4
          py-3
          text-sm
          text-red-400
        ">
          {error}
        </div>
      )
    }

    return (
      <pre className="
        min-h-[420px]
        overflow-x-auto
        whitespace-pre-wrap
        break-words
        rounded-xl
        border
        border-slate-200
        dark:border-white/10
        bg-slate-50
        dark:bg-black/20
        p-4
        font-mono
        text-sm
        leading-6
      ">
        {text}
      </pre>
    )
  }

  if (
    resource.type ===
    'image'
  ) {
    return (
      <div className="
        flex
        min-h-[420px]
        items-center
        justify-center
        overflow-hidden
        rounded-xl
        border
        border-slate-200
        dark:border-white/10
        bg-slate-100
        dark:bg-black/20
        p-4
      ">
        <img
          src={
            contentUrl
          }
          alt={
            resource.name
          }
          className="
            max-h-[65vh]
            max-w-full
            object-contain
          "
        />
      </div>
    )
  }

  if (
    resource.type ===
    'video'
  ) {
    return (
      <div className="
        flex
        min-h-[420px]
        items-center
        justify-center
        overflow-hidden
        rounded-xl
        border
        border-slate-200
        dark:border-white/10
        bg-black
      ">
        <video
          src={
            contentUrl
          }
          controls
          preload="metadata"
          className="
            max-h-[65vh]
            w-full
          "
        >
          Your browser does not
          support this video format.
        </video>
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
        min-h-[300px]
        flex-col
        items-center
        justify-center
        gap-6
        rounded-xl
        border
        border-slate-200
        dark:border-white/10
        bg-slate-50
        dark:bg-black/20
        p-8
      ">
        <Music
          size={56}
          strokeWidth={1.2}
          className="
            text-indigo-400
          "
        />

        <div className="
          text-center
        ">
          <div className="
            font-medium
          ">
            {resource.name}
          </div>

          <div className="
            mt-1
            text-xs
            text-slate-500
          ">
            {resource.mimeType}
          </div>
        </div>

        <audio
          src={
            contentUrl
          }
          controls
          preload="metadata"
          className="
            w-full
            max-w-xl
          "
        >
          Your browser does not
          support this audio format.
        </audio>
      </div>
    )
  }

  return (
    <div className="
      flex
      min-h-[320px]
      flex-col
      items-center
      justify-center
      gap-3
      rounded-xl
      border
      border-dashed
      border-slate-300
      dark:border-white/10
      text-slate-400
    ">
      <FileQuestion
        size={42}
        strokeWidth={1.2}
      />

      <div className="
        text-sm
      ">
        No inline viewer for
        resource type
        {' '}
        <strong>
          {resource.type}
        </strong>
      </div>
    </div>
  )
}
