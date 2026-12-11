'use client';
import { useState } from 'react';
import type { EventImage as Image } from '@/lib/events/images';
export function EventImage({
  image,
  title,
  locale,
  detail = false,
}: {
  image?: Image | null;
  title: string;
  locale: string;
  detail?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  if (!image || failed) return null;
  return (
    <figure
      className={
        detail ? 'event-artwork event-artwork-detail' : 'event-artwork'
      }
    >
      {/* Publisher-hosted event artwork; no local reproduction or invented licence. */}
      {/* oxlint-disable-next-line nextjs/no-img-element */}
      <img
        src={image.url}
        alt={`${locale === 'fr' ? 'Visuel publié pour' : 'Published artwork for'} ${title}`}
        width={800}
        height={450}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
      <figcaption>
        {locale === 'fr' ? 'Visuel : ' : 'Artwork: '}
        {image.publisher}
        {detail
          ? locale === 'fr'
            ? ' · hébergé par la source'
            : ' · hosted by the source'
          : ''}
      </figcaption>
    </figure>
  );
}
