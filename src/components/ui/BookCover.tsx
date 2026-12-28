import { useCallback, useState } from 'react'
import { isValidCoverImage } from '../../services/bookService.ts'

export interface BookCoverProps {
  title: string
  author: string
  genre: string
  coverImage?: string
  size?: 'card' | 'detail'
}

const SIZE_STYLES = {
  card: {
    frame: 'h-[216px] w-[144px] rounded-[2px]',
    radius: 'rounded-[2px]',
    fallback: 'p-3',
    genre: 'text-[10px]',
    title: 'text-[13px]',
    author: 'text-[11px]',
    width: 144,
    height: 216,
  },
  detail: {
    frame: 'h-[408px] w-[272px] max-w-full rounded-[16px]',
    radius: 'rounded-[16px]',
    fallback: 'p-[24px]',
    genre: 'text-[11px]',
    title: 'text-[22px]',
    author: 'text-[14px]',
    width: 272,
    height: 408,
  },
} as const

const resolveCoverSrc = (
  coverImage: string | undefined,
  size: 'card' | 'detail',
): string | undefined => {
  const trimmed = coverImage?.trim()
  if (!trimmed || !isValidCoverImage(trimmed)) {
    return undefined
  }
  if (size === 'card' && trimmed.startsWith('https://covers.openlibrary.org/b/')) {
    return trimmed.replace(/-L(\.\w+)(\?|$)/, '-M$1$2')
  }
  return trimmed
}

const BookCover = ({ title, author, genre, coverImage, size = 'card' }: BookCoverProps) => {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null)
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  const src = resolveCoverSrc(coverImage, size)
  const shouldLoadImage = Boolean(src && failedSrc !== src)
  const isImageLoaded = Boolean(shouldLoadImage && loadedSrc === src)
  const styles = SIZE_STYLES[size]

  const handleImageRef = useCallback(
    (img: HTMLImageElement | null) => {
      // Cached images may already be complete on mount before onLoad fires.
      if (img && src && img.complete && img.naturalWidth > 0) {
        setLoadedSrc(src)
      }
    },
    [src],
  )

  return (
    <div className={`relative shrink-0 overflow-hidden ${styles.frame}`}>
      {!isImageLoaded && (
        <div
          aria-hidden="true"
          className={`flex size-full flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] text-left shadow-xs ${styles.radius} ${styles.fallback}`}
        >
          <span
            className={`font-semibold tracking-wider text-[var(--color-accent)] uppercase ${styles.genre}`}
          >
            {genre}
          </span>
          <span
            className={`line-clamp-4 font-serif leading-snug font-medium text-[var(--color-text)] ${styles.title}`}
          >
            {title}
          </span>
          <span className={`line-clamp-1 text-[var(--color-muted)] ${styles.author}`}>
            {author}
          </span>
        </div>
      )}
      {shouldLoadImage && src && (
        <img
          key={src}
          ref={handleImageRef}
          src={src}
          alt={`${title} cover`}
          width={styles.width}
          height={styles.height}
          loading={size === 'card' ? 'lazy' : 'eager'}
          decoding={size === 'card' ? 'async' : 'sync'}
          fetchPriority={size === 'detail' ? 'high' : undefined}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setFailedSrc(src)}
          className={`absolute inset-0 size-full object-cover ${styles.radius} ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
        />
      )}
    </div>
  )
}

export default BookCover
