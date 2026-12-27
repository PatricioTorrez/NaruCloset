import Link from 'next/link';
import { Sprig, Star, Wave } from '@/components/brand/decor';
import { LogoStacked } from '@/components/brand/logo';
import { BenefitsStrip } from './benefits-strip';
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

const linkClass = 'block py-2 underline-offset-4 decoration-gold hover:underline';

export function SiteFooter({ settings }: { settings: PublicSettings }) {
  const whatsapp = settings.whatsapp_enabled && settings.whatsapp_number ? settings.whatsapp_number : null;
  return (
    <div>
      <BenefitsStrip whatsapp={whatsapp !== null} />
      <div className="bg-sage">
        <Wave className="-mb-px text-forest" />
      </div>
      <footer className="relative isolate overflow-hidden bg-forest text-canvas">
        <Sprig className="absolute -right-4 -bottom-6 -z-10 h-56 -rotate-12 text-sage/60 md:right-10 md:h-72" />
        <div className="container-page grid grid-cols-2 gap-x-6 gap-y-9 pt-6 pb-12 text-[0.9375rem] md:grid-cols-[1.9fr_1fr_1fr_1.2fr] md:pt-8 md:pb-16">
          <div className="col-span-2 flex flex-col items-start gap-5 md:col-span-1">
            {/* El logotipo original es de trazo negro y no se recolorea: va sobre una placa marfil, como etiqueta de prenda. */}
            <Link href="/" aria-label={`${settings.store_name}, inicio`} className="rounded-2xl rounded-tl-[3.5rem] bg-canvas py-5 pr-7 pl-9">
              <LogoStacked name={settings.store_name} className="h-24" />
            </Link>
            {settings.slogan && (
              <p className="font-display flex max-w-[24ch] items-start gap-2 text-2xl leading-snug">
                {settings.slogan}
                <Star className="mt-1 size-3.5 shrink-0" />
              </p>
            )}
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

          {(whatsapp || settings.instagram_handle || settings.contact_email || settings.contact_phone) && (
            <FooterColumn title="Escríbenos" className="col-span-2 md:col-span-1">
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
              {settings.contact_phone && <span className="block py-2">{settings.contact_phone}</span>}
            </FooterColumn>
          )}
        </div>
        <div className="container-page">
          <p className="border-t border-canvas/20 py-5 text-[0.8125rem] text-pistachio">© {settings.store_name}</p>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={className}>
      <h2 className="font-display mb-2 text-xl text-pistachio">{title}</h2>
      <nav aria-label={title}>{children}</nav>
    </div>
  );
}
