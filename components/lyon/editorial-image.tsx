// Static variants work on local and hosted pages without an image proxy.
export function EditorialImage({
  kind,
  alt,
  priority = false,
}: {
  kind: 'panorama' | 'students';
  alt: string;
  priority?: boolean;
}) {
  const panorama = kind === 'panorama';
  const name = panorama ? 'lyon-panorama' : 'student-life-editorial-v2';
  const widths = panorama ? [640, 1280, 1920] : [480, 960, 1536];
  return (
    <picture>
      <source
        type="image/webp"
        srcSet={widths
          .map((width) => `/images/${name}-${width}.webp ${width}w`)
          .join(', ')}
        sizes={
          panorama
            ? '(max-width: 700px) 100vw, 50vw'
            : '(max-width: 700px) 100vw, (max-width: 1100px) 45vw, 520px'
        }
      />
      <img
        src={panorama ? '/lyon-panorama.jpg' : '/student-life-editorial-v2.png'}
        width={panorama ? 5008 : 1536}
        height={panorama ? 1200 : 1024}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
      />
    </picture>
  );
}
