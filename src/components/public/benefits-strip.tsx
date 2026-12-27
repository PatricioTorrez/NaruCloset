import { HeartHandshake, MapPin, MessageCircle } from 'lucide-react';

/** Franja sobre el pie: cómo se compra aquí. Solo describe lo que la tienda hace de verdad (sin carrito ni pagos). */
export function BenefitsStrip({ whatsapp }: { whatsapp: boolean }) {
  const items = [
    { Icon: MapPin, title: 'Entrega acordada contigo', text: 'Coordinamos por mensaje dónde y cuándo recibes tus prendas.' },
    { Icon: HeartHandshake, title: 'Atención personal', text: 'Te ayudamos con tallas, colores y disponibilidad.' },
    whatsapp
      ? { Icon: MessageCircle, title: 'Pide por WhatsApp', text: 'Guarda lo que te gusta y envíalo en un solo mensaje.' }
      : { Icon: MessageCircle, title: 'Pide por mensaje', text: 'Guarda lo que te gusta y escríbenos para apartarlo.' },
  ];
  return (
    <section aria-label="Cómo comprar" className="bg-sage">
      <ul className="container-page grid gap-6 pt-9 pb-7 md:grid-cols-3 md:gap-10 md:pt-12 md:pb-8">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="flex items-start gap-4">
            <Icon className="mt-0.5 size-7 shrink-0" strokeWidth={1.4} aria-hidden />
            <div>
              <h2 className="font-display text-xl leading-tight">{title}</h2>
              <p className="mt-1 max-w-[34ch] text-[0.9375rem] leading-snug">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
