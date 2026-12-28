import { Suspense } from 'react';
import { SiteHeader, SiteHeaderStatic } from '@/components/public/site-header';
import { SiteFooter } from '@/components/public/site-footer';
import { MobileTabBar } from '@/components/public/mobile-tab-bar';
import { ListSheet } from '@/components/public/list-sheet';
import { Toaster } from '@/components/public/toaster';
import { ContactDock } from '@/components/public/contact-dock';
import { contactChannels } from '@/lib/contact';
import { getSettings } from '@/lib/queries/catalog';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const whatsapp = settings.whatsapp_enabled && settings.whatsapp_number ? settings.whatsapp_number : null;

  return (
    <>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <Suspense fallback={<SiteHeaderStatic storeName={settings.store_name} />}>
        <SiteHeader storeName={settings.store_name} />
      </Suspense>
      <main id="contenido">{children}</main>
      {/* Espacio para la barra inferior del teléfono (pestañas 3.5rem; barra de producto 4.5rem + borde; 5rem deja margen). */}
      <div className="bg-forest pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0 [&>div]:bg-canvas [&>div]:pt-20 md:[&>div]:pt-28">
        <SiteFooter settings={settings} />
      </div>
      <Suspense>
        <MobileTabBar />
        <ContactDock channels={contactChannels(settings)} />
      </Suspense>
      <ListSheet whatsapp={whatsapp} storeName={settings.store_name} />
      <Toaster />
    </>
  );
}
