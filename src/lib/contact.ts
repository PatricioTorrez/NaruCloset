import { whatsappLink } from '@/lib/format';

export type ChannelKey = 'whatsapp' | 'instagram' | 'messenger';
export type ContactChannel = { key: ChannelKey; label: string; value: string; href: string };

type ContactSettings = {
  store_name: string;
  whatsapp_enabled: boolean;
  whatsapp_number: string | null;
  instagram_handle: string | null;
  messenger_username: string | null;
};

/** «+527221234567» → «722 123 4567». Otros formatos se muestran tal cual. */
export function displayPhone(number: string): string {
  const m = /^\+52(\d{3})(\d{3})(\d{4})$/.exec(number);
  return m ? `${m[1]} ${m[2]} ${m[3]}` : number;
}

/** Canales para escribirle a la tienda. Solo aparecen los que ya tienen dato en Configuración. */
export function contactChannels(s: ContactSettings): ContactChannel[] {
  const channels: ContactChannel[] = [];
  if (s.whatsapp_enabled && s.whatsapp_number) {
    channels.push({
      key: 'whatsapp',
      label: 'WhatsApp',
      value: displayPhone(s.whatsapp_number),
      href: whatsappLink(s.whatsapp_number, `Hola ${s.store_name}, quiero hacer un pedido.`),
    });
  }
  if (s.instagram_handle) {
    channels.push({ key: 'instagram', label: 'Instagram', value: `@${s.instagram_handle}`, href: `https://instagram.com/${s.instagram_handle}` });
  }
  if (s.messenger_username) {
    channels.push({ key: 'messenger', label: 'Messenger', value: s.messenger_username, href: `https://m.me/${s.messenger_username}` });
  }
  return channels;
}
