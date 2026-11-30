import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

/** Ícono de pantalla de inicio (iPhone): la N con el gato sobre blanco. */
export default async function AppleIcon() {
  const mark = await readFile(join(process.cwd(), 'public/images/naru-n-transparente.png'));
  const src = `data:image/png;base64,${mark.toString('base64')}`;
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}>
        {/* El PNG cuadrado trae margen propio (el dibujo ocupa ~63 %): a 250 px llena el ícono sin cortarse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={250} height={250} alt="" />
      </div>
    ),
    size,
  );
}
