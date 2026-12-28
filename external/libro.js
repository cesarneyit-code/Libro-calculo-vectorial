// Encoge las fórmulas destacadas que no caben en el ancho de la pantalla, hasta un mínimo legible.
// Las que ni así caben se deslizan dentro de su caja (regla .displaymath de libro.css).
(function () {
  const MINIMO = 0.72;
  function ajustar() {
    document.querySelectorAll(".ptx-content .displaymath").forEach(function (caja) {
      const f = caja.querySelector("mjx-container");
      if (!f || !caja.clientWidth) return;
      f.style.removeProperty("font-size");
      const natural = parseFloat(getComputedStyle(f).fontSize);
      if (caja.scrollWidth <= caja.clientWidth + 1) return;
      const razon = Math.max(MINIMO, (caja.clientWidth / caja.scrollWidth) * 0.985);
      f.style.setProperty("font-size", natural * razon + "px", "important");
    });
  }
  let espera;
  function pronto() { clearTimeout(espera); espera = setTimeout(ajustar, 80); }
  addEventListener("load", function () {
    // MathJax compone cada fórmula cuando se acerca a la pantalla: se mide de nuevo cada vez que cambia el contenido.
    const contenido = document.querySelector(".ptx-content");
    if (contenido) new MutationObserver(pronto).observe(contenido, { childList: true, subtree: true });
    pronto();
  });
  addEventListener("resize", pronto);
  // Las respuestas ocultas se miden cuando se abren.
  document.addEventListener("toggle", pronto, true);
})();

// La versión publicada trae todos los fragmentos desplegables en fragmentos.json (ver empaquetar_web.py).
(function () {
  const original = window.fetch;
  let todos;
  window.fetch = async function (recurso, opciones) {
    const m = typeof recurso === "string" && recurso.match(/^(?:\.\/)?(knowl\/.*\.html)$/);
    if (!m) return original.call(window, recurso, opciones);
    todos = todos || original.call(window, "fragmentos.json").then(function (r) { return r.ok ? r.json() : {}; });
    const texto = (await todos)[m[1]];
    return texto === undefined ? original.call(window, recurso, opciones) : new Response(texto, { headers: { "Content-Type": "text/html" } });
  };
})();

// El libro no trae programas, así que no se carga Prism (colores de código), pero PreTeXt lo llama al abrir un fragmento.
window.Prism = window.Prism || { highlightAll: function () {}, highlightAllUnder: function () {}, highlightElement: function () {} };

// Los recursos interactivos (assets/explora.js) avisan cuánto miden, y su marco se ajusta.
addEventListener("message", function (e) {
  if (!e.data || !e.data.explora) return;
  document.querySelectorAll("iframe[src]").forEach(function (m) {
    if (m.contentWindow === e.source) m.style.setProperty("height", Math.min(1600, Math.max(200, +e.data.alto || 0)) + "px", "important");
  });
});
