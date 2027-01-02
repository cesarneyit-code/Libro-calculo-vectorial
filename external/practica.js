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

// «Antes de clase»: una pregunta de respuesta corta. En la fuente, las respuestas son una lista. La primera es la correcta, las
// que siguen son errores frecuentes con su comentario, y la que empieza con «pista» vale para cualquier otra respuesta.
(function () {
  const numero = t => {
    const s = t.replace(/\s/g, "").replace(/[−–]/g, "-").replace(",", "."), m = s.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/);
    return m ? m[1] / (m[2] || 1) : NaN;
  };
  document.querySelectorAll('.ptx-content section[id^="antes-"], .ptx-content article[id^="antes-"]').forEach(function (caja) {
    const ul = caja.querySelector("ul"); if (!ul) return;
    const casos = Array.from(ul.children).map(function (li) {
      const c = li.querySelector("code"), valor = c.textContent.trim(), nota = document.createElement("div"), cuerpo = li.querySelector(".para") || li;
      c.remove(); nota.append(document.createElement("strong"), ...cuerpo.childNodes); nota.hidden = true;
      return { valor: valor === "pista" ? null : numero(valor), nota };
    });
    const f = document.createElement("form"), voz = document.createElement("div");
    f.className = "corta-respuesta"; f.noValidate = true; voz.className = "respuesta"; voz.setAttribute("aria-live", "polite");
    f.innerHTML = '<label>Su respuesta <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"></label><button type="submit">Comprobar</button>';
    const aviso = document.createElement("div"); aviso.className = "nota"; aviso.hidden = true; aviso.textContent = "Escriba un número, como 2.5, -3 o 1/4.";
    voz.append(aviso, ...casos.map(c => c.nota));
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      const v = numero(f.querySelector("input").value), vale = !isNaN(v);
      const i = casos.findIndex(c => c.valor === null || Math.abs(c.valor - v) < 0.006);
      aviso.hidden = vale;
      casos.forEach(function (c, k) {
        c.nota.hidden = !vale || k !== i; c.nota.className = k ? "nota mal" : "nota bien";
        c.nota.firstChild.textContent = k ? "Todavía no." : "Correcto.";
      });
    });
    ul.replaceWith(f, voz);
  });
})();
