import Alert from "./Alert.jsx";
import Icon from "./Icon.jsx";

/* Formulario de alta y edicion de un sitio.

   Es un componente CONTROLADO: cada input lee su valor de la variable de
   estado que vive en MapPage y la actualiza en cada tecla. Por eso el clic
   en el mapa puede rellenar latitud y longitud sin tocar el DOM: solo
   cambia el estado y React vuelve a pintar los dos campos.

   El mismo formulario sirve para crear y para editar. La única diferencia
   es si form.id tiene valor: si lo tiene, MapPage hace PATCH en vez de
   POST. No hacen falta dos formularios. */
export default function SiteForm({ form, categories, error, saving, onChange, onSubmit, onCancel }) {
    const isEditing = Boolean(form.id);

    function update(field, value) {
        onChange({ ...form, [field]: value });
    }

    return (
        <section className="card">
            <div className="card-title-row">
                <h2 className="card-title">
                    <Icon name={isEditing ? "edit_location_alt" : "add_location_alt"} size="sm" />
                    {isEditing ? "Editar sitio" : "Registrar sitio"}
                </h2>
                <span className={`chip ${isEditing ? "chip-editing" : "chip-new"}`}>
                    {isEditing ? "Editando" : "Nuevo"}
                </span>
            </div>

            <p className="card-help">
                <Icon name="touch_app" size="sm" />
                Haz clic sobre el mapa para capturar las coordenadas exactas.
            </p>

            <form onSubmit={onSubmit}>
                <Alert type="error" message={error?.message} details={error?.details} />

                <div className="form-group">
                    <label htmlFor="site-name">Nombre del sitio</label>
                    <input
                        id="site-name"
                        type="text"
                        value={form.name}
                        onChange={(event) => update("name", event.target.value)}
                        placeholder="Teatro Manuel Doblado"
                        minLength={4}
                        maxLength={90}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor="site-category">Categoría</label>
                    <select
                        id="site-category"
                        value={form.category}
                        onChange={(event) => update("category", event.target.value)}
                        required
                    >
                        <option value="">Selecciona una categoría</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.icon} {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="form-group">
                    <div className="label-row">
                        <label htmlFor="site-description">Descripción</label>
                        <span className="char-counter">{form.description.length} / 300</span>
                    </div>

                    <textarea
                        id="site-description"
                        rows={3}
                        value={form.description}
                        onChange={(event) => update("description", event.target.value)}
                        placeholder="Describe la relevancia histórica, el estilo arquitectónico o el atractivo principal..."
                        maxLength={300}
                    />
                </div>

                {/* Control segmentado: dos opciones excluyentes se leen mejor
                    así que en un desplegable, porque se ven las dos a la vez */}
                <div className="form-group">
                    <label>Costo de acceso</label>

                    <div className="segmented">
                        <button
                            type="button"
                            className={form.cost === "gratuito" ? "is-active" : ""}
                            onClick={() => update("cost", "gratuito")}
                        >
                            Gratuito
                        </button>
                        <button
                            type="button"
                            className={form.cost === "de_pago" ? "is-active" : ""}
                            onClick={() => update("cost", "de_pago")}
                        >
                            De pago
                        </button>
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="site-schedule">Horario</label>
                    <input
                        id="site-schedule"
                        type="text"
                        value={form.schedule}
                        onChange={(event) => update("schedule", event.target.value)}
                        placeholder="Martes a domingo 10:00 - 18:00"
                        maxLength={80}
                    />
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="site-latitude">Latitud</label>
                        <input
                            id="site-latitude"
                            className="input-mono"
                            type="number"
                            step="any"
                            min={-90}
                            max={90}
                            value={form.latitude}
                            onChange={(event) => update("latitude", event.target.value)}
                            placeholder="21.122300"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="site-longitude">Longitud</label>
                        <input
                            id="site-longitude"
                            className="input-mono"
                            type="number"
                            step="any"
                            min={-180}
                            max={180}
                            value={form.longitude}
                            onChange={(event) => update("longitude", event.target.value)}
                            placeholder="-101.680500"
                            required
                        />
                    </div>
                </div>

                <div className="form-actions">
                    <button type="submit" className="button button-primary" disabled={saving}>
                        {saving && <span className="spinner spinner-inline" />}
                        {saving ? "Guardando..." : isEditing ? "Guardar cambios" : "Guardar sitio"}
                    </button>

                    <button type="button" className="button button-ghost" onClick={onCancel}>
                        {isEditing ? "Cancelar edicion" : "Limpiar"}
                    </button>
                </div>
            </form>
        </section>
    );
}
