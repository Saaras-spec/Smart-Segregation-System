'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { clearAuthSession } from '../lib/auth';

const NAV_BY_ROLE = {
  citizen: [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/centres', label: 'Collection Centres' },
    { href: '/collections', label: 'My Collections' },
    { href: '/wallet', label: 'Wallet' },
    { href: '/rewards', label: 'Rewards Catalogue' },
    { href: '/profile', label: 'Profile' },
  ],
  operator: [
    { href: '/operator', label: 'Operator Dashboard' },
  ],
  admin: [
    { href: '/admin', label: 'Admin Dashboard' },
    { href: '/admin/centres', label: 'Collection Centres' },
  ],
};

export default function DashboardShell({ user, title, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    clearAuthSession();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      {/* Sidebar */}
      <aside className="w-full border-b border-emerald-100 bg-white md:w-64 md:shrink-0 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold text-white">
              GC
            </div>
            <span className="text-base font-semibold text-slate-900">
              GreenCoin
            </span>
          </Link>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-700">
            {user?.role}
          </span>
        </div>

        <nav className="flex flex-wrap gap-1 p-3 md:flex-col">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
