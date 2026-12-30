import { supabase } from '../supabase.js'

const revisar = ({ data, error }) => { if (error) throw error; return data }

export const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })
export const comidas = ['desayuno', 'almuerzo', 'cena']
export const sumarDias = (fecha, dias) => {
  const d = new Date(`${fecha}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + dias)
  return d.toISOString().slice(0, 10)
}

export const menuService = {
  async delDia(fecha) {
    return revisar(await supabase.from('menu')
      .select('id, comida, descripcion, ausencias_comida(menu_id)').eq('fecha', fecha))
  },
  async semana(lunes) {
    return revisar(await supabase.from('menu')
      .select('id, fecha, comida, descripcion, ausencias_comida(menu_id)')
      .gte('fecha', lunes).lt('fecha', sumarDias(lunes, 7)))
  },
  async guardarSemana(filas, borrar) {
    if (filas.length) revisar(await supabase.from('menu').upsert(filas, { onConflict: 'fecha,comida' }))
    if (borrar.length) revisar(await supabase.from('menu').delete().in('id', borrar))
  },
  async copiarSemana(desde) {
    const previos = revisar(await supabase.from('menu').select('fecha, comida, descripcion')
      .gte('fecha', sumarDias(desde, -7)).lt('fecha', desde))
    if (previos.length) {
      revisar(await supabase.from('menu').upsert(
        previos.map((m) => ({ ...m, fecha: sumarDias(m.fecha, 7) })),
        { onConflict: 'fecha,comida', ignoreDuplicates: true }))
    }
    return previos.length
  },
  async totalResidentes() {
    const { count, error } = await supabase.from('estadias')
      .select('id', { count: 'exact', head: true }).is('fecha_salida', null)
    if (error) throw error
    return count
  },
  async cambiarAsistencia(menuId, noVoy) {
    const tabla = supabase.from('ausencias_comida')
    revisar(await (noVoy ? tabla.insert({ menu_id: menuId }) : tabla.delete().eq('menu_id', menuId)))
  },
  async sugerir(texto) {
    revisar(await supabase.from('sugerencias').insert({ texto }))
  },
  async sugerencias() {
    return revisar(await supabase.from('sugerencias')
      .select('id, texto, perfiles(nombre)').order('creada_en', { ascending: false }).limit(10))
  },
}