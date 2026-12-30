const s = (nombre, icono) => ({ nombre, icono })

export const roles = {
  admin: {
    nombre: 'Administrador',
    secciones: [
      s('Habitaciones', 'cama'), s('Residentes', 'personas'), s('Pagos', 'pago'), s('Menú', 'comida'),
      s('Solicitudes', 'herramienta'), s('Avisos', 'campana'), s('Gastos', 'recibo'), s('Reportes', 'grafica'),
    ],
  },
  residente: {
    nombre: 'Residente',
    secciones: [
      s('Mi habitación', 'cama'), s('Mis pagos', 'pago'), s('Menú', 'comida'),
      s('Mis solicitudes', 'herramienta'), s('Avisos', 'campana'), s('Mi perfil', 'personas'),
    ],
  },
}