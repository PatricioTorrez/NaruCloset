#!/usr/bin/env node
/**
 * Genera la llave del enlace secreto del panel (D-046). No la guarda ni la envía a ningún lado.
 *   npm run access-key
 */
import { randomBytes } from 'node:crypto';

const key = randomBytes(24).toString('base64url');
const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://naru-closet.vercel.app').replace(/\/$/, '');
console.log(`
1. En Vercel: Settings → Environment Variables → agregue en Production y vuelva a desplegar:

   ADMIN_ACCESS_KEY=${key}

2. Guarde este enlace en favoritos y no lo comparta. Ábralo una vez en cada dispositivo:

   ${site}/admin/login?llave=${key}

Quien entre a /admin sin haber usado el enlace verá «Esta página no existe».
Si el enlace se filtra, genere otra llave y reemplácela en Vercel.
`);
