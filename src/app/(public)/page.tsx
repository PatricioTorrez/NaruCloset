import Image from 'next/image';
import Link from 'next/link';
import { CatLine, Sprig, Star } from '@/components/brand/decor';
import { ButtonLink } from '@/components/ui/button';
import { RecentlyViewed } from '@/components/public/recently-viewed';
import { Suspense } from 'react';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { ProductCarousel } from '@/components/public/product-carousel';
import { HeroEmpty } from '@/components/public/hero-empty';
import { HeroSlideshow, type HeroSlide } from '@/components/public/hero-slideshow';
import { cn } from '@/lib/cn';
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
    <section className="container-page grid gap-8 pt-5 md:min-h-[min(calc(100dvh-88px),660px)] md:grid-cols-2 md:items-center md:gap-16 md:py-12">
      <Skeleton className="aspect-[1/1] w-full rounded-2xl rounded-tl-[7rem] sm:aspect-[4/3] md:order-2 md:aspect-auto md:h-[min(calc(100dvh-184px),560px)] md:rounded-tl-[11rem]" />
      <div className="flex flex-col gap-4">
        <Skeleton className="h-14 w-4/5" />
        <Skeleton className="h-14 w-3/5" />
        <Skeleton className="mt-4 h-12 w-40" />
      </div>
    </section>
  );
}

