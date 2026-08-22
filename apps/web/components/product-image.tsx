import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';

type ProductImageProps = {
  src?: string | null;
  alt: string;
  size?: 'sm' | 'lg';
  className?: string;
};

export function ProductImage({ src, alt, size = 'sm', className }: ProductImageProps) {
  const dimension = size === 'lg' ? 'size-48' : 'size-10';

  if (!src) {
    return (
      <div
        className={cn(
          dimension,
          'flex shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground',
          className,
        )}
      >
        <ImageOff className={size === 'lg' ? 'size-8' : 'size-4'} />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={cn(dimension, 'shrink-0 rounded-md object-cover', className)}
    />
  );
}
