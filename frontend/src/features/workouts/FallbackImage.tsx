import { useState } from 'react'
import { WorkoutIcon } from '../../components/ui/WorkoutIcon'
import { cn } from '../../lib/cn'

type FallbackImageProps = { src: string | null; iconSize: number; className?: string }

/** Imagem decorativa; sem URL ou com URL quebrada mostra o ícone de treino (D-87). */
export function FallbackImage({ src, iconSize, className }: FallbackImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)

  if (!src || failedSrc === src) {
    return (
      <span
        className={cn('flex shrink-0 items-center justify-center bg-primary-50 text-primary-500', className)}
        aria-hidden
      >
        <WorkoutIcon size={iconSize} strokeWidth={1.5} />
      </span>
    )
  }

  return <img src={src} alt="" onError={() => setFailedSrc(src)} className={cn('shrink-0 object-cover', className)} />
}
