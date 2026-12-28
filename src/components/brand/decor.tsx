import type { CSSProperties } from 'react';
import { cn } from '@/lib/cn';

/**
 * Detalles gráficos de la identidad (D-042): estrella, rama, gato y curvas. Son decoración, no el logotipo:
 * el gato de aquí es una silueta aparte y nunca sustituye al de `logo.tsx`. Usar uno o dos por bloque.
 * El color se toma de `currentColor`.
 */
type DecorProps = { className?: string; style?: CSSProperties };

/* Trazos sueltos, para reutilizarlos dentro de otras ilustraciones (illustrations.tsx). */
export function StarShape() {
  return <path d="M12 0C12.7 7.6 16.4 11.3 24 12 16.4 12.7 12.7 16.4 12 24 11.3 16.4 7.6 12.7 0 12 7.6 11.3 11.3 7.6 12 0Z" />;
}

/** Estrella de cuatro puntas (dorada por defecto). */
export function Star({ className, style }: DecorProps) {
  return (
    <svg viewBox="0 0 24 24" className={cn('size-4 text-gold', className)} style={style} fill="currentColor" aria-hidden>
      <StarShape />
    </svg>
  );
}

const LEAVES = [
  [40.5, 30, 1, 0.72],
  [41, 48, -1, 0.82],
  [41, 66, 1, 0.92],
  [40.5, 84, -1, 1],
  [40, 102, 1, 1],
  [39.5, 120, -1, 0.9],
] as const;

export function SprigShape() {
  return (
    <>
      <path className="fill-none" d="M39 158C38 118 43 70 40 24" />
      <path d="M40 24C34 17 35 9 40 3 45 9 46 17 40 24Z" />
      {LEAVES.map(([x, y, side, scale]) => (
        <g key={y} transform={`translate(${x} ${y}) scale(${side * scale} ${scale})`}>
          <path d="M0 0C4 -13 17 -21 32 -20 31 -7 17 2 0 0Z" />
          <path d="M0 0C9 -5 17 -10 24 -15" />
        </g>
      ))}
    </>
  );
}

/** Rama de línea fina con hojas alternas. */
export function Sprig({ className, style }: DecorProps) {
  return (
    <svg viewBox="0 0 80 160" className={cn('h-32 w-auto', className)} style={style} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <SprigShape />
    </svg>
  );
}

export function CatShape() {
  return (
    <>
      <path d="M46 60C35 52 33 38 38 28 37 20 37 13 39 7 45 10 50 14 54 19 59 17.500 65 17.500 70 19 74 14 79 10 85 7 87 13 87 20 86 28 91 38 89 52 78 60 92 74 99 96 97 120 96 135 90 143 78 143H46C34 143 28 135 27 120 25 96 32 74 46 60Z" />
      <path className="fill-none" d="M94 134C110 139 123 129 120 113 118 101 105 101 106 111" />
    </>
  );
}

/** Gato sentado de espaldas, de línea continua. */
export function CatLine({ className, style }: DecorProps) {
  return (
    <svg viewBox="0 0 130 150" className={cn('h-32 w-auto', className)} style={style} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <CatShape />
    </svg>
  );
}

/** Borde ondulado entre dos secciones; pinta con `currentColor` la superficie de abajo. */
export function Wave({ className, style }: DecorProps) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={cn('block h-10 w-full md:h-20', className)} style={style} fill="currentColor" aria-hidden>
      <path d="M0 58C180 8 360 0 560 28 800 62 940 84 1140 60 1270 44 1370 22 1440 26V91H0Z" />
    </svg>
  );
}
