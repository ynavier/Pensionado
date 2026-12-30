export default function CampoFlotante({ etiqueta, children, ...props }) {
  return (
    <div className="campo">
      <input id={props.name} placeholder=" " required {...props} />
      <label htmlFor={props.name}>{etiqueta}</label>
      {children}
    </div>
  )
}