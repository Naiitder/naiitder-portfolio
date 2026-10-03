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

## Estructura e interacción

- `src/App.tsx`: navegación, portada, perfil, experiencia laboral, estudios y contacto. Experiencia y estudios tienen apartados independientes.
- `src/ProjectJourney.tsx`: galería con los seis proyectos visibles por defecto, filtros, entrada escalonada que se repite al volver a entrar en pantalla y parallax sutil en las capturas. Los proyectos abren una ficha con enlaces y detalles reales.
- `src/ProjectMedia.tsx`: muestra `cover` o la primera imagen de `gallery`. Si no hay imágenes, presenta una portada tipográfica señalando que faltan capturas; no simula el juego.
- `src/SkillsPanel.tsx`: habilidades siempre visibles, categorías y detalle de su aplicación. Sin porcentajes de dominio inventados.
- `src/World.tsx`: portal 3D de la portada. Al bajar, el lienzo se amplía y la cámara atraviesa el portal hacia la galería. El botón y el enlace de proyectos recorren la misma transición; rueda, teclado y gestos táctiles permiten interrumpirla.
- `src/data.ts`: datos de proyectos, experiencia, formación, enlaces y CV en español e inglés.
- `src/App.css`, `src/ProjectJourney.css`, `src/index.css`: estilos.
- `public/images/` y `public/docs/`: imágenes y CV.

## Accesibilidad y movimiento

Scroll nativo y diseño adaptable. El contenido se muestra independientemente de las animaciones de entrada. La preferencia de movimiento reducido y el botón de pausa desactivan el movimiento de las tarjetas y el portal. Las fichas utilizan un diálogo nativo con cierre mediante Escape y restauración del foco.

## Material de proyectos

Carpentry utiliza su captura real. Los demás proyectos tienen una portada tipográfica hasta añadir capturas. Añade `cover`, `gallery` o `video` a los datos de ambos idiomas para mostrar material real. La galería y la ficha comparten la misma portada.

Publica `dist/` en un alojamiento estático y configura una redirección a `index.html` para las rutas `/es` y `/en`. Las fuentes se sirven desde Google Fonts con alternativas locales.
