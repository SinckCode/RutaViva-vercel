import Icon from "./Icon.jsx";

/* Diálogo de confirmacion para las acciones que borran algo.

   Se escribio a mano en vez de usar window.confirm() por dos motivos: el
   confirm del navegador bloquea toda la página y no se puede dar estilo.
   Este vive dentro del arbol de React y usa el mismo diseño que el resto. */
export default function ConfirmDialog({ open, title, message, confirmLabel = "Eliminar", onConfirm, onCancel }) {
    if (!open) return null;

    return (
        <div className="modal-backdrop" onClick={onCancel}>
            {/* stopPropagation evita que un clic dentro del diálogo lo cierre */}
            <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <h3>{title}</h3>
                <p className="muted">{message}</p>

                <div className="modal-actions">
                    <button type="button" className="button button-ghost" onClick={onCancel}>
                        Cancelar
                    </button>
                    <button type="button" className="button button-danger" onClick={onConfirm}>
                        <Icon name="delete" size="sm" />
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
