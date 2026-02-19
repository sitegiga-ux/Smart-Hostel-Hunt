import React, { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

function ImageGallery({ images = [], name = "Gallery" }) {
  const safeImages = Array.isArray(images) ? images : []
  const [activeIndex, setActiveIndex] = useState(0)

  // ✅ Reset index if images change
  useEffect(() => {
    if (activeIndex >= safeImages.length) {
      setActiveIndex(0)
    }
  }, [safeImages, activeIndex])

  // ✅ If no images, show placeholder
  if (safeImages.length === 0) {
    return (
      <div className="rounded-xl overflow-hidden bg-teal-100 aspect-video flex items-center justify-center">
        <span className="text-teal-600 text-sm font-medium">
          No images available
        </span>
      </div>
    )
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % safeImages.length)
  }

  const goPrev = () => {
    setActiveIndex(
      (prev) => (prev - 1 + safeImages.length) % safeImages.length
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative rounded-xl overflow-hidden bg-teal-100 aspect-video">
        <img
          src={safeImages[activeIndex]}
          alt={`${name} - Photo ${activeIndex + 1}`}
          className="w-full h-full object-cover"
          crossOrigin="anonymous"
        />

        {safeImages.length > 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-colors"
              aria-label="Previous image"
            >
              <ChevronLeft className="w-5 h-5 text-teal-700" />
            </button>

            <button
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 bg-white/90 hover:bg-white rounded-full flex items-center justify-center shadow-md transition-colors"
              aria-label="Next image"
            >
              <ChevronRight className="w-5 h-5 text-teal-700" />
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {safeImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    i === activeIndex
                      ? "bg-white w-5"
                      : "bg-white/60"
                  }`}
                  aria-label={`View image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {safeImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={`shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all ${
                i === activeIndex
                  ? "border-teal-600 shadow-md"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`${name} thumbnail ${i + 1}`}
                className="w-full h-full object-cover"
                crossOrigin="anonymous"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default ImageGallery
