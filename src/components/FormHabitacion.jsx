import { useState } from 'react'
import CampoFlotante from './CampoFlotante.jsx'
import { habitacionService } from '../services/habitacionService.js'

export default function FormHabitacion({ habitacion, onCerrar }) {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const ocupados = habitacion.ocupados ?? 0

  async function guardar(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const capacidad = Number(f.get('capacidad'))
    if (capacidad < ocupados) return setError('Hay más residentes que cupos.')
    setEnviando(true)
    try {
      await habitacionService.guardar({
        id: habitacion.id,
        numero: f.get('numero').trim(),
        precio: Number(f.get('precio')),
        capacidad,
        en_mantenimiento: f.has('mantenimiento'),
      })
      onCerrar(true)
    } catch (err) {
      setError(err.code === '23505' ? 'Ya existe una habitación con ese número.' : 'No se pudo guardar.')
      setEnviando(false)
    }
  }

  return (
    <>
      <form onSubmit={guardar}>
        <CampoFlotante etiqueta="Número o nombre" name="numero" defaultValue={habitacion.numero} />
        <CampoFlotante etiqueta="Precio por persona" name="precio" type="number" min="0" defaultValue={habitacion.precio} />
        <label>Capacidad
          <select name="capacidad" defaultValue={habitacion.capacidad ?? 1}>
            <option value="1">1 persona</option>
            <option value="2">2 personas</option>
          </select>
        </label>
        <label className="casilla">
          <input name="mantenimiento" type="checkbox" defaultChecked={habitacion.en_mantenimiento} />
          En mantenimiento
        </label>
        {error && <p role="alert">{error}</p>}
        <button disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar'}</button>
      </form>
      <button className="secundario" onClick={() => onCerrar(false)}>Cancelar</button>
    </>
  )
}