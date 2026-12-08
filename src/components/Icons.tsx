import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 20 20',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
});

export function IconHeadphones({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3.5 11.5v-1a6.5 6.5 0 0 1 13 0v1" />
      <rect x="2.5" y="11" width="3.2" height="5.5" rx="1.4" />
      <rect x="14.3" y="11" width="3.2" height="5.5" rx="1.4" />
    </svg>
  );
}

export function IconInfo({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="10" cy="10" r="7.5" />
      <path d="M10 9.2v4.2" />
      <circle cx="10" cy="6.4" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconPlay({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M6.2 4.5l9.3 5.5-9.3 5.5V4.5z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconStop({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="5.2" y="5.2" width="9.6" height="9.6" rx="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconVolume({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M3.5 8v4h3l4 3.2V4.8L6.5 8h-3z" />
      <path d="M13.5 7.4a3.6 3.6 0 0 1 0 5.2" />
      <path d="M15.8 5.4a6.4 6.4 0 0 1 0 9.2" />
    </svg>
  );
}

export function IconArrowUpRight({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M6 14L14 6" />
      <path d="M7.5 6H14v6.5" />
    </svg>
  );
}

export function IconFileText({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5.5 2.8h6.2l3.3 3.3v11.1H5.5V2.8z" />
      <path d="M11.5 2.8v3.5H15" />
      <path d="M7.8 9.8h4.4M7.8 12.8h4.4" />
    </svg>
  );
}

export function IconShield({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M10 2.6l6 2.4v4.6c0 3.7-2.5 6.4-6 7.8-3.5-1.4-6-4.1-6-7.8V5l6-2.4z" />
      <path d="M7.5 10l1.8 1.8 3.4-3.6" />
    </svg>
  );
}

export function IconTrain({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <rect x="4.5" y="3" width="11" height="11.5" rx="2.4" />
      <path d="M4.5 9.2h11M7.2 12h.6M12.2 12h.6M6.5 17l1.5-2.5M13.5 17l-1.5-2.5" />
    </svg>
  );
}

export function IconCoffee({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M4 7.5h9.5v4.5a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V7.5z" />
      <path d="M13.5 8.5h1.8a1.7 1.7 0 0 1 0 3.4h-1.8" />
      <path d="M7 4.2v1.3M10.2 4.2v1.3" />
    </svg>
  );
}

export function IconPlane({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M16.5 10l-12-4.5 2.5 4.5-2.5 4.5 12-4.5z" />
      <path d="M7 10h9.5" />
    </svg>
  );
}

export function IconMusic({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M8 14.5V5.2l7.5-1.7v9.3" />
      <circle cx="6.2" cy="14.7" r="1.8" />
      <circle cx="13.7" cy="13" r="1.8" />
    </svg>
  );
}

export function IconGlasses({ size = 14, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <circle cx="6" cy="10.5" r="2.8" />
      <circle cx="14" cy="10.5" r="2.8" />
      <path d="M8.8 10.5h2.4M2.2 9.8l1 .7M17.8 9.8l-1 .7" />
    </svg>
  );
}

export function IconClose({ size = 16, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M5 5l10 10M15 5L5 15" />
    </svg>
  );
}

export function IconArrowLeft({ size = 15, ...props }: IconProps) {
  return (
    <svg {...base(size)} {...props}>
      <path d="M14.5 10H5.5M9.5 5.8L5.3 10l4.2 4.2" />
    </svg>
  );
}
