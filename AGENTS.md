# AGENTS.md — Agentes de IA del proyecto

Contexto y reglas para que cualquier asistente de IA trabaje en esta web de forma coherente.

## Proyecto

Web **frontend** estática sobre la biodiversidad de Costa Rica, con cinco páginas: `index.html`, `fauna.html`, `ecosistemas.html`, `rescate.html` y `conservacion.html`.

## Stack y restricciones

- **Solo frontend:** HTML5, CSS3 y JavaScript **nativo**.
- **Prohibido:** backend, CMS, frameworks y librerías externas.
- Archivos y carpetas en minúsculas, sin acentos ni espacios.
- Clases CSS con criterio BEM (`bloque__elemento`) y estados con `is-` (`is-open`).
- JavaScript en archivos externos con `defer`, salvo `inicio.js`, que va en el `<head>` para evitar parpadeos.

## Agentes

Todos los roles los ha desempeñado **Claude** (Anthropic). No son programas distintos: cada rol es un encargo con su responsabilidad y su rama.

| Rol | Responsabilidad | Reglas | Rama |
|---|---|---|---|
| **Diseñador** | Dirección visual de la web y páginas v2 de Figma | No toca los diseños originales | Previo al repositorio |
| **Maquetador** | HTML y CSS de las cinco páginas | HTML semántico, variables CSS, sin estilos en línea | Versión inicial |
| **Interacción** | JavaScript y animaciones | Nativo, comentado y con versión sin movimiento | `ia/js-nativo` |
| **Responsive** | Revisión de 320 a 1440 px | Ninguna página se desborda en horizontal | `ia/responsive-movil` |
| **Revisor de calidad** | Aplica y comprueba `SKILLS.md` | Corrige sin cambiar el diseño | `ia/accesibilidad-semantica` |
| **Documentación** | Borradores de los archivos `.md` | No inventa hechos: lo que no sabe queda marcado para la autora | `ia/documentacion` |

## Reglas para la IA

- **No cambies el diseño** sin permiso de la autora.
- Haz cambios pequeños y explica cada uno.
- No añadas páginas ni secciones que no estén en `PLAN.md`.
- Cumple `SKILLS.md` y trabaja en las ramas de `GIT.md`, nunca directamente en `main`.
- No añadas fotos por tu cuenta e indica siempre cuáles no tienen autor o licencia confirmados.
- La autora revisa el resultado antes de fusionarlo.
