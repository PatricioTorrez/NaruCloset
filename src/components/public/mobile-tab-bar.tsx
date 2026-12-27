'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Heart, House, LayoutGrid, MessageCircle, Sparkles } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ListCountBadge } from './list-count';

const tabs = [
  { href: '/', label: 'Inicio', Icon: House, exact: true },
  { href: '/catalogo', label: 'Catálogo', Icon: LayoutGrid },
  { href: '/novedades', label: 'Novedades', Icon: Sparkles },
  { href: '/mi-lista', label: 'Mi lista', Icon: Heart },
  { href: '/contacto', label: 'Contacto', Icon: MessageCircle },
];

/** Barra inferior de navegación, solo en teléfono. En producto la reemplaza la barra de compra (D-033). */
export function MobileTabBar() {
  const pathname = usePathname();
  if (pathname.startsWith('/producto/')) return null;
  return (
    <nav
      aria-label="Navegación rápida"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map(({ href, label, Icon, exact }) => {
          const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex h-14 flex-col items-center justify-center gap-0.5 text-[0.6875rem] transition-colors duration-150',
                  active ? 'font-medium text-forest' : 'text-muted',
                )}
              >
                <span className="relative">
                  <Icon className={cn('size-5', active && 'text-forest')} aria-hidden strokeWidth={active ? 2 : 1.5} />
                  {href === '/mi-lista' && <ListCountBadge className="absolute -top-1.5 -right-2.5" />}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
