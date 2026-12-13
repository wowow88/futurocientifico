# FuturoCientífico 🌟

> Plataforma educativa que acerca la ciencia a las nuevas generaciones.

## 🚀 ¿Qué es?

**FuturoCientífico** es una web construida con Astro + TailwindCSS para:

- Publicar noticias científicas automatizadas (desde arXiv, Nature, etc.)
- Ofrecer formación: rutas científicas, orientación y recursos
- Monetizar de forma ética (donaciones, afiliación, ebooks)

## 📁 Estructura

- `/pages/` → Rutas del sitio (formación, artículos, etc.)
- `/src/components/` → Componentes visuales reutilizables
- `/content/es/` → Artículos en español (Markdown)
- `/public/` → Assets (favicon, logo, manifest, json dinámico)

## 💻 Tecnologías

- Astro
- TailwindCSS
- GitHub Actions (automatización)
- RSS Feeds + Markdown + JSON
- PWA con Service Worker, manifest y soporte offline

## 🧪 Comandos básicos

```bash
pnpm install
pnpm dev        # Desarrollo local
pnpm build      # Compilación para producción
```

## 🔄 Automatizaciones destacadas

scripts/enrich-articles.js → Mejora de artículos científicos (articles_enriched.json)

Workflow: articles.yml (actualización y traducción de artículos científicos)

## 📄 Licencias

Código fuente: MIT License

Contenido educativo y artículos: Creative Commons BY-NC-SA 4.0

## 🌐 Sitio en producción

https://futurocientifico.vercel.app

## ☕ Apóyanos

https://buymeacoffee.com/futurociene

## Vincular una ficha NOVA con Instagram

Cuando la ficha exista en `src/pages/nova/`, ejecuta desde la raíz:

```bash
node scripts/vincular-instagram-nova.mjs pfas-filtrar-no-es-destruir 'https://www.instagram.com/p/DgvB5q3DZCx/'
```

El comando guarda el enlace limpio para el componente `FuentesNova` y muestra la URL web etiquetada para compartir desde Instagram. El enlace queda disponible en producción tras el despliegue habitual. El componente registra `nova_source_click` si la persona ha permitido la analítica.

## Publicar fichas preparadas al detectar Instagram

El catálogo lee `src/data/cola-nova.json`. Una entrada preparada contiene
`slug`, `titulo`, `categoria`, `resumen`, `parrafos`, `fuente`,
`imagen` y `laminas` (cada una con `src`, `alt`, `ancho` y `alto`).
Para habilitar su publicación automática se indica `aprobada: true`,
`desde` (fecha y hora ISO 8601 con zona, a partir de la cual se espera el
post), y `ganchoInstagram` (primera línea exacta del pie de Instagram).
Las rutas de medios deben llevar a imágenes bajo `public/nova/`.

Cuando Metricool confirma un único post con ese gancho y fecha, la tarea
añade `instagram: { url, fecha }`. El despliegue crea la ficha y su acceso
desde NOVA. Una entrada sin ese campo queda fuera de la web. El repositorio
es público: solo se deben preparar aquí contenidos aptos para ese entorno.

## Reto NOVA semanal

`/reto-nova` carga la edición más reciente de `src/data/retos/`. Cada JSON fechado
contiene exactamente diez preguntas con cuatro opciones, índice correcto,
explicación, ficha NOVA publicada y fuente científica. Las ediciones son
inmutables: añadir un archivo nuevo conserva los enlaces y los récords anteriores.

Antes de publicar una edición:

```bash
node scripts/validar-retos.mjs
node --test tests/reto-nova.test.mjs
npm run build
```

La tarea semanal prepara preguntas de las publicaciones nuevas y completa con
repaso si es necesario. Debe revisar fidelidad a las fichas y fuentes, claridad,
una única respuesta correcta y ausencia de duplicados antes de fusionar. Si no
puede validar una edición, conserva la actual y comunica el bloqueo. La validación
estructural de CI no sustituye la revisión científica.

El juego puntúa hasta 700 por acertar y 300 por tiempo restante. El modo práctica
no tiene cronómetro ni bonus. Los récords son locales por edición y modo; no existe
clasificación pública. El código y las respuestas son públicos: no es un sistema
para evaluaciones oficiales ni competiciones con premios.

## Misiones NOVA y avatar común

`/misiones-nova` reúne recorridos de lectura, actividad y minirreto de tres
preguntas. Los datos están en `src/data/misiones-nova.json`. La insignia requiere
los tres pasos: lectura y actividad autodeclaradas y tres aciertos. El progreso
se guarda solo en localStorage, por misión y versión; no acredita formación ni
se sincroniza entre dispositivos. Incrementar `version` al cambiar una misión
que requiera reiniciar su progreso. Las preguntas iniciales proceden del banco
NOVA publicado, con la misma explicación y fuente.

`AvatarNova.astro` es el componente único para NOVA: proporción 2:3, borde curvo,
sombra y fondo compartidos con los personajes científicos. El icono de marca en
la cabecera sigue siendo FuturoCientífico. La tarjeta PNG del reto aplica el mismo
marco mediante recorte de canvas. No utilizar imágenes de NOVA sueltas en nuevas
páginas; reutilizar el componente.

Comprobar también `node --test tests/misiones-nova.test.mjs` antes de publicar.
