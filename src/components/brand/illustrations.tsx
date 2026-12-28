import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { CatShape, SprigShape, StarShape } from './decor';

/**
 * Ilustraciones de la identidad: formas planas con contorno bosque y los colores de la paleta.
 * Son decoración (aria-hidden): no representan prendas reales ni sustituyen al logotipo.
 */
const LINE = { fill: 'none', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

/** Prenda colgada de la barra: el gancho queda en (x, 72). */
function Hung({ x, children }: { x: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} 72)`}>
      <path d="M-6 -2A6 6 0 1 1 3 4C0 6 0 9 0 16M-30 32 0 16 30 32" />
      {children}
    </g>
  );
}

/** El clóset de la casa: perchero con prendas, espejo, planta y el gato sobre la ropa doblada. */
export function ClosetScene({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 720 372" className={cn('h-auto w-full stroke-forest', className)} {...LINE} aria-hidden>
      <path className="fill-sage-soft stroke-none" d="M214 330C176 214 214 74 330 34 450 -6 590 30 640 130 676 204 668 280 650 330Z" />
      <ellipse className="fill-sage stroke-none" cx="366" cy="336" rx="344" ry="30" />
      <ellipse className="stroke-canvas/70" cx="366" cy="336" rx="326" ry="22" strokeDasharray="5 8" strokeWidth={1.5} />

      {/* Espejo */}
      <path className="fill-canvas stroke-gold" strokeWidth={5} d="M596 334V176A49 49 0 0 1 694 176V334Z" />
      <path className="stroke-sage" d="M618 226 662 170M618 256 676 182M640 300 670 262" />

      {/* Perchero */}
      <path strokeWidth={4} d="M254 72V330M560 72V330M240 72H574M236 332H272M542 332H578" />
      <circle className="fill-gold" cx="240" cy="72" r="5" />
      <circle className="fill-gold" cx="574" cy="72" r="5" />

      <Hung x={302}>
        <path className="fill-canvas" d="M-13 26C-8 37 8 37 13 26L32 33 47 64 33 72 28 63V136C10 141 -10 141 -28 136V63L-33 72-47 64-32 33Z" />
        <path className="stroke-sage" strokeWidth={3} d="M-26 74H26M-26 88H26M-26 102H26M-26 116H26" />
      </Hung>
      <Hung x={360}>
        <path className="fill-terra" d="M-14 26C-8 37 8 37 14 26L25 32 21 62C19 74 19 82 23 92L43 192C20 202 -20 202 -43 192L-23 92C-19 82 -19 74 -21 62L-25 32Z" />
        <path d="M-22 90C-8 95 8 95 22 90M-10 112-18 180M4 112 6 184M15 110 28 172" strokeWidth={1.5} />
      </Hung>
      <Hung x={428}>
        <path className="fill-forest" d="M-12 26 0 46 12 26 32 33C40 42 45 90 47 138L33 141 28 82V150H-28V82L-33 141-47 138C-45 90 -40 42 -32 33Z" />
        <path className="stroke-pistachio" strokeWidth={1.5} d="M-12 26-17 48 0 70 17 48 12 26M0 70V150M-22 112H-9M9 112H22M-28 82-27 62M28 82 27 62" />
        <path className="fill-gold stroke-none" d="M5 86a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0M5 128a2.500 2.500 0 1 0 5 0 2.500 2.500 0 1 0-5 0" />
      </Hung>
      <Hung x={506}>
        <path className="fill-gold-soft" d="M-24 34H24L45 142C20 152 -20 152 -45 142Z" />
        <path d="M-26 46H26" />
        <path strokeWidth={1.5} d="M-14 48-24 144M-4 48-8 148M6 48 10 148M16 48 28 144" />
      </Hung>

      {/* Bajo el perchero: bolsa y zapatos */}
      <path d="M286 280C286 256 314 256 314 280" />
      <path className="fill-pistachio" d="M270 278H330L334 334H266Z" />
      <g className="fill-gold stroke-none" transform="translate(288 294) scale(1)">
        <StarShape />
      </g>
      <g className="fill-terra-soft">
        <path d="M432 306C440 314 452 312 458 308 464 320 480 324 494 326 500 328 500 334 496 334H432C428 326 428 314 432 306Z" />
        <path d="M476 314C484 320 494 318 499 314 506 325 520 328 532 330 538 332 538 338 534 338H476C473 330 473 322 476 314Z" />
      </g>

      {/* Ropa doblada y gato */}
      <g>
        <rect className="fill-terra-soft" x="104" y="312" width="122" height="22" rx="9" />
        <rect className="fill-canvas" x="110" y="291" width="110" height="21" rx="9" />
        <rect className="fill-sage" x="106" y="270" width="116" height="21" rx="9" />
        <path strokeWidth={1.5} d="M196 323H226M190 301.500H220M194 280.500H222" />
      </g>
      <g className="fill-forest" transform="translate(98 127)">
        <CatShape />
        <path className="fill-none stroke-gold" strokeWidth={3.500} d="M48 59C56 65 69 65 77 59" />
      </g>

      {/* Planta */}
      <g className="fill-sage" strokeWidth={1.600}>
        <g transform="translate(34 128) rotate(-16 39 158)">
          <SprigShape />
        </g>
        <g transform="translate(22 122) rotate(14 39 158)">
          <SprigShape />
        </g>
      </g>
      <path className="fill-terra" d="M34 280H96L88 334H42Z" />
      <path className="fill-terra" d="M30 270H100V284H30Z" />

      <g className="fill-gold stroke-none">
        <g transform="translate(196 70) scale(1.300)">
          <StarShape />
        </g>
        <g transform="translate(652 74) scale(.9)">
          <StarShape />
        </g>
        <g transform="translate(118 86) scale(.6)">
          <StarShape />
        </g>
      </g>
    </svg>
  );
}

const SPOTS = {
  delivery: (
    <>
      <path d="M42 50C42 34 62 34 62 50" />
      <path className="fill-pistachio" d="M32 48H72L76 90H28Z" />
      <path className="fill-terra" d="M76 58C62 42 58 34 58 26A18 18 0 0 1 94 26C94 34 90 42 76 58Z" />
      <circle className="fill-canvas" cx="76" cy="26" r="6.500" />
    </>
  ),
  advice: (
    <>
      <path className="stroke-gold" strokeWidth={10} strokeLinecap="butt" d="M10 74C30 100 54 60 74 80 82 88 90 86 98 78" />
      <path strokeWidth={1.500} d="M20 80V86M32 81V87M44 75V81M56 71V77M68 73V79M80 82V88" />
      <path d="M54 22C50 8 66 2 74 10" />
      <path className="fill-canvas" d="M54 16 74 32V70H34V32Z" />
      <circle className="fill-gold" cx="54" cy="29" r="3.500" />
      <path className="fill-terra" d="M54 61C44 54 42 49 44 45 47 41 52 43 54 47 56 43 61 41 64 45 66 49 64 54 54 61Z" />
    </>
  ),
  message: (
    <>
      <rect className="fill-forest" x="22" y="18" width="42" height="74" rx="8" />
      <rect className="fill-canvas" x="27" y="26" width="32" height="56" rx="2" />
      <path className="stroke-sage" d="M33 62H51M33 71H45" />
      <path className="fill-pistachio" d="M46 14H86A8 8 0 0 1 94 22V46A8 8 0 0 1 86 54H62L50 64V54H46A8 8 0 0 1 38 46V22A8 8 0 0 1 46 14Z" />
      <path className="fill-terra" d="M66 45C55 37 53 32 55 28 58 23 64 25 66 30 68 25 74 23 77 28 79 32 77 37 66 45Z" />
    </>
  ),
} as const;

/** Dibujo pequeño sobre una mancha marfil: entrega, atención y mensaje. */
export function SpotIllustration({ name, className }: { name: keyof typeof SPOTS; className?: string }) {
  return (
    <svg viewBox="0 0 108 108" className={cn('shrink-0 stroke-forest', className)} {...LINE} aria-hidden>
      <path className="fill-canvas stroke-none" d="M8 62C0 32 22 4 56 4 90 4 110 30 105 60 100 90 76 106 48 104 26 102 14 86 8 62Z" />
      {SPOTS[name]}
    </svg>
  );
}

/** Maniquí de costura con las líneas de medida numeradas de la guía de tallas. */
export function MeasureFigure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 330" className={cn('h-auto stroke-forest', className)} {...LINE} role="img" aria-label="Maniquí con las líneas de busto, cintura y cadera, y el largo de entrepierna">
      <path className="fill-pistachio stroke-none" d="M36 268C-14 176 36 44 136 26 236 10 292 118 256 262Z" />
      <ellipse className="fill-sage stroke-none" cx="140" cy="306" rx="96" ry="13" />
      <path d="M140 232V300M140 300 104 308M140 300 176 308" strokeWidth={4} />
      <path className="fill-canvas" d="M124 40C126 54 118 60 98 66 84 72 82 84 86 102 90 120 100 134 102 150 102 170 84 188 82 212 81 226 84 236 88 242H192C196 236 199 226 198 212 196 188 178 170 178 150 180 134 190 120 194 102 198 84 196 72 182 66 162 60 154 54 156 40Z" />
      <ellipse className="fill-terra" cx="140" cy="39" rx="16.500" ry="6" />
      <path className="stroke-forest/40" d="M140 62V240" strokeWidth={1.500} strokeDasharray="4 5" />
      <g className="stroke-gold" strokeWidth={4}>
        <path d="M87 104C112 115 168 115 193 104" />
        <path d="M102 152C120 160 160 160 178 152" />
        <path d="M82 208C110 220 170 220 198 208" />
        <path d="M222 242V300M215 242H229M215 300H229" />
      </g>
      <g className="stroke-forest/60" strokeWidth={1.500}>
        <path d="M193 104H224M178 152H224M198 208H224" />
      </g>
      {[
        [238, 104, 1],
        [238, 152, 2],
        [238, 206, 3],
        [246, 271, 4],
      ].map(([x, y, n]) => (
        <g key={n}>
          <circle className="fill-forest stroke-none" cx={x} cy={y} r="13" />
          <text x={x} y={y + 5} textAnchor="middle" className="fill-canvas stroke-none text-[15px] font-medium">
            {n}
          </text>
        </g>
      ))}
      <g className="fill-gold stroke-none">
        <g transform="translate(34 58)">
          <StarShape />
        </g>
        <g transform="translate(214 32) scale(.7)">
          <StarShape />
        </g>
      </g>
    </svg>
  );
}
