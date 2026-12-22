# GIT.md — Estrategia de ramas

El trabajo de la IA va en ramas propias para que se vea qué generó y se pueda revisar antes de integrarlo.

## Ramas principales
- `main`: versión estable. No se trabaja directamente aquí.
- `manual`: cambios hechos a mano por la autora.

## Ramas de la IA

| Rama | Qué hace |
|---|---|
| `ia/js-nativo` | Sustituye GSAP, ScrollTrigger y Lenis por JavaScript nativo |
| `ia/responsive-movil` | Corrige los títulos que se salían de la pantalla en móvil |
| `ia/accesibilidad-semantica` | Aplica `SKILLS.md`: `alt`, contraste, `defer` y sin estilos en línea |
| `ia/documentacion` | `README`, `PLAN`, `AGENTS`, `SKILLS` y `GIT` |
| `ia/fotos` | Coloca las fotos elegidas por la autora y ajusta su encuadre |
| `ia/fichas-fauna` | Corrige tres fichas de especies que apuntaban a una región inexistente |
| `ia/validacion-w3c` | Corrige los errores que señala el validador del W3C |
| `ia/idiomas` | Añade el selector de español, inglés, alemán y francés |
| `ia/tipografia` | Cambia Newsreader por Roboto Mono, a petición de la autora |

Cada rama parte de la anterior, así que se fusionan en ese orden.

## Flujo de trabajo
1. Crear la rama: `git checkout -b ia/nombre-de-la-tarea`.
2. La IA hace el cambio en esa rama.
3. Revisar con `SKILLS.md`.
4. Si está bien: `git checkout main` y `git merge --no-ff ia/nombre-de-la-tarea`.
5. Si no: corregir en la misma rama y volver a revisar.

## Commits
- Claros y en presente.
- Los de la IA empiezan por `ia:` y su autor es «Claude (IA)».
- Los de la autora van con su propio usuario.

## Punto de partida
La primera versión de la web se creó con Claude **antes de abrir este repositorio**. Por eso entra en un solo commit, `ia: añade la versión inicial de la web`, y el historial detallado empieza el 22-12-2026.

## Archivos de configuración
- `.gitignore`: deja fuera archivos del sistema, del editor y fotos sin optimizar.
- `.gitattributes`: unifica los finales de línea y marca imágenes y fuentes como binarias.
