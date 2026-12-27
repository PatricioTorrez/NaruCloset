'use client';

import Form from 'next/form';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { cn } from '@/lib/cn';
import { activeFilterCount, catalogHref, priceRangeLabel } from '@/lib/catalog-params';
import type { CatalogQuery, CategoryOption, ColorOption, SizeOption } from '@/lib/queries/catalog';

type Props = {
  basePath: string;
  query: CatalogQuery;
  categories: CategoryOption[];
  colors: ColorOption[];
  sizes: SizeOption[];
  total: number;
};


export function CatalogFilters(props: Props) {
  const [open, setOpen] = useState(false);
  const count = activeFilterCount(props.query);

  return (
    <>
      {/* Barra superior: búsqueda + orden + filtros (móvil) */}
      <Toolbar {...props} onOpenFilters={() => setOpen(true)} filterCount={count} />

      {/* Barra lateral en escritorio */}
      <aside aria-label="Filtros" className="hidden lg:block">
        <FilterForm {...props} autoSubmit />
      </aside>

      <Dialog open={open} onClose={() => setOpen(false)} title="Filtrar" variant="sheet">
        <FilterForm {...props} onSubmitted={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function HiddenCarry({ query, except }: { query: CatalogQuery; except: Array<'q' | 'orden' | 'filters'> }) {
  return (
    <>
      {!except.includes('q') && query.search && <input type="hidden" name="q" value={query.search} />}
      {!except.includes('orden') && query.sort && query.sort !== 'new' && (
        <input type="hidden" name="orden" value={query.sort} />
      )}
      {!except.includes('filters') && (
        <>
          {query.category && <input type="hidden" name="categoria" value={query.category} />}
          {query.sizeIds?.map((id) => <input key={id} type="hidden" name="talla" value={id} />)}
          {query.colorIds?.map((id) => <input key={id} type="hidden" name="color" value={id} />)}
          {query.priceMin !== undefined && <input type="hidden" name="min" value={query.priceMin} />}
          {query.priceMax !== undefined && <input type="hidden" name="max" value={query.priceMax} />}
          {query.onlyAvailable && <input type="hidden" name="disponible" value="1" />}
        </>
      )}
    </>
  );
}

function Toolbar({
  basePath,
  query,
  total,
  onOpenFilters,
  filterCount,
}: Props & { onOpenFilters: () => void; filterCount: number }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:col-span-2 lg:flex-row lg:items-center lg:justify-between">
      <Form action={basePath} className="flex w-full gap-2 lg:max-w-md" role="search">
        <HiddenCarry query={query} except={['q']} />
        <label htmlFor="buscar" className="sr-only">
          Buscar por nombre
        </label>
        <input
          id="buscar"
          name="q"
          type="search"
          defaultValue={query.search}
          placeholder="Buscar por nombre"
          maxLength={80}
          className="h-11 w-full rounded-md border border-line bg-white px-3.5 placeholder:text-muted/70 focus:border-ink focus:outline-none"
        />
        <Button type="submit" variant="secondary" className="h-11 shrink-0">
          Buscar
        </Button>
      </Form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted" aria-live="polite">
          {total === 1 ? '1 producto' : `${total} productos`}
        </p>
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button variant="secondary" size="sm" className="h-11 lg:hidden" onClick={onOpenFilters}>
            <SlidersHorizontal className="size-4" />
            Filtros{filterCount > 0 && ` (${filterCount})`}
          </Button>
          <SortSelect basePath={basePath} query={query} />
        </div>
      </div>

      <QuickFilters basePath={basePath} query={query} onOpenFilters={onOpenFilters} />
    </div>
  );
}

/** Filtros rápidos en teléfono y tableta: Talla y Precio abren la hoja; Disponible se alterna con un toque. */
function QuickFilters({ basePath, query, onOpenFilters }: { basePath: string; query: CatalogQuery; onOpenFilters: () => void }) {
  const sizeCount = query.sizeIds?.length ?? 0;
  const price = priceRangeLabel(query);
  const pill = (active: boolean) =>
    cn(
      'inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md border px-4 text-sm transition-colors duration-150',
      active ? 'border-forest bg-forest text-white' : 'border-line bg-white text-ink',
    );
  return (
    <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] lg:hidden" aria-label="Filtros rápidos" role="group">
      <button type="button" className={pill(sizeCount > 0)} onClick={onOpenFilters}>
        {sizeCount > 0 ? `Talla (${sizeCount})` : 'Talla'}
        <ChevronDown className="size-4" aria-hidden />
      </button>
      <button type="button" className={pill(price !== null)} onClick={onOpenFilters}>
        {price ?? 'Precio'}
        <ChevronDown className="size-4" aria-hidden />
      </button>
      <Link
        href={catalogHref(basePath, { ...query, onlyAvailable: !query.onlyAvailable }, 1)}
        className={pill(Boolean(query.onlyAvailable))}
        aria-pressed={Boolean(query.onlyAvailable)}
        scroll={false}
      >
        {query.onlyAvailable && <Check className="size-4" aria-hidden />}
        Disponible
      </Link>
    </div>
  );
}

function SortSelect({ basePath, query }: { basePath: string; query: CatalogQuery }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <Form action={basePath} ref={ref} className="min-w-0 flex-1">
      <HiddenCarry query={query} except={['orden']} />
      <label htmlFor="orden" className="sr-only">
        Ordenar
      </label>
      <select
        id="orden"
        name="orden"
        defaultValue={query.sort ?? 'new'}
        onChange={() => ref.current?.requestSubmit()}
        className="h-11 w-full rounded-md border border-line bg-white pr-8 pl-3 text-sm focus:border-ink focus:outline-none"
      >
        <option value="new">Más recientes</option>
        <option value="price_asc">Precio: menor a mayor</option>
        <option value="price_desc">Precio: mayor a menor</option>
      </select>
      <noscript>
        <button type="submit" className="ml-2 underline">
          Ordenar
        </button>
      </noscript>
    </Form>
  );
}

