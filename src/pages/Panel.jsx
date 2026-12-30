import { useState } from 'react'
import { roles } from '../config/secciones.js'
import Icono from '../components/Icono.jsx'
import Habitaciones from './admin/Habitaciones.jsx'
import Residentes from './admin/Residentes.jsx'
import Pagos from './admin/Pagos.jsx'
import MisPagos from './residente/MisPagos.jsx'
import MiHabitacion from './residente/MiHabitacion.jsx'
import Menu from './admin/Menu.jsx'
import MenuDia from './residente/MenuDia.jsx'
import Solicitudes from './Solicitudes.jsx'

const modulos = {
  admin: { Habitaciones, Residentes, Pagos, 'Menú': Menu, Solicitudes },
  residente: { 'Mis pagos': MisPagos, 'Mi habitación': MiHabitacion, 'Menú': MenuDia, 'Mis solicitudes': Solicitudes },
}
export default function Panel({ perfil, onSalir }) {
  const { nombre: rol, secciones } = roles[perfil.rol]
  const [actual, setActual] = useState(null)
  const Modulo = modulos[perfil.rol][actual]

  return (
    <main className="panel">
      <header className="panel-cabecera">
        <div className="saludo-caja">
          <h1>{actual ?? `Hola, ${perfil.nombre.split('@')[0]}`}</h1>
          <p>{rol}</p>
        </div>
      </header>

      <section className="panel-hoja">
        {actual ? (
          <>
            {Modulo ? <Modulo esAdmin={perfil.rol === 'admin'} /> : <p>Este módulo lo construimos a continuación.</p>}
            <button onClick={() => setActual(null)}>Volver</button>
          </>
        ) : (
          <>
            <div className="rejilla">
              {secciones.map((s) => (
                <button key={s.nombre} className="tarjeta" onClick={() => setActual(s.nombre)}>
                  <Icono nombre={s.icono} />
                  {s.nombre}
                </button>
              ))}
            </div>
            <button className="secundario" onClick={onSalir}>Cerrar sesión</button>
          </>
        )}
      </section>
    </main>
  )
}