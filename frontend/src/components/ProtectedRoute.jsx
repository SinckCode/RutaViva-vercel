import { Navigate, useLocation } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

/* Guardia de las vistas internas.

   Esta es la mitad de frontend del requisito "sin iniciar sesión no se
   puede entrar a las vistas internas". La otra mitad, la que de verdad
   protege los datos, es el middleware authenticate del backend: aunque
   alguien se saltara este componente, la API seguiria respondiendo 401.

   Mientras AuthContext comprueba el token guardado, loading es true y no
   se puede decidir todavia: si redirigieramos en ese momento, al recargar
   la página siempre saldria el login por un instante. */
export default function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="screen-centered">
                <div className="spinner" />
                <p className="muted">Verificando sesión...</p>
            </div>
        );
    }

    if (!isAuthenticated) {
        /* replace evita que el botón "atras" del navegador regrese a la
           vista protegida. En state se recuerda a donde quería ir, para
           mandarlo ahi después de iniciar sesión. */
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }

    return children;
}
