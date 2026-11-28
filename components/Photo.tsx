import Image from 'next/image';
import { PHOTO_SLOTS, photoSrc, type PhotoSlot } from '@/lib/photos';

interface PhotoProps {
  slot: PhotoSlot;
  alt: string;
  /** Rendered width hints for the responsive image. */
  sizes: string;
  priority?: boolean;
  className?: string;
}

/**
 * A photograph cropped to its frame, or — while the file has not been
 * supplied — a labelled empty frame of the same proportions.
 */
export default function Photo({ slot, alt, sizes, priority, className }: PhotoProps) {
  const src = photoSrc(slot);
  const frameClass = `photo-frame${className ? ` ${className}` : ''}`;

  if (!src) {
    return (
      <div className={`${frameClass} photo-frame-empty`} role="img" aria-label={`Photograph to come: ${alt}`}>
        <p className="photo-frame-note">
          <span className="photo-frame-what">{PHOTO_SLOTS[slot].brief}</span>
          {/* The file name is a note for whoever supplies the photograph, not
              for visitors. */}
          {process.env.NODE_ENV !== 'production' && (
            <span className="photo-frame-file">public/photos/{slot}.jpg</span>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className={frameClass}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        style={{ objectPosition: PHOTO_SLOTS[slot].focus }}
      />
    </div>
  );
}
