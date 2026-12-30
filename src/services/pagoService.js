import { supabase } from '../supabase.js'

const revisar = ({ data, error }) => { if (error) throw error; return data }
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

export const periodoActual = () => `${hoy().slice(0, 7)}-01`

export const pagoService = {
  async diaPago() {
    return revisar(await supabase.from('configuracion').select('dia_pago').single()).dia_pago
  },
  async guardarDia(dia_pago) {
    revisar(await supabase.from('configuracion').update({ dia_pago }).eq('id', 1))
  },
  async generar() {
    revisar(await supabase.rpc('generar_mensualidades', { p_periodo: periodoActual() }))
  },
  async listar() {
    return revisar(await supabase
      .from('mensualidades_estado')
      .select('id, valor, fecha_limite, comprobante, estado_actual, estadias(perfiles(nombre), habitaciones(numero))')
      .eq('periodo', periodoActual())
      .order('id'))
  },
  async aprobar(id) {
    revisar(await supabase.from('mensualidades')
      .update({ estado: 'pagado', aprobado_en: new Date().toISOString(), motivo_rechazo: null }).eq('id', id))
  },
  async rechazar(id, motivo_rechazo) {
    revisar(await supabase.from('mensualidades').update({ estado: 'pendiente', motivo_rechazo }).eq('id', id))
  },
  async enlaceComprobante(ruta) {
    return revisar(await supabase.storage.from('comprobantes').createSignedUrl(ruta, 300)).signedUrl
  },
}

async function comprimir(archivo) {
  const imagen = await createImageBitmap(archivo)
  const escala = Math.min(1, 1280 / Math.max(imagen.width, imagen.height))
  const lienzo = document.createElement('canvas')
  lienzo.width = imagen.width * escala
  lienzo.height = imagen.height * escala
  lienzo.getContext('2d').drawImage(imagen, 0, 0, lienzo.width, lienzo.height)
  return new Promise((resolve, reject) =>
    lienzo.toBlob((b) => (b ? resolve(b) : reject(new Error('Imagen no válida'))), 'image/jpeg', 0.8))
}

export const misPagosService = {
  async listar() {
    return revisar(await supabase
      .from('mensualidades_estado')
      .select('id, periodo, valor, fecha_limite, estado_actual, motivo_rechazo')
      .order('periodo', { ascending: false }))
  },
  async enviar(id, archivo) {
    const { session } = revisar(await supabase.auth.getSession())
    const ruta = `${session.user.id}/${id}-${Date.now()}.jpg`
    revisar(await supabase.storage.from('comprobantes')
      .upload(ruta, await comprimir(archivo), { contentType: 'image/jpeg' }))
    revisar(await supabase.rpc('enviar_comprobante', { p_mensualidad: id, p_ruta: ruta }))
  },
}