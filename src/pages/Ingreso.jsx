import { useState } from 'react'
import Lottie from 'lottie-react'
import animacion from '../assets/bienvenida.json'
import { authService } from '../services/authService.js'
import CampoFlotante from '../components/CampoFlotante.jsx'
import Ojo from '../components/Ojo.jsx'

export default function Ingreso() {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [verClave, setVerClave] = useState(false)
  const [ayuda, setAyuda] = useState(false)

  async function enviar(e) {
    e.preventDefault()
    const { correo, clave } = Object.fromEntries(new FormData(e.target))
    setEnviando(true)
    setError('')
    try {
      await authService.ingresar(correo, clave)
    } catch {
      setError('No pudimos iniciar sesión. Revisa el correo, la contraseña y la conexión.')
      setEnviando(false)
    }
  }

  return (
    <main className="ingreso">
      <header className="cabecera">
        <div className="mascota">
          <Lottie animationData={animacion} loop aria-hidden="true" />
        </div>
      </header>

      <section className="hoja">
        <h1>Ingresar</h1>
        <p className="saludo">¡Qué bueno verte de nuevo!</p>
        <form onSubmit={enviar}>
          <CampoFlotante etiqueta="Correo" name="correo" type="email" autoComplete="username" />
          <CampoFlotante etiqueta="Contraseña" name="clave" type={verClave ? 'text' : 'password'} autoComplete="current-password">
            <button type="button" className="ojo" onClick={() => setVerClave(!verClave)}
              aria-label={verClave ? 'Ocultar contraseña' : 'Mostrar contraseña'}>
              <Ojo abierto={!verClave} />
            </button>
          </CampoFlotante>
          {error && <p role="alert">{error}</p>}
          <button disabled={enviando}>{enviando ? 'Ingresando…' : 'Continuar'}</button>
        </form>
        <button type="button" className="enlace" onClick={() => setAyuda(!ayuda)}>¿Necesitas ayuda?</button>
        {ayuda && <p>Pide al administrador que revise tu cuenta o restablezca tu contraseña.</p>}
      </section>
    </main>
  )
}