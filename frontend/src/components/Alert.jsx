import Icon from "./Icon.jsx";

/* Mensaje de exito o de error dentro de una tarjeta o formulario.

   La rúbrica pide "mensajes visibles de exito y de error". Este componente
   y Toast son los dos unicos lugares donde se pintan, para que todos se
   vean igual.

   details es la lista que manda el backend en los errores 400: cada regla
   de validación que no se cumplio. Mostrarla es lo que convierte un
   "datos invalidos" inutil en algo que el usuario puede corregir. */
export default function Alert({ type = "error", message, details, onClose }) {
    if (!message) return null;

    return (
        <div className={`alert alert-${type}`} role="alert">
            <Icon name={type === "success" ? "check_circle" : "error"} filled={type === "success"} />

            <div className="alert-body">
                <strong>{message}</strong>

                {Array.isArray(details) && details.length > 0 && (
                    <ul className="alert-details">
                        {details.map((detail, index) => (
                            <li key={index}>{detail}</li>
                        ))}
                    </ul>
                )}
            </div>

            {onClose && (
                <button type="button" className="alert-close" onClick={onClose} aria-label="Cerrar">
                    <Icon name="close" size="sm" />
                </button>
            )}
        </div>
    );
}
