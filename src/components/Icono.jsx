const trazos = {
  cama: 'M3 18V6 M3 14h18v4 M21 14v-2a3 3 0 0 0-3-3h-7v5 M7 11h.01',
  personas: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M2 21a7 7 0 0 1 14 0 M17 4a4 4 0 0 1 0 7 M18 14a7 7 0 0 1 4 7',
  pago: 'M3 6h18v12H3z M3 10h18 M7 15h4',
  comida: 'M5 3v6a3 3 0 0 0 6 0V3 M8 3v18 M18 21V3c-3 2-4 6-3 11h3',
  herramienta: 'M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9 M14 6l3-3',
  campana: 'M6 9a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9 M10 21h4',
  recibo: 'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h6',
  grafica: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
}

export default function Icono({ nombre }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={trazos[nombre]} />
    </svg>
  )
}