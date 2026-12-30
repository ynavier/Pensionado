import { lazy, Suspense } from 'react'
import { useSesion } from './hooks/useSesion.js'
import { authService } from './services/authService.js'
import Ingreso from './pages/Ingreso.jsx'

const Panel = lazy(() => import('./pages/Panel.jsx'))
const cargando = <main><p>Cargando…</p></main>

export default function App() {
  const { sesion, perfil, error } = useSesion()

  if (sesion === undefined) return cargando
  if (!sesion) return <Ingreso />

  if (error || (perfil && !perfil.activo)) return (
    <main>
      <p role="alert">{error ? 'No pudimos cargar tu perfil. Recarga la página.' : 'Tu cuenta está inactiva. Habla con el administrador.'}</p>
      <button className="secundario" onClick={authService.salir}>Cerrar sesión</button>
    </main>
  )
  if (!perfil) return cargando

  return (
    <Suspense fallback={cargando}>
      <Panel perfil={perfil} onSalir={authService.salir} />
    </Suspense>
  )
}