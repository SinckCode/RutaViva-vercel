import { useEffect } from "react";

import Icon from "./Icon.jsx";

/* Notificacion flotante de la esquina superior derecha.

   Se usa para confirmar las acciones que SI salieron bien (guardar,
   editar, borrar). Los errores se quedan en el Alert del formulario,
   junto al campo que hay que corregir: un error que se va solo a los
   cuatro segundos no sirve de nada.

   El temporizador se limpia en el return del efecto. Sin eso, si llegan
   dos avisos seguidos, el temporizador del primero cerraria al segundo
   antes de tiempo. */
export default function Toast({ message, description, type = "success", onClose }) {
    useEffect(() => {
        if (!message) return undefined;

        const timer = setTimeout(onClose, 4000);

        return () => clearTimeout(timer);
    }, [message, onClose]);

    if (!message) return null;

    return (
        <aside className={`toast toast-${type}`} role="status">
            <span className="toast-bar" />

            <span className="toast-icon">
                <Icon name={type === "success" ? "check_circle" : "error"} size="sm" filled />
            </span>

            <div className="toast-body">
                <strong>{message}</strong>
                {description && <span>{description}</span>}
            </div>

            <button type="button" className="alert-close" onClick={onClose} aria-label="Cerrar">
                <Icon name="close" size="sm" />
            </button>
        </aside>
    );
}
