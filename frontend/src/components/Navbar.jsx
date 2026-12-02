import { NavLink, useNavigate } from "react-router-dom";

import Icon from "./Icon.jsx";
import { useAuth } from "../context/AuthContext.jsx";

/* Barra superior con la navegacion entre las tres vistas internas y los
   datos del usuario de la sesión.

   NavLink es como un enlace normal pero sabe si su ruta es la activa: le
   pone la clase "active" sola, sin que haya que comparar URLs a mano. */
export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        navigate("/login", { replace: true });
    }

    // "Ángel David Onesto" -> "AO"
    const initials = (user?.name || "")
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");

    return (
        <header className="navbar">
            <div className="navbar-brand">
                <span className="navbar-mark">
                    <Icon name="explore" />
                </span>
                <span className="navbar-name">RutaViva</span>
            </div>

            <nav className="navbar-links">
                <NavLink to="/mapa">Mapa</NavLink>
                <NavLink to="/catalogos">Catálogos</NavLink>
                <NavLink to="/estadisticas">Estadísticas</NavLink>
            </nav>

            <div className="navbar-user">
                <div className="user-pill">
                    <span className="avatar">{initials || "?"}</span>
                    <span className="user-pill-name">{user?.name}</span>
                    <span className="chip chip-role">{user?.role}</span>
                </div>

                <button type="button" className="button button-ghost button-small" onClick={handleLogout}>
                    <Icon name="logout" size="sm" />
                    Cerrar sesión
                </button>
            </div>
        </header>
    );
}
