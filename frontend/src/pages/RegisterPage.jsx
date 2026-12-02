import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import Alert from "../components/Alert.jsx";
import AuthAside from "../components/AuthAside.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";

/* Vista 2 de 5: registro de usuarios.

   Hay dos capas de validación y las dos hacen falta:

     - Aquí, en el navegador: avisa al instante y evita un viaje al
       servidor por una contraseña corta.
     - En el backend (auth.validator + el esquema de Mongoose): es la que
       de verdad protege, porque cualquiera puede mandar un POST a la API
       sin pasar por este formulario.

   La confirmacion de contraseña solo existe aquí: al backend se le manda
   una sola contraseña, no tiene sentido que compruebe que el usuario la
   escribio dos veces igual. */
export default function RegisterPage() {
    const { register, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirm: ""
    });

    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (!loading && isAuthenticated) {
        return <Navigate to="/mapa" replace />;
    }

    // Un solo manejador para los cuatro campos, usando el name del input
    function handleChange(event) {
        const { name, value } = event.target;

        setForm((previous) => ({ ...previous, [name]: value }));
    }

    const passwordsMatch = form.confirm === "" || form.password === form.confirm;

    /* Indicador de fuerza de la contraseña: cuenta cuántas condiciones
       cumple. Es solo una guía para el usuario; la regla que de verdad
       se exige (mínimo 8 caracteres) la valida el backend. */
    const fuerza = [
        form.password.length >= 8,
        form.password.length >= 12,
        /[A-Z]/.test(form.password),
        /[0-9]/.test(form.password)
    ].filter(Boolean).length;

    const nivelFuerza =
        fuerza <= 1
            ? { texto: "Débil", color: "var(--error)" }
            : fuerza <= 3
                ? { texto: "Aceptable", color: "var(--warning)" }
                : { texto: "Buena", color: "var(--success)" };

    async function handleSubmit(event) {
        event.preventDefault();
        setError(null);

        if (form.password !== form.confirm) {
            setError({ message: "Las contraseñas no coinciden." });
            return;
        }

        setSubmitting(true);

        try {
            await register(form.name.trim(), form.email.trim(), form.password);

            // El backend devuelve el token al registrar, así que ya entra
            navigate("/mapa", { replace: true });
        } catch (apiError) {
            setError(apiError);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="auth-layout">
            <AuthAside />

            <section className="auth-panel">
                <form className="auth-card" onSubmit={handleSubmit}>
                    <span className="eyebrow">RutaViva</span>
                    <h1>Crear cuenta</h1>
                    <p className="muted">
                        Registrate para aportar sitios y reseñas al mapa.
                    </p>

                    <Alert
                        type="error"
                        message={error?.message}
                        details={error?.details}
                        onClose={() => setError(null)}
                    />

                    <div className="form-group">
                        <label htmlFor="register-name">Nombre completo</label>

                        <div className="input-icon">
                            <Icon name="person" size="sm" />
                            <input
                                id="register-name"
                                name="name"
                                type="text"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Maria Hernández"
                                minLength={3}
                                maxLength={60}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-email">Correo electrónico</label>

                        <div className="input-icon">
                            <Icon name="mail" size="sm" />
                            <input
                                id="register-email"
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="maria@ejemplo.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-password">Contraseña</label>

                        <div className="input-icon">
                            <Icon name="lock" size="sm" />
                            <input
                                id="register-password"
                                name="password"
                                type="password"
                                value={form.password}
                                onChange={handleChange}
                                minLength={8}
                                required
                            />
                        </div>

                        <small className="form-help">Mínimo 8 caracteres.</small>

                        {form.password !== "" && (
                            <small className="form-help" aria-live="polite">
                                Fuerza:{" "}
                                <strong style={{ color: nivelFuerza.color }}>
                                    {nivelFuerza.texto}
                                </strong>
                            </small>
                        )}
                    </div>

                    <div className="form-group">
                        <label htmlFor="register-confirm">Confirmar contraseña</label>

                        <div className="input-icon">
                            <Icon name="lock" size="sm" />
                            <input
                                id="register-confirm"
                                name="confirm"
                                type="password"
                                className={passwordsMatch ? "" : "input-error"}
                                value={form.confirm}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {!passwordsMatch && (
                            <small className="form-help form-help-error">
                                Las contraseñas no coinciden.
                            </small>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="button button-primary button-block"
                        disabled={submitting || !passwordsMatch}
                    >
                        {submitting && <span className="spinner spinner-inline" />}
                        {submitting ? "Creando cuenta..." : "Crear cuenta"}
                    </button>

                    <div className="auth-divider"><span>o</span></div>

                    <p className="auth-switch">
                        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
                    </p>

                    <footer className="auth-footer">
                        <p>Universidad La Salle Bajío · Aplicación de Sistemas Geo-Referenciados</p>
                        <p>Giorgio Téllez · Guillermo Hernández · Samuel Guzmán · Ángel Onesto</p>
                        <p>Grupo 712 · 2026</p>
                    </footer>
                </form>
            </section>
        </div>
    );
}
