# FuturoCientífico

**Divulgación científica en español, artículos de actualidad, NOVA y recursos educativos de ciencia.**

🌐 **Web oficial:** [futurocientifico.es](https://futurocientifico.es) · [Instagram](https://www.instagram.com/futurocientifico2025/)

FuturoCientífico acerca la investigación y el pensamiento científico a estudiantes, docentes y cualquier persona curiosa. Combina una selección automatizada de publicaciones científicas con contenidos de divulgación y actividades interactivas.

## Qué encontrarás

- **Artículos científicos:** catálogo actualizado desde CurioScience, con enlace a la fuente original y traducción al español cuando está disponible.
- **NOVA:** fichas de divulgación con infografías, explicación y fuentes científicas.
- **Reto NOVA:** diez preguntas por edición semanal, con modo práctica y récords locales.
- **Misiones NOVA:** recorridos de lectura, actividad y minirreto.
- **Recursos y formación:** materiales y orientación en materias científicas.

## Arquitectura

- `src/pages/`: rutas de Astro.
- `src/components/`: componentes reutilizables.
- `src/data/`: datos de fichas, retos y misiones.
- `public/articles_enriched.json`: catálogo público de artículos.
- `scripts/`: enriquecimiento, traducción, verificación y automatización.
- `tests/`: pruebas de regresión; GitHub Actions ejecuta controles antes de publicar.

Astro 4, Tailwind CSS, Node.js 24, GitHub Actions y Vercel.

## Desarrollo y comprobaciones

```bash
npm ci
npm run dev
npm run build
node --test tests/*.test.mjs
node scripts/validar-datos.mjs
node scripts/audit-catalog.mjs public/articles_enriched.json
```

## Actualización automática del catálogo

[CurioScience](https://github.com/wowow88/curioscience) recopila las fuentes. CurioScience incluye 18 revistas adicionales con DOI, ISSN y fecha contrastados mediante Crossref ([revistas y política de consulta](https://github.com/wowow88/curioscience/blob/main/docs/research-sources-2026-12-15.md)). El flujo `.github/workflows/articles.yml` importa su catálogo, conserva el histórico, enriquece metadatos y completa títulos pendientes con servicios gratuitos configurados.

- Identidad por DOI o URL con parámetros funcionales; nunca se fusionan traducciones de títulos originales distintos.
- Se preservan traducciones válidas y fechas conocidas; una fecha ausente puede completarse a partir del mismo artículo con datos comprobados.
- Los originales se conservan cuando no hay traducción fiable. Los recuentos de títulos iguales no equivalen a errores; la clasificación automática es heurística.
- Los avisos de corrección y retractación se conservan identificados como tales.
- Los datos de auditoría histórica y las fuentes de verificación están en `docs/`.

El despliegue de producción se realiza desde `main` en Vercel; los cambios se prueban mediante pull requests. No se incluyen credenciales en el repositorio.

## Licencias

Código fuente: MIT License. Contenido educativo y artículos propios: Creative Commons BY-NC-SA 4.0. Las fuentes y materiales de terceros conservan sus licencias respectivas.

## Apóyanos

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
