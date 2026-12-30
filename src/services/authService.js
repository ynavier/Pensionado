import { supabase } from '../supabase.js'

export const authService = {
  async obtenerSesion() {
    const { data } = await supabase.auth.getSession()
    return data.session
  },
  alCambiarSesion(callback) {
    const { data } = supabase.auth.onAuthStateChange((_evento, sesion) => callback(sesion))
    return () => data.subscription.unsubscribe()
  },
  async ingresar(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  },
  salir: () => supabase.auth.signOut(),
}
