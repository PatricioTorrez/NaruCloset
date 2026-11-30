import type { Metadata } from 'next';
import { MyList } from '@/components/public/my-list';
import { getSettings } from '@/lib/queries/catalog';

export const metadata: Metadata = {
  title: 'Mi lista',
  description: 'Las prendas que guardaste, listas para pedir en un solo mensaje.',
  robots: { index: false },
};

export default async function Page() {
  const settings = await getSettings();
  const whatsapp = settings.whatsapp_enabled && settings.whatsapp_number ? settings.whatsapp_number : null;
  return (
    <div className="container-page pt-10 pb-16 md:pt-14">
      <h1 className="font-display mb-8 text-[clamp(2.5rem,6vw,4rem)] leading-none lowercase">Mi lista</h1>
      <MyList whatsapp={whatsapp} storeName={settings.store_name} />
    </div>
  );
}
