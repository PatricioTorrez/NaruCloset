import { UNIT_LABEL, type SizeGuide } from '@/lib/size-guide';
import { cn } from '@/lib/cn';

const fmt = new Intl.NumberFormat('es-MX', { maximumFractionDigits: 1 });

/** Tabla de medidas de solo lectura. `highlight` resalta la columna de una talla. */
export function SizeGuideTable({ guide, highlight = null }: { guide: SizeGuide; highlight?: string | null }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full border-collapse text-sm">
          <caption className="mb-2 text-left text-muted">Medidas en {UNIT_LABEL[guide.unit]}</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="py-2 pr-2 text-left font-medium sm:pr-4">
                Talla
              </th>
              {guide.sizes.map((s) => (
                <th
                  key={s}
                  scope="col"
                  className={cn('min-w-10 px-1 py-2 text-center sm:min-w-14 sm:px-2 font-medium', s === highlight && 'rounded-t-md bg-subtle/60')}
                  aria-current={s === highlight ? 'true' : undefined}
                >
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {guide.rows.map((r) => (
              <tr key={r.label} className="border-b border-line last:border-0">
                <th scope="row" className="py-2.5 pr-2 text-left font-normal sm:pr-4 text-muted">
                  {r.label}
                </th>
                {r.values.map((v, i) => (
                  <td
                    key={guide.sizes[i]}
                    className={cn('px-1 py-2.5 text-center tabular-nums sm:px-2', guide.sizes[i] === highlight && 'bg-subtle/60')}
                  >
                    {v === null ? <span aria-label="Sin dato">—</span> : fmt.format(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {guide.note && <p className="text-sm text-muted">{guide.note}</p>}
    </div>
  );
}
