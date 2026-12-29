// Preguntas de comprobación dentro de la lectura, con respuesta inmediata. En la fuente de PreTeXt son <activity> con <choices>.
(function () {
  const crear = (tag, clase, texto) => { const e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; };

  function pregunta(ul) {
    const raiz = ul.closest("article").id;
    const lista = crear("div", "opciones"), voz = crear("div", "respuesta"), opciones = [];
    voz.setAttribute("aria-live", "polite");
    ul.querySelectorAll(':scope > li[data-component="answer"]').forEach(function (li, i) {
      const b = crear("button", "opcion"), cuerpo = crear("span", "texto"), f = li.nextElementSibling;
      const bien = li.hasAttribute("data-correct"), nota = crear("div");
      b.type = "button";
      b.append(crear("span", "letra", "abcdefgh"[i]), cuerpo);
      cuerpo.append(...(li.querySelector(":scope > .para") || li).childNodes);
      nota.append(crear("strong", "", bien ? "Correcto." : "Todavía no."), ...f.childNodes);
      nota.className = bien ? "nota bien" : "nota mal"; nota.hidden = true;
      nota.id = raiz + "-nota-" + i; b.setAttribute("aria-describedby", nota.id);
      voz.append(nota);
      b.addEventListener("click", function () {
        opciones.forEach(o => { o.nota.hidden = o.b !== b; o.b.classList.remove("elegida"); o.b.setAttribute("aria-pressed", o.b === b); });
        b.classList.add("elegida", bien ? "bien" : "mal");
        nota.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
      b.setAttribute("aria-pressed", "false");
      opciones.push({ b, nota }); lista.append(b);
    });
    ul.replaceWith(lista, voz);
    // MathJax hace enfocable cada fórmula. Dentro de un botón, eso daría una parada de más con el tabulador.
    new MutationObserver(() => lista.querySelectorAll('mjx-container[tabindex="0"]').forEach(e => { e.tabIndex = -1; }))
      .observe(lista, { subtree: true, childList: true, attributes: true, attributeFilter: ["tabindex"] });
  }

  document.querySelectorAll('ul[data-component="multiplechoice"]').forEach(pregunta);
})();
