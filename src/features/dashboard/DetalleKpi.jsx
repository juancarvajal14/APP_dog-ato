import { useEffect, useState } from 'react'
import { ChartLine, Table } from 'lucide-react'
import { comparativoKpi, serieKpi } from '../../api/recursos'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Cargando, ErrorCarga } from '../../components/ui/Estados'
import { cn } from '../../lib/cn'
import { EstadoKpi } from './EstadoKpi'
import { GraficoComparativo } from './GraficoComparativo'
import { GraficoSerie } from './GraficoSerie'
import { LIMITE_SERIE, PERIODICIDAD, estadoDe, formatearNumero, formatearValor, nombrePeriodo } from './formato'

const SIN_CARGAR = { clave: null, codigo: null, datos: null, error: '' }

function vista(estado, clave, codigo) {
  return {
    datos: estado.codigo === codigo ? estado.datos : null,
    error: estado.clave === clave ? estado.error : '',
    cargando: estado.clave !== clave,
  }
}

function TablaSerie({ kpi, puntos }) {
  return (
    <div className="max-h-72 overflow-y-auto rounded-xl border border-sand">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-cream-soft text-left text-xs text-ink-soft">
          <tr>
            <th className="px-3 py-2 font-semibold">Periodo</th>
            <th className="px-3 py-2 text-right font-semibold">Valor</th>
            <th className="px-3 py-2 text-right font-semibold">Numerador</th>
            <th className="px-3 py-2 text-right font-semibold">Denominador</th>
            <th className="px-3 py-2 font-semibold">Estado</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {[...puntos].reverse().map((p) => (
            <tr key={p.inicio} className="border-t border-sand">
              <td className="px-3 py-2 text-ink">
                {nombrePeriodo(kpi.periodo, p.inicio)}
                {p.parcial && <span className="text-ink-faint"> · en curso</span>}
              </td>
              <td className="px-3 py-2 text-right font-semibold text-ink">{formatearValor(p.valor, kpi.meta.unidad)}</td>
              <td className="px-3 py-2 text-right text-ink-soft">{formatearNumero(p.numerador)}</td>
              <td className="px-3 py-2 text-right text-ink-soft">{formatearNumero(p.denominador)}</td>
              <td className="px-3 py-2">
                <EstadoKpi estado={estadoDe(p)} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Dato({ titulo, children }) {
  return (
    <div>
      <dt className="text-xs font-semibold text-ink-faint">{titulo}</dt>
      <dd className="mt-0.5 text-sm text-ink-soft">{children}</dd>
    </div>
  )
}

export function DetalleKpi({ kpi, veterinario, puedeVerTodos, version }) {
  const [modo, setModo] = useState('grafica')
  const codigo = kpi.codigo
  const limite = LIMITE_SERIE[kpi.periodo]
  const porVeterinario = kpi.ambito === 'veterinario'
  const idVeterinario = porVeterinario ? (veterinario?.id ?? null) : null
  const conComparativo = porVeterinario && puedeVerTodos
  const claveSerie = `${codigo}|${idVeterinario ?? ''}|${version}`
  const claveComparativo = `${codigo}|${version}`
  const [estadoSerie, setEstadoSerie] = useState(SIN_CARGAR)
  const [estadoComparativo, setEstadoComparativo] = useState(SIN_CARGAR)

  useEffect(() => {
    let vigente = true
    serieKpi(codigo, idVeterinario, limite)
      .then((datos) => vigente && setEstadoSerie({ clave: claveSerie, codigo, datos, error: '' }))
      .catch((falla) => vigente && setEstadoSerie({ clave: claveSerie, codigo, datos: null, error: falla.message }))
    return () => {
      vigente = false
    }
  }, [claveSerie, codigo, idVeterinario, limite])

  useEffect(() => {
    if (!conComparativo) return undefined
    let vigente = true
    comparativoKpi(codigo)
      .then((datos) => vigente && setEstadoComparativo({ clave: claveComparativo, codigo, datos, error: '' }))
      .catch(
        (falla) =>
          vigente && setEstadoComparativo({ clave: claveComparativo, codigo, datos: null, error: falla.message }),
      )
    return () => {
      vigente = false
    }
  }, [claveComparativo, codigo, conComparativo])

  const serie = vista(estadoSerie, claveSerie, codigo)
  const comparativo = vista(estadoComparativo, claveComparativo, codigo)
  const puntos = serie.datos?.puntos ?? []

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-wide text-ink-faint">
            {kpi.codigo} · {PERIODICIDAD[kpi.periodo]} · {porVeterinario ? veterinario?.nombre : 'Clínica'}
          </p>
          <h2 className="mt-1 font-heading text-xl text-ink">{kpi.nombre}</h2>
          {kpi.descripcion && <p className="mt-1 max-w-2xl text-sm text-ink-soft">{kpi.descripcion}</p>}
        </div>
        <div className="flex rounded-xl border border-sand-dark p-0.5" role="group" aria-label="Vista">
          {[
            ['grafica', ChartLine, 'Gráfica'],
            ['tabla', Table, 'Tabla'],
          ].map(([clave, Icono, texto]) => (
            <Button
              key={clave}
              size="sm"
              variant="ghost"
              aria-pressed={modo === clave}
              onClick={() => setModo(clave)}
              className={cn('h-8 rounded-lg', modo === clave && 'bg-primary-50 text-primary-700 hover:bg-primary-50')}
            >
              <Icono className="size-4" />
              {texto}
            </Button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {serie.error ? (
          <ErrorCarga mensaje={serie.error} />
        ) : serie.cargando && !serie.datos ? (
          <Cargando texto="Cargando la serie..." />
        ) : puntos.length === 0 ? (
          <p className="py-10 text-center text-sm text-ink-soft">Este KPI todavía no tiene resultados calculados.</p>
        ) : (
          <div className={cn('transition-opacity', serie.cargando && 'opacity-50')}>
            {modo === 'grafica' ? <GraficoSerie kpi={kpi} puntos={puntos} /> : <TablaSerie kpi={kpi} puntos={puntos} />}
          </div>
        )}
      </div>

      <dl className="mt-5 grid gap-4 border-t border-sand pt-5 sm:grid-cols-3">
        <Dato titulo="Fórmula">{kpi.formula}</Dato>
        <Dato titulo="Fuentes">{kpi.fuentes}</Dato>
        <Dato titulo="Meta">
          {kpi.meta.texto}
          {kpi.actual?.denominador !== null && kpi.actual?.denominador !== undefined && (
            <span className="block text-ink-faint">
              Periodo actual: {formatearNumero(kpi.actual.numerador)} de {formatearNumero(kpi.actual.denominador)}
            </span>
          )}
        </Dato>
      </dl>

      {conComparativo && (
        <div className="mt-6 border-t border-sand pt-5">
          <h3 className="font-heading text-base text-ink">Comparativo entre veterinarios</h3>
          <p className="mt-0.5 text-xs text-ink-soft">
            {comparativo.datos?.inicio
              ? `${nombrePeriodo(kpi.periodo, comparativo.datos.inicio)}${comparativo.datos.parcial ? ' · en curso' : ''}`
              : 'Último periodo calculado'}
            {' · la línea vertical marca la meta'}
          </p>
          <div className={cn('mt-3 transition-opacity', comparativo.cargando && 'opacity-50')}>
            {comparativo.error ? (
              <ErrorCarga mensaje={comparativo.error} />
            ) : comparativo.datos ? (
              <GraficoComparativo kpi={kpi} filas={comparativo.datos.veterinarios} destacado={veterinario?.id ?? null} />
            ) : (
              <Cargando />
            )}
          </div>
        </div>
      )}
    </Card>
  )
}
