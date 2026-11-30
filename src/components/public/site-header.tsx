'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Search, Sparkles, X } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { AUDIENCES } from '@/lib/icons';
import { cn } from '@/lib/cn';
import { HeaderListLink } from './list-count';

/** Pastillas deslizables del teléfono. «Todo» es la pantalla principal: siempre hay un botón para volver al inicio. */
const pills = [
  { href: '/', label: 'Todo', Icon: Sparkles },
  { href: '/mujer', label: 'Mujer', Icon: AUDIENCES.women.Icon },
  { href: '/hombre', label: 'Hombre', Icon: AUDIENCES.men.Icon },
  { href: '/novedades', label: 'Novedades', Icon: null },
  { href: '/regalos', label: 'Regalos', Icon: null },
] as const;

/** Enlaces centrales de escritorio. */
const links = [
  { href: '/novedades', label: 'Novedades' },
  { href: '/mujer', label: 'Mujer' },
  { href: '/hombre', label: 'Hombre' },
  { href: '/regalos', label: 'Regalos' },
  { href: '/catalogo', label: 'Catálogo' },
] as const;

/** Encabezado con estado de navegación (ruta activa). Va dentro de <Suspense>. */
export function SiteHeader({ storeName }: { storeName: string }) {
  const pathname = usePathname();
  return <HeaderView storeName={storeName} pathname={pathname} />;
}

/** Versión estática para el respaldo de <Suspense> (prerender): misma apariencia, sin ruta activa. */
export function SiteHeaderStatic({ storeName }: { storeName: string }) {
  return <HeaderView storeName={storeName} pathname={null} />;
}

function HeaderView({ storeName, pathname }: { storeName: string; pathname: string | null }) {
  const [searchOn, setSearchOn] = useState<string | null | false>(false);
  // La búsqueda se cierra sola al cambiar de página.
  const searchOpen = searchOn !== false && searchOn === pathname;
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const isActive = (href: string) =>
    pathname !== null && (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/92 backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-16 items-center gap-3 md:grid md:h-[68px] md:grid-cols-[1fr_auto_1fr] md:gap-6">
          <Link href="/" className="mr-auto py-2" aria-label={`${storeName}, inicio`}>
            <Logo name={storeName} className="text-[1.5rem] md:text-[1.75rem]" />
          </Link>

          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex gap-7 text-[0.9375rem]">
              {links.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'inline-block border-b-[1.5px] py-2 transition-colors duration-150',
                        active ? 'border-ink text-ink' : 'border-transparent text-muted hover:border-ink hover:text-ink',
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="-mr-2 flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setSearchOn(searchOpen ? false : pathname)}
              aria-expanded={searchOpen}
              aria-controls="header-search-panel"
              aria-label={searchOpen ? 'Cerrar búsqueda' : 'Buscar prendas'}
              className="inline-flex size-11 items-center justify-center rounded-full hover:bg-subtle"
            >
              {searchOpen ? <X className="size-5" aria-hidden /> : <Search className="size-5" strokeWidth={1.75} aria-hidden />}
            </button>
            <HeaderListLink />
          </div>
        </div>

        {searchOpen && (
          <form
            id="header-search-panel"
            action="/catalogo"
            role="search"
            className="animate-fade-in pb-3"
            onKeyDown={(e) => {
              if (e.key === 'Escape') setSearchOn(false);
            }}
          >
            <label htmlFor="header-search" className="sr-only">
              Buscar prendas
            </label>
            <div className="mx-auto flex h-11 max-w-xl items-center gap-2 rounded-full border border-ink bg-white px-4 text-muted">
              <Search className="size-4 shrink-0" aria-hidden />
              <input
                ref={inputRef}
                id="header-search"
                name="q"
                type="search"
                placeholder="Buscar prendas…"
                className="w-full bg-transparent text-base text-ink placeholder:text-muted focus:outline-none md:text-[0.9375rem]"
              />
            </div>
          </form>
        )}

        <nav aria-label="Secciones" className="-mx-4 overflow-x-auto px-4 pb-3 [scrollbar-width:none] md:hidden">
          <ul className="flex gap-1.5">
            {pills.map(({ href, label, Icon }) => {
              const active = isActive(href);
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[0.9375rem] transition-colors duration-200',
                      active ? 'font-medium text-ink underline decoration-olive decoration-2 underline-offset-[10px]' : 'text-muted hover:bg-subtle hover:text-ink',
                    )}
                  >
                    {Icon && <Icon className="size-4" aria-hidden strokeWidth={1.5} />}
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
