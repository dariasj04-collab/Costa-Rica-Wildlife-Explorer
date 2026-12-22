/* Se carga en el <head>, antes de pintar la página: añade clases a <html>
   según lo que permite el dispositivo. Sin defer para evitar parpadeos. */
(function () {
  'use strict';
  var html = document.documentElement;
  html.classList.add('js');
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) html.classList.add('motion');
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) html.classList.add('fine');
})();