function FilterForm({
  basePath,
  query,
  categories,
  colors,
  sizes,
  autoSubmit = false,
  onSubmitted,
}: Props & { autoSubmit?: boolean; onSubmitted?: () => void }) {
  const ref = useRef<HTMLFormElement>(null);
  const submit = () => autoSubmit && ref.current?.requestSubmit();

  return (
    <Form action={basePath} ref={ref} onSubmit={() => onSubmitted?.()} className="flex flex-col gap-8">
      <HiddenCarry query={query} except={['filters']} />

      {categories.length > 0 && (
        <fieldset>
          <legend className="font-display mb-3 text-lg">Categoría</legend>
          <div className="flex flex-col">
            <RadioRow name="categoria" value="" label="Todas" defaultChecked={!query.category} onChange={submit} />
            {categories.map((c) => (
              <RadioRow
                key={c.id}
                name="categoria"
                value={c.slug}
                label={c.name}
                defaultChecked={query.category === c.slug}
                onChange={submit}
              />
            ))}
          </div>
        </fieldset>
      )}

      {sizes.length > 0 && (
        <fieldset>
          <legend className="font-display mb-3 text-lg">Talla</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((s) => (
              <label key={s.id} className="cursor-pointer">
                <input
                  type="checkbox"
                  name="talla"
                  value={s.id}
                  defaultChecked={query.sizeIds?.includes(s.id)}
                  onChange={submit}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'inline-flex h-11 min-w-11 items-center justify-center rounded-md border border-line bg-white px-3 text-sm',
                    'transition-colors duration-150 peer-checked:border-forest peer-checked:bg-forest peer-checked:text-white',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                  )}
                >
                  {s.name}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {colors.length > 0 && (
        <fieldset>
          <legend className="font-display mb-3 text-lg">Color</legend>
          <div className="flex flex-col">
            {colors.map((c) => (
              <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
                <input
                  type="checkbox"
                  name="color"
                  value={c.id}
                  defaultChecked={query.colorIds?.includes(c.id)}
                  onChange={submit}
                  className="size-[18px] accent-forest"
                />
                <span className="size-5 rounded-full border border-line" style={{ backgroundColor: c.hex }} aria-hidden />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="font-display mb-3 text-lg">Precio</legend>
        <div className="flex items-center gap-2">
          <PriceInput name="min" label="Desde" defaultValue={query.priceMin} onCommit={submit} />
          <span className="text-muted" aria-hidden>
            –
          </span>
          <PriceInput name="max" label="Hasta" defaultValue={query.priceMax} onCommit={submit} />
        </div>
      </fieldset>

      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[0.9375rem]">
        <input
          type="checkbox"
          name="disponible"
          value="1"
          defaultChecked={query.onlyAvailable}
          onChange={submit}
          className="size-[18px] accent-forest"
        />
        Solo disponibles
      </label>

      <div className={cn('flex gap-3', autoSubmit && 'lg:hidden')}>
        <Button type="submit" className="flex-1">
          Ver resultados
        </Button>
      </div>
      <Link
        href={query.search ? `${basePath}?q=${encodeURIComponent(query.search)}` : basePath}
        className="-mt-4 py-2 text-sm text-muted underline underline-offset-4"
        onClick={() => onSubmitted?.()}
      >
        Quitar filtros
      </Link>
      {autoSubmit && (
        <noscript>
          <button type="submit" className="underline">
            Aplicar filtros
          </button>
        </noscript>
      )}
    </Form>
  );
}

function PriceInput({
  name,
  label,
  defaultValue,
  onCommit,
}: {
  name: 'min' | 'max';
  label: string;
  defaultValue?: number;
  onCommit: () => void;
}) {
  return (
    <label className="flex h-11 min-w-0 flex-1 items-center gap-1 rounded-md border border-line bg-white px-3 focus-within:border-ink">
      <span className="sr-only">{label} (pesos)</span>
      <span className="text-muted" aria-hidden>
        $
      </span>
      <input
        type="number"
        name={name}
        inputMode="numeric"
        min={0}
        max={100000}
        step={1}
        placeholder={label}
        defaultValue={defaultValue}
        // En escritorio se aplica al salir del campo si cambió (Enter también envía el formulario).
        onBlur={(e) => {
          if (e.currentTarget.value !== e.currentTarget.defaultValue) onCommit();
        }}
        className="w-full min-w-0 bg-transparent text-[0.9375rem] tabular-nums placeholder:text-muted/70 focus:outline-none"
      />
    </label>
  );
}

function RadioRow({
  name,
  value,
  label,
  defaultChecked,
  onChange,
}: {
  name: string;
  value: string;
  label: string;
  defaultChecked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex min-h-10 cursor-pointer items-center gap-3 text-[0.9375rem]">
      <input type="radio" name={name} value={value} defaultChecked={defaultChecked} onChange={onChange} className="size-[18px] accent-forest" />
      {label}
    </label>
  );
}
