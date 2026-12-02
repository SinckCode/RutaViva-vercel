import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

import "./styles/global.css";

/* Punto de entrada. Se monta React sobre el div#root del index.html y se
   envuelve la aplicación en dos proveedores:

     BrowserRouter  -> habilita las rutas con URL de verdad (/mapa, /login)
     AuthProvider   -> pone la sesión a disposicion de todos los componentes

   StrictMode es una ayuda de desarrollo: monta cada componente dos veces
   para delatar efectos mal limpiados. No se ejecuta en produccion. */
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <AuthProvider>
                <App />
            </AuthProvider>
        </BrowserRouter>
    </StrictMode>
);
