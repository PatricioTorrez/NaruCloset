'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Field, FormMessage, Input, Select } from '@/components/ui/form';
import { sizeGuideSchema, UNIT_LABEL, type SizeGuide } from '@/lib/size-guide';
import { SIZE_GUIDE_TEMPLATES } from '@/lib/size-guide-templates';
import type { ActionResult } from '@/lib/errors';
import { cn } from '@/lib/cn';

type SizeOption = { id: string; name: string };
type Row = { key: number; label: string; values: Record<string, string> };

let nextKey = 0;
const toRows = (g: SizeGuide | null): Row[] =>
  g
    ? g.rows.map((r) => ({
        key: nextKey++,
        label: r.label,
        values: Object.fromEntries(g.sizes.map((s, i) => [s, r.values[i] === null ? '' : String(r.values[i])])),
      }))
    : [{ key: nextKey++, label: '', values: {} }];

/**
 * Editor de una guía de tallas: unidad, tallas incluidas, medidas por talla y nota.
 * Las celdas vacías se guardan como "sin dato". Valida con el mismo esquema que el servidor.
 */
export function SizeGuideEditor({
  initial,
  sizes,
  onSave,
  onRemove,
  saveLabel = 'Guardar guía',
}: {
  initial: SizeGuide | null;
  sizes: SizeOption[];
  onSave: (guide: SizeGuide) => Promise<ActionResult>;
  /** Si se da, muestra «Quitar guía». */
  onRemove?: () => Promise<ActionResult>;
  saveLabel?: string;
}) {
  // Tallas del catálogo + las de la guía o plantilla que no estén en él (para no perder datos).
  const [extraSizes, setExtraSizes] = useState<string[]>(() => (initial?.sizes ?? []).filter((n) => !sizes.some((s) => s.name === n)));
  const allSizes = [...sizes.map((s) => s.name), ...extraSizes];
  const [unit, setUnit] = useState<SizeGuide['unit']>(initial?.unit ?? 'cm');
  const [selected, setSelected] = useState<string[]>(initial?.sizes ?? []);
  const [rows, setRows] = useState<Row[]>(() => toRows(initial));
  const [note, setNote] = useState(initial?.note ?? '');
  const [message, setMessage] = useState<{ tone: 'error' | 'success'; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  const ordered = allSizes.filter((n) => selected.includes(n));

  const toggleSize = (name: string) => {
    setSelected((s) => (s.includes(name) ? s.filter((x) => x !== name) : [...s, name]));
    setMessage(null);
  };
  const updateRow = (key: number, patch: Partial<Row>) => {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
    setMessage(null);
  };

  function applyTemplate(id: string) {
    const t = SIZE_GUIDE_TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setUnit(t.guide.unit);
    setExtraSizes((prev) => [...prev, ...t.guide.sizes.filter((n) => !sizes.some((s) => s.name === n) && !prev.includes(n))]);
    setSelected(t.guide.sizes);
    setRows(toRows(t.guide));
    setNote(t.guide.note ?? '');
    setMessage({ tone: 'success', text: `Plantilla «${t.label}» aplicada. Revisa las medidas y guarda.` });
  }

  async function run(action: () => Promise<ActionResult>) {
    setPending(true);
    const result = await action();
    setPending(false);
    setMessage(result.ok ? { tone: 'success', text: result.message ?? 'Guardado.' } : { tone: 'error', text: result.error });
  }

  function save() {
    const draft = {
      unit,
      sizes: ordered,
      rows: rows.map((r) => ({
        label: r.label,
        values: ordered.map((s) => {
          const raw = (r.values[s] ?? '').trim().replace(',', '.');
          return raw === '' ? null : Number(raw);
        }),
      })),
      note,
    };
    const parsed = sizeGuideSchema.safeParse(draft);
    if (!parsed.success) {
      setMessage({ tone: 'error', text: parsed.error.issues[0]?.message ?? 'Revise la guía.' });
      return;
    }
    void run(() => onSave(parsed.data));
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Usar plantilla" htmlFor="sg-template" optional hint="Reemplaza la tabla de abajo; no se guarda hasta que presiones Guardar.">
          <Select id="sg-template" value="" onChange={(e) => applyTemplate(e.target.value)}>
            <option value="">Elegir plantilla…</option>
            {SIZE_GUIDE_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Unidad" htmlFor="sg-unit">
          <Select id="sg-unit" value={unit} onChange={(e) => setUnit(e.target.value as SizeGuide['unit'])}>
            <option value="cm">{UNIT_LABEL.cm}</option>
            <option value="mm">{UNIT_LABEL.mm}</option>
            <option value="in">{UNIT_LABEL.in}</option>
          </Select>
        </Field>
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Tallas incluidas</legend>
        <div className="flex flex-wrap gap-2">
          {allSizes.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={selected.includes(name)}
              onClick={() => toggleSize(name)}
              className={cn(
                'inline-flex h-10 min-w-11 items-center justify-center rounded-md border px-3 text-sm transition-colors duration-150',
                selected.includes(name) ? 'border-forest bg-forest text-white' : 'border-line hover:border-stone',
              )}
            >
              {name}
            </button>
          ))}
        </div>
      </fieldset>

      {ordered.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-1 text-sm">
            <thead>
              <tr>
                <th className="text-left font-medium">Medida</th>
                {ordered.map((s) => (
                  <th key={s} className="min-w-16 text-center font-medium">
                    {s}
                  </th>
                ))}
                <th className="w-10" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.key}>
                  <td className="min-w-32">
                    <Input
                      aria-label={`Nombre de la medida ${i + 1}`}
                      placeholder="Busto, largo…"
                      value={r.label}
                      maxLength={30}
                      onChange={(e) => updateRow(r.key, { label: e.target.value })}
                    />
                  </td>
                  {ordered.map((s) => (
                    <td key={s}>
                      <Input
                        aria-label={`${r.label || 'Medida'} en talla ${s}`}
                        inputMode="decimal"
                        className="text-center tabular-nums"
                        value={r.values[s] ?? ''}
                        onChange={(e) => updateRow(r.key, { values: { ...r.values, [s]: e.target.value } })}
                      />
                    </td>
                  ))}
                  <td>
                    <button
                      type="button"
                      onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : rs))}
                      disabled={rows.length === 1}
                      aria-label={`Quitar la medida ${r.label || i + 1}`}
                      className="inline-flex size-11 items-center justify-center rounded-md text-muted hover:bg-subtle disabled:opacity-30"
                    >
                      <X className="size-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            size="sm"
            variant="ghost"
            className="mt-2"
            disabled={rows.length >= 12}
            onClick={() => setRows((rs) => [...rs, { key: nextKey++, label: '', values: {} }])}
          >
            <Plus className="size-4" aria-hidden /> Agregar medida
          </Button>
        </div>
      )}

      <Field label="Nota" htmlFor="sg-note" optional hint="Por ejemplo: «Medidas de la prenda en plano».">
        <Input id="sg-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)} />
      </Field>

      {message && <FormMessage tone={message.tone}>{message.text}</FormMessage>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={save} disabled={pending} className="flex-1">
          {pending ? 'Guardando…' : saveLabel}
        </Button>
        {onRemove && (
          <Button variant="ghost" disabled={pending} onClick={() => void run(onRemove)}>
            Quitar guía
          </Button>
        )}
      </div>
    </div>
  );
}
