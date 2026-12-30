import { supabase } from '../supabase.js'

export const habitacionService = {
  async listar() {
    const { data, error } = await supabase
      .from('habitaciones')
      .select('id, numero, capacidad, precio, en_mantenimiento, estadias(id)')
      .is('estadias.fecha_salida', null)
      .order('numero')
    if (error) throw error
    return data.map(({ estadias, ...h }) => ({ ...h, ocupados: estadias.length }))
  },
  async guardar({ id, ...datos }) {
    const tabla = supabase.from('habitaciones')
    const { error } = await (id ? tabla.update(datos).eq('id', id) : tabla.insert(datos))
    if (error) throw error
  },
}

export const miHabitacionService = {
  async obtener() {
    const { data, error } = await supabase
      .from('estadias')
      .select('fecha_ingreso, valor_mensual, habitaciones(numero, capacidad)')
      .is('fecha_salida', null)
      .maybeSingle()
    if (error) throw error
    return data
  },
}