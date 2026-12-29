// Fórmulas en la pantalla. Las destacadas que no caben se encogen hasta un mínimo legible; las que ni así caben se deslizan
// dentro de su caja, que se desvanece por el lado donde sigue la fórmula. Las cortas de los renglones no se parten.
(function () {
  const MINIMO = 0.66;
  const contenido = document.querySelector(".ptx-content");
  function borde(caja) { caja.classList.toggle("sigue", caja.scrollLeft + caja.clientWidth < caja.scrollWidth - 2); }
  function ajustar() {
    document.querySelectorAll(".ptx-content .displaymath").forEach(function (caja) {
      const f = caja.querySelector("mjx-container");
      if (!f || !caja.clientWidth) return;
      if (f.dataset.tamano === undefined) { f.dataset.tamano = f.style.fontSize; caja.addEventListener("scroll", function () { borde(caja); }, { passive: true }); }
      f.style.setProperty("font-size", f.dataset.tamano); // el que puso MathJax para igualar la letra del texto
      const natural = parseFloat(getComputedStyle(f).fontSize);
      if (caja.scrollWidth > caja.clientWidth + 1) {
        const razon = Math.max(MINIMO, (caja.clientWidth / caja.scrollWidth) * 0.985);
        f.style.setProperty("font-size", natural * razon + "px", "important");
      }
      borde(caja);
    });
    const nuevas = Array.from(document.querySelectorAll(".ptx-content mjx-container:not([display]):not([data-medida])")).filter(function (f) { return f.getClientRects().length; });
    const cortas = nuevas.filter(function (f) {
      const largo = Array.from(f.getClientRects()).reduce(function (a, r) { return a + r.width; }, 0);
      return largo < Math.min(160, 0.45 * contenido.clientWidth);
    });
    nuevas.forEach(function (f) { f.dataset.medida = ""; });
    cortas.forEach(function (f) { f.classList.add("corta"); });
  }
  let espera;
  function pronto() { if (!espera) espera = setTimeout(function () { espera = 0; ajustar(); }, 120); }
  // MathJax compone cada fórmula cuando se acerca a la pantalla: se mide de nuevo cada vez que cambia el contenido.
  if (contenido) new MutationObserver(pronto).observe(contenido, { childList: true, subtree: true });
  addEventListener("load", pronto);
  addEventListener("resize", pronto);
  // La hoja es más angosta que la pantalla del computador: las fórmulas se miden con su ancho antes de imprimir.
  addEventListener("beforeprint", function () { contenido.style.width = "6.2in"; ajustar(); });
  addEventListener("afterprint", function () { contenido.style.removeProperty("width"); ajustar(); });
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

// Rótulos que PreTeXt deja en inglés, y nombre de los marcos para los lectores de pantalla.
addEventListener("DOMContentLoaded", function () {
  const rotulos = { "ptx-read-aloud-toggle": "Reproducir", "ptx-read-aloud-button": "Leer en voz alta", "ptx-read-aloud-settings-button": "Ajustes de lectura en voz alta",
    "ptx-read-aloud-prev": "Frase anterior", "ptx-read-aloud-next": "Frase siguiente", "ptx-read-aloud-settings-close-button": "Cerrar" };
  for (const id in rotulos) {
    const b = document.getElementById(id);
    if (b) { b.title = rotulos[id]; b.setAttribute("aria-label", rotulos[id]); }
  }
  const t = document.getElementById("ptx-search-terms");
  if (t) { t.placeholder = "Buscar en el libro"; t.setAttribute("aria-label", "Término de búsqueda"); }
  document.querySelectorAll('iframe[id^="int-"]').forEach(function (m) {
    const caja = m.closest("article, figure, section"), h = caja && caja.querySelector(".heading, figcaption");
    m.title = "Recurso interactivo" + (h ? ", " + h.textContent.trim() : "");
  });
});
