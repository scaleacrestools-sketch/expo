import type { Img } from "@/lib/images";

type Props = {
  image: Img;
  sizes?: string;
  priority?: boolean;
  className?: string;
  alt?: string;
};

/** Responsive WebP image with intrinsic size (prevents layout shift). Lazy unless `priority`. */
export function Picture({ image, sizes = "100vw", priority, className, alt }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={alt ?? image.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding={priority ? "sync" : "async"}
      className={className}
    />
  );
}
