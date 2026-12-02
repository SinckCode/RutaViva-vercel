import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuracion minima de Vite: el plugin de React y nada mas.
// La URL de la API no se pone aqui, va en el .env como VITE_API_URL.
export default defineConfig({
    plugins: [react()],
    server: {
        port: 5173
    }
});
