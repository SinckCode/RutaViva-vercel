import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";

import Alert from "../components/Alert.jsx";
import AuthAside from "../components/AuthAside.jsx";
import Icon from "../components/Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";

/* Vista 1 de 5: inicio de sesión.

   Las credenciales NO se comprueban aquí. El formulario solo las manda a
   POST /api/auth/login; es el backend quien busca el correo en MongoDB y
   compara la contraseña contra el hash de bcrypt. Si algo no cuadra
   responde 401 y el mensaje se pinta tal cual en el Alert de arriba. */
export default function LoginPage() {
    const { login, isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    // Si ya hay sesión no tiene sentido ver el login
    if (!loading && isAuthenticated) {
        return <Navigate to="/mapa" replace />;
    }

    async function handleSubmit(event) {
        // Sin esto el navegador recargaria la página al enviar el formulario
        event.preventDefault();

        setError(null);
        setSubmitting(true);

        try {
            await login(email.trim(), password);

            // Vuelve a donde quería entrar, o al mapa si entro directo
            navigate(location.state?.from || "/mapa", { replace: true });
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
                    <h1>Iniciar sesión</h1>
                    <p className="muted">
                        Entra con tu cuenta para ver el mapa y registrar sitios.
                    </p>

                    <Alert
                        type="error"
                        message={error?.message}
                        details={error?.details}
                        onClose={() => setError(null)}
                    />

                    <div className="form-group">
                        <label htmlFor="login-email">Correo electrónico</label>

                        <div className="input-icon">
                            <Icon name="mail" size="sm" />
                            <input
                                id="login-email"
                                type="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="profesor@rutaviva.mx"
                                autoComplete="email"
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="login-password">Contraseña</label>

                        <div className="input-icon">
                            <Icon name="lock" size="sm" />
                            <input
                                id="login-password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="••••••••"
                                autoComplete="current-password"
                                required
                            />
                            <button
                                type="button"
                                className="input-button"
                                onClick={() => setShowPassword((visible) => !visible)}
                                aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            >
                                <Icon name={showPassword ? "visibility_off" : "visibility"} size="sm" />
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="button button-primary button-block"
                        disabled={submitting}
                    >
                        {submitting && <span className="spinner spinner-inline" />}
                        {submitting ? "Entrando..." : "Entrar"}
                    </button>

                    <div className="auth-divider"><span>o</span></div>

                    <p className="auth-switch">
                        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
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
