import type { Metadata } from 'next';
import { MeasureFigure } from '@/components/brand/illustrations';
import { PageHeading } from '@/components/public/page-heading';
import { SizeGuideTable } from '@/components/size-guide-table';
import { SIZE_GUIDE_TEMPLATES } from '@/lib/size-guide-templates';

export const metadata: Metadata = {
  title: 'Guía de tallas',
  description: 'Medidas en centímetros por talla para mujer y hombre: prendas de arriba, vestidos, pantalones, faldas y shorts. Aprende a medirte.',
  alternates: { canonical: '/guia-de-tallas' },
};

const STEPS = [
  ['1', 'Busto o pecho', 'Pasa la cinta por la parte más ancha, por debajo de los brazos y pareja por la espalda.'],
  ['2', 'Cintura', 'Mide la parte más angosta del torso, sin apretar ni contener el aire.'],
  ['3', 'Cadera', 'Con los pies juntos, rodea la parte más ancha de la cadera.'],
  ['4', 'Entrepierna', 'Por dentro de la pierna, en línea recta desde la ingle hasta el tobillo.'],
] as const;

const GROUPS = [
  { id: 'mujer', title: 'Mujer', audience: 'women' },
  { id: 'hombre', title: 'Hombre', audience: 'men' },
] as const;

export default function SizeGuidePage() {
  return (
    <div className="container-page pt-4 md:pt-8">
      <PageHeading title="Guía de tallas" intro="Mídete en un minuto y busca tu talla. Todas las medidas son del cuerpo, en centímetros." />

      <section aria-labelledby="como-medirte" className="grid gap-8 md:grid-cols-[18rem_1fr] md:items-center md:gap-14">
        <MeasureFigure className="mx-auto w-full max-w-[17rem]" />
        <div>
          <h2 id="como-medirte" className="font-display mb-5 text-[1.75rem] md:text-4xl">
            Cómo medirte
          </h2>
          <ol className="grid gap-5 lg:grid-cols-2 lg:gap-x-10">
            {STEPS.map(([n, title, text]) => (
              <li key={n} className="flex gap-3.5">
                <span className="font-display flex size-9 shrink-0 items-center justify-center rounded-full bg-forest text-lg text-white" aria-hidden>
                  {n}
                </span>
                <div>
                  <h3 className="font-medium">{title}</h3>
                  <p className="max-w-[44ch] text-[0.9375rem] text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <nav aria-label="Tablas de medidas" className="mt-12 flex gap-2.5">
        {GROUPS.map((g) => (
          <a key={g.id} href={`#${g.id}`} className="inline-flex h-12 items-center rounded-md border border-forest px-6 font-medium text-forest transition-colors duration-200 hover:bg-sage-soft">
            {g.title}
          </a>
        ))}
      </nav>

      {GROUPS.map((g) => (
        <section key={g.id} id={g.id} aria-labelledby={`${g.id}-t`} className="mt-12 scroll-mt-36">
          <h2 id={`${g.id}-t`} className="font-display mb-5 text-[1.75rem] md:text-4xl">
            {g.title}
          </h2>
          <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
            {SIZE_GUIDE_TEMPLATES.filter((t) => t.page?.audience === g.audience).map((t) => (
              <article key={t.id} className="min-w-0 rounded-xl border border-line bg-white p-4 md:p-6">
                <h3 className="font-display text-xl">{t.page!.title}</h3>
                <p className="mb-4 text-sm text-muted">{t.page!.hint}</p>
                {/* La nota es la misma en todas: va una sola vez al final. */}
                <SizeGuideTable guide={{ ...t.guide, note: null }} />
              </article>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-8 max-w-[65ch] text-muted">
        Son medidas de referencia reunidas de guías de tallas publicadas; cada prenda puede variar unos centímetros. Si quedas entre dos tallas, elige la mayor
        o escríbenos y te ayudamos. Cuando un producto tiene su propia guía, esa es la que cuenta.
      </p>
    </div>
  );
}
