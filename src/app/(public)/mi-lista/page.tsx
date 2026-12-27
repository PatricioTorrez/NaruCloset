import type { Metadata } from 'next';
import { MyList } from '@/components/public/my-list';
import { getSettings } from '@/lib/queries/catalog';
import { PageHeading } from '@/components/public/page-heading';

export const metadata: Metadata = {
  title: 'Mi lista',
  description: 'Las prendas que guardaste, listas para pedir en un solo mensaje.',
  robots: { index: false },
};

export default async function Page() {
  const settings = await getSettings();
  const whatsapp = settings.whatsapp_enabled && settings.whatsapp_number ? settings.whatsapp_number : null;
  return (
    <div className="container-page pt-4 md:pt-8">
      <PageHeading title="Mi lista" intro="Las prendas que guardaste. Elige talla y pídelas juntas en un solo mensaje." />
      <MyList whatsapp={whatsapp} storeName={settings.store_name} />
    </div>
  );
}
