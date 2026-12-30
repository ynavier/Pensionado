import { useCallback, useEffect, useState } from 'react'
import { menuService, comidas, hoy } from '../../services/menuService.js'

export default function MenuDia() {
  const [fecha, setFecha] = useState(hoy())
  const [menu, setMenu] = useState([])
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(() => {
    menuService.delDia(fecha).then(setMenu).catch(() => setMensaje('No se pudo cargar el menú.'))
  }, [fecha])
  useEffect(cargar, [cargar])

  async function cambiar(id, noVoy) {
    try {
      await menuService.cambiarAsistencia(id, noVoy)
      cargar()
    } catch {
      setMensaje('No se pudo actualizar.')
    }
  }

  async function sugerir(e) {
    e.preventDefault()
    const form = e.target
    try {
      await menuService.sugerir(new FormData(form).get('texto').trim())
      form.reset()
      setMensaje('Sugerencia enviada.')
    } catch {
      setMensaje('No se pudo enviar.')
    }
  }

  return (
    <>
      <label className="fecha">Día
        <input type="date" value={fecha} onChange={(e) => e.target.value && setFecha(e.target.value)} />
      </label>

      {comidas.map((c) => {
        const plato = menu.find((m) => m.comida === c)
        const noVoy = plato?.ausencias_comida.length > 0
        return (
          <div key={c} className="pago">
            <div className="fila">
              <span><strong className="titulo">{c}</strong><small>{plato?.descripcion ?? 'Sin publicar'}</small></span>
              <em>{plato && (noVoy ? 'No voy' : 'Voy')}</em>
            </div>
            {plato && fecha >= hoy() && (
              <button className="secundario" onClick={() => cambiar(plato.id, !noVoy)}>
                {noVoy ? 'Sí voy a comer' : 'No voy a comer'}
              </button>
            )}
          </div>
        )
      })}

      <form onSubmit={sugerir}>
        <label className="fecha">Sugerencia
          <input name="texto" required maxLength={200} />
        </label>
        <button>Enviar</button>
      </form>
      {mensaje && <p role="status">{mensaje}</p>}
    </>
  )
}