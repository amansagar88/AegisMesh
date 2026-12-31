import { cn } from '@/lib/utils';

interface TeamLogoProps {
  /** Pixel size preset for the square logo container */
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official Team Encifers logo (`public/encifers-logo.jpg`).
 */
export function TeamLogo({ size = 'sm', className }: TeamLogoProps) {
  return (
    <span
      data-slot="team-logo"
      className={cn(
        'inline-flex shrink-0 overflow-hidden border border-[#1a1a1f] bg-[#02040a]',
        size === 'sm'
          ? 'h-7 w-7 rounded-[6px]'
          : size === 'md'
            ? 'h-9 w-9 rounded-[6px]'
            : 'h-12 w-12 rounded-[8px]',
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/encifers-logo.jpg"
        alt="Team Encifers logo"
        className="h-full w-full object-cover"
      />
    </span>
  );
}
