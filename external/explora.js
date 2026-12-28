// Piezas comunes de los recursos interactivos del libro. Sin bibliotecas externas.
// Cada recurso llama a Explora.montar(id, opciones), dibuja en un SVG y propone retos que se comprueban solos.
window.Explora = (function () {
  const COLOR = { rojo: "#B23A32", azul: "#1F6F82", arena: "#C2A879", gris: "#7A7F80", tinta: "currentColor" };
  const ESTILO = `
    .ex{font:16px/1.45 system-ui,sans-serif;color:inherit;max-width:640px;margin:0 auto;height:auto!important}
    .ex svg{display:block;width:100%;margin:0 auto;touch-action:pan-y;user-select:none;-webkit-user-select:none}
    .ex svg.mueve{cursor:grab}
    .ex svg text{font-family:Georgia,"Times New Roman",serif;font-style:italic;font-size:17px}
    .ex svg text.n{font-family:system-ui,sans-serif;font-style:normal;font-size:13px}
    .ex .fila{display:flex;align-items:center;gap:12px;min-height:44px;margin-bottom:4px}
    .ex .fila span{min-width:7.2em}
    .ex .fila input{flex:1;min-width:0;height:32px;accent-color:#9F342F}
    .ex .fila output{width:4em;text-align:right;font-variant-numeric:tabular-nums}
    .ex .fila .paso{width:44px;padding:0;text-align:center;flex:none}
    .ex .grupo{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;border:0;padding:0}
    .ex button{font:inherit;color:inherit;background:transparent;border:1px solid #7A7F80;border-radius:6px;min-height:44px;padding:6px 12px;cursor:pointer;text-align:left}
    .ex button[aria-pressed=true]{background:#1F6F82;border-color:#1F6F82;color:#fff}
    .ex button:focus-visible,.ex input:focus-visible,.ex svg:focus-visible{outline:3px solid #C98A2B;outline-offset:2px}
    .ex .lee{margin:8px 0;font-variant-numeric:tabular-nums}
    .ex .lee b{white-space:nowrap}
    .ex .reto{border-left:3px solid #95601E;padding:4px 0 4px 12px;margin:12px 0 4px}
    .ex .reto p{margin:0 0 6px}
    .ex .reto .bien{color:#1F6F82;font-weight:600}
    .ex .reto .mal{color:#B23A32}
    @media(max-width:480px){.ex .fila{flex-wrap:wrap;gap:0 8px;margin-bottom:6px}.ex .fila span{flex-basis:100%;min-width:0}.ex svg text{font-size:25px}.ex svg text.n{font-size:19px}}`;

  const num = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−");

  function montar(id, op) {
    const caja = document.getElementById(id), [W, H] = op.lienzo || [600, 400];
    caja.classList.add("ex");
    caja.innerHTML = `<style>${ESTILO}</style><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${op.aria}">
      <defs>${Object.entries(COLOR).map(([n, c]) => `<marker id="${id}-${n}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L8 4L0 8z" fill="${c}"/></marker>`).join("")}</defs>
      <g></g></svg><div class="mandos"></div><p class="lee"></p><div class="reto" aria-live="polite"></div>`;
    const svg = caja.querySelector("svg"), capa = svg.querySelector("g"), mandos = caja.querySelector(".mandos");
    const A = { W, H, svg, valores: {}, ajustes: {} }; caja.explora = A;
    let dibujo = () => {}, retos = [], actual = 0, resuelto = false, moviendo = false;
    // Un reto se comprueba al soltar, no al pasar por el valor correcto.
    addEventListener("pointerup", () => { if (moviendo) { moviendo = false; comprobar(); avisar(); } });
    addEventListener("pointercancel", () => { moviendo = false; });

    // Mandos -------------------------------------------------------------------------------------
    A.deslizador = function (nombre, rotulo, min, max, paso, valor, formato) {
      const f = document.createElement("div"); f.className = "fila";
      f.innerHTML = `<span>${rotulo}</span><button type="button" class="paso" aria-label="Un paso menos">−</button><input type="range" min="${min}" max="${max}" step="${paso}" value="${valor}"><button type="button" class="paso" aria-label="Un paso más">+</button><output></output>`;
      const e = f.querySelector("input"), o = f.querySelector("output"), ver = formato || (v => num(v));
      const poner = v => { A.valores[nombre] = Math.min(max, Math.max(min, v)); e.value = A.valores[nombre]; o.textContent = ver(A.valores[nombre]); };
      e.setAttribute("aria-label", f.querySelector("span").textContent);
      e.addEventListener("pointerdown", () => { moviendo = true; });
      e.addEventListener("input", () => { poner(+e.value); A.redibujar(); });
      f.querySelectorAll(".paso").forEach((b, i) => { b.onclick = () => { poner(Math.round((A.valores[nombre] + (i ? paso : -paso) - min) / paso) * paso + min); A.redibujar(); }; });
      A.ajustes[nombre] = { poner, mostrar: s => { f.style.display = s ? "" : "none"; } };
      mandos.append(f); poner(valor);
    };
    A.opciones = function (nombre, rotulo, lista, valor) {
      const g = document.createElement("div"); g.className = "grupo"; g.setAttribute("role", "group"); g.setAttribute("aria-label", rotulo);
      const poner = v => { A.valores[nombre] = v; [...g.children].forEach((b, i) => b.setAttribute("aria-pressed", lista[i][0] === v)); };
      lista.forEach(([v, t]) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = t; b.onclick = () => { poner(v); A.redibujar(); }; g.append(b); });
      A.ajustes[nombre] = { poner, mostrar: s => { g.style.display = s ? "" : "none"; } };
      mandos.append(g); poner(valor);
    };
    // Arrastre sobre el dibujo. alMover recibe coordenadas del SVG. Con el dedo, cerca(q) dice si el gesto empieza sobre lo
    // que se mueve (true), si es un giro que deja desplazar la página en vertical ("giro") o si no es para el dibujo (false).
    A.arrastrar = function (alMover, conFlechas, cerca = () => "giro") {
      if (conFlechas) {
        const F = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
        svg.setAttribute("tabindex", "0"); svg.setAttribute("aria-label", op.aria + ". Se mueve con las flechas del teclado");
        svg.addEventListener("keydown", e => { if (F[e.key]) { e.preventDefault(); conFlechas(...F[e.key]); A.redibujar(); } });
      }
      svg.classList.add("mueve"); let activo = false, previo, toma = true;
      const donde = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
      svg.addEventListener("touchstart", e => { toma = cerca(donde(e.touches[0])); if (toma === true) e.preventDefault(); }, { passive: false });
      svg.addEventListener("pointerdown", e => { if (e.pointerType === "touch" && !cerca(donde(e))) return; activo = moviendo = true; previo = donde(e); svg.setPointerCapture(e.pointerId); alMover(previo, [0, 0], true); A.redibujar(); });
      svg.addEventListener("pointermove", e => { if (!activo) return; const q = donde(e); alMover(q, [q[0] - previo[0], q[1] - previo[1]], false); previo = q; A.redibujar(); });
      ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, () => { activo = false; }));
    };
    A.lectura = html => { caja.querySelector(".lee").innerHTML = html; };

    // Retos --------------------------------------------------------------------------------------
    // {texto, listo(A) → bool, bien} se comprueba al mover; {texto, opciones: [[texto, bool, comentario]…]} se contesta.
    const cajaReto = caja.querySelector(".reto");
    function pintarReto() {
      const r = retos[actual];
      if (!r) { cajaReto.innerHTML = `<p class="bien">Terminó los retos. Siga explorando.</p>`; return; }
      cajaReto.innerHTML = `<p><b>Reto ${actual + 1} de ${retos.length}.</b> ${r.texto}</p><div class="grupo"></div><p class="nota"></p>`;
      if (r.opciones) r.opciones.forEach(([t, ok, com]) => {
        const b = document.createElement("button"); b.type = "button"; b.innerHTML = t;
        b.onclick = () => { if (resuelto) return; nota(com, ok); if (ok) lograr(); }; cajaReto.querySelector(".grupo").append(b);
      });
    }
    function nota(t, ok) { const n = cajaReto.querySelector(".nota"); n.innerHTML = t; n.className = "nota " + (ok ? "bien" : "mal"); }
    function lograr() {
      resuelto = true; const b = document.createElement("button"); b.type = "button";
      b.textContent = actual + 1 < retos.length ? "Siguiente reto" : "Terminar";
      b.onclick = () => { actual++; resuelto = false; pintarReto(); avisar(); }; cajaReto.append(b); avisar();
    }
    function comprobar() { const r = retos[actual]; if (moviendo) return; if (r && r.listo && !resuelto && r.listo(A.valores)) { nota(typeof r.bien === "function" ? r.bien(A.valores) : r.bien, true); lograr(); } }
    A.retos = lista => { retos = lista; pintarReto(); };

    // Dibujo -------------------------------------------------------------------------------------
    A.plano = function ([x0, x1, y0, y1], [px, py, pw, ph] = [0, 0, W, H]) {
      const X = x => px + (x - x0) / (x1 - x0) * pw, Y = y => py + (y1 - y) / (y1 - y0) * ph;
      const P = {
        X, Y, inv: ([a, b]) => [x0 + (a - px) / pw * (x1 - x0), y1 - (b - py) / ph * (y1 - y0)],
        dentro: ([a, b]) => a >= px && a <= px + pw && b >= py && b <= py + ph,
        linea: (a, b, c, d, color, w = 2, extra = "") => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" stroke="${COLOR[color] || color}" stroke-width="${w}" ${extra}/>`,
        flecha: (a, b, u, v, color, w = 2.4) => Math.hypot(X(a + u) - X(a), Y(b + v) - Y(b)) < 3 ? "" : P.linea(a, b, a + u, b + v, color, w, `marker-end="url(#${id}-${color})"`),
        punto: (a, b, color = "tinta", r = 5) => `<circle cx="${X(a)}" cy="${Y(b)}" r="${r}" fill="${COLOR[color]}"/>`,
        texto: (a, b, t, dx = 0, dy = 0, color = "tinta", cls = "") => `<text x="${X(a) + dx}" y="${Y(b) + dy}" fill="${COLOR[color]}" class="${cls}" text-anchor="middle">${t}</text>`,
        curva: (f, a, b, color, w = 2.4, n = 120, extra = "") => {
          let d = "", sigue = false;
          for (let i = 0; i <= n; i++) { const q = f(a + (b - a) * i / n); if (!q || !isFinite(q[1]) || !P.dentro([X(q[0]), Y(q[1])])) { sigue = false; continue; } d += (sigue ? "L" : "M") + X(q[0]).toFixed(1) + " " + Y(q[1]).toFixed(1); sigue = true; }
          return `<path d="${d}" fill="none" stroke="${COLOR[color] || color}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
        },
        poligono: (pts, color, op = 0.35, borde = "none") => `<path d="M${pts.map(q => X(q[0]).toFixed(1) + " " + Y(q[1]).toFixed(1)).join("L")}Z" fill="${COLOR[color]}" fill-opacity="${op}" stroke="${COLOR[borde] || borde}" stroke-width="2"/>`,
        ejes: (nx = "x", ny = "y") => P.linea(x0, 0, x1, 0, "gris", 1) + P.linea(0, y0, 0, y1, "gris", 1) + P.texto(x1, 0, nx, -10, -8) + P.texto(0, y1, ny, 14, 16),
        // Curvas de nivel por el método de los cuadrados que marchan
        nivel: (f, c, color, w = 1.2, n = 64) => {
          let d = ""; const hx = (x1 - x0) / n, hy = (y1 - y0) / n, v = [];
          for (let i = 0; i <= n; i++) { v[i] = []; for (let j = 0; j <= n; j++) v[i][j] = f(x0 + i * hx, y0 + j * hy) - c; }
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
            const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cortes = [];
            for (let k = 0; k < 4; k++) { const a = q[k], b = q[(k + 1) % 4], va = v[a[0]][a[1]], vb = v[b[0]][b[1]]; if ((va < 0) !== (vb < 0)) { const t = va / (va - vb); cortes.push([x0 + (a[0] + t * (b[0] - a[0])) * hx, y0 + (a[1] + t * (b[1] - a[1])) * hy]); } }
            for (let k = 0; k + 1 < cortes.length; k += 2) d += `M${X(cortes[k][0]).toFixed(1)} ${Y(cortes[k][1]).toFixed(1)}L${X(cortes[k + 1][0]).toFixed(1)} ${Y(cortes[k + 1][1]).toFixed(1)}`;
          }
          return `<path d="${d}" fill="none" stroke="${COLOR[color] || color}" stroke-width="${w}"/>`;
        },
        campo: (F, paso, largo, color = "azul") => {
          let s = ""; for (let x = x0 + paso / 2; x < x1; x += paso) for (let y = y0 + paso / 2; y < y1; y += paso) { const [u, v] = F(x, y), m = Math.hypot(u, v); if (m < 1e-9) continue; const l = largo * Math.min(1, 0.3 + 0.35 * m); s += P.linea(x - u / m * l / 2, y - v / m * l / 2, x + u / m * l / 2, y + v / m * l / 2, color, 1.3, `opacity=".6" marker-end="url(#${id}-${color})"`); }
          return s;
        }
      };
      return P;
    };
    // Vista del espacio: proyección ortográfica centrada en (cx, cy), con e píxeles por unidad
    A.espacio = function (cx, cy, e) {
      const V = { az: 32, el: 24 }, G = Math.PI / 180;
      V.p = ([x, y, z]) => { const a = V.az * G, b = V.el * G, f = Math.cos(a) * x + Math.sin(a) * y; return [cx + e * (-Math.sin(a) * x + Math.cos(a) * y), cy - e * (Math.cos(b) * z - Math.sin(b) * f), Math.cos(b) * f + Math.sin(b) * z]; };
      V.girar = (dx, dy) => { V.az -= dx * 0.5; V.el = Math.max(-80, Math.min(80, V.el + dy * 0.5)); };
      V.linea = (p, q, color, w = 1.5, extra = "") => { const a = V.p(p), b = V.p(q); return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${COLOR[color] || color}" stroke-width="${w}" ${extra}/>`; };
      V.flecha = (p, v, color, w = 2.6) => { const a = V.p(p), b = V.p(p.map((c, i) => c + v[i])); return Math.hypot(a[0] - b[0], a[1] - b[1]) < 3 ? "" : V.linea(p, p.map((c, i) => c + v[i]), color, w, `marker-end="url(#${id}-${color})"`); };
      V.texto = (p, t, dx, dy, color = "tinta") => { const a = V.p(p); return `<text x="${a[0] + dx}" y="${a[1] + dy}" fill="${COLOR[color]}" text-anchor="middle">${t}</text>`; };
      V.curva = (f, a, b, color, w = 1.5, n = 60, extra = "") => { let d = ""; for (let i = 0; i <= n; i++) { const q = V.p(f(a + (b - a) * i / n)); d += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1); } return `<path d="${d}" fill="none" stroke="${COLOR[color] || color}" stroke-width="${w}" ${extra}/>`; };
      V.punto = (p, color = "tinta") => { const a = V.p(p); return `<circle cx="${a[0]}" cy="${a[1]}" r="5" fill="${COLOR[color]}"/>`; };
      V.ejes = l => V.linea([0, 0, 0], [l, 0, 0], "gris", 1) + V.linea([0, 0, 0], [0, l, 0], "gris", 1) + V.linea([0, 0, 0], [0, 0, l], "gris", 1) + V.texto([l * 1.08, 0, 0], "x", 0, 5) + V.texto([0, l * 1.08, 0], "y", 0, 5) + V.texto([0, 0, l * 1.08], "z", 0, 5);
      // Malla de una superficie, pintada de atrás hacia adelante
      V.malla = (F, [a, b], [c, d], m, n) => {
        const q = []; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
          const u0 = a + (b - a) * i / m, u1 = a + (b - a) * (i + 1) / m, v0 = c + (d - c) * j / n, v1 = c + (d - c) * (j + 1) / n;
          const p = [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)].map(V.p); q.push([p.reduce((s, t) => s + t[2], 0), p]);
        }
        return q.sort((x, y) => x[0] - y[0]).map(([, p]) => `<path d="M${p.map(t => t[0].toFixed(1) + " " + t[1].toFixed(1)).join("L")}Z" fill="#F1E3C6" fill-opacity=".72" stroke="${COLOR.arena}" stroke-width=".6"/>`).join("");
      };
      return V;
    };
    A.dibujar = f => { dibujo = f; A.redibujar(); };
    A.redibujar = () => { capa.innerHTML = dibujo(A.valores) || ""; comprobar(); avisar(); };
    return A;
  }

  // El recurso vive en un marco. Le dice a la página del libro cuánto mide para que no quede cortado.
  function avisar() { if (window.parent !== window) requestAnimationFrame(() => window.parent.postMessage({ explora: location.pathname.split("/").pop(), alto: Math.ceil(document.querySelector(".ex").getBoundingClientRect().height) + 24 }, "*")); }
  addEventListener("resize", () => document.querySelector(".ex") && avisar());
  addEventListener("load", () => document.querySelector(".ex") && avisar());
  const vec = t => `<tspan font-weight="bold" font-style="normal">${t}</tspan>`;
  return { montar, num, vec, COLOR };
})();
