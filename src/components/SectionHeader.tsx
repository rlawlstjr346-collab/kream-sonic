import type { ReactNode } from 'react';

interface SectionHeaderProps {
  index: string;
  label: string;
  title: string;
  description?: string;
  /** Right-aligned slot (controls) on desktop; stacks under the copy on mobile. */
  aside?: ReactNode;
}

/** Shared editorial header: micro label, Korean title, one-line description. */
export function SectionHeader({ index, label, title, description, aside }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-10">
      <div className="min-w-0">
        <p className="font-mono-tech text-[11px] font-medium tracking-[0.12em] text-[rgba(34,34,34,0.55)] tabular-nums">
          {index} · {label}
        </p>
        <h2 className="mt-2 text-[20px] font-bold leading-[1.35] tracking-[-0.025em] text-[#222222] sm:text-[22px]">{title}</h2>
        {description && <p className="mt-2 max-w-[68ch] text-[14px] leading-[1.6] text-[rgba(34,34,34,0.55)]">{description}</p>}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}
