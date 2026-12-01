'use client';

import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { srcSet, withBase, type Photo } from '@/lib/site';

/**
 * A place's photographs in the details view, on Embla Carousel: drag or swipe, previous and next buttons, the arrow
 * keys and a counter. The first photograph can carry a view-transition name so it morphs from the page.
 */
export function Gallery({ photos, label, sizes, firstName }: {
  photos: readonly Photo[]; label: string; sizes: string; firstName?: string;
}) {
  const many = photos.length > 1;
  const [viewport, embla] = useEmblaCarousel({ align: 'start', containScroll: 'trimSnaps', active: many });
  const [index, setIndex] = useState(0);
  const [ends, setEnds] = useState({ prev: false, next: many });

  useEffect(() => {
    if (!embla) return;
    const sync = () => {
      setIndex(embla.selectedScrollSnap());
      setEnds({ prev: embla.canScrollPrev(), next: embla.canScrollNext() });
    };
    sync();
    embla.on('select', sync).on('reInit', sync);
    return () => { embla.off('select', sync).off('reInit', sync); };
  }, [embla]);

  /** with reduced motion the carousel jumps instead of gliding */
  const go = useCallback((to: number) => {
    if (!embla) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    embla.scrollTo(to, calm);
  }, [embla]);

  // the ends stay focusable (aria-disabled, not disabled), so keyboard focus is never dropped on the last photograph
  return (
    <div className="gallery" role="group" aria-roledescription="carousel" aria-label={label}>
      <div className="gallery__viewport" ref={viewport} tabIndex={many ? 0 : -1}
        aria-label={many ? `${label}: use the arrow keys to move between photographs` : undefined}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
        }}>
        <div className="gallery__track">
          {photos.map((p, i) => (
            <figure key={`${p.id}-${i}`} className="gallery__slide" role="group" aria-roledescription="slide"
              aria-label={`${i + 1} of ${photos.length}`} aria-hidden={i !== index || undefined}>
              <img src={withBase(`/assets/img/photo-${p.id}-960.webp`)} srcSet={srcSet(p)} sizes={sizes}
                width={p.width} height={p.height} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'} decoding="async"
                draggable={false} data-source="stand-in"
                style={i === 0 && firstName ? ({ viewTransitionName: firstName } as CSSProperties) : undefined} />
            </figure>
          ))}
        </div>
      </div>
      {many && (
        <div className="gallery__bar">
          <p className="gallery__count" aria-live="polite">{index + 1} / {photos.length}</p>
          <div className="gallery__buttons">
            <button type="button" className="gallery__btn" onClick={() => go(index - 1)} aria-disabled={!ends.prev} aria-label="Previous photograph">
              <IconChevronLeft size={20} stroke={1.75} aria-hidden />
            </button>
            <button type="button" className="gallery__btn" onClick={() => go(index + 1)} aria-disabled={!ends.next} aria-label="Next photograph">
              <IconChevronRight size={20} stroke={1.75} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
