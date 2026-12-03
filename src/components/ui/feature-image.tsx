import React from 'react';
import Image from 'next/image';

export interface FeatureImageProps {
  src: string;
  alt: string;
  /** Hero images above the fold should set priority so the LCP image loads first. */
  priority?: boolean;
  sizes?: string;
  className?: string;
}

/** 1200x630 feature image, responsive through next/image (WebP/AVIF, srcset). */
export const FeatureImage: React.FC<FeatureImageProps> = ({
  src,
  alt,
  priority = false,
  sizes = '(max-width: 900px) calc(100vw - 48px), 852px',
  className = '',
}) => (
  <div
    className={`relative aspect-[1200/630] w-full overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[#2a0f66] shadow-[0_0_44px_rgba(124,61,255,0.25)] ${className}`}
  >
    <Image
      src={src}
      alt={alt}
      fill
      preload={priority}
      fetchPriority={priority ? 'high' : undefined}
      sizes={sizes}
      quality={75}
      className="object-cover"
    />
  </div>
);
