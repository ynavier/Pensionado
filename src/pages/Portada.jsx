import Lottie from 'lottie-react'
import animacion from '../assets/abby.json'

export default function Portada({ onEntrar }) {
  return (
    <main className="portada">
      <Lottie className="animacion" animationData={animacion} loop aria-hidden="true" />
      <h1>Bienvenido a Mi Pensionado</h1>
      <p>Tus pagos, el menú y tus solicitudes en un solo lugar.</p>
      <button onClick={onEntrar}>Ingresar</button>
    </main>
  )
}