"use client"

import { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { Play } from "lucide-react"

interface DeferredVideoProps {
  src: string
  poster: string
  title: string
  /** How much to fetch once the page has loaded. */
  preload?: "auto" | "metadata"
}

/** Shows only the poster until the page has finished loading, then fetches the video. */
export default function DeferredVideo({ src, poster, title, preload = "metadata" }: DeferredVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [pageLoaded, setPageLoaded] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    if (document.readyState === "complete") {
      setPageLoaded(true)
      return
    }
    const onLoad = () => setPageLoaded(true)
    window.addEventListener("load", onLoad)
    return () => window.removeEventListener("load", onLoad)
  }, [])

  const handlePlay = () => {
    // Attach the source first, in case the visitor clicks before the page has loaded.
    flushSync(() => setStarted(true))
    videoRef.current?.play().catch(() => {
      // Playback was blocked or interrupted; the native controls are visible to retry.
    })
  }

  return (
    <div className="overflow-hidden rounded-lg">
      <div className="relative aspect-video w-full bg-black">
        <video
          ref={videoRef}
          src={pageLoaded || started ? src : undefined}
          poster={poster}
          preload={preload}
          controls={started}
          playsInline
          className="h-full w-full object-cover"
          aria-label={title}
        />
        {!started && (
          <button
            className="absolute inset-0 flex items-center justify-center bg-black/30 transition hover:bg-black/50"
            onClick={handlePlay}
            aria-label={`Play video: ${title}`}
            type="button"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/90 text-white shadow-lg">
              <Play className="h-10 w-10" />
            </span>
          </button>
        )}
      </div>
      <h3 className="mt-2 text-center font-medium">{title}</h3>
    </div>
  )
}
