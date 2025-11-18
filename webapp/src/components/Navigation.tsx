'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function Navigation() {
  const pathname = usePathname();

  const links = [
    { href: '/', label: 'Explorer' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/categories', label: 'Categories' },
    { href: '/personas', label: 'Personas' },
    { href: '/unified-selection', label: '🎯 Top 5 Guide' },
  ];

  return (
    <nav className="bg-white rounded-lg shadow-lg mb-6 px-6 py-3">
      <div className="flex gap-6 items-center">
        {links.map(({ href, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`font-medium transition-colors ${
                isActive
                  ? 'text-purple-800 font-bold border-b-2 border-purple-600'
                  : 'text-purple-600 hover:text-purple-800'
              }`}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}