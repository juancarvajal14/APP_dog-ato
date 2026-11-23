const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MESES_LARGOS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

export const LIMITE_SERIE = { diario: 30, semanal: 12, mensual: 7, trimestral: 4 }

export const PERIODICIDAD = { diario: 'Diario', semanal: 'Semanal', mensual: 'Mensual', trimestral: 'Trimestral' }

export const esPorcentaje = (kpi) => kpi.meta.unidad === '%'

export function formatearNumero(valor, decimales = 2) {
  if (valor === null || valor === undefined) return '—'
  return valor.toLocaleString('es-CO', { maximumFractionDigits: decimales })
}

export function formatearValor(valor, unidad) {
  if (valor === null || valor === undefined) return '—'
  return unidad === '%' ? `${formatearNumero(valor, 1)} %` : formatearNumero(valor)
}

export function formatearVariacion(variacion, unidad) {
  const signo = variacion > 0 ? '+' : variacion < 0 ? '−' : ''
  const numero = formatearNumero(Math.abs(variacion), unidad === '%' ? 1 : 2)
  return `${signo}${numero}${unidad === '%' ? ' pts' : ''}`
}

export function nombrePeriodo(tipo, inicio) {
  const fecha = new Date(inicio)
  const dia = fecha.getDate()
  const mes = MESES[fecha.getMonth()]
  const anio = fecha.getFullYear()
  if (tipo === 'diario') return `${dia} ${mes} ${anio}`
  if (tipo === 'semanal') return `Semana del ${dia} ${mes}`
  if (tipo === 'mensual') return `${MESES_LARGOS[fecha.getMonth()]} ${anio}`
  return `T${Math.floor(fecha.getMonth() / 3) + 1} ${anio}`
}

export function etiquetaEje(tipo, inicio) {
  const fecha = new Date(inicio)
  if (tipo === 'mensual') return MESES[fecha.getMonth()]
  if (tipo === 'trimestral') return `T${Math.floor(fecha.getMonth() / 3) + 1} ${String(fecha.getFullYear()).slice(2)}`
  return `${fecha.getDate()} ${MESES[fecha.getMonth()]}`
}

export function estadoDe(punto) {
  if (!punto || punto.valor === null || punto.valor === undefined) return 'sin_datos'
  return punto.cumple ? 'cumple' : 'no_cumple'
}

// Máximo "redondo" del eje según los datos y la meta; los porcentajes no pasan de 100.
export function maximoEje(valores, meta, unidad) {
  const mayor = Math.max(meta, ...valores.filter((v) => v !== null && v !== undefined), 0)
  if (mayor <= 0) return 1
  const potencia = 10 ** Math.floor(Math.log10(mayor))
  const paso = [1, 2, 2.5, 5, 10].find((p) => p * potencia >= mayor / 4) * potencia
  const maximo = Math.ceil((mayor * 1.1) / paso) * paso
  return unidad === '%' ? Math.min(maximo, 100) : maximo
}

export function marcasEje(maximo) {
  return [0, 0.25, 0.5, 0.75, 1].map((f) => Number((maximo * f).toFixed(2)))
}
