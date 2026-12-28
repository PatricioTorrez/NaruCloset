import { Sprig, Star } from '@/components/brand/decor';
import { SpotIllustration } from '@/components/brand/illustrations';

/** Franja sobre el pie: cómo se compra aquí. Solo describe lo que la tienda hace de verdad (sin carrito ni pagos). */
export function BenefitsStrip({ whatsappHref }: { whatsappHref: string | null }) {
  const items = [
    { spot: 'delivery', title: 'Entrega acordada contigo', text: 'Coordinamos por mensaje dónde y cuándo recibes tus prendas.' },
    { spot: 'advice', title: 'Atención personal', text: 'Te ayudamos con tallas, colores y disponibilidad.' },
    whatsappHref
      ? { spot: 'message' as const, title: 'Pide por WhatsApp', text: 'Guarda lo que te gusta y envíalo en un solo mensaje.' }
      : { spot: 'message' as const, title: 'Pide por mensaje', text: 'Guarda lo que te gusta y escríbenos para apartarlo.' },
  ] as const;
  return (
    <section aria-label="Cómo comprar" className="relative isolate overflow-hidden bg-sage text-forest-deep">
      <Sprig className="absolute -z-10 text-forest/30 max-xl:-top-7 max-xl:right-10 max-xl:h-20 max-xl:rotate-[200deg] xl:-top-6 xl:-left-3 xl:h-56 xl:rotate-[24deg]" />
      <Sprig className="absolute -right-2 -bottom-10 -z-10 hidden h-52 -rotate-[20deg] text-forest/30 xl:block" />
      <Star className="absolute top-6 right-[4%] size-4 text-canvas/80 xl:right-[6%]" />
      <Star className="absolute size-3 text-canvas/80 max-xl:right-[5%] max-xl:bottom-3 xl:bottom-8 xl:left-[7%]" />
      <ul className="container-page grid gap-6 pt-9 pb-7 md:grid-cols-3 md:gap-10 md:pt-12 md:pb-8">
        {items.map(({ spot, title, text }) => (
          <li key={title} className="flex items-center gap-4 lg:gap-5">
            <SpotIllustration name={spot} className="size-24 md:size-20 lg:size-28" />
            <div>
              <h2 className="font-display text-xl leading-tight">
                {spot === 'message' && whatsappHref ? (
                  <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="underline decoration-forest-deep/50 underline-offset-4 hover:decoration-forest-deep">
                    {title}
                  </a>
                ) : (
                  title
                )}
              </h2>
              <p className="mt-1 max-w-[34ch] text-[0.9375rem] leading-snug">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
