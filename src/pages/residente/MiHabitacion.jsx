import { useEffect, useState } from 'react'
import { miHabitacionService } from '../../services/habitacionService.js'

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

export default function MiHabitacion() {
  const [estadia, setEstadia] = useState(undefined)
  const [error, setError] = useState(false)

  useEffect(() => {
    miHabitacionService.obtener().then(setEstadia).catch(() => setError(true))
  }, [])

  if (error) return <p role="alert">No se pudo cargar tu habitación.</p>
  if (estadia === undefined) return <p>Cargando…</p>
  if (!estadia) return <p>Aún no tienes una habitación asignada.</p>

  const datos = [
    ['Habitación', estadia.habitaciones.numero],
    ['Tipo', estadia.habitaciones.capacidad === 2 ? 'Compartida' : 'Individual'],
    ['Valor mensual', pesos.format(estadia.valor_mensual)],
    ['Fecha de ingreso', estadia.fecha_ingreso],
  ]

  return datos.map(([etiqueta, valor]) => (
    <div key={etiqueta} className="fila">
      <span>{etiqueta}</span>
      <strong>{valor}</strong>
    </div>
  ))
}