# Raúl Junquera — Game Developer

Portfolio bilingüe con React, TypeScript, Vite y Three.js.

## Desarrollo

```sh
npm install
npm run dev
```

- `npm run build`: comprueba TypeScript y genera `dist/`.
- `npm run lint`: ejecuta ESLint.
- `npm run preview`: sirve la compilación de producción.

## Estructura

- `src/App.tsx`: rutas. `/es` y `/en` seleccionan idioma; cualquier otra ruta redirige al idioma del navegador (o `en` por defecto).
- `src/Portfolio.tsx`: página completa (portada, proyectos, experiencia, skills, contacto), HUD, cursor, sonidos y easter egg (Konami).
- `src/ProjectModal.tsx`: ficha de proyecto (Esc, ← →).
- `src/particleField.ts`: galaxia de partículas Three.js del fondo (se carga en un chunk aparte).
- `src/sound.ts`: blips de interfaz con Web Audio.
- `src/data.ts`: datos sin traducir: proyectos, fechas, enlaces, CV por idioma.
- `src/i18n/`: textos traducibles (`es.ts`, `en.ts`).
- `src/index.css`: estilos.
- `public/images/` y `public/docs/`: imágenes y CV.

## Añadir un idioma

1. Crea `src/i18n/<código>.ts` exportando un objeto `Messages` (copia `en.ts`; TypeScript avisa si falta alguna clave).
2. Regístralo en `messages` de `src/i18n/index.ts`.
3. Añade su CV en `CV_FILES` de `src/data.ts`.

La ruta `/<código>`, el selector de idioma, `hreflang` y `<html lang>` se generan solos.

## Accesibilidad y movimiento

Con `prefers-reduced-motion` se desactivan scramble, parallax, revelado al hacer scroll, inclinación de tarjetas y la repulsión de partículas. Las tarjetas son accesibles con teclado; la ficha es un diálogo modal con foco gestionado.

## Material de proyectos

Añade `cover`, `live` o `code` al proyecto en `src/data.ts`, y su descripción en `projects` de cada idioma. Sin descripción se muestra un texto provisional.

## Despliegue

Publica `dist/` en un alojamiento estático y configura una redirección de todas las rutas a `index.html` (SPA) para que `/es` y `/en` funcionen al recargar.
