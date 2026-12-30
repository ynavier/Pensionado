import { useCallback, useEffect, useState } from 'react'
import { misPagosService } from '../../services/pagoService.js'

const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
const estados = { pendiente: 'Pendiente', en_revision: 'En revisión', pagado: 'Pagado', en_mora: 'En mora' }

export default function MisPagos() {
  const [lista, setLista] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const cargar = useCallback(() => {
    misPagosService.listar().then(setLista).catch(() => setMensaje('No se pudieron cargar tus pagos.'))
  }, [])
  useEffect(cargar, [cargar])

  async function subir(id, e) {
    const archivo = e.target.files[0]
    e.target.value = ''
    if (!archivo) return
    setEnviando(true)
    setMensaje('')
    try {
      await misPagosService.enviar(id, archivo)
      setMensaje('Comprobante enviado. Queda en revisión.')
      cargar()
    } catch {
      setMensaje('No se pudo enviar. Usa una foto o captura e intenta de nuevo.')
    }
    setEnviando(false)
  }

  return (
    <>
      {mensaje && <p role="status">{mensaje}</p>}
      {lista?.length === 0 && <p>Aún no tienes cobros.</p>}
      {lista?.map((p) => (
        <div key={p.id} className="pago">
          <div className="fila">
            <span>
              <strong>{pesos.format(p.valor)}</strong>
              <small>Vence {p.fecha_limite}</small>
            </span>
            <em>{estados[p.estado_actual]}</em>
          </div>
          {p.motivo_rechazo && <p role="alert">Rechazado: {p.motivo_rechazo}</p>}
          {['pendiente', 'en_mora'].includes(p.estado_actual) && (
            <label>Subir comprobante
              <input type="file" accept="image/*" disabled={enviando} onChange={(e) => subir(p.id, e)} />
            </label>
          )}
        </div>
      ))}
    </>
  )
}