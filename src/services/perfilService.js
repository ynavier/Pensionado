import { supabase } from '../supabase.js'

export const perfilService = {
  async obtener(id) {
    const { data, error } = await supabase
      .from('perfiles').select('nombre, rol, activo').eq('id', id).single()
    if (error) throw error
    return data
  },
}
