import { useCallback, useEffect, useState } from 'react'
import { menuService, comidas, hoy, sumarDias } from '../../services/menuService.js'

const lunesDe = (fecha) => sumarDias(fecha, -((new Date(`${fecha}T12:00:00Z`).getUTCDay() + 6) % 7))
const nombreDia = (fecha) => new Date(`${fecha}T12:00:00Z`)
  .toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' })

export default function Menu() {
  const [lunes, setLunes] = useState(lunesDe(hoy()))
  const [datos, setDatos] = useState(null)
  const [sugerencias, setSugerencias] = useState([])
  const [mensaje, setMensaje] = useState('')
  const dias = Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))

  const cargar = useCallback(async () => {
    try {
      const [menu, total] = await Promise.all([menuService.semana(lunes), menuService.totalResidentes()])
      setDatos({ lunes, menu, total })
      setSugerencias(await menuService.sugerencias())
    } catch {
      setMensaje('No se pudo cargar el menú.')
    }
  }, [lunes])
  useEffect(() => { cargar() }, [cargar])

  const buscar = (fecha, comida) => datos.menu.find((m) => m.fecha === fecha && m.comida === comida)

  async function ejecutar(accion) {
    setMensaje('')
    try {
      const texto = await accion()
      setDatos(null)
      await cargar()
      setMensaje(texto)
    } catch {
      setMensaje('No se pudo guardar.')
    }
  }

  function guardar(e) {
    e.preventDefault()
    const f = new FormData(e.target)
    const filas = []
    const borrar = []
    dias.forEach((fecha) => comidas.forEach((comida) => {
      const descripcion = f.get(`${fecha}|${comida}`).trim()
      const previo = buscar(fecha, comida)
      if (descripcion) filas.push({ fecha, comida, descripcion })
      else if (previo) borrar.push(previo.id)
    }))
    ejecutar(async () => {
      await menuService.guardarSemana(filas, borrar)
      return 'Semana guardada.'
    })
  }

  function mover(n) {
    setMensaje('')
    setLunes(sumarDias(lunes, n))
  }

  return (
    <>
      <div className="semana">
        <button className="secundario" onClick={() => mover(-7)} aria-label="Semana anterior">‹</button>
        <strong>Semana del {nombreDia(lunes)}</strong>
        <button className="secundario" onClick={() => mover(7)} aria-label="Semana siguiente">›</button>
      </div>

      {datos?.lunes === lunes ? (
        <form key={lunes} onSubmit={guardar}>
          {dias.map((fecha) => (
            <details key={fecha} className="dia" open={fecha === hoy()}>
              <summary>{nombreDia(fecha)}</summary>
              {comidas.map((c) => {
                const plato = buscar(fecha, c)
                return (
                  <label key={c} className="fecha">
                    {c} {plato && `· comen ${datos.total - plato.ausencias_comida.length}`}
                    <input name={`${fecha}|${c}`} defaultValue={plato?.descripcion ?? ''} placeholder="Sin publicar" />
                  </label>
                )
              })}
            </details>
          ))}
          <button>Guardar semana</button>
        </form>
      ) : <p>Cargando…</p>}

      <button className="secundario" onClick={() => ejecutar(async () =>
        (await menuService.copiarSemana(lunes))
          ? 'Semana anterior copiada, sin reemplazar lo ya escrito.'
          : 'La semana anterior no tiene menú.')}>
        Copiar semana anterior
      </button>
      {mensaje && <p role="status">{mensaje}</p>}

      {sugerencias.length > 0 && <h2>Sugerencias</h2>}
      {sugerencias.map((s) => <p key={s.id}><strong>{s.perfiles.nombre}:</strong> {s.texto}</p>)}
    </>
  )
}