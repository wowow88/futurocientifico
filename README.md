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

scripts/eduflash_pipeline.py → Noticias educativas automáticas (eduflash.json)

scripts/enrich-articles.js → Mejora de artículos científicos (articles_enriched.json)

Workflows: daily-update.yml, eduflash.yml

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
