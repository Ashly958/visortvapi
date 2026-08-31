# 🚀 Visor TV API (`visortvapi`)

API REST y Motor de Señalización Digital en la nube para el sistema **Visor TV Pantallas Digitales**.

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-000000?style=for-the-badge&logo=express)](https://expressjs.com/)
[![Vercel](https://img.shields.io/badge/Vercel-Serverless%20API-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

---

## 🌟 Características
- **100% Nativo en Vercel:** Despliegue en 1 clic sin configuraciones complejas.
- **CORS Habilitado:** Permite conexiones seguras desde cualquier dominio frontend.
- **CRUD Completo:**
  - Autenticación JWT (`/api/auth.php`)
  - Sedes y Sucursales (`/api/sedes.php`)
  - Videos e Imágenes por URL / CDN (`/api/media.php`)
  - Sincronización en tiempo real para Smart TVs (`/api/playlist.php`)
  - Métricas de Dashboard (`/api/stats.php`)
  - Ajustes de reproducción (`/api/settings.php`)

---

## 🚀 Despliegue en Vercel (100% Gratis)

1. Sube este repositorio a tu cuenta de GitHub (ejemplo: `visortvapi`).
2. En tu cuenta de **[Vercel](https://vercel.com)**, haz clic en **"Add New..." ➔ "Project"**.
3. Importa el repositorio `visortvapi` y haz clic en **"Deploy"**.
4. ¡Listo! Vercel te entregará una URL como `https://visortvapi.vercel.app`.

---

## 💻 Ejecución Local

```bash
npm install
npm run dev
```
Servidor disponible en `http://localhost:8000`.
