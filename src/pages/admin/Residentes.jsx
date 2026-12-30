import { useCallback, useEffect, useState } from 'react'
import { residenteService } from '../../services/residenteService.js'
import FichaResidente from '../../components/FichaResidente.jsx'

export default function Residentes() {
  const [lista, setLista] = useState(null)
  const [actual, setActual] = useState(null)
  const [error, setError] = useState('')

  const cargar = useCallback(() => {
    residenteService.listar().then(setLista).catch(() => setError('No se pudieron cargar los residentes.'))
  }, [])
  useEffect(cargar, [cargar])

  if (actual) return <FichaResidente residente={actual} onCerrar={() => { setActual(null); cargar() }} />

  return (
    <>
      {error && <p role="alert">{error}</p>}
      {!lista && !error && <p>Cargando…</p>}
      {lista?.length === 0 && <p>Aún no hay residentes.</p>}
      {lista?.map((r) => (
        <button key={r.id} className="fila" onClick={() => setActual(r)}>
          <span><strong>{r.nombre}</strong><small>{r.telefono || 'Sin teléfono'}</small></span>
          <em>{r.estadia ? `Hab. ${r.estadia.habitaciones.numero}` : 'Sin cuarto'}</em>
        </button>
      ))}
    </>
  )
}