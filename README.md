# Catálogo Digital — versión PWA

Esta es la misma plantilla de catálogo (carrito, panel de administración,
exportación, personalización) con una capa de **Progressive Web App**
agregada encima. **No se tocó ni una línea de la lógica original** del
catálogo: todo lo nuevo vive en archivos separados o en un segundo
`<script>` que "envuelve" las funciones existentes sin reescribirlas.

## Archivos

```
index.html            ← el catálogo original + meta tags PWA + splash + banners
manifest.json          ← manifest estático (fallback)
service-worker.js      ← caché offline-first
offline.html            ← pantalla de respaldo sin conexión
404.html                ← página 404 personalizada
robots.txt / sitemap.xml
icons/                  ← set de íconos 72–512 + maskable + apple-touch-icon
```

## Cómo publicar en GitHub Pages

1. Crea un repositorio (por ejemplo `catalogo`).
2. Sube **todos** estos archivos a la raíz del repo (o a la carpeta `/docs`
   si prefieres esa configuración).
3. En GitHub → Settings → Pages, activa Pages apuntando a la rama `main`
   (carpeta raíz o `/docs`).
4. Tu catálogo quedará en `https://usuario.github.io/catalogo/`.
5. Edita `robots.txt` y `sitemap.xml` y reemplaza
   `https://usuario.github.io/catalogo/` por tu URL real.

No se necesita servidor PHP ni backend: todo es HTML, CSS y JS estático,
compatible 100% con GitHub Pages.

## Qué se agregó (resumen)

- **Manifest + iconos**: instalable en Android, iPhone y escritorio.
  El manifest también se regenera dinámicamente en el navegador (vía Blob)
  para reflejar el nombre y el color que el negocio configure en el panel.
- **Service Worker**: cachea el "app shell" (HTML, iconos, manifest) y usa
  `stale-while-revalidate` para imágenes externas (Drive, Unsplash, fuentes
  de Google), así el catálogo abre offline después de la primera visita.
- **Botón de instalación propio** ("📲 Instalar aplicación"): captura
  `beforeinstallprompt`, no usa el popup nativo del navegador, y se oculta
  solo cuando ya está instalada.
- **Aviso especial para iPhone**: como iOS no dispara `beforeinstallprompt`,
  se muestra un banner con instrucciones ("Compartir → Agregar a pantalla
  de inicio"). Se puede cerrar y no vuelve a aparecer.
- **Splash screen**: 700ms de fade + escala con el nombre/logo del negocio.
- **Indicador de conexión**: banner rojo cuando no hay internet, banner
  verde breve "Conexión restablecida" que además refresca la vista con los
  datos guardados localmente.
- **Aviso de actualización**: cuando publiques una nueva versión (sube el
  número en `CACHE_VERSION` dentro de `service-worker.js`), los usuarios
  con la app instalada ven "Hay una nueva versión disponible [Actualizar]".
- **Lazy loading** en las imágenes de producto y el logo.
- **Detección de dispositivo**: la etiqueta `<body>` recibe una clase
  `pwa-device-mobile` / `pwa-device-tablet` / `pwa-device-desktop` por si
  quieres afinar estilos por tipo de pantalla.
- **Transiciones suaves**: al abrir el carrito, el panel de administrador
  y al filtrar/buscar productos.
- **404.html, robots.txt y sitemap.xml** listos para GitHub Pages y SEO.

## Iconos

Los íconos en `icons/` son un **placeholder genérico** (bolsa de compras
en verde marca). Cuando definas el logo real de cada negocio, reemplaza
los 9 archivos PNG por versiones del logo en esos mismos tamaños y nombres
(72, 96, 128, 144, 152, 192, 384, 512, más `icon-maskable-512.png` y
`apple-touch-icon.png`). Cualquier generador de íconos PWA online (buscando
"pwa icon generator") te da el set completo a partir de una sola imagen.

## Versionado

Para forzar que los usuarios instalados reciban una actualización:

1. Cambia `CACHE_VERSION` en `service-worker.js` (ej. `"v1.0.1"`).
2. Vuelve a subir los archivos a GitHub Pages.
3. La próxima vez que un usuario abra la app, verá el aviso de actualización.

## Auditoría Lighthouse

Para revisar Performance/Accessibility/Best Practices/SEO/PWA:
1. Publica el sitio (Lighthouse necesita HTTPS real; `usuario.github.io` ya
   lo cumple).
2. Abre el sitio en Chrome → DevTools → pestaña **Lighthouge** → "Analyze
   page load".
3. Si algo baja de 90, la pestaña de auditoría te dice exactamente qué
   recurso o meta tag falta — normalmente es un tamaño de imagen de producto
   muy grande sin optimizar (eso depende del contenido que cargue cada
   negocio, no de la plantilla).
