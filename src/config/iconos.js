import {
  CalendarClock,
  ChartPie,
  Circle,
  ClipboardList,
  HeartPulse,
  IdCard,
  KeyRound,
  LayoutDashboard,
  PawPrint,
  Shield,
  Stethoscope,
  UserCog,
  Users,
} from 'lucide-react'

// Nombre de icono guardado en la BD (modulo.icono) -> icono de lucide
export const iconos = {
  shield: Shield,
  'heart-pulse': HeartPulse,
  stethoscope: Stethoscope,
  'user-cog': UserCog,
  'id-card': IdCard,
  'key-round': KeyRound,
  users: Users,
  'paw-print': PawPrint,
  'calendar-clock': CalendarClock,
  'clipboard-list': ClipboardList,
  'chart-pie': ChartPie,
  'layout-dashboard': LayoutDashboard,
}

export const nombresDeIconos = Object.keys(iconos)

export const iconoDe = (nombre) => iconos[nombre] ?? Circle
