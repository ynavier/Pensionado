import { useCallback, useEffect, useState } from 'react'
import { pagoService } from '../../services/pagoService.js'

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const estados = { pendiente: 'Pendiente', en_revision: 'En revisión', pagado: 'Pagado', en_mora: 'En mora' }

export default function Pagos() {
  const [lista, setLista] = useState(null)
  const [dia, setDia] = useState('')
  const [abierto, setAbierto] = useState(null)
  const [enlace, setEnlace] = useState('')
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(async () => {
    try {
      setDia(await pagoService.diaPago())
      setLista(await pagoService.listar())
    } catch {
      setMensaje('No se pudieron cargar los pagos.')
    }
  }, [])
  useEffect(() => { cargar() }, [cargar])

  async function ejecutar(accion, exito) {
    setMensaje('')
    try {
      await accion()
      setMensaje(exito)
      setAbierto(null)
      await cargar()
    } catch {
      setMensaje('No se pudo completar la acción.')
    }
  }

  async function abrir(p) {
    setEnlace('')
    setAbierto(abierto === p.id ? null : p.id)
    if (p.comprobante) {
      pagoService.enlaceComprobante(p.comprobante).then(setEnlace)
        .catch(() => setMensaje('No se pudo abrir el comprobante.'))
    }
  }

  return (
    <>
      <label>Día límite de pago (1 a 28)
        <select value={dia} onChange={(e) =>
          ejecutar(() => pagoService.guardarDia(Number(e.target.value)), 'Fecha guardada para los próximos cobros.')}>
          {Array.from({ length: 28 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
        </select>
      </label>
      <button onClick={() => ejecutar(pagoService.generar, 'Cobros del mes generados.')}>
        Generar cobros del mes
      </button>
      {mensaje && <p role="status">{mensaje}</p>}
      {lista?.length === 0 && <p>Aún no hay cobros este mes.</p>}

      {lista?.map((p) => (
        <div key={p.id} className="pago">
          <button className="fila" onClick={() => abrir(p)}>
            <span>
              <strong>{p.estadias.perfiles.nombre}</strong>
              <small>Hab. {p.estadias.habitaciones.numero} · {pesos.format(p.valor)} · vence {p.fecha_limite}</small>
            </span>
            <em>{estados[p.estado_actual]}</em>
          </button>
          {abierto === p.id && p.estado_actual !== 'pagado' && (
            <>
              {enlace && <a href={enlace} target="_blank" rel="noreferrer">Ver comprobante</a>}
              <button onClick={() => window.confirm('¿Confirmas que la plata llegó?') &&
                ejecutar(() => pagoService.aprobar(p.id), 'Pago aprobado.')}>
                Marcar como pagado
              </button>
              {p.estado_actual === 'en_revision' && (
                <button className="secundario" onClick={() => {
                  const motivo = window.prompt('¿Por qué lo rechazas?')
                  if (motivo) ejecutar(() => pagoService.rechazar(p.id, motivo), 'Comprobante rechazado.')
                }}>Rechazar comprobante</button>
              )}
            </>
          )}
        </div>
      ))}
    </>
  )
}