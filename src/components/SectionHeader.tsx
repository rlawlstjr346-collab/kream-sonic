import type { ReactNode } from 'react';

interface SectionHeaderProps {
  id?: string;
  index: string;
  label: string;
  title: string;
  description?: string;
  /** Right-aligned slot (controls) on desktop; stacks under the copy on mobile. */
  aside?: ReactNode;
}

/** Shared editorial header: micro label, Korean title, one-line description. */
export function SectionHeader({ id, index, label, title, description, aside }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0">
        <p className="font-mono-tech text-[11px] font-medium tracking-[0.12em] text-[#6B6B6B] tabular-nums">
          {index} · {label}
        </p>
        <h2 id={id} className="mt-2 text-[22px] font-bold leading-[1.375] tracking-[-0.025em] text-[#222222] sm:text-[28px]">
          {title}
        </h2>
        {description && <p className="mt-2.5 max-w-[72ch] text-[15px] leading-[1.7] text-[#5C5C5C]">{description}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
