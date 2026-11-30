import Link from 'next/link';
import { LogoStacked } from '@/components/brand/logo';
import { ButtonLink } from '@/components/ui/button';
import { RecentlyViewed } from '@/components/public/recently-viewed';
import { Suspense } from 'react';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { ProductCarousel } from '@/components/public/product-carousel';
import { HeroSlideshow, type HeroSlide } from '@/components/public/hero-slideshow';
import { Marquee } from '@/components/public/marquee';
import { formatPrice } from '@/lib/format';
import { Reveal } from '@/components/public/reveal';
import { getFilterOptions, getSettings, searchCatalog } from '@/lib/queries/catalog';
import { publicImageUrl } from '@/lib/env';
import { AUDIENCES, CategoryIcon } from '@/lib/icons';

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

function HomeSkeleton() {
  return (
    <section className="container-page pt-5">
      <div className="flex gap-3 overflow-hidden pb-2">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="size-[67px] shrink-0 rounded-full" />
        ))}
      </div>
      <Skeleton className="mt-4 aspect-[4/3] w-full rounded-2xl md:aspect-auto md:h-[min(calc(100dvh-68px),600px)]" />
    </section>
  );
}

async function HomeContent() {
  const [settings, latest, gifts, { categories }] = await Promise.all([
    getSettings(),
    searchCatalog({ sort: 'new', pageSize: 12 }),
    searchCatalog({ priceMax: 600, onlyAvailable: true, sort: 'price_asc', pageSize: 10 }),
    getFilterOptions(),
  ]);

  // La portada rota entre las 5 prendas más recientes con foto.
  const slides: HeroSlide[] = latest.items
    .filter((p) => p.primary_image)
    .slice(0, 5)
    .map((p) => ({
      id: p.id,
      href: `/producto/${p.slug}`,
      src: publicImageUrl(p.primary_image)!,
      alt: p.primary_image_alt || p.name,
      name: p.name,
      // Mismo precio que muestra la tarjeta (primer color, con su precio propio o la promoción).
      price: formatPrice(p.colors[0]?.price ?? p.sale_price ?? p.price),
    }));
  const newArrivals = latest.items.filter((p) => p.is_new);
  const isEmpty = latest.total === 0;

  return (
    <>
      {/* Portada editorial: texto a la izquierda, foto a la derecha */}
      <section className="border-b border-line md:grid md:min-h-[min(calc(100dvh-68px),600px)] md:grid-cols-[1.1fr_0.9fr]">
        <div className="relative aspect-[4/3] overflow-hidden bg-subtle md:order-2 md:aspect-auto">
          {slides.length > 0 ? (
            // La escala vive dentro del contenedor recortado: no desborda la página.
            <div className="absolute inset-0 motion-safe:animate-settle">
              <HeroSlideshow slides={slides} />
            </div>
          ) : (
            <div className="flex size-full items-center justify-center">
              <LogoStacked className="scale-150 text-ink/40" />
            </div>
          )}
        </div>
        <div className="flex flex-col justify-center px-4 py-10 md:order-1 md:py-16 md:pr-12 md:pl-[max(1.5rem,calc((100vw-80rem)/2+2rem))]">
          <p className="flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] text-muted uppercase motion-safe:animate-rise">
            <span className="h-px w-6 bg-gold" aria-hidden />
            {newArrivals.length > 0 ? 'Recién llegado' : settings.store_name}
          </p>
          <h1 className="font-display mt-4 max-w-[14ch] motion-safe:animate-rise motion-safe:[animation-delay:70ms] text-[clamp(2.5rem,5vw,4rem)] leading-[1.04] tracking-[-0.03em] text-balance">
            {settings.slogan || settings.store_name}
          </h1>
          {settings.description && <p className="mt-4 max-w-[40ch] text-base text-muted motion-safe:animate-rise motion-safe:[animation-delay:130ms]">{settings.description}</p>}
          <div className="mt-8 flex flex-wrap gap-3 motion-safe:animate-rise motion-safe:[animation-delay:180ms]">
            <ButtonLink href="/novedades" className="rounded-full!">
              Ver novedades
            </ButtonLink>
            <ButtonLink href="/regalos" variant="secondary" className="rounded-full! border-gold! hover:bg-gold-soft!">
              Joyería y regalos
            </ButtonLink>
          </div>
        </div>
      </section>

      <Marquee items={['Recién llegado', ...categories.map((c) => c.name), 'Aparta por mensaje']} className="text-[0.8125rem] tracking-[0.14em] text-muted uppercase" />

      {categories.length > 0 && (
        <nav aria-label="Categorías" className="container-page pt-8">
          <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:justify-between md:gap-2 md:px-0">
            {categories.map((c) => (
              <li key={c.id} className="shrink-0">
                <Link
                  href={`/catalogo?categoria=${c.slug}`}
                  className="group flex w-[76px] flex-col items-center gap-2 text-center text-xs md:w-[84px] md:text-[0.8125rem]"
                >
                  <span className="rounded-full bg-[conic-gradient(var(--color-olive),var(--color-gold),var(--color-olive-soft),var(--color-olive))] p-[2.5px] transition-transform duration-200 group-hover:scale-105">
                    <span className="flex size-[62px] items-center justify-center rounded-full border-2 border-canvas bg-white md:size-[68px]">
                      <CategoryIcon icon={c.icon} className="size-7" />
                    </span>
                  </span>
                  <span className="leading-tight">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {isEmpty ? (
        <EmptyState
          className="mt-16"
          title="El catálogo se está preparando"
          description="Muy pronto encontrarás aquí las prendas de la temporada."
        />
      ) : (
        <Reveal as="section" className="container-page mt-12 md:mt-16">
          <SectionHeading title={newArrivals.length > 0 ? 'Recién llegado' : 'Lo más reciente'} href="/novedades" linkLabel="Ver todo" />
          <ProductCarousel products={latest.items} label="Recién llegado" priorityCount={2} />
        </Reveal>
      )}

      {/* Colecciones */}
      <Reveal className="container-page mt-12 md:mt-16">
      <section aria-label="Colecciones" className="grid gap-3 md:grid-cols-3" data-stagger="">
        {(['women', 'men', 'unisex'] as const).map((key, i) => {
          const a = AUDIENCES[key];
          return (
            <Link
              key={key}
              style={{ '--i': i } as React.CSSProperties}
              href={key === 'women' ? '/mujer' : key === 'men' ? '/hombre' : '/catalogo'}
              className="group flex items-center gap-4 rounded-xl border border-line bg-white px-5 py-4 transition-colors duration-200 hover:border-stone"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-subtle/70 transition-transform duration-200 ease-[var(--ease-out-soft)] group-hover:scale-105">
                <a.Icon className="size-6" aria-hidden strokeWidth={1.5} />
              </span>
              <span>
                <span className="font-display block text-2xl leading-tight">{a.label}</span>
                <span className="text-[0.8125rem] text-muted">{key === 'unisex' ? 'Para todos' : 'Ver colección'}</span>
              </span>
            </Link>
          );
        })}
      </section>
      </Reveal>

      {/* Regalos por precio */}
      <Reveal as="section" className="container-page mt-12 md:mt-16">
        <Link
          href="/regalos"
          className="group flex flex-col gap-4 rounded-2xl border border-gold bg-gold-soft px-6 py-8 transition-colors duration-200 hover:border-gold-hover md:flex-row md:items-center md:justify-between md:px-10"
        >
          <span>
            <span className="block text-xs font-medium tracking-[0.12em] text-gold-ink uppercase">Regalos</span>
            <span className="font-display mt-1 block text-3xl leading-tight">Ideas por precio, para quedar bien</span>
          </span>
          <span className="flex flex-wrap gap-2 text-sm">
            <span className="rounded-full border border-gold bg-white px-3 py-1.5">Hasta $300</span>
            <span className="rounded-full border border-gold bg-white px-3 py-1.5">$300 a $600</span>
            <span className="rounded-full border border-gold bg-white px-3 py-1.5">Más de $600</span>
          </span>
        </Link>
        {gifts.items.length > 0 && (
          <div className="mt-6">
            {/* Puede repetir prendas de «Recién llegado»: sin transición compartida. */}
            <ProductCarousel products={gifts.items} label="Ideas para regalar hasta $600" sharedTransition={false} />
          </div>
        )}
      </Reveal>

      <RecentlyViewed className="container-page mt-12 md:mt-16" />

      <Reveal as="section" className="container-page mt-12 md:mt-16">
        <div className="grid gap-6 rounded-2xl bg-subtle px-6 py-10 md:grid-cols-[1fr_1fr] md:px-12 md:py-14">
          <h2 className="font-display text-3xl leading-tight md:text-[2.5rem]">Ropa para el día a día, con personalidad propia.</h2>
          <div className="flex flex-col items-start gap-5 text-muted">
            <p>
              Mira las prendas, revisa tallas, colores y disponibilidad, y escríbenos para apartar o coordinar la
              entrega.
            </p>
            {settings.instagram_handle && (
              <ButtonLink
                href={`https://instagram.com/${settings.instagram_handle}`}
                variant="secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                Síguenos en Instagram
              </ButtonLink>
            )}
          </div>
        </div>
      </Reveal>
    </>
  );
}

function SectionHeading({ title, href, linkLabel }: { title: string; href: string; linkLabel: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="font-display text-[1.75rem] md:text-4xl">{title}</h2>
      <Link href={href} className="shrink-0 py-2 text-[0.9375rem] text-muted hover:text-ink">
        {linkLabel}
      </Link>
    </div>
  );
}
