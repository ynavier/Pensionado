import { useCallback, useEffect, useState } from 'react'
import { habitacionService } from '../../services/habitacionService.js'
import FormHabitacion from '../../components/FormHabitacion.jsx'

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

function estado(h) {
  if (h.en_mantenimiento) return 'Mantenimiento'
  if (h.ocupados === 0) return 'Libre'
  return h.ocupados >= h.capacidad ? 'Llena' : '1 cupo libre'
}

export default function Habitaciones() {
  const [lista, setLista] = useState(null)
  const [editando, setEditando] = useState(null)
  const [error, setError] = useState('')

  const cargar = useCallback(() => {
    setError('')
    habitacionService.listar().then(setLista).catch(() => setError('No se pudieron cargar las habitaciones.'))
  }, [])
  useEffect(cargar, [cargar])

  if (editando) return (
    <FormHabitacion habitacion={editando} onCerrar={(guardado) => {
      setEditando(null)
      if (guardado) cargar()
    }} />
  )

  return (
    <>
      <button onClick={() => setEditando({})}>Agregar habitación</button>
      {error && <p role="alert">{error}</p>}
      {!lista && !error && <p>Cargando…</p>}
      {lista?.length === 0 && <p>Aún no hay habitaciones.</p>}
      {lista?.map((h) => (
        <button key={h.id} className="fila" onClick={() => setEditando(h)}>
          <span>
            <strong>Habitación {h.numero}</strong>
            <small>{pesos.format(h.precio)} · {h.ocupados} de {h.capacidad}</small>
          </span>
          <em>{estado(h)}</em>
        </button>
      ))}
    </>
  )
}