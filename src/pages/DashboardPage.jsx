import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { iconoDe, opcionesDelMenu, pantallaDe } from '../config/modulos'
import { Sidebar } from '../components/layout/Sidebar'
import { Marca } from '../components/layout/Marca'

export function DashboardPage() {
  const { sesion } = useAuth()
  const opciones = opcionesDelMenu(sesion.menu)
  const [codigoActivo, setCodigoActivo] = useState(opciones[0]?.codigo)
  const [menuAbierto, setMenuAbierto] = useState(false)

  const opcion = opciones.find((o) => o.codigo === codigoActivo) ?? opciones[0]
  const Contenido = pantallaDe(opcion.codigo)
  const Icono = iconoDe(opcion.icono)

  useEffect(() => {
    if (!menuAbierto) return undefined
    const alPresionarTecla = (evento) => {
      if (evento.key === 'Escape') setMenuAbierto(false)
    }
    const escritorio = window.matchMedia('(min-width: 1024px)')
    const alCambiarAncho = (evento) => evento.matches && setMenuAbierto(false)
    document.addEventListener('keydown', alPresionarTecla)
    escritorio.addEventListener('change', alCambiarAncho)
    return () => {
      document.removeEventListener('keydown', alPresionarTecla)
      escritorio.removeEventListener('change', alCambiarAncho)
    }
  }, [menuAbierto])

  const seleccionar = (codigo) => {
    setCodigoActivo(codigo)
    setMenuAbierto(false)
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-cream">
      <Sidebar className="hidden lg:flex" opcionActiva={opcion.codigo} onSeleccionar={seleccionar} />

      <AnimatePresence>
        {menuAbierto && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMenuAbierto(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Menú de navegación"
              className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl shadow-ink/20"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', duration: 0.35, bounce: 0.1 }}
            >
              <Sidebar
                className="w-full"
                idPestana="pestana-activa-movil"
                opcionActiva={opcion.codigo}
                onSeleccionar={seleccionar}
                onCerrar={() => setMenuAbierto(false)}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-sand bg-white px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMenuAbierto(true)}
            aria-label="Abrir menú"
            aria-expanded={menuAbierto}
            className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-cream-soft"
          >
            <Menu className="size-6" />
          </button>
          <Marca tamanoTexto="text-lg" />
        </div>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
            <header className="mb-5 flex items-center gap-3 sm:mb-7">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-100 text-primary-700 sm:size-11">
                <Icono className="size-5 sm:size-6" />
              </div>
              <h1 className="min-w-0 font-heading text-xl text-ink sm:text-2xl">{opcion.nombre}</h1>
            </header>

            <AnimatePresence mode="wait">
              <motion.div
                key={opcion.codigo}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
              >
                <Contenido />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  )
}
