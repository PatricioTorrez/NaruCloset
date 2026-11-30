import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const alt = 'Naru Closet — Tu estilo, a tu manera.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Imagen para compartir en redes: logotipo completo de la marca sobre blanco. */
export default async function OpengraphImage() {
  const logo = await readFile(join(process.cwd(), 'public/images/naru-completo-transparente.png'));
  const src = `data:image/png;base64,${logo.toString('base64')}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#ffffff',
        }}
      >
        {/* El PNG es 3840×2880 con margen; a 840 px de ancho el dibujo ocupa ~2/3 de la imagen. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={840} height={630} alt="" style={{ objectFit: 'contain' }} />
      </div>
    ),
    size,
  );
}
