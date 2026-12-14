import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../utils/cn';

/**
 * Stylized inline SVG developer & AI/ML workstation motif in the dark neon-lime palette.
 */
export default function DeveloperAvatar({ className }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        'relative mx-auto flex aspect-square w-full max-w-[18.5rem] items-center justify-center sm:max-w-[21rem] lg:max-w-[23.5rem]',
        className
      )}
    >
      {/* Subtle ambient radial glow behind the illustration */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, var(--color-glow-primary) 0%, var(--color-glow-mid) 55%, transparent 78%)',
        }}
      />

      <motion.div
        animate={shouldReduceMotion ? undefined : { y: [0, -6, 0] }}
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 5.5, repeat: Infinity, ease: 'easeInOut' }
        }
        className="relative w-full"
      >
        <svg
          viewBox="0 0 360 360"
          role="img"
          aria-labelledby="developer-avatar-title"
          className="h-auto w-full"
          style={{ filter: 'drop-shadow(0 18px 28px var(--color-bg-backdrop))' }}
        >
          <title id="developer-avatar-title">
            Stylized geometric developer illustration for Uttkarsh Bhandari
          </title>

          <defs>
            <linearGradient id="avatar-frame-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--color-bg-card)" />
              <stop offset="100%" stopColor="var(--color-bg-main)" />
            </linearGradient>
            <linearGradient id="avatar-screen-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--color-bg-secondary)" />
              <stop offset="100%" stopColor="var(--color-bg-main)" />
            </linearGradient>
          </defs>

          {/* Outer geometric card frame */}
          <rect
            x="20"
            y="20"
            width="320"
            height="320"
            rx="36"
            fill="url(#avatar-frame-bg)"
            stroke="var(--color-border-accent)"
            strokeWidth="1.5"
          />

          {/* Subtle internal grid lines */}
          <g stroke="var(--color-grid-line)" strokeWidth="1">
            <line x1="20" y1="100" x2="340" y2="100" />
            <line x1="20" y1="180" x2="340" y2="180" />
            <line x1="20" y1="260" x2="340" y2="260" />
            <line x1="100" y1="20" x2="100" y2="340" />
            <line x1="180" y1="20" x2="180" y2="340" />
            <line x1="260" y1="20" x2="260" y2="340" />
          </g>

          {/* Neural network nodes & connections in upper right */}
          <g stroke="var(--color-border-accent)" strokeWidth="1.2">
            <line x1="246" y1="74" x2="294" y2="96" />
            <line x1="246" y1="74" x2="274" y2="128" />
            <line x1="294" y1="96" x2="274" y2="128" />
          </g>
          <circle cx="246" cy="74" r="5" fill="var(--color-accent)" />
          <circle cx="294" cy="96" r="4" fill="var(--color-bg-card)" stroke="var(--color-accent)" strokeWidth="1.5" />
          <circle cx="274" cy="128" r="4.5" fill="var(--color-accent)" fillOpacity="0.7" />

          {/* Geometric developer silhouette */}
          <circle
            cx="132"
            cy="108"
            r="34"
            fill="var(--color-bg-secondary)"
            stroke="var(--color-border-strong)"
            strokeWidth="1.5"
          />
          {/* Stylized visor / glasses */}
          <rect
            x="108"
            y="101"
            width="48"
            height="14"
            rx="7"
            fill="var(--color-bg-main)"
            stroke="var(--color-accent)"
            strokeWidth="1.5"
          />
          <circle cx="122" cy="108" r="2.5" fill="var(--color-accent)" />
          <circle cx="142" cy="108" r="2.5" fill="var(--color-accent)" />

          {/* Shoulders / torso */}
          <path
            d="M72 214 C72 172, 102 154, 132 154 C162 154, 192 172, 192 214"
            fill="var(--color-bg-secondary)"
            stroke="var(--color-border-strong)"
            strokeWidth="1.5"
          />

          {/* Futuristic monitor / code terminal */}
          <rect
            x="84"
            y="174"
            width="212"
            height="118"
            rx="14"
            fill="url(#avatar-screen-bg)"
            stroke="var(--color-border-accent)"
            strokeWidth="1.5"
          />
          {/* Terminal top bar */}
          <line
            x1="84"
            y1="198"
            x2="296"
            y2="198"
            stroke="var(--color-border-subtle)"
            strokeWidth="1"
          />
          <circle cx="102" cy="186" r="3.5" fill="var(--color-accent)" />
          <circle cx="115" cy="186" r="3.5" fill="var(--color-text-secondary)" fillOpacity="0.5" />
          <circle cx="128" cy="186" r="3.5" fill="var(--color-text-secondary)" fillOpacity="0.3" />

          {/* Code lines inside monitor */}
          <rect x="104" y="214" width="52" height="6" rx="3" fill="var(--color-accent)" />
          <rect x="164" y="214" width="84" height="6" rx="3" fill="var(--color-text-secondary)" fillOpacity="0.4" />

          <rect x="118" y="232" width="96" height="6" rx="3" fill="var(--color-text-primary)" fillOpacity="0.7" />
          <rect x="222" y="232" width="46" height="6" rx="3" fill="var(--color-accent)" fillOpacity="0.6" />

          <rect x="118" y="250" width="66" height="6" rx="3" fill="var(--color-text-secondary)" fillOpacity="0.45" />
          <rect x="192" y="250" width="74" height="6" rx="3" fill="var(--color-text-secondary)" fillOpacity="0.25" />

          <rect x="104" y="268" width="38" height="6" rx="3" fill="var(--color-accent)" />
          <rect x="150" y="268" width="58" height="6" rx="3" fill="var(--color-text-primary)" fillOpacity="0.45" />

          {/* Monitor base */}
          <path
            d="M162 292 L218 292 L228 310 L152 310 Z"
            fill="var(--color-bg-secondary)"
            stroke="var(--color-border-subtle)"
            strokeWidth="1.2"
          />
          <line
            x1="132"
            y1="310"
            x2="248"
            y2="310"
            stroke="var(--color-border-accent)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </motion.div>
    </div>
  );
}
