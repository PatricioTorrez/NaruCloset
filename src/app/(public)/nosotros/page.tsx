import type { Metadata } from 'next';
import { LogoStacked } from '@/components/brand/logo';
import { ButtonLink } from '@/components/ui/button';
import { getSettings } from '@/lib/queries/catalog';
import { CatLine, Star } from '@/components/brand/decor';
import { PageHeading } from '@/components/public/page-heading';

export const metadata: Metadata = {
  title: 'Nosotros',
  description: 'Conoce Naru Closet, ropa para mujer y hombre.',
  alternates: { canonical: '/nosotros' },
};

export default async function AboutPage() {
  const settings = await getSettings();

  return (
    <div className="container-page pt-4 md:pt-8">
      <PageHeading title="Nosotros" intro={settings.slogan} />
      <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-center md:gap-16">
      <div className="relative isolate flex items-center justify-center overflow-hidden rounded-2xl bg-pistachio py-10 md:py-20">
        <span className="absolute -right-10 -bottom-24 -z-10 h-64 w-80 rounded-[52%_48%_40%_60%/56%_50%_50%_44%] bg-sage" aria-hidden />
        <CatLine className="h-40 text-forest md:h-56" />
        <Star className="absolute top-8 right-10 size-6" />
      </div>
      <div className="flex flex-col gap-6">
        {settings.about_text ? (
          <div className="max-w-[62ch] whitespace-pre-line text-[1.0625rem] leading-[1.7]">{settings.about_text}</div>
        ) : (
          <div className="flex flex-col items-start gap-6 rounded-2xl bg-white p-6 md:p-8">
            <LogoStacked className="h-28" />
            <p className="max-w-[52ch] text-muted">
              {settings.description ??
                `${settings.store_name} es una tienda de ropa para mujer y hombre con un estilo cotidiano, cálido y versátil.`}
            </p>
          </div>
        )}
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/catalogo">Ver catálogo</ButtonLink>
          <ButtonLink href="/contacto" variant="secondary">
            Contacto
          </ButtonLink>
        </div>
      </div>
      </div>
    </div>
  );
}
