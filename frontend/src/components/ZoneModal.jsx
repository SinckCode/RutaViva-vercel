import { useEffect, useState } from "react";

import Alert from "./Alert.jsx";
import Icon from "./Icon.jsx";

const COLORS = ["#7a5af8", "#1570ef", "#12b76a", "#d9a441", "#b4451f", "#ee46bc"];

/* Ventana que aparece justo después de dibujar un polígono en el mapa.

   La rúbrica pide que el usuario "dibuje zonas y les asigne un nombre".
   Geoman entrega los vértices, pero el nombre tiene que pedirlo alguien:
   es este diálogo.

   El anillo (ring) ya viene en el orden [longitud, latitud] y cerrado,
   porque es lo que devuelve toGeoJSON() de Leaflet. Aquí no se toca: se
   manda tal cual al backend. */
export default function ZoneModal({ open, ring, error, saving, onSave, onCancel }) {
    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [color, setColor] = useState(COLORS[0]);

    /* El componente no se desmonta al cerrarse (solo devuelve null), así
       que su estado sobrevive. Sin este efecto, la segunda zona que se
       dibujara aparecería con el nombre de la primera ya escrito. */
    useEffect(() => {
        if (open) {
            setName("");
            setDescription("");
            setColor(COLORS[0]);
        }
    }, [open]);

    if (!open) return null;

    function handleSubmit(event) {
        event.preventDefault();

        onSave({
            name: name.trim(),
            description: description.trim(),
            color,
            coordinates: ring
        });
    }

    // El último vertice repite al primero para cerrar el anillo: no cuenta
    const vertexCount = Array.isArray(ring) ? ring.length - 1 : 0;

    return (
        <div className="modal-backdrop" onClick={onCancel}>
            <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <h3>Nombra la zona que acabas de dibujar</h3>
                    <p className="muted">
                        El polígono se guardará en MongoDB como GeoJSON Polygon y volverá
                        a cargarse cada vez que abras la aplicación.
                    </p>

                    <Alert type="error" message={error?.message} details={error?.details} />

                    <div className="form-group">
                        <label htmlFor="zone-name">Nombre de la zona</label>
                        <input
                            id="zone-name"
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Centro Histórico"
                            minLength={3}
                            maxLength={60}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="zone-description">
                            Descripción (opcional)
                        </label>
                        <textarea
                            id="zone-description"
                            rows={2}
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            maxLength={200}
                        />
                    </div>

                    <div className="form-group">
                        <label>Color</label>

                        <div className="color-picker">
                            {COLORS.map((option) => (
                                <button
                                    key={option}
                                    type="button"
                                    className={`color-swatch ${color === option ? "is-selected" : ""}`}
                                    style={{ background: option }}
                                    onClick={() => setColor(option)}
                                    aria-label={`Color ${option}`}
                                />
                            ))}
                            <span className="cell-mono">{color}</span>
                        </div>
                    </div>

                    <div className="info-note">
                        <Icon name="timeline" size="sm" />
                        <span>
                            El polígono tiene <strong>{vertexCount} vértices</strong>. Se
                            guardará con el punto de cierre que exige GeoJSON.
                        </span>
                    </div>

                    <div className="modal-actions">
                        <button type="button" className="button button-ghost" onClick={onCancel}>
                            Descartar
                        </button>
                        <button type="submit" className="button button-primary" disabled={saving}>
                            {saving && <span className="spinner spinner-inline" />}
                            {saving ? "Guardando..." : "Guardar zona"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
