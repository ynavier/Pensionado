import { useEffect, useState } from 'react'
import CampoFlotante from './CampoFlotante.jsx'
import { residenteService } from '../services/residenteService.js'
import { habitacionService } from '../services/habitacionService.js'

export default function FichaResidente({ residente, onCerrar }) {
  const [libres, setLibres] = useState([])
  const [mensaje, setMensaje] = useState('')
  const { estadia } = residente

  useEffect(() => {
    if (estadia) return
    habitacionService.listar()
      .then((lista) => setLibres(lista.filter((h) => !h.en_mantenimiento && h.ocupados < h.capacidad)))
      .catch(() => setMensaje('No se pudieron cargar las habitaciones.'))
  }, [estadia])

  async function ejecutar(accion, cerrar = true) {
    setMensaje('')
    try {
      await accion()
      if (cerrar) onCerrar()
      else setMensaje('Datos guardados.')
    } catch {
      setMensaje('No se pudo completar. Revisa los datos.')
    }
  }

  function guardarDatos(e) {
    e.preventDefault()
    const datos = Object.fromEntries(new FormData(e.target))
    ejecutar(() => residenteService.actualizar(residente.id, datos), false)
  }

  function asignar(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const cuarto = libres.find((h) => h.id === Number(f.get('habitacion')))
    ejecutar(() => residenteService.asignar({
      residente_id: residente.id,
      habitacion_id: cuarto.id,
      fecha_ingreso: f.get('ingreso'),
      valor_mensual: cuarto.precio,
    }))
  }

  return (
    <>
      <form onSubmit={guardarDatos}>
        <CampoFlotante etiqueta="Nombre completo" name="nombre" defaultValue={residente.nombre} />
        <CampoFlotante etiqueta="Teléfono" name="telefono" type="tel" required={false} defaultValue={residente.telefono ?? ''} />
        <CampoFlotante etiqueta="Acudiente y teléfono" name="acudiente" required={false} defaultValue={residente.acudiente ?? ''} />
        <button>Guardar datos</button>
      </form>

      {estadia ? (
        <button className="secundario" onClick={() => {
          if (window.confirm('¿Registrar la salida de este residente?')) {
            ejecutar(() => residenteService.retirar(estadia.id))
          }
        }}>
          Registrar salida de la habitación {estadia.habitaciones.numero}
        </button>
      ) : (
        <form onSubmit={asignar}>
          <label>Habitación
            <select name="habitacion" required>
              <option value="">Selecciona…</option>
              {libres.map((h) => <option key={h.id} value={h.id}>{h.numero}</option>)}
            </select>
          </label>
          <CampoFlotante etiqueta="Fecha de ingreso" name="ingreso" type="date" />
          <button>Asignar habitación</button>
        </form>
      )}

      {mensaje && <p role="status">{mensaje}</p>}
      <button className="secundario" onClick={onCerrar}>Volver a la lista</button>
    </>
  )
}