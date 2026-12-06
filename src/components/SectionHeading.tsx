import { Reveal } from './Reveal';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <Reveal className={`flex flex-col ${alignment} ${className}`}>
      {eyebrow && (
        <span className="mb-4 inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper">
          <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
          {eyebrow}
        </span>
      )}
      <h2 className="font-serif text-3xl font-light leading-[1.12] tracking-tight text-ivory sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
