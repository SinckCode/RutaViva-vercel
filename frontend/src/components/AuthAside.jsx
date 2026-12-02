import Icon from "./Icon.jsx";

/* Panel izquierdo compartido por las pantallas de login y de registro.

   Esta en su propio archivo por una razon muy simple: si estuviera
   copiado en las dos, al cambiar una se olvidaria la otra y las dos
   pantallas hermanas dejarian de parecerse. */
export default function AuthAside() {
    return (
        <aside className="auth-aside">
            <div className="auth-aside-brand">
                <Icon name="location_on" />
                RutaViva
            </div>

            <div className="auth-aside-copy">
                <h1>Descubre el León que no sale en las postales</h1>
                <p>Mapa colaborativo de sitios culturales, eventos y rutas de la ciudad.</p>
            </div>

            <p className="auth-aside-stats">16 sitios · 3 zonas · 8 eventos registrados</p>
        </aside>
    );
}
