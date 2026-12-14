/**
 * Joins truthy class name strings cleanly.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
