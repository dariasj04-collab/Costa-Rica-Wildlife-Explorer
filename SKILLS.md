# SKILLS.md — Correcciones obligatorias del proyecto

Lista que todo el código debe cumplir antes de fusionarse en `main`.
Estado a 22-12-2026: ✅ comprobado · 🔄 en parte · ⬜ pendiente

## Accesibilidad
- ✅ Todas las imágenes llevan `alt` descriptivo, o vacío si son decorativas.
- ✅ Los enlaces tienen texto con significado; los botones con solo un icono llevan `aria-label`.
- ✅ Los botones son `<button>`, sin `onclick` en el HTML.
- ✅ Contraste **AA** en las cinco páginas (axe-core, sin avisos).
- 🔄 Navegación con teclado: hay foco visible, enlace «Saltar al contenido» y cierre con Escape. Falta un recorrido completo a mano.
- ✅ Con «reducir movimiento» activado se muestran los contenidos sin animaciones.

## HTML semántico
- ✅ Uso de `header`, `nav`, `main`, `section`, `article` y `footer`.
- ✅ Un único `<h1>` por página.
- ✅ `lang="es"`, `charset` y `viewport` declarados.

## CSS
- ✅ Sin estilos en línea en los archivos HTML.
- ✅ Variables para colores y tipografías.
- ✅ Media queries para escritorio, tablet y móvil (1080, 860 y 560 px).

## Responsive a detalle
- ✅ Sin desborde horizontal a 320, 360, 390, 430, 560 y 600 px.
- ✅ Los títulos largos con flecha caben en la pantalla.
- ✅ El menú, los filtros y las fichas funcionan en móvil.
- ✅ Prueba en un móvil real, hecha por la autora.

## JavaScript
- ✅ Nativo, sin librerías externas.
- ✅ Sin errores en la consola en las cinco páginas.

## Rendimiento
- ✅ `loading="lazy"` en las imágenes que no están en la primera pantalla.
- ✅ Fotos nuevas reducidas a un máximo de 2200 px de ancho.

## Validación
- ✅ HTML sin errores con `html-validate`.
- ✅ HTML sin errores con `vnu`, el motor del validador del W3C, ejecutado en local.
- ✅ CSS revisado con el mismo motor. Solo avisa de `paint-order` y `r`, dos propiedades de SVG válidas que aún no reconoce.
