# Costa Rica Wildlife Explorer · PEC 6 — Proyecto con IA

Web educativa e interactiva sobre la biodiversidad de Costa Rica: su fauna, sus ecosistemas, los centros de rescate y la conservación. Está construida con **HTML, CSS y JavaScript nativo**, con apoyo de inteligencia artificial.

> Este es el **proyecto con IA** (PEC 6). El proyecto final del módulo es el manual, [Tico Guide](https://github.com/dariasj04-collab/Tico-Guide-Project).

- **Autora:** Daniela Arias Jiménez · CEI, módulo de Diseño y Desarrollo Web
- **Sitio publicado:** <https://costa-rica-wildlife-explorer.vercel.app/>
- **Diseño en Figma (PEC 3):** [página «DISEÑO v2»](https://www.figma.com/design/GthzKGHtEBr2Yia828HlTT/?node-id=2257-2)
- **Wireframes en Figma (PEC 2):** [página «WIREFRAME v2»](https://www.figma.com/design/swcG8hGzQp8sPLukRGa84h/?node-id=193-2)

## Archivos de trabajo con IA

| Archivo | Para qué sirve |
|---|---|
| [`PLAN.md`](PLAN.md) | Estado de las tareas, historial y decisiones |
| [`AGENTS.md`](AGENTS.md) | Roles de la IA y sus reglas |
| [`SKILLS.md`](SKILLS.md) | Correcciones obligatorias y resultado de cada comprobación |
| [`GIT.md`](GIT.md) | Estrategia de ramas |

## Arquitectura

```mermaid
flowchart LR
    Figma[Figma · PEC 2 y 3] --> IA[Claude]
    IA --> HTML[HTML semántico]
    IA --> CSS[CSS]
    IA --> JS[JavaScript nativo]
    HTML --> Revision[Revisión de la autora]
    CSS --> Revision
    JS --> Revision
    Revision --> Main[Rama main]
```

## Páginas

| Página | Contenido | Interacción principal |
|---|---|---|
| `index.html` | Descenso desde el Chirripó hasta el océano | Altímetro con el scroll y linterna nocturna |
| `fauna.html` | Nueve especies | Filtros, fichas y juego «¿Quién se esconde?» |
| `ecosistemas.html` | Siete regiones | Mapa con zoom y perfil de altitud |
| `rescate.html` | Seis centros reales | Recorrido horizontal, filtro por zona y tarjetas giratorias |
| `conservacion.html` | Recuperación del bosque | Línea de tiempo y árbol de compromisos |

La web se puede leer en **español, inglés, alemán y francés** con el selector de la cabecera. Las traducciones están hechas con IA.

## Estructura

```
├── index.html, fauna.html, ecosistemas.html, rescate.html, conservacion.html
├── css/style.css        # variables, componentes, páginas y responsive
├── js/
│   ├── inicio.js        # detecta movimiento reducido y tipo de puntero
│   ├── animacion.js     # animaciones propias en JavaScript nativo
│   ├── data.js          # especies, regiones, centros, fuentes y créditos
│   ├── idiomas.js       # diccionario español, inglés, alemán y francés
│   ├── traductor.js     # selector de idioma
│   ├── core.js          # cabecera, menú, contadores y diálogos
│   └── home.js, fauna.js, eco.js, rescate.js, cons.js   # uno por página
├── assets/img/          # fotografías
├── prompts/             # prompt inicial completo
└── vendor/              # tipografías Inter Tight y Roboto Mono
```

Para verla en local, abre la carpeta con **Live Server** y entra en `index.html`.

## Herramientas de IA

| Herramienta | Para qué se usó |
|---|---|
| **Figma Make** | Primeros wireframes y primera propuesta visual (PEC 2 y 3) |
| **Claude** | Diseño y código de la web, versión v2 de los archivos de Figma, revisión técnica y borrador de esta documentación |

## Evolución del diseño

Empecé los wireframes y el diseño con **Figma Make**, pero los créditos se me acababan cada vez que pedía cambios y no pude llegar al resultado que buscaba. Por eso continué el diseño con **Claude**, hasta la versión actual de la web.

El prompt inicial pedía React y Vite, textos en inglés y cuatro páginas. La versión final usa HTML, CSS y JavaScript nativo, está en español y tiene cinco páginas, porque se añadió la de centros de rescate.

Después se actualizaron los archivos de Figma con una página «v2», creada con IA **a partir de la web ya hecha**. Las páginas originales se conservan en los mismos archivos para mostrar el punto de partida. El diseño v2 es una referencia: sus marcos llevan el nombre de cada foto, y las imágenes definitivas se ven en la web.

| Página | Cambio respecto al wireframe original |
|---|---|
| Inicio | Los bloques de tarjetas pasan a ser un descenso de la cumbre al océano |
| Fauna | De 6 a 9 especies, filtros sin buscador y un juego |
| Ecosistemas | De 5 a 7 regiones y un perfil de altitud |
| Rescate | De 4 a 6 centros; un filtro por zona sustituye al buscador y a los desplegables |
| Conservación | Línea de tiempo, metas del país y compromisos |

## Prompts principales

1. **Prompt inicial para Figma Make:** pedía una expedición interactiva por la fauna de Costa Rica, con fotografía a pantalla completa, titulares grandes, buscador y filtros, mapa de regiones y una sección de conservación. Está completo en [`prompts/prompt-inicial-figma-make.md`](prompts/prompt-inicial-figma-make.md).
2. «Crea una v2 para los wireframes de la PEC 2 y el diseño de la PEC 3», sin tocar la web y conservando los originales.
3. «Hagamos una carpeta aparte para ver cómo se visualiza la página con JavaScript nativo y ver qué tan diferente cambia».
4. Preparar los archivos `README`, `PLAN`, `AGENTS`, `SKILLS` y `GIT` según los ejemplos del profesor.

## Qué generó la IA y qué hice yo

| Generado con IA | Decidido o hecho por mí |
|---|---|
| HTML, CSS y JavaScript de las cinco páginas | Tema, páginas y objetivo de la web |
| Textos y selección de datos, con sus fuentes en `js/data.js` | Elección de la dirección visual final |
| Módulo `animacion.js`, que sustituye a tres librerías | Petición de probar JavaScript nativo en una copia antes de decidir |
| Correcciones de responsive y accesibilidad | Conservar los diseños originales junto a las v2 |
| Páginas v2 de Figma | Selección de fotos propias para Inicio, Fauna, Rescate y Conservación |
| Integración de la tipografía | Elección de Roboto Mono para los acentos |
| Encuadre y optimización de esas fotos | Revisión del resultado y cambio del texto de las tortugas para que coincida con la foto |

## Comparación con el proyecto manual

El proyecto manual es **Tico Guide**, una guía de viajes por Costa Rica maquetada a mano, con ayuda de IA en los wireframes, en dudas de JavaScript y en la redacción de su README. Los dos proyectos comparten el país y el objetivo de darlo a conocer; cambia el enfoque.

| | Tico Guide (manual) | Wildlife Explorer (IA) |
|---|---|---|
| Tema | Viajar por Costa Rica | Fauna y conservación |
| Páginas | 5 | 5 |
| Proceso | 33 commits entre el 15 de noviembre y el 21 de diciembre | Primera versión completa generada con IA y corregida después por ramas |
| Interacciones | Menú, slider, mapa y galería | Mapa con zoom, juego, línea de tiempo y animaciones con scroll, entre otras |
| Código | Más corto y fácil de seguir | Más extenso y complejo |

### Qué ha sido más rápido con IA

Tener las cinco páginas completas y añadir animaciones e interacciones que, con mi nivel actual de JavaScript, me habrían costado mucho más en el proyecto manual.

### Qué ha sido más difícil de controlar

El código. En Tico Guide tuve más control, porque lo construí desde cero. También me limitaron los créditos de Figma Make: no pude aplicar los prompts con todo el detalle que necesitaba. Además, la IA había añadido tres fotos sin indicar su origen, y las sustituí por otras de Unsplash.

### Qué partes del código hubo que corregir

- Tres librerías externas que la PEC no permite, sustituidas por JavaScript nativo.
- Títulos que se salían de la pantalla en móvil.
- Imágenes sin `alt` en el HTML y textos con poco contraste.

### Qué resultado visual es más fiel al diseño de la PEC 3

Los dos tienen un nivel de diseño parecido. Wildlife Explorer se alejó más de su diseño original, porque con Figma Make no pude llegar a lo que quería y lo continué con Claude. Creo que se alejó para bien: la página quedó más creativa y más interactiva, que era lo que yo buscaba desde el principio.

### Qué he aprendido al comparar ambos procesos

Con la página manual entendí mejor el código, porque pude ver desde cero cómo se hacía y cómo se estructuraba todo. A cambio, tuve más limitaciones con las animaciones y con JavaScript. Si la repitiera, me gustaría tener más experiencia en JavaScript para hacer más animaciones.

Lo bueno de la IA es que reduce las limitaciones creativas, sobre todo cuando se está empezando en el desarrollo web.

## Fuentes y créditos

Las fuentes de los datos y los autores de las fotografías están en `js/data.js` y se pueden consultar en la web, en «Fuentes y créditos de imágenes». El detalle de cada foto está en [`assets/img/README.md`](assets/img/README.md).