async function HomeContent() {
  const [settings, latest, gifts, { categories }, women, men, unisex] = await Promise.all([
    getSettings(),
    searchCatalog({ sort: 'new', pageSize: 12 }),
    searchCatalog({ priceMax: 600, onlyAvailable: true, sort: 'price_asc', pageSize: 10 }),
    getFilterOptions(),
    searchCatalog({ audience: 'women', pageSize: 6 }),
    searchCatalog({ audience: 'men', pageSize: 6 }),
    searchCatalog({ audience: 'unisex', pageSize: 6 }),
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

  const photoOf = (result: typeof women) => publicImageUrl(result.items.find((p) => p.primary_image)?.primary_image);
  const collections = [
    { key: 'women', href: '/mujer', hint: 'Ver colección', surface: 'bg-pistachio', image: photoOf(women) },
    { key: 'men', href: '/hombre', hint: 'Ver colección', surface: 'bg-sage', image: photoOf(men) },
    { key: 'unisex', href: '/catalogo', hint: 'Para todos', surface: 'bg-subtle', image: photoOf(unisex) },
  ] as const;

  return (
    <>
      {/* Portada editorial: texto y fotografía sobre formas orgánicas */}
      <section className="relative isolate overflow-hidden">
        <svg
          viewBox="0 0 800 700"
          preserveAspectRatio="none"
          className="absolute inset-x-0 top-0 -z-10 h-[21rem] w-full text-pistachio/60 md:right-0 md:left-auto md:h-full md:w-[56%]"
          fill="currentColor"
          aria-hidden
        >
          <path className="hidden md:block" d="M800 0V600C735 690 640 640 520 676 370 722 200 700 140 590 90 500 150 470 110 380 70 300 0 270 60 160 100 80 180 60 210 0Z" />
          <path className="md:hidden" d="M0 0H800V560C660 700 520 520 360 590 220 650 90 640 0 520Z" />
        </svg>
        <div className="container-page grid gap-8 pt-5 pb-12 md:min-h-[min(calc(100dvh-88px),660px)] md:grid-cols-[1fr_1fr] md:items-center md:gap-10 md:py-12 lg:gap-16">
          <div className="relative md:order-2">
            <span className="absolute -right-3 -bottom-4 -z-10 h-[70%] w-[72%] rounded-[46%_54%_40%_60%/52%_44%_56%_48%] bg-sage md:-right-8 md:-bottom-8" aria-hidden />
            {/* La escala de la foto vive dentro del marco recortado: no desborda la página. */}
            <div className="relative aspect-[1/1] overflow-hidden rounded-2xl rounded-tl-[7rem] bg-sage-soft shadow-[var(--shadow-float)] sm:aspect-[4/3] md:aspect-auto md:h-[min(calc(100dvh-184px),560px)] md:rounded-tl-[11rem]">
              {slides.length > 0 ? (
                <div className="absolute inset-0 motion-safe:animate-settle">
                  <HeroSlideshow slides={slides} />
                </div>
              ) : (
                <HeroEmpty />
              )}
            </div>
            <Star className="absolute top-2 left-3 size-6 md:top-6 md:left-4 md:size-8" />
          </div>
          <div className="relative md:order-1">
            {/* Una letra suelta («a», «y») no se queda sola al final del renglón. */}
            <h1 className="font-display max-w-[13ch] text-[clamp(2.5rem,5.4vw,4.25rem)] leading-[1.05] tracking-[-0.02em] text-balance motion-safe:animate-rise">
              {(settings.slogan || settings.store_name).replace(/(^|\s)(\p{L})\s/gu, '$1$2\u00a0')}
            </h1>
            {settings.description && (
              <p className="mt-4 max-w-[42ch] text-muted motion-safe:animate-rise motion-safe:[animation-delay:60ms] md:text-[1.0625rem]">{settings.description}</p>
            )}
            <div className="mt-7 flex flex-wrap gap-3 motion-safe:animate-rise motion-safe:[animation-delay:120ms]">
              <ButtonLink href="/novedades">Ver novedades</ButtonLink>
              <ButtonLink href="/regalos" variant="secondary">
                Joyería y regalos
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <nav aria-labelledby="categorias" className="container-page pt-4 md:pt-8">
          <h2 id="categorias" className="font-display mb-5 text-[1.75rem] md:text-4xl">
            Busca por categoría
          </h2>
          <ul className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-0 md:flex-wrap md:justify-center md:gap-x-4 md:gap-y-6 md:px-0 lg:flex-nowrap lg:justify-between lg:gap-1">
            {categories.map((c) => (
              <li key={c.id} className="shrink-0 lg:shrink">
                <Link
                  href={`/catalogo?categoria=${c.slug}`}
                  className="group flex w-[80px] flex-col items-center gap-2.5 text-center text-[0.8125rem] lg:w-[84px]"
                >
                  <span className="flex size-[68px] items-center justify-center rounded-full bg-sage-soft text-forest transition-colors duration-200 group-hover:bg-pistachio lg:size-[74px]">
                    <CategoryIcon icon={c.icon} className="size-8" strokeWidth={1.3} />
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
        <Reveal as="section" className="container-page mt-16 md:mt-24">
          <SectionHeading title={newArrivals.length > 0 ? 'Recién llegado' : 'Lo más reciente'} href="/novedades" linkLabel="Ver todo" />
          <ProductCarousel products={latest.items} label="Recién llegado" priorityCount={2} />
        </Reveal>
      )}

      {/* Colecciones: la foto es la de la prenda más reciente de cada una; sin foto, superficie de color con su ícono. */}
      <Reveal as="section" className="container-page mt-16 md:mt-24">
        <h2 className="font-display mb-5 text-[1.75rem] md:text-4xl">Colecciones</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5" data-stagger="">
          {collections.map(({ key, href, hint, surface, image }, i) => {
            const a = AUDIENCES[key];
            return (
              <Link
                key={key}
                style={{ '--i': i } as React.CSSProperties}
                href={href}
                className={cn('group relative isolate flex flex-col overflow-hidden rounded-2xl', surface, key === 'unisex' && 'col-span-2 md:col-span-1')}
              >
                <span
                  className={cn(
                    'relative block overflow-hidden',
                    image ? 'aspect-[4/5]' : 'aspect-[5/4]',
                    key === 'unisex' && 'max-md:aspect-[2/1]',
                  )}
                >
                  {image ? (
                    <Image
                      src={image}
                      alt=""
                      fill
                      sizes="(min-width: 768px) 33vw, 50vw"
                      className="object-cover transition-transform duration-300 ease-[var(--ease-out-soft)] group-hover:scale-[1.02]"
                    />
                  ) : (
                    <span className="flex size-full items-center justify-center text-forest">
                      <span className="absolute inset-x-[14%] top-[12%] bottom-[-14%] rounded-[52%_48%_44%_56%/58%_52%_48%_42%] bg-white/45" />
                      <a.Icon className="relative size-20 md:size-28" aria-hidden strokeWidth={0.8} />
                    </span>
                  )}
                </span>
                <span className="px-4 py-4 md:px-6 md:py-5">
                  <span className="font-display block text-2xl leading-tight md:text-[1.75rem]">{a.label}</span>
                  <span className="text-sm text-ink/80 underline-offset-4 group-hover:underline">{hint}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </Reveal>

      {/* Regalos por precio */}
      <Reveal as="section" className="container-page mt-16 md:mt-24">
        <div className="relative isolate overflow-hidden rounded-2xl bg-subtle px-5 py-9 md:px-12 md:py-12">
          <Sprig className="absolute -right-3 -bottom-8 -z-10 hidden h-48 -rotate-12 text-gold md:block" />
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:pr-24">
            <div>
              <h2 className="font-display flex items-start gap-2 text-[1.75rem] leading-tight md:text-4xl">
                Regalos por precio
                <Star className="mt-1 size-4 shrink-0" />
              </h2>
              <p className="mt-2 text-muted">Ideas para quedar bien, según tu presupuesto.</p>
            </div>
            <ul className="flex flex-wrap gap-2.5">
              {[
                ['hasta-300', 'Hasta $300'],
                ['300-600', '$300 a $600'],
                ['mas-600', 'Más de $600'],
              ].map(([id, label]) => (
                <li key={id}>
                  <Link
                    href={`/regalos#${id}`}
                    className="inline-flex h-12 items-center rounded-md border border-gold bg-white px-4 font-medium tabular-nums transition-colors duration-200 hover:bg-gold-soft md:px-5"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {gifts.items.length > 0 && (
          <div className="mt-6">
            {/* Puede repetir prendas de «Recién llegado»: sin transición compartida. */}
            <ProductCarousel products={gifts.items} label="Ideas para regalar hasta $600" sharedTransition={false} />
          </div>
        )}
      </Reveal>

      <RecentlyViewed className="container-page mt-16 md:mt-24" />

      {/* Presentación */}
      <Reveal as="section" className="container-page mt-16 md:mt-24">
        <div className="relative isolate grid gap-6 overflow-hidden rounded-2xl bg-pistachio px-5 py-10 md:grid-cols-[13rem_1fr] md:items-center md:gap-12 md:px-12 md:py-14">
          <span className="absolute -bottom-24 -left-20 -z-10 h-72 w-96 rounded-[54%_46%_38%_62%/50%_58%_42%_50%] bg-sage-soft" aria-hidden />
          <CatLine className="hidden h-44 justify-self-center text-forest md:block" />
          <div className="flex flex-col items-start gap-4">
            <h2 className="font-display max-w-[20ch] text-[1.75rem] leading-tight text-balance md:text-4xl">Ropa para el día a día, con personalidad propia.</h2>
            <p className="max-w-[52ch] text-ink/85">
              Mira las prendas, revisa tallas, colores y disponibilidad, y escríbenos para apartar o coordinar la entrega.
            </p>
            {settings.instagram_handle && (
              <ButtonLink href={`https://instagram.com/${settings.instagram_handle}`} target="_blank" rel="noopener noreferrer" className="mt-2">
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
      <Link href={href} className="shrink-0 py-2 text-[0.9375rem] font-medium text-forest underline decoration-gold underline-offset-[6px] hover:decoration-forest">
        {linkLabel}
      </Link>
    </div>
  );
}
