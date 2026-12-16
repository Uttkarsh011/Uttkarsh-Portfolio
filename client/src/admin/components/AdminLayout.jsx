import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Cpu,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Trophy,
  User,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate, useOutletContext } from 'react-router-dom';
import SecondaryButton from '../../components/common/SecondaryButton';
import { cn } from '../../utils/cn';

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/profile', label: 'Profile', icon: User },
  { to: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { to: '/admin/skills', label: 'Skills', icon: Cpu },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/certifications', label: 'Certifications', icon: Award },
  { to: '/admin/achievements', label: 'Achievements', icon: Trophy },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/learning', label: 'Learning', icon: BookOpen },
  { to: '/admin/resume', label: 'Resume', icon: FileText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

/**
 * Protected admin layout with persistent desktop sidebar, accessible mobile drawer,
 * public site link, and sign-out action.
 */
export default function AdminLayout() {
  const navigate = useNavigate();
  const { user, signOut } = useOutletContext();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login', { replace: true });
  };

  const navLinks = (onSelect) => (
    <nav aria-label="Admin navigation" className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onSelect}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-[var(--radius-md)] px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'border border-[var(--color-border-accent)] bg-[var(--color-accent-soft)] text-[var(--color-accent)]'
                  : 'border border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-card)] hover:text-[var(--color-text-primary)]'
              )
            }
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[var(--color-bg-main)] text-[var(--color-text-primary)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-nav)] backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen((prev) => !prev)}
              aria-expanded={drawerOpen}
              aria-label={drawerOpen ? 'Close admin menu' : 'Open admin menu'}
              className="inline-flex size-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] lg:hidden"
            >
              {drawerOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>

            <Link
              to="/admin"
              className="inline-flex items-center gap-2 font-[family-name:var(--font-heading)] text-sm font-bold tracking-[0.06em] uppercase"
            >
              <span className="size-2 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
              <span>Portfolio Admin</span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-xs text-[var(--color-text-secondary)] sm:inline">
              {user?.email || 'Admin'}
            </span>
            <SecondaryButton to="/" size="sm" icon={ExternalLink}>
              Public Site
            </SecondaryButton>
            <SecondaryButton size="sm" onClick={handleSignOut} icon={LogOut} iconPosition="left">
              Sign Out
            </SecondaryButton>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div className="fixed inset-0 top-16 z-30 bg-[var(--color-bg-backdrop)] backdrop-blur-xs lg:hidden">
          <div className="h-full w-72 overflow-y-auto border-r border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)] p-4">
            {navLinks(() => setDrawerOpen(false))}
          </div>
        </div>
      ) : null}

      {/* Main Content Shell */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <div className="sticky top-22 rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-bg-secondary)]/70 p-3">
            {navLinks(undefined)}
          </div>
        </aside>

        <main id="admin-main" className="min-w-0">
          <Outlet context={{ user, signOut }} />
        </main>
      </div>
    </div>
  );
}
