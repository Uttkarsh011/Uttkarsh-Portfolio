import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { cn } from '../../utils/cn';

const VARIANT_CLASSES = {
  primary:
    'bg-[var(--color-accent)] text-[var(--color-text-on-accent)] border border-[var(--color-accent)] shadow-[var(--shadow-accent-glow)] hover:bg-[var(--color-accent-hover)]',
  secondary:
    'bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-accent)] hover:bg-[var(--color-bg-secondary)]',
};

const SIZE_CLASSES = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

const MotionLink = motion.create(Link);

/**
 * Polymorphic animated action button shared by PrimaryButton and SecondaryButton.
 */
export default function ActionButton({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  icon: Icon,
  iconPosition = 'right',
  className,
  disabled = false,
  type = 'button',
  ...rest
}) {
  const classes = cn(
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-[var(--radius-md)] font-medium tracking-tight transition-[background-color,border-color,color,box-shadow] duration-[var(--transition-fast)] select-none disabled:cursor-not-allowed disabled:opacity-50',
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    className
  );

  const motionProps = disabled
    ? {}
    : {
        whileHover: { y: -1 },
        whileTap: { scale: 0.98 },
        transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
      };

  const content = (
    <>
      {Icon && iconPosition === 'left' ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
      <span>{children}</span>
      {Icon && iconPosition === 'right' ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
    </>
  );

  if (to) {
    return (
      <MotionLink to={to} className={classes} {...motionProps} {...rest}>
        {content}
      </MotionLink>
    );
  }

  if (href) {
    return (
      <motion.a href={href} className={classes} {...motionProps} {...rest}>
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button type={type} disabled={disabled} className={classes} {...motionProps} {...rest}>
      {content}
    </motion.button>
  );
}
