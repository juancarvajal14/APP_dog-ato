import { useEffect, useState } from 'react'
import { CheckCircle2, CircleDashed, RefreshCw, Stethoscope, XCircle } from 'lucide-react'
import { actualizarKpis, listarVeterinarios, resumenKpis } from '../../api/recursos'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Field'
import { EmptyState } from '../../components/ui/EmptyState'
import { AlertaError, AvisoExito, Cargando, ErrorCarga } from '../../components/ui/Estados'
import { formatearFechaHora } from '../../lib/fechas'
import { formatearNumero } from './formato'
import { DetalleKpi } from './DetalleKpi'
import { KpiTarjeta } from './KpiTarjeta'

// Los KPIs se recalculan solos en el servidor cuando cambian los datos; la pantalla los vuelve a leer cada 5 s
const REFRESCO_MS = 5000

function Cumplimiento({ totales }) {
  const partes = [
    { clave: 'cumplen', texto: 'Cumplen', icono: CheckCircle2, color: 'bg-success', tono: 'text-success' },
    { clave: 'no_cumplen', texto: 'No cumplen', icono: XCircle, color: 'bg-danger', tono: 'text-danger' },
    { clave: 'sin_datos', texto: 'Sin datos', icono: CircleDashed, color: 'bg-sand-dark', tono: 'text-ink-faint' },
  ]
  return (
    <Card className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-6">
      <div className="shrink-0">
        <p className="text-sm text-ink-soft">KPIs dentro de la meta</p>
        <p className="font-heading text-5xl leading-tight text-ink">
          {totales.porcentaje_cumplimiento === null ? '—' : `${formatearNumero(totales.porcentaje_cumplimiento, 1)} %`}
        </p>
        <p className="text-xs text-ink-faint">
          {totales.cumplen} de {totales.medidos} medidos · {totales.kpis} en total
        </p>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
          {partes.map(
            (p) => totales[p.clave] > 0 && <div key={p.clave} className={p.color} style={{ flexGrow: totales[p.clave] }} />,
          )}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {partes.map(({ clave, texto, icono: Icono, tono }) => (
            <li key={clave} className="flex items-center gap-1.5 text-ink-soft">
              <Icono className={`size-4 ${tono}`} />
              <span className="font-semibold text-ink">{totales[clave]}</span> {texto}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}

function Seccion({ titulo, descripcion, kpis, seleccion, onSeleccionar, detalle }) {
  return (
    <section className="space-y-3">
      <div>
        <h2 className="font-heading text-lg text-ink">{titulo}</h2>
        {descripcion && <p className="text-sm text-ink-soft">{descripcion}</p>}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <KpiTarjeta key={kpi.codigo} kpi={kpi} seleccionada={kpi.codigo === seleccion} onSeleccionar={onSeleccionar} />
        ))}
      </div>
      {detalle}
    </section>
  )
}

export function IndicadoresTab() {
  const [veterinarioId, setVeterinarioId] = useState(null)
  const [version, setVersion] = useState(0)
  const [estado, setEstado] = useState({ clave: null, resumen: null, error: '' })
  const [veterinarios, setVeterinarios] = useState([])
  const [seleccion, setSeleccion] = useState(null)
  const [actualizando, setActualizando] = useState(false)
  const [aviso, setAviso] = useState('')
  const [errorAccion, setErrorAccion] = useState('')

  const clave = `${veterinarioId ?? ''}|${version}`
  useEffect(() => {
    let vigente = true
    resumenKpis(veterinarioId)
      .then((resumen) => vigente && setEstado({ clave, resumen, error: '' }))
      .catch((falla) => vigente && setEstado((previo) => ({ ...previo, clave, error: falla.message })))
    return () => {
      vigente = false
    }
  }, [clave, veterinarioId])

  useEffect(() => {
    const temporizador = setInterval(() => {
      if (document.hidden) return
      resumenKpis(veterinarioId)
        .then((resumen) => setEstado((previo) => (previo.clave === clave ? { ...previo, resumen } : previo)))
        .catch(() => {})
    }, REFRESCO_MS)
    return () => clearInterval(temporizador)
  }, [clave, veterinarioId])

  const puedeVerTodos = Boolean(estado.resumen?.puede_ver_todos)
  useEffect(() => {
    if (!puedeVerTodos) return
    listarVeterinarios()
      .then(setVeterinarios)
      .catch(() => setVeterinarios([]))
  }, [puedeVerTodos])

  const actualizar = async () => {
    setAviso('')
    setErrorAccion('')
    setActualizando(true)
    try {
      const ejecucion = await actualizarKpis()
      setAviso(
        `KPIs recalculados: ${ejecucion.kpis} indicadores y ${formatearNumero(ejecucion.resultados)} resultados guardados en MongoDB.`,
      )
      setVersion((v) => v + 1)
    } catch (falla) {
      setErrorAccion(falla.message)
    }
    setActualizando(false)
  }

  const { resumen, error } = estado
  const cargando = estado.clave !== clave
  if (cargando && !resumen) return <Cargando texto="Cargando indicadores..." />
  if (error && !resumen) return <ErrorCarga mensaje={error} onReintentar={() => setVersion((v) => v + 1)} />

  const clinica = resumen.kpis.filter((k) => k.ambito === 'clinica')
  const propios = resumen.kpis.filter((k) => k.ambito === 'veterinario')
  const elegido = resumen.kpis.find((k) => k.codigo === seleccion) ?? resumen.kpis[0]
  const ejecucion = resumen.ultima_ejecucion
  const detalle = (lista) =>
    elegido && lista.includes(elegido) ? (
      <DetalleKpi
        kpi={elegido}
        veterinario={resumen.veterinario}
        puedeVerTodos={resumen.puede_ver_todos}
        version={`${version}|${ejecucion?.id ?? ''}`}
      />
    ) : null

  if (resumen.kpis.length === 0) {
    return (
      <EmptyState
        icono={CircleDashed}
        titulo="Sin indicadores para tu rol"
        descripcion="Todavía no hay KPIs definidos para tu perfil."
      />
    )
  }

  return (
    <div className={`space-y-6 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center gap-3">
        {resumen.puede_ver_todos ? (
          <label className="flex w-full items-center gap-2 text-sm font-semibold text-ink sm:w-auto">
            <Stethoscope className="size-4 text-ink-soft" />
            <span className="sr-only sm:not-sr-only">Veterinario</span>
            <Select
              value={veterinarioId ?? ''}
              onChange={(e) => setVeterinarioId(e.target.value ? Number(e.target.value) : null)}
              className="min-w-0 flex-1 py-2 sm:w-64 sm:flex-none"
            >
              <option value="">Solo la clínica</option>
              {veterinarios.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.nombre} {v.apellido}
                  {v.activo ? '' : ' (inactivo)'}
                </option>
              ))}
            </Select>
          </label>
        ) : (
          resumen.veterinario && (
            <p className="text-sm text-ink-soft">
              Tus indicadores, <span className="font-semibold text-ink">{resumen.veterinario.nombre}</span>
            </p>
          )
        )}
        <p className="text-xs text-ink-faint">
          {ejecucion
            ? `Calculados el ${formatearFechaHora(ejecucion.fin ?? ejecucion.inicio)}${ejecucion.estado === 'ok' ? '' : ' · con errores'}`
            : 'Aún no se han calculado los KPIs'}
        </p>
        {resumen.puede_actualizar && (
          <Button variant="secondary" size="sm" className="ml-auto" onClick={actualizar} isLoading={actualizando}>
            {!actualizando && <RefreshCw className="size-4" />}
            Actualizar KPIs
          </Button>
        )}
      </div>

      <AvisoExito mensaje={aviso} onCerrar={() => setAviso('')} />
      <AlertaError
        mensaje={errorAccion || error}
        onCerrar={() => {
          setErrorAccion('')
          setEstado((previo) => ({ ...previo, error: '' }))
        }}
      />

      <Cumplimiento totales={resumen.totales} />

      {clinica.length > 0 && (
        <Seccion
          titulo="Clínica"
          descripcion="Indicadores de administración y de la operación general."
          kpis={clinica}
          seleccion={elegido?.codigo}
          onSeleccionar={setSeleccion}
          detalle={detalle(clinica)}
        />
      )}

      {propios.length > 0 ? (
        <Seccion
          titulo={resumen.puede_ver_todos ? `Veterinario · ${resumen.veterinario.nombre}` : 'Mi desempeño'}
          descripcion="Indicadores clínicos de las citas y los historiales a su cargo."
          kpis={propios}
          seleccion={elegido?.codigo}
          onSeleccionar={setSeleccion}
          detalle={detalle(propios)}
        />
      ) : (
        resumen.puede_ver_todos && (
          <EmptyState
            icono={Stethoscope}
            titulo="Desempeño por veterinario"
            descripcion="Elige un veterinario en el filtro de arriba para ver sus indicadores y compararlo con el resto del equipo."
          />
        )
      )}
    </div>
  )
}
