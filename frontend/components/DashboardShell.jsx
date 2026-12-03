'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useAnimate,
  useReducedMotion,
} from 'motion/react';
import {
  Building2,
  Coins,
  Gift,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Moon,
  Recycle,
  Search,
  ShieldCheck,
  Sun,
  UserRound,
  Wallet,
  X,
} from 'lucide-react';
import { clearAuthSession } from '../lib/auth';
import {
  DEFAULT_ACCENT,
  getStoredAccent,
  getStoredTheme,
  setStoredAccent,
  setStoredTheme,
} from '../lib/theme';
import { E_INOUT, E_OUT } from './ui/DashboardWidgets';

const NAV_BY_ROLE = {
  citizen: [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/centres', label: 'Collection Centres', icon: MapPin },
    { href: '/collections', label: 'My Collections', icon: Recycle },
    { href: '/wallet', label: 'Wallet', icon: Wallet },
    { href: '/rewards', label: 'Rewards', icon: Gift },
    { href: '/profile', label: 'Profile', icon: UserRound },
  ],
  operator: [
    { href: '/operator', label: 'Operator Dashboard', icon: Recycle },
    { href: '/admin/centres', label: 'Collection Centres', icon: Building2 },
    { href: '/admin', label: 'Overview & Rates', icon: ShieldCheck },
  ],
};

function BrandLogo({ className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={3.1}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3.5" y="3.5" width="25" height="25" rx="8.5" />
      <path d="M16 23.5v-9" />
      <path d="M16 14.5C16 10.5 19.2 8 23 8c0 3.8-2.6 6.5-7 6.5Z" />
      <path d="M16 17.5C16 13.8 13 11.5 9.5 11.5c0 3.5 2.4 6 6.5 6Z" />
    </svg>
  );
}

