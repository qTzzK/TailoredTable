'use client';

import Image from 'next/image';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Icon from '@/components/Icon';

interface CarouselPhoto {
  src: string;
  alt: string;
  focus?: string;
}

/**
 * A strip of portrait plates that scrolls sideways: swipe or trackpad on its
 * own, or the two arrow buttons under it. It never moves by itself. The
 * buttons appear only when the strip is wider than the screen, and each one
 * steps a single plate.
 */
export default function PhotoCarousel({ photos, label }: { photos: CarouselPhoto[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const trackId = useId();
  const [overflows, setOverflows] = useState(false);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  // The plate a press is heading to, while the strip is still gliding there.
  // A second press counts on from it rather than from wherever the glide has
  // got to, so quick presses never land between two plates.
  const heading = useRef<number | null>(null);

  const stride = () => {
    const el = track.current;
    const plate = el?.querySelector('li');
    if (!el || !plate) return 0;
    return plate.getBoundingClientRect().width + (parseFloat(getComputedStyle(el).columnGap) || 0);
  };

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setOverflows(max > 1);
    setAtStart(el.scrollLeft <= 1);
    setAtEnd(el.scrollLeft >= max - 1);
    if (heading.current !== null) {
      const target = Math.min(heading.current * stride(), max);
      if (Math.abs(el.scrollLeft - target) < 2) heading.current = null;
    }
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    // Once the visitor takes the strip themselves (a swipe, the trackpad,
    // the keys) or a glide comes to rest, forget the plate a press was
    // heading to, so the next press counts from the plate on screen.
    const forget = () => {
      heading.current = null;
    };
    const takeovers = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'scrollend'] as const;
    takeovers.forEach(type => el.addEventListener(type, forget, { passive: true }));
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      takeovers.forEach(type => el.removeEventListener(type, forget));
      observer.disconnect();
    };
  }, [measure]);

  const step = (direction: 1 | -1) => {
    const el = track.current;
    const size = stride();
    if (!el || !size) return;
    const last = Math.ceil((el.scrollWidth - el.clientWidth) / size - 0.01);
    const from = heading.current ?? Math.round(el.scrollLeft / size);
    const to = Math.max(0, Math.min(last, from + direction));
    heading.current = to;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: to * size, behavior: reduce ? 'auto' : 'smooth' });
  };

  if (photos.length === 0) return null;

  return (
    <section className="carousel" aria-label={label}>
      {/* role="list" because Safari drops list semantics when list-style is none. */}
      <ul className="carousel-track" ref={track} id={trackId} tabIndex={0} role="list" aria-label={label}>
        {photos.map(photo => (
          <li className="carousel-plate" key={photo.src}>
            <div className="photo-frame">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                // Plates are clamp(17rem, 28vw, 26rem) from 48rem, full width below.
                sizes="(min-width: 93rem) 26rem, (min-width: 61rem) 28vw, (min-width: 48rem) 17rem, 100vw"
                style={photo.focus ? { objectPosition: photo.focus } : undefined}
              />
            </div>
          </li>
        ))}
      </ul>
      {overflows && (
        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-button"
            aria-controls={trackId}
            aria-label="Previous photograph"
            // aria-disabled rather than disabled, so a keyboard user who
            // reaches the end keeps focus on the button.
            aria-disabled={atStart}
            onClick={() => !atStart && step(-1)}
          >
            <Icon name="arrow-left" />
          </button>
          <button
            type="button"
            className="carousel-button"
            aria-controls={trackId}
            aria-label="Next photograph"
            aria-disabled={atEnd}
            onClick={() => !atEnd && step(1)}
          >
            <Icon name="arrow-right" />
          </button>
        </div>
      )}
    </section>
  );
}
