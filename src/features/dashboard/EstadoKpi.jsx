import { CheckCircle2, CircleDashed, XCircle } from 'lucide-react'
import { Badge } from '../../components/ui/Badge'

const ESTADOS = {
  cumple: { tono: 'success', icono: CheckCircle2, texto: 'Cumple' },
  no_cumple: { tono: 'danger', icono: XCircle, texto: 'No cumple' },
  sin_datos: { tono: 'neutral', icono: CircleDashed, texto: 'Sin datos' },
}

export function EstadoKpi({ estado }) {
  const config = ESTADOS[estado]
  return (
    <Badge tono={config.tono} icon={config.icono}>
      {config.texto}
    </Badge>
  )
}
