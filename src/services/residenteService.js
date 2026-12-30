import { supabase } from '../supabase.js'

const revisar = ({ data, error }) => { if (error) throw error; return data }
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

export const residenteService = {
  async listar() {
    const data = revisar(await supabase
      .from('perfiles')
      .select('id, nombre, telefono, acudiente, estadias(id, habitaciones(numero))')
      .eq('rol', 'residente')
      .is('estadias.fecha_salida', null)
      .order('nombre'))
    return data.map(({ estadias, ...r }) => ({ ...r, estadia: estadias[0] }))
  },
  async actualizar(id, datos) {
    revisar(await supabase.from('perfiles').update(datos).eq('id', id))
  },
  async asignar(datos) {
    revisar(await supabase.from('estadias').insert(datos))
  },
  async retirar(estadiaId) {
    revisar(await supabase.from('estadias').update({ fecha_salida: hoy() }).eq('id', estadiaId))
  },
}