import { describe, expect, it } from 'vitest';
import { contactChannels, displayPhone } from '@/lib/contact';

const base = { store_name: 'Naru Closet', whatsapp_enabled: false, whatsapp_number: null, instagram_handle: null, messenger_username: null };

describe('contactChannels', () => {
  it('sin datos no hay botones', () => expect(contactChannels(base)).toEqual([]));
  it('WhatsApp apagado no aparece aunque tenga número', () => {
    expect(contactChannels({ ...base, whatsapp_number: '+527221234567' })).toEqual([]);
  });
  it('arma los tres enlaces en orden', () => {
    const c = contactChannels({ ...base, whatsapp_enabled: true, whatsapp_number: '+527221234567', instagram_handle: 'naru.closet', messenger_username: 'naru.closet' });
    expect(c.map((x) => x.href)).toEqual([
      'https://wa.me/527221234567?text=Hola%20Naru%20Closet%2C%20quiero%20hacer%20un%20pedido.',
      'https://instagram.com/naru.closet',
      'https://m.me/naru.closet',
    ]);
  });
});

it('displayPhone agrupa números de México', () => {
  expect(displayPhone('+527221234567')).toBe('722 123 4567');
  expect(displayPhone('+15551234567')).toBe('+15551234567');
});
