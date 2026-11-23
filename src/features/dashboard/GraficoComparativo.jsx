import { useState } from 'react'
import { cn } from '../../lib/cn'
import { EstadoKpi } from './EstadoKpi'
import { estadoDe, formatearNumero, formatearValor, maximoEje } from './formato'

export function GraficoComparativo({ kpi, filas, destacado }) {
  const [activo, setActivo] = useState(null)
  const unidad = kpi.meta.unidad
  const maximo = maximoEje(filas.map((f) => f.valor), kpi.meta.valor, unidad)
  const ordenadas = [...filas].sort((a, b) => (b.valor ?? -Infinity) - (a.valor ?? -Infinity))
  const posicionMeta = (Math.min(kpi.meta.valor, maximo) / maximo) * 100

  return (
    <ul className="space-y-1">
      {ordenadas.map((fila) => {
        const resaltar = destacado === null || destacado === fila.id
        const ancho = fila.valor === null ? 0 : Math.max((fila.valor / maximo) * 100, fila.valor > 0 ? 1 : 0)
        return (
          <li
            key={fila.id}
            tabIndex={0}
            onPointerEnter={() => setActivo(fila.id)}
            onPointerLeave={() => setActivo(null)}
            onFocus={() => setActivo(fila.id)}
            onBlur={() => setActivo(null)}
            aria-label={`${fila.nombre}: ${formatearValor(fila.valor, unidad)}`}
            className={cn(
              'grid grid-cols-1 items-center gap-x-4 gap-y-1 rounded-xl px-3 py-2 sm:grid-cols-[11rem_1fr_9rem]',
              'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-100',
              activo === fila.id && 'bg-cream-soft/70',
            )}
          >
            <span className="truncate text-sm font-semibold text-ink">
              {fila.nombre}
              {!fila.activo && <span className="ml-1.5 text-xs font-normal text-ink-faint">(inactivo)</span>}
            </span>
            <div className="relative h-3">
              <div className="absolute inset-y-0 left-0 right-0 rounded-sm bg-sand/50" />
              {ancho > 0 && (
                <div
                  className={cn('absolute inset-y-0 left-0 rounded-r', resaltar ? 'bg-primary-600' : 'bg-primary-200')}
                  style={{ width: `${ancho}%` }}
                />
              )}
              <div className="absolute -inset-y-1 w-0.5 rounded-full bg-ink" style={{ left: `calc(${posicionMeta}% - 1px)` }} />
            </div>
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <span className="text-sm font-semibold tabular-nums text-ink">{formatearValor(fila.valor, unidad)}</span>
              {activo === fila.id ? (
                <span className="text-xs text-ink-soft">
                  {fila.denominador !== null ? `${formatearNumero(fila.numerador)} de ${formatearNumero(fila.denominador)}` : ''}
                </span>
              ) : (
                <EstadoKpi estado={estadoDe(fila)} />
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
