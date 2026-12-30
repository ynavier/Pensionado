import { useEffect, useState } from 'react'
import { authService } from '../services/authService.js'
import { perfilService } from '../services/perfilService.js'

export function useSesion() {
  const [sesion, setSesion] = useState(undefined)
  const [resultado, setResultado] = useState({})

  useEffect(() => {
    authService.obtenerSesion().then(setSesion)
    return authService.alCambiarSesion(setSesion)
  }, [])

  const id = sesion?.user.id
  useEffect(() => {
    if (!id) return setResultado({})
    let vigente = true
    perfilService.obtener(id)
      .then((perfil) => vigente && setResultado({ id, perfil }))
      .catch(() => vigente && setResultado({ id, error: true }))
    return () => { vigente = false }
  }, [id])

  const actual = resultado.id === id ? resultado : {}
  return { sesion, perfil: actual.perfil, error: actual.error }
}
