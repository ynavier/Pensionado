import { useCallback, useEffect, useState } from 'react'
import { solicitudService, tipos, estados } from '../services/solicitudService.js'

export default function Solicitudes({ esAdmin }) {
  const [lista, setLista] = useState(null)
  const [resueltas, setResueltas] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(() => {
    solicitudService.listar(resueltas).then(setLista).catch(() => setMensaje('No se pudieron cargar las solicitudes.'))
  }, [resueltas])
  useEffect(cargar, [cargar])

  async function ejecutar(accion, exito) {
    setMensaje('')
    try {
      await accion()
      setMensaje(exito)
      cargar()
      return true
    } catch {
      setMensaje('No se pudo completar.')
      return false
    }
  }

  async function crear(e) {
    e.preventDefault()
    const form = e.target
    const datos = Object.fromEntries(new FormData(form))
    if (await ejecutar(() => solicitudService.crear(datos), 'Solicitud enviada.')) form.reset()
  }

  function ver(valor) {
    if (valor === resueltas) return
    setMensaje('')
    setLista(null)
    setResueltas(valor)
  }

  return (
    <>
      {!esAdmin && (
        <form onSubmit={crear}>
          <label className="fecha">Tipo
            <select name="tipo">
              {Object.entries(tipos).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
            </select>
          </label>
          <label className="fecha">Descripción
            <input name="descripcion" required maxLength={300} />
          </label>
          <button>Enviar solicitud</button>
        </form>
      )}

      <div className="acciones">
        <button className={resueltas ? 'secundario' : ''} onClick={() => ver(false)}>Activas</button>
        <button className={resueltas ? '' : 'secundario'} onClick={() => ver(true)}>Resueltas</button>
      </div>

      {mensaje && <p role="status">{mensaje}</p>}
      {lista?.length === 0 && <p>No hay solicitudes {resueltas ? 'resueltas' : 'activas'}.</p>}

      {lista?.map((s) => (
        <div key={s.id} className="pago solicitud">
          <div className="fila">
            <span>
              <strong className="titulo">{tipos[s.tipo]}{esAdmin && ` · ${s.perfiles.nombre}`}</strong>
              <small>{s.descripcion}</small>
            </span>
            <em>{estados[s.estado]}</em>
          </div>
          {esAdmin && (
            <div className="acciones">
              {Object.entries(estados)
                .filter(([v]) => v !== s.estado)
                .map(([v, t]) => (
                  <button key={v} className="secundario"
                    onClick={() => ejecutar(() => solicitudService.cambiarEstado(s.id, v), 'Estado actualizado.')}>
                    Pasar a {t.toLowerCase()}
                  </button>
                ))}
            </div>
          )}
        </div>
      ))}
    </>
  )
}