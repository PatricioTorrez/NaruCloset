'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ColorSelectOption = {
  value: string;
  label: string;
  /** Muestra de color; sin hex, la opción va sin círculo (p. ej. «Todos los colores»). */
  hex?: string | null;
  disabled?: boolean;
};

/**
 * Lista desplegable de colores con su muestra junto al nombre (las <select> nativas no pueden mostrar color).
 * Patrón «select-only combobox» de WAI-ARIA: flechas, Inicio/Fin, Enter/Espacio para elegir, Esc para cerrar
 * y escribir una letra salta al primer color que empieza con ella.
 */
export function ColorSelect({
  value,
  options,
  onChange,
  placeholder = 'Elija un color',
  disabled,
  size = 'md',
  id,
  'aria-label': ariaLabel,
}: {
  value: string;
  options: ColorSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  size?: 'md' | 'sm';
  id?: string;
  'aria-label'?: string;
}) {
  const auto = useId();
  const buttonId = id ?? `${auto}-btn`;
  const listId = `${auto}-list`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);

  const selected = options.find((o) => o.value === value) ?? null;
  const enabled = options.map((o, i) => (o.disabled ? -1 : i)).filter((i) => i >= 0);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open]);

  useEffect(() => {
    if (open && active >= 0) list.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const openList = () => {
    const current = options.findIndex((o) => o.value === value && !o.disabled);
    setActive(current >= 0 ? current : (enabled[0] ?? -1));
    setOpen(true);
  };
  const choose = (i: number) => {
    const o = options[i];
    if (!o || o.disabled) return;
    onChange(o.value);
    setOpen(false);
  };
  const move = (delta: number) => {
    if (enabled.length === 0) return;
    const pos = enabled.indexOf(active);
    const next = pos < 0 ? 0 : Math.min(enabled.length - 1, Math.max(0, pos + delta));
    setActive(enabled[next]);
  };

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    if (disabled) return;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        openList();
      }
      return;
    }
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        move(1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        move(-1);
        break;
      case 'Home':
        e.preventDefault();
        setActive(enabled[0] ?? -1);
        break;
      case 'End':
        e.preventDefault();
        setActive(enabled.at(-1) ?? -1);
        break;
      case 'Enter':
      case ' ':
        e.preventDefault();
        choose(active);
        break;
      case 'Escape':
      case 'Tab':
        setOpen(false);
        break;
      default:
        if (e.key.length === 1) {
          const letter = e.key.toLocaleLowerCase('es');
          const hit = enabled.find((i) => options[i].label.toLocaleLowerCase('es').startsWith(letter));
          if (hit !== undefined) setActive(hit);
        }
    }
  }

  return (
    <div ref={root} className="relative">
      <button
        id={buttonId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={onKeyDown}
        className={cn(
          'flex w-full items-center gap-2.5 rounded-md border border-line bg-white px-3 text-left text-ink transition-colors duration-150',
          'hover:border-stone focus-visible:border-ink disabled:opacity-50',
          size === 'md' ? 'h-12 text-base' : 'h-9 text-sm',
        )}
      >
        {selected?.hex && <Swatch hex={selected.hex} />}
        <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-muted')}>{selected?.label ?? placeholder}</span>
        <ChevronDown className={cn('size-4 shrink-0 text-muted transition-transform duration-150', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <ul
          ref={list}
          id={listId}
          role="listbox"
          aria-labelledby={buttonId}
          className="absolute inset-x-0 top-full z-30 mt-1 max-h-72 overflow-y-auto rounded-md border border-line bg-white py-1 shadow-[var(--shadow-float)]"
        >
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              data-index={i}
              role="option"
              aria-selected={o.value === value}
              aria-disabled={o.disabled || undefined}
              onPointerEnter={() => !o.disabled && setActive(i)}
              onClick={() => choose(i)}
              className={cn(
                'flex min-h-11 cursor-pointer items-center gap-2.5 px-3 text-sm',
                i === active && 'bg-subtle',
                o.disabled && 'cursor-not-allowed text-muted opacity-60',
              )}
            >
              {o.hex ? <Swatch hex={o.hex} /> : <span className="size-5 shrink-0" aria-hidden />}
              <span className="min-w-0 flex-1 truncate">{o.label}</span>
              {o.value === value && <Check className="size-4 shrink-0 text-forest" aria-hidden />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Swatch({ hex }: { hex: string }) {
  return <span className="size-5 shrink-0 rounded-full border border-ink/15" style={{ backgroundColor: hex }} aria-hidden />;
}
