import { cn } from '../../utils/cn';

/**
 * Consistent section heading with optional eyebrow tag and supporting description.
 */
export default function SectionHeading({
  as = 'h2',
  eyebrow,
  title,
  description,
  align = 'left',
  headingId,
  className,
}) {
  const HeadingTag = as;
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'space-y-3',
        isCentered ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl text-left',
        className
      )}
    >
      {eyebrow ? (
        <div
          className={cn(
            'inline-flex items-center gap-2 font-mono text-xs font-medium tracking-[0.18em] text-[var(--color-accent)] uppercase',
            isCentered && 'justify-center'
          )}
        >
          <span
            className="size-1.5 rounded-full bg-[var(--color-accent)] shadow-[0_0_10px_var(--color-accent)]"
            aria-hidden="true"
          />
          <span>{eyebrow}</span>
        </div>
      ) : null}

      <HeadingTag
        id={headingId}
        className="font-[family-name:var(--font-heading)] text-[length:var(--text-3xl)] font-bold leading-[1.15] text-[var(--color-text-primary)]"
      >
        {title}
      </HeadingTag>

      {description ? (
        <p className="text-[length:var(--text-base)] leading-relaxed text-[var(--color-text-secondary)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
