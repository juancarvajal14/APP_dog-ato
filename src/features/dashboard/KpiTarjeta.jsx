import { Minus, TrendingDown, TrendingUp } from 'lucide-react'
import { cn } from '../../lib/cn'
import { EstadoKpi } from './EstadoKpi'
import { esPorcentaje, estadoDe, formatearValor, formatearVariacion, nombrePeriodo } from './formato'

const TONO_TENDENCIA = { mejora: 'text-success', empeora: 'text-danger', igual: 'text-ink-soft' }

function Medidor({ valor, meta, estado }) {
  const ancho = Math.min(Math.max(valor ?? 0, 0), 100)
  return (
    <div className="relative mt-3 h-2 rounded-full bg-primary-100" aria-hidden="true">
      {estado !== 'sin_datos' && (
        <div
          className={cn('h-2 rounded-full', estado === 'cumple' ? 'bg-success' : 'bg-danger')}
          style={{ width: `${ancho}%` }}
        />
      )}
      <div className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink" style={{ left: `calc(${meta.valor}% - 1px)` }} />
    </div>
  )
}

function Variacion({ kpi }) {
  if (kpi.variacion === null) return <span className="text-ink-faint">Sin periodo anterior</span>
  const Icono = kpi.variacion > 0 ? TrendingUp : kpi.variacion < 0 ? TrendingDown : Minus
  return (
    <span className={cn('inline-flex items-center gap-1 font-semibold', TONO_TENDENCIA[kpi.tendencia])}>
      <Icono className="size-3.5" />
      {formatearVariacion(kpi.variacion, kpi.meta.unidad)}
      <span className="font-normal text-ink-faint">vs. anterior</span>
    </span>
  )
}

export function KpiTarjeta({ kpi, seleccionada, onSeleccionar }) {
  const estado = estadoDe(kpi.actual)
  const unidad = kpi.meta.unidad
  return (
    <button
      type="button"
      onClick={() => onSeleccionar(kpi.codigo)}
      aria-pressed={seleccionada}
      className={cn(
        'flex h-full w-full cursor-pointer flex-col rounded-2xl border bg-white p-4 text-left shadow-sm shadow-ink/[0.03] transition-colors',
        'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-200',
        seleccionada ? 'border-primary-500 ring-2 ring-primary-200' : 'border-sand hover:border-sand-dark',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold tracking-wide text-ink-faint">{kpi.codigo}</span>
        <EstadoKpi estado={estado} />
      </div>
      <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">{kpi.nombre}</p>

      <div className="mt-auto pt-3">
        <p className="font-heading text-[1.75rem] leading-none text-ink">
          {formatearValor(kpi.actual?.valor, unidad)}
          {unidad !== '%' && kpi.actual?.valor != null && (
            <span className="ml-1.5 font-body text-sm text-ink-soft">{unidad}</span>
          )}
        </p>
        {esPorcentaje(kpi) && <Medidor valor={kpi.actual?.valor} meta={kpi.meta} estado={estado} />}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs">
          <span className="text-ink-soft">Meta {kpi.meta.texto}</span>
          <Variacion kpi={kpi} />
        </div>
        <p className="mt-1.5 text-xs text-ink-faint">
          {kpi.actual ? nombrePeriodo(kpi.periodo, kpi.actual.inicio) : 'Sin cálculos'}
          {kpi.actual?.parcial && ' · en curso'}
        </p>
      </div>
    </button>
  )
}
