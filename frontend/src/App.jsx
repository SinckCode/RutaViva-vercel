import { Navigate, Route, Routes } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import MapPage from "./pages/MapPage.jsx";
import CatalogPage from "./pages/CatalogPage.jsx";
import StatsPage from "./pages/StatsPage.jsx";

/* Mapa de rutas de la aplicación.

   Dos públicas  -> /login y /registro
   Tres privadas -> /mapa, /catalogos y /estadísticas

   Las privadas van envueltas en <ProtectedRoute>, que manda al login a
   quien no tenga sesión, y en <AppShell>, que les pone la barra superior
   y el pie. La ruta comodin "*" atrapa cualquier URL inventada. */

function AppShell({ children }) {
    return (
        <div className="app-shell">
            <Navbar />
            <main className="app-main">{children}</main>
            <Footer />
        </div>
    );
}

function Private({ children }) {
    return (
        <ProtectedRoute>
            <AppShell>{children}</AppShell>
        </ProtectedRoute>
    );
}

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/registro" element={<RegisterPage />} />

            <Route path="/mapa" element={<Private><MapPage /></Private>} />
            <Route path="/catalogos" element={<Private><CatalogPage /></Private>} />
            <Route path="/estadisticas" element={<Private><StatsPage /></Private>} />

            <Route path="/" element={<Navigate to="/mapa" replace />} />
            <Route path="*" element={<Navigate to="/mapa" replace />} />
        </Routes>
    );
}
