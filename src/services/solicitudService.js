import { supabase } from '../supabase.js'

const revisar = ({ data, error }) => { if (error) throw error; return data }

export const tipos = { dano: 'Daño', queja: 'Queja' }
export const estados = { abierta: 'Abierta', en_proceso: 'En proceso', resuelta: 'Resuelta' }

export const solicitudService = {
  async listar(resueltas) {
    const consulta = supabase.from('solicitudes')
      .select('id, tipo, descripcion, estado, creada_en, perfiles(nombre)')
    const filtrada = resueltas ? consulta.eq('estado', 'resuelta') : consulta.neq('estado', 'resuelta')
    return revisar(await filtrada.order('creada_en', { ascending: false }).limit(30))
  },
  async crear(datos) {
    revisar(await supabase.from('solicitudes').insert(datos))
  },
  async cambiarEstado(id, estado) {
    revisar(await supabase.from('solicitudes').update({ estado }).eq('id', id))
  },
}