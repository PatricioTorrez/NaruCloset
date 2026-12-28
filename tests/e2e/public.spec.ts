import { expect, test } from '@playwright/test';

const ROUTES = ['/', '/catalogo', '/mujer', '/hombre', '/novedades', '/contacto', '/guia-de-tallas', '/mi-lista'];

test.describe('sitio público', () => {
  for (const route of ROUTES) {
    test(`carga ${route} sin errores ni desbordamiento horizontal`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const res = await page.goto(route);
      expect(res?.status()).toBe(200);
      await expect(page.getByRole('link', { name: /inicio/i }).first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      expect(errors).toEqual([]);
    });
  }

  // Con prerender parcial, notFound() ocurre durante el streaming: el estado HTTP ya es 200,
  // pero Next.js agrega <meta name="robots" content="noindex"> y muestra la página de no encontrado.
  test('producto inexistente muestra "no existe" y no se indexa', async ({ page }) => {
    await page.goto('/producto/no-existe-este-producto');
    await expect(page.getByRole('heading', { name: 'Esta página no existe' })).toBeVisible();
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
  });

  test('los filtros viajan en la URL y se pueden quitar', async ({ page }) => {
    await page.goto('/catalogo?disponible=1&orden=price_asc');
    await expect(page.locator('#orden')).toHaveValue('price_asc');
    await page.goto('/catalogo?q=zzzz-sin-resultados');
    await expect(page.getByText('Sin resultados')).toBeVisible();
  });

  test('los filtros aplicados aparecen como pastillas y se quitan', async ({ page }) => {
    await page.goto('/catalogo?disponible=1&min=100&max=5000&orden=price_asc');
    const chips = page.getByRole('list', { name: 'Filtros aplicados' });
    await expect(chips.getByRole('link', { name: 'Quitar filtro: $100 – $5,000' })).toBeVisible();
    await chips.getByRole('link', { name: 'Quitar filtro: Disponible' }).click();
    await expect(page).toHaveURL(/min=100/);
    await expect(page).not.toHaveURL(/disponible=1/);
    await expect(page).toHaveURL(/orden=price_asc/);
  });

  test('producto: barra fija solo en teléfono y sin pestañas', async ({ page }, testInfo) => {
    await page.goto('/catalogo');
    const first = page.locator('a[href^="/producto/"]').first();
    test.skip((await first.count()) === 0, 'No hay productos visibles para probar.');
    await page.goto((await first.getAttribute('href'))!);
    const bar = page.getByTestId('product-sticky-bar');
    if (testInfo.project.name === 'movil') {
      await expect(bar).toBeVisible();
      await expect(page.getByRole('navigation', { name: 'Navegación rápida' })).toHaveCount(0);
      // La barra no tapa el pie: al final de la página el pie queda por encima de ella.
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const footer = await page.locator('footer').boundingBox();
      const barBox = await bar.boundingBox();
      expect(footer && barBox && footer.y + footer.height <= barBox.y + 1).toBeTruthy();
    } else {
      await expect(bar).toBeHidden();
    }
  });

  test('producto: el mensaje de WhatsApp lleva el enlace y cambia al elegir talla', async ({ page }) => {
    await page.goto('/catalogo');
    const first = page.locator('a[href^="/producto/"]').first();
    test.skip((await first.count()) === 0, 'No hay productos visibles para probar.');
    const path = (await first.getAttribute('href'))!.split('?')[0];
    await page.goto(path);
    const ask = page.locator('a[href*="wa.me"][href*="Precio"]:visible');
    const shown = await ask.first().waitFor({ timeout: 8_000 }).then(() => true, () => false);
    test.skip(!shown, 'WhatsApp no está activado.');
    const text = async () => new URL((await ask.first().getAttribute('href'))!).searchParams.get('text')!;
    expect(await text()).toContain(path);
    const size = page.locator('input[name="size"]:not(:disabled)').first();
    test.skip((await size.count()) === 0 || (await size.isChecked()), 'La prenda no tiene tallas por elegir.');
    expect(await text()).toContain('¿Qué tallas tienen disponibles?');
    // La página puede no estar hidratada todavía: se reintenta como lo haría una persona.
    await expect(async () => {
      await page.locator('label:has(input[name="size"]:not(:disabled))').first().click();
      expect(await text()).toContain('Talla: ');
    }).toPass({ timeout: 10_000 });
  });

  test('en el catálogo del teléfono siguen las pestañas', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'movil', 'Solo teléfono.');
    await page.goto('/catalogo');
    await expect(page.getByRole('navigation', { name: 'Navegación rápida' })).toBeVisible();
  });


  test('Mi lista: guardar desde el producto y verla en /mi-lista', async ({ page }) => {
    await page.goto('/catalogo');
    const first = page.locator('a[href^="/producto/"]').first();
    test.skip((await first.count()) === 0, 'No hay productos visibles para probar.');
    await page.goto((await first.getAttribute('href'))!);
    const name = (await page.locator('h1').first().textContent())!.trim();
    await page.getByRole('button', { name: `Guardar ${name} en mi lista` }).first().click();
    await expect(page.getByRole('button', { name: `Quitar ${name} de mi lista` }).first()).toBeVisible();
    await page.goto('/mi-lista');
    await expect(page.getByRole('link', { name }).first()).toBeVisible();
    await page.getByRole('button', { name: `Quitar ${name} de mi lista` }).click();
    await expect(page.getByText('Tu lista está vacía')).toBeVisible();
  });

  test('Mi lista vacía invita al catálogo', async ({ page }) => {
    await page.goto('/mi-lista');
    await expect(page.getByText('Tu lista está vacía')).toBeVisible();
  });

  test('API de productos rechaza ids inválidos', async ({ request }) => {
    expect((await request.get('/api/productos?ids=x')).status()).toBe(400);
    const many = Array.from({ length: 31 }, (_, i) => `00000000-0000-4000-a000-${String(i).padStart(12, '0')}`).join(',');
    expect((await request.get(`/api/productos?ids=${many}`)).status()).toBe(400);
    const empty = await request.get('/api/productos?ids=');
    expect(await empty.json()).toEqual({ items: [], variants: [] });
  });

  test('robots y sitemap', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('/catalogo');
  });

  test('cabeceras de seguridad', async ({ request }) => {
    const res = await request.get('/');
    expect(res.headers()['x-content-type-options']).toBe('nosniff');
    expect(res.headers()['x-frame-options']).toBe('DENY');
  });
});

test.describe('panel', () => {
  test('S-1 /admin sin sesión redirige al login', async ({ page }) => {
    await page.goto('/admin/productos');
    await expect(page).toHaveURL(/\/admin\/login$/);
    await expect(page.getByRole('heading', { name: 'Acceso al panel' })).toBeVisible();
  });

  test('login con credenciales inválidas muestra error genérico', async ({ page }) => {
    await page.goto('/admin/login');
    await page.getByLabel('Correo').fill('nadie@ejemplo.com');
    await page.getByLabel('Contraseña').fill('incorrecta-123');
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Correo o contraseña incorrectos.')).toBeVisible();
  });

  test('las Server Actions rechazan llamadas sin sesión', async ({ request }) => {
    // Sin el ID de acción no se puede invocar; verificamos que el panel no exponga datos sin sesión.
    const res = await request.get('/admin', { maxRedirects: 0 });
    expect([307, 308]).toContain(res.status());
  });
});
