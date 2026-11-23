import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from '../../lib/cn'
import { EstadoKpi } from './EstadoKpi'
import { estadoDe, etiquetaEje, formatearNumero, formatearValor, marcasEje, maximoEje, nombrePeriodo } from './formato'

const ALTO = 260
const MARGEN = { arriba: 18, derecha: 64, abajo: 30, izquierda: 44 }
const SERIE = '#7c3aed'
const REJILLA = '#f2e6d8'
const META = '#9c8b7c'
const TEXTO = '#6b5b4d'
const HALO = { stroke: '#ffffff', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' }

function useAncho() {
  const ref = useRef(null)
  const [ancho, setAncho] = useState(0)
  useLayoutEffect(() => {
    const nodo = ref.current
    if (!nodo) return undefined
    const observador = new ResizeObserver(([entrada]) => setAncho(Math.floor(entrada.contentRect.width)))
    observador.observe(nodo)
    return () => observador.disconnect()
  }, [])
  return [ref, ancho]
}

function tramos(puntos) {
  const lista = []
  let actual = []
  puntos.forEach((p) => {
    if (p.y === null) {
      if (actual.length) lista.push(actual)
      actual = []
    } else {
      actual.push(p)
    }
  })
  if (actual.length) lista.push(actual)
  return lista
}

export function GraficoSerie({ kpi, puntos }) {
  const [ref, ancho] = useAncho()
  const [activo, setActivo] = useState(null)
  const unidad = kpi.meta.unidad

  const plotAncho = Math.max(ancho - MARGEN.izquierda - MARGEN.derecha, 10)
  const plotAlto = ALTO - MARGEN.arriba - MARGEN.abajo
  const maximo = maximoEje(puntos.map((p) => p.valor), kpi.meta.valor, unidad)
  const paso = puntos.length > 1 ? plotAncho / (puntos.length - 1) : 0
  const x = (i) => MARGEN.izquierda + (puntos.length > 1 ? i * paso : plotAncho / 2)
  const y = (v) => MARGEN.arriba + plotAlto - (v / maximo) * plotAlto
  const base = MARGEN.arriba + plotAlto

  const coordenadas = puntos.map((p, i) => ({ ...p, i, x: x(i), y: p.valor === null ? null : y(p.valor) }))
  const segmentos = tramos(coordenadas)
  const cadaCuanto = Math.max(1, Math.ceil(puntos.length / Math.max(2, Math.floor(plotAncho / 64))))
  const ultimo = [...coordenadas].reverse().find((p) => p.y !== null)
  const yMeta = y(Math.min(kpi.meta.valor, maximo))

  const moverA = (evento) => {
    const caja = evento.currentTarget.getBoundingClientRect()
    const posicion = evento.clientX - caja.left - MARGEN.izquierda
    const indice = puntos.length > 1 ? Math.round(posicion / paso) : 0
    setActivo(Math.min(Math.max(indice, 0), puntos.length - 1))
  }

  const conTeclado = (evento) => {
    if (evento.key === 'ArrowRight' || evento.key === 'ArrowLeft') {
      evento.preventDefault()
      const delta = evento.key === 'ArrowRight' ? 1 : -1
      setActivo((a) => Math.min(Math.max((a ?? (delta > 0 ? -1 : puntos.length)) + delta, 0), puntos.length - 1))
    } else if (evento.key === 'Escape') {
      setActivo(null)
    }
  }

  const punto = activo === null ? null : coordenadas[activo]
  const tooltipIzquierda = punto && punto.x > ancho * 0.6
  const angosto = ancho < 480
  const posicionTooltip = !punto
    ? {}
    : angosto
      ? { top: 8, left: 8, right: 8 }
      : tooltipIzquierda
        ? { top: 8, right: ancho - punto.x + 14 }
        : { top: 8, left: punto.x + 14 }

  return (
    <div ref={ref} className="relative w-full" style={{ height: ALTO }}>
      {ancho > 0 && (
        <svg
          width={ancho}
          height={ALTO}
          role="img"
          aria-label={`Evolución de ${kpi.nombre}. Usa las flechas para recorrer los periodos.`}
          tabIndex={0}
          onKeyDown={conTeclado}
          onBlur={() => setActivo(null)}
          className="rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary-100"
        >
          {marcasEje(maximo).map((marca) => (
            <g key={marca}>
              <line x1={MARGEN.izquierda} x2={MARGEN.izquierda + plotAncho} y1={y(marca)} y2={y(marca)} stroke={REJILLA} strokeWidth={1} />
              <text x={MARGEN.izquierda - 8} y={y(marca)} dy="0.32em" textAnchor="end" fontSize={11} fill={TEXTO} className="tabular-nums">
                {formatearNumero(marca, 1)}
              </text>
            </g>
          ))}

          {coordenadas.map((p) =>
            p.i % cadaCuanto === 0 || p.i === puntos.length - 1 ? (
              <text key={p.i} x={p.x} y={ALTO - 8} textAnchor="middle" fontSize={11} fill={TEXTO}>
                {etiquetaEje(kpi.periodo, p.inicio)}
              </text>
            ) : null,
          )}

          <line x1={MARGEN.izquierda} x2={MARGEN.izquierda + plotAncho} y1={yMeta} y2={yMeta} stroke={META} strokeWidth={1} />

          {segmentos.map((tramo) => (
            <g key={tramo[0].i}>
              {tramo.length > 1 && (
                <path
                  d={`M${tramo[0].x},${base} ${tramo.map((p) => `L${p.x},${p.y}`).join(' ')} L${tramo[tramo.length - 1].x},${base} Z`}
                  fill={SERIE}
                  opacity={0.1}
                />
              )}
              <path
                d={tramo.map((p, n) => `${n ? 'L' : 'M'}${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke={SERIE}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </g>
          ))}

          {punto && <line x1={punto.x} x2={punto.x} y1={MARGEN.arriba} y2={base} stroke={META} strokeWidth={1} />}

          {coordenadas
            .filter((p) => p.y !== null)
            .map((p) => (
              <circle
                key={p.i}
                cx={p.x}
                cy={p.y}
                r={activo === p.i ? 5.5 : 4}
                fill={p.parcial ? '#ffffff' : SERIE}
                stroke={p.parcial ? SERIE : '#ffffff'}
                strokeWidth={2}
              />
            ))}

          <text {...HALO} x={MARGEN.izquierda + 6} y={yMeta - 6} fontSize={11} fill={TEXTO}>
            Meta {kpi.meta.texto}
          </text>

          {ultimo && (
            <text {...HALO} x={ultimo.x + 10} y={ultimo.y} dy="0.32em" fontSize={12} fontWeight={700} fill="#2b2118">
              {formatearValor(ultimo.valor, unidad)}
            </text>
          )}

          <rect
            x={MARGEN.izquierda - paso / 2}
            y={MARGEN.arriba}
            width={plotAncho + paso}
            height={plotAlto}
            fill="transparent"
            onPointerMove={moverA}
            onPointerLeave={() => setActivo(null)}
          />
        </svg>
      )}

      {punto && (
        <div
          className={cn(
            'pointer-events-none absolute z-10 rounded-xl border border-sand bg-white px-3.5 py-3 text-xs shadow-lg shadow-ink/10',
            !angosto && 'w-56',
          )}
          style={posicionTooltip}
        >
          <p className="font-heading text-lg leading-tight text-ink">{formatearValor(punto.valor, unidad)}</p>
          <p className="mt-0.5 text-ink-soft">
            {nombrePeriodo(kpi.periodo, punto.inicio)}
            {punto.parcial && ' · en curso'}
          </p>
          {punto.denominador !== null && punto.denominador !== undefined && (
            <p className="mt-1.5 text-ink-soft">
              {formatearNumero(punto.numerador)} de {formatearNumero(punto.denominador)}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between gap-2">
            <EstadoKpi estado={estadoDe(punto)} />
            <span className="text-ink-faint">Meta {kpi.meta.texto}</span>
          </div>
        </div>
      )}
    </div>
  )
}
