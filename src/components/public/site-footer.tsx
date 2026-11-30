import Link from 'next/link';
import { LogoStacked } from '@/components/brand/logo';
import { whatsappLink } from '@/lib/format';
import type { PublicSettings } from '@/lib/queries/catalog';

const shop = [
  { href: '/novedades', label: 'Novedades' },
  { href: '/mujer', label: 'Mujer' },
  { href: '/hombre', label: 'Hombre' },
  { href: '/regalos', label: 'Regalos' },
  { href: '/catalogo', label: 'Catálogo' },
];

const help = [
  { href: '/mi-lista', label: 'Mi lista' },
  { href: '/nosotros', label: 'Nosotros' },
  { href: '/contacto', label: 'Contacto' },
];

const linkClass = 'block py-1.5 hover:underline underline-offset-4';

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const whatsapp = settings.whatsapp_enabled && settings.whatsapp_number ? settings.whatsapp_number : null;
  return (
    <footer className="mt-24 border-t border-line bg-subtle">
      <div className="container-page grid grid-cols-2 gap-x-6 gap-y-10 py-14 text-[0.9375rem] md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="col-span-2 flex flex-col items-start gap-3 md:col-span-1">
          <LogoStacked name={settings.store_name} className="h-20" />
          {settings.slogan && <p className="max-w-[32ch] text-muted">{settings.slogan}</p>}
        </div>

        <FooterColumn title="Tienda">
          {shop.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </FooterColumn>

        <FooterColumn title="Ayuda">
          {help.map((l) => (
            <Link key={l.href} href={l.href} className={linkClass}>
              {l.label}
            </Link>
          ))}
        </FooterColumn>

        <FooterColumn title="Contacto">
          {whatsapp && (
            <a href={whatsappLink(whatsapp, '')} target="_blank" rel="noopener noreferrer" className={linkClass}>
              WhatsApp
            </a>
          )}
          {settings.instagram_handle && (
            <a href={`https://instagram.com/${settings.instagram_handle}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Instagram @{settings.instagram_handle}
            </a>
          )}
          {settings.contact_email && (
            <a href={`mailto:${settings.contact_email}`} className={`${linkClass} break-all`}>
              {settings.contact_email}
            </a>
          )}
          {settings.contact_phone && <span className="block py-1.5 text-muted">{settings.contact_phone}</span>}
        </FooterColumn>
      </div>
      <div className="container-page border-t border-line py-6 text-[0.8125rem] text-muted">© {settings.store_name}</div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-3 text-xs font-medium tracking-[0.14em] text-muted uppercase">{title}</h2>
      <nav aria-label={title}>{children}</nav>
    </div>
  );
}