function Sidebar({ navItems, pathname, user, onLogout }) {
  const reduce = useReducedMotion();
  const [scope, run] = useAnimate();
  const refs = useRef({});
  const lastY = useRef(null);

  useLayoutEffect(() => {
    const el = refs.current[pathname];
    const rail = scope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 40) / 2;
    if (lastY.current === null || reduce) {
      run(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastY.current === null && !reduce) {
        run(rail, { scaleY: [0, 1] }, { duration: 0.55, delay: 0.25, ease: E_OUT });
      }
    } else {
      run(rail, { y }, { duration: 0.45, ease: E_INOUT });
    }
    lastY.current = y;
  }, [pathname, reduce, run, scope, navItems]);

  return (
    <motion.aside
      aria-label="Primary"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.6, ease: E_OUT }}
      className="fy-scroll hidden h-full w-[232px] flex-none flex-col overflow-y-auto overscroll-contain rounded-[26px] bg-muted pb-[18px] pt-[22px] lg:flex xl:w-[252px]"
    >
      <Link href="/" className="flex items-center gap-3 px-[24px]">
        <BrandLogo className="h-9 w-9 text-[var(--fy-mark)]" />
        <span className="truncate text-[20px] font-semibold tracking-[-0.03em] text-foreground">
          Smart Waste
        </span>
      </Link>

      <div className="relative mt-7">
        <span
          ref={scope}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-[1] h-10 w-[5px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0"
        />
        <nav aria-label="Workspace menu">
          <p className="px-7 pb-2.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--fy-faint)]">
            Menu
          </p>
          <ul>
            {navItems.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    ref={(el) => {
                      refs.current[item.href] = el;
                    }}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`fy-focus-in relative flex w-full items-center gap-3.5 px-7 py-2.5 text-left text-[15px] transition-colors duration-200 ${
                      active
                        ? 'font-semibold text-foreground'
                        : 'text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Icon
                      className={`h-[20px] w-[20px] flex-none transition-colors ${
                        active ? 'text-[var(--fy-mark)]' : ''
                      }`}
                      strokeWidth={1.8}
                    />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="fy-swirl mx-[18px] mt-auto rounded-[20px] px-4 pb-4 pt-[18px]">
        <span className="grid h-[28px] w-[28px] place-items-center rounded-full bg-[#eef6f1] text-[#071a10]">
          <Coins className="h-[15px] w-[15px]" strokeWidth={2} />
        </span>
        <p className="mt-3 text-[17px] font-semibold leading-[1.2] tracking-[-0.02em]">
          GreenCoin Portal
        </p>
        <p className="mt-1 text-xs capitalize text-[#b9d4c3]">
          Signed in as {user?.role || 'member'}
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--fy-800)] p-2.5 text-center text-[13px] font-semibold text-inherit transition-colors hover:bg-[var(--fy-700)] focus-visible:outline-none focus-visible:shadow-[0_0_0_2px_#eef6f1]"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>
    </motion.aside>
  );
}

function MobileTabBar({ navItems, pathname, onLogout }) {
  const [open, setOpen] = useState(false);
  const sheetId = useId();
  const mainItems = navItems.slice(0, 3);
  const extraItems = navItems.slice(3);
  const moreActive = extraItems.some((i) => i.href === pathname);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px] lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.div
              id={sheetId}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25, ease: E_OUT }}
              onClick={(e) => e.stopPropagation()}
              className="fixed inset-x-3 bottom-20 rounded-[24px] bg-card p-4 shadow-[var(--fy-pop)]"
            >
              <div className="mb-3 flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-foreground">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="grid h-8 w-8 place-items-center rounded-full bg-muted text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-1">
                {extraItems.map((item) => {
                  const active = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                        active
                          ? 'bg-[var(--fy-soft)] text-[var(--fy-text)]'
                          : 'text-foreground hover:bg-muted'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  );
                })}
                <button
                  type="button"
                  onClick={onLogout}
                  className="mt-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[var(--fy-rose)] hover:bg-[var(--fy-rose-bg)]"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-3 bottom-3 z-30 flex items-center gap-1 rounded-full bg-card/95 p-1.5 shadow-[var(--fy-pop)] backdrop-blur-md lg:hidden"
      >
        {mainItems.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${
                active
                  ? 'fy-primary text-[#f2f8f4]'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="max-w-[76px] truncate">{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={sheetId}
          className={`flex h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold transition-colors ${
            moreActive || open
              ? 'fy-primary text-[#f2f8f4]'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Menu className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </>
  );
}

export default function DashboardShell({
  user,
  title,
  searchQuery,
  onSearchChange,
  searchPlaceholder = 'Search...',
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  const [theme, setTheme] = useState('light');
  const [accent, setAccent] = useState(DEFAULT_ACCENT);

  useEffect(() => {
    setTheme(getStoredTheme());
    setAccent(getStoredAccent());

    const onTheme = (e) => setTheme(e.detail === 'dark' ? 'dark' : 'light');
    const onAccent = (e) => setAccent(e.detail || DEFAULT_ACCENT);

    window.addEventListener('smart-waste-theme', onTheme);
    window.addEventListener('smart-waste-accent', onAccent);
    return () => {
      window.removeEventListener('smart-waste-theme', onTheme);
      window.removeEventListener('smart-waste-accent', onAccent);
    };
  }, []);

  const dark = theme === 'dark';

  const toggleTheme = () => {
    const next = dark ? 'light' : 'dark';
    setTheme(next);
    setStoredTheme(next);
  };

  const handleLogout = () => {
    clearAuthSession();
    router.push('/login');
  };

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`fy-root ${dark ? 'fy-dark' : ''} w-full`}
        style={{ '--fy-a': accent }}
      >
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-[14px] p-2.5 pb-20 sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:pb-[14px]">
          <Sidebar
            navItems={navItems}
            pathname={pathname}
            user={user}
            onLogout={handleLogout}
          />

          <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
            <motion.header
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: E_OUT, delay: 0.05 }}
              className="relative z-20 flex items-center gap-2.5 rounded-[22px] bg-muted p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3"
            >
              <Link
                href="/"
                className="grid h-10 w-10 flex-none place-items-center lg:hidden"
                title="Smart Waste"
              >
                <BrandLogo className="h-8 w-8 text-[var(--fy-mark)]" />
                <span className="sr-only">Smart Waste</span>
              </Link>

              {typeof onSearchChange === 'function' ? (
                <form
                  role="search"
                  className="relative min-w-0 flex-1 sm:max-w-[360px]"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <label htmlFor="sw-search" className="sr-only">
                    {searchPlaceholder}
                  </label>
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-foreground"
                    aria-hidden="true"
                  />
                  <input
                    id="sw-search"
                    type="search"
                    autoComplete="off"
                    value={searchQuery || ''}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="h-10 w-full rounded-full border-0 bg-card pl-10 pr-4 text-[14px] text-foreground outline-none placeholder:text-[var(--fy-faint)] focus-visible:shadow-[0_0_0_3px_var(--muted),0_0_0_5px_var(--fy-600)] sm:h-11"
                  />
                </form>
              ) : (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-foreground sm:text-lg">
                    {title}
                  </p>
                </div>
              )}

              <div className="ml-auto flex items-center gap-2 sm:gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  onClick={toggleTheme}
                  aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="fy-focus relative grid h-10 w-10 place-items-center overflow-hidden rounded-full bg-card text-foreground sm:h-11 sm:w-11"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={theme}
                      initial={{ y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: -8, opacity: 0 }}
                      transition={{ duration: 0.25, ease: E_OUT }}
                    >
                      {dark ? (
                        <Sun className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                      ) : (
                        <Moon className="h-4 w-4 sm:h-5 sm:w-5" strokeWidth={1.8} />
                      )}
                    </motion.span>
                  </AnimatePresence>
                </motion.button>

                <div className="flex items-center gap-2.5 rounded-full bg-card py-1 pl-1.5 pr-3 sm:pr-4">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-[var(--fy-soft)] text-xs font-semibold text-[var(--fy-text)] sm:h-9 sm:w-9">
                    {initials}
                  </span>
                  <div className="hidden min-w-0 text-left sm:block">
                    <p className="max-w-[140px] truncate text-[13px] font-semibold leading-tight text-foreground">
                      {user?.name}
                    </p>
                    <p className="max-w-[140px] truncate text-[11px] leading-tight text-muted-foreground">
                      {user?.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Logout"
                  className="fy-focus hidden h-10 items-center gap-1.5 rounded-full bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-[var(--fy-rose-bg)] hover:text-[var(--fy-rose)] sm:inline-flex sm:h-11"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            </motion.header>

            <main className="fy-scroll flex-1 overflow-y-auto rounded-[22px] bg-muted/60 p-4 sm:rounded-[26px] sm:p-6">
              {children}
            </main>
          </div>
        </div>

        <MobileTabBar
          navItems={navItems}
          pathname={pathname}
          onLogout={handleLogout}
        />
      </div>
    </MotionConfig>
  );
}
