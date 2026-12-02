import { createContext, useContext, useEffect, useState } from "react";

import { api, getToken, saveToken, clearToken } from "../api/client";

/* Contexto de sesión.

   Un contexto de React es un valor que se declara una vez arriba del arbol
   y cualquier componente de abajo puede leer sin que haya que ir pasando
   props de padre a hijo. Aquí guarda el usuario que inicio sesión y las
   funciones para entrar, registrarse y salir.

   Lo usan: la barra de navegacion (para el nombre), ProtectedRoute (para
   decidir si deja pasar) y las pantallas de login y registro. */

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);

    // Arranca en true: hasta que no sepamos si el token guardado sirve, no
    // se puede decidir si mostrar el mapa o mandar al login.
    const [loading, setLoading] = useState(true);

    /* Al cargar la página puede haber un token en localStorage de una sesión
       anterior. Que exista no significa que siga siendo valido: pudo haber
       caducado o el usuario pudo haber sido borrado. Por eso se pregunta al
       backend con GET /api/auth/me antes de dar la sesión por buena. */
    useEffect(() => {
        async function restoreSession() {
            if (!getToken()) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.me();
                setUser(response.data);
            } catch {
                // Token caducado o invalido: se tira y se empieza de cero
                clearToken();
                setUser(null);
            } finally {
                setLoading(false);
            }
        }

        restoreSession();
    }, []);

    async function login(email, password) {
        const response = await api.login(email, password);

        saveToken(response.data.token);
        setUser(response.data.user);

        return response.data.user;
    }

    async function register(name, email, password) {
        const response = await api.register(name, email, password);

        // El backend ya devuelve el token, así que el registro deja la
        // sesión iniciada y no hay que volver a escribir las credenciales.
        saveToken(response.data.token);
        setUser(response.data.user);

        return response.data.user;
    }

    function logout() {
        clearToken();
        setUser(null);
    }

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/* Atajo para no repetir useContext(AuthContext) en cada componente. */
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth debe usarse dentro de <AuthProvider>");
    }

    return context;
}
