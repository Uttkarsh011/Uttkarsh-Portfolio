import { cn } from '../../utils/cn';

const CONTAINER_SIZES = {
  narrow: 'max-w-[var(--container-narrow)]',
  default: 'max-w-[var(--container-max)]',
  wide: 'max-w-[var(--container-wide)]',
};

/**
 * Centered responsive container driven by CSS width and gutter design tokens.
 */
export default function PageContainer({ children, size = 'default', className }) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-[var(--space-gutter)]',
        CONTAINER_SIZES[size] || CONTAINER_SIZES.default,
        className
      )}
    >
      {children}
    </div>
  );
}
