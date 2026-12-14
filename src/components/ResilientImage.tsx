import { useState } from 'react';
import { Armchair } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function ResilientImage({ src, alt, className = '', eager = false }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EFE8DD] via-[#F6F1E9] to-[#E5D9C8] text-[#3A2618]/60 p-4 text-center ${className}`}
      >
        <Armchair className="w-8 h-8 mb-2 stroke-[1.25] text-[#B68D40]" />
        <span className="font-display text-sm tracking-wide text-[#3A2618]/80 line-clamp-2 max-w-[180px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
