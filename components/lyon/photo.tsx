import { photos, type PhotoName } from '@/lib/design/photos';
export function Photo({
  name,
  locale,
  sizes,
  priority = false,
}: {
  name: PhotoName;
  locale: string;
  sizes: string;
  priority?: boolean;
}) {
  const photo = photos[name];
  const [width, height] = photo.size;
  return (
    // oxlint-disable-next-line nextjs/no-img-element
    <img
      className="photo"
      src={`/photos/${name}-${photo.widths[1]}.webp`}
      srcSet={photo.widths
        .map((w) => `/photos/${name}-${w}.webp ${w}w`)
        .join(', ')}
      sizes={sizes}
      width={width}
      height={height}
      alt={photo.alt[locale === 'fr' ? 1 : 0]}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}
