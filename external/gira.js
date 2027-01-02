// Figuras de los ejemplos que se pueden girar y mover. Las escenas están en escenas.js, que escribe herramientas/figuras/figuras.py.
// Cada <img src="…/figuras/ID.svg"> se cambia por su dibujo vivo; si no hay JavaScript, queda la imagen.
window.num = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? 0 : v).toFixed(d).replace("-", "−");
(function () {
  const COL = { rojo: "#9F342F", azul: "#1F6F82", arena: "#B0925A", gris: "#6E7879", tinta: "#1E1E1E", oro: "#95601E" };
  const MALLA = { arena: ["#F1E3C6", "#C2A879"], azul: ["#CFE3E8", "#6FA3B0"], rojo: ["#F0D3CE", "#C98A82"], gris: ["#E4E8E8", "#AEB6B7"], oro: ["#F0DDB8", "#BE9A5E"] };
  // Un rótulo dentro del dibujo usa tspan; fuera de él, etiquetas de la página
  const html = s => s.replace(/<tspan font-size='72%' dy='3' font-(s|w)[^>]*>(.*?)<\/tspan><tspan dy='-3'> <\/tspan>/g, (_, a, b) => a === "w" ? `<sub><b>${b}</b></sub>` : `<sub><i>${b}</i></sub>`).replace(/<tspan font-style='italic'>(.*?)<\/tspan>/g, "<i>$1</i>").replace(/<tspan font-weight='bold'>(.*?)<\/tspan>/g, "<b>$1</b>");
  const CM = 40, G = Math.PI / 180, bien = q => q.every(Number.isFinite);

  // Las mismas piezas que dibuja motor.py en el papel, ordenadas de atrás hacia adelante
  function piezas(P, az, el, t, k) {
    const sa = Math.sin(az * G), ca = Math.cos(az * G), sb = Math.sin(el * G), cb = Math.cos(el * G), R = P.R, Z = [], rot = [], C = P.caja;
    const V = ([x, y, z = 0]) => { const f = ca * x + sa * y; return [-sa * x + ca * y, cb * z - sb * f, cb * f + sb * z]; };
    const fuera = p => C && !(p[0] >= C[0] - 1e-9 && p[0] <= C[1] + 1e-9 && p[1] >= C[2] - 1e-9 && p[1] <= C[3] + 1e-9);
    const mete = (z, ...q) => { Z.push([P.d === 3 ? z : 0, Z.length, q]); }, media = e => e.reduce((s, c) => s + c[2], 0) / e.length;
    for (const i of P.it) {
      if (i.k === "s") {
        const [u0, u1] = i.u(0, t, k), M = [], bp = i.b ? V(i.b)[2] : 0;
        for (let p = 0; p <= i.m; p++) { const u = u0 + (u1 - u0) * p / i.m, [v0, v1] = i.v(u, t, k), f = []; for (let q = 0; q <= i.n; q++) f.push(i.F(u, v0 + (v1 - v0) * q / i.n, t, k)); M.push(f); }
        for (let p = 0; p < i.m; p++) for (let q = 0; q < i.n; q++) { let e = [M[p][q], M[p + 1][q], M[p + 1][q + 1], M[p][q + 1]]; if (e.every(bien)) { e = e.map(V); mete(media(e) + bp, "pol", e, i.c, i.o, i.l); } }
      } else if (i.k === "c" || i.k === "n") {
        let S = [], r0, r1;
        if (i.k === "c") {
          [r0, r1] = i.r(0, t, k); const Q = []; for (let j = 0; j <= i.n; j++) Q.push(i.F(r0 + (r1 - r0) * j / i.n, t, k));
          if (i.o) { mete(0, "pol", Q.filter(bien).map(V), i.c, i.o, 0); continue; }
          for (let j = 0; j < i.n; j++) if (!(i.g && j % 2)) S.push([Q[j], Q[j + 1]]);
        } else {
          const n = i.n, [x0, x1, y0, y1] = C, hx = (x1 - x0) / n, hy = (y1 - y0) / n, g = [];
          for (let p = 0; p <= n; p++) { g[p] = []; for (let q = 0; q <= n; q++) g[p][q] = i.f(x0 + p * hx, y0 + q * hy, t, k)[0]; }
          for (const c of i.cs(0, t, k)) for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) {
            const e = [[p, q], [p + 1, q], [p + 1, q + 1], [p, q + 1]], cor = [];
            for (let z = 0; z < 4; z++) { const A = e[z], B = e[(z + 1) % 4], va = g[A[0]][A[1]] - c, vb = g[B[0]][B[1]] - c; if ((va < 0) !== (vb < 0)) { const w = va / (va - vb); cor.push([x0 + (A[0] + w * (B[0] - A[0])) * hx, y0 + (A[1] + w * (B[1] - A[1])) * hy]); } }
            for (let z = 0; z + 1 < cor.length; z += 2) S.push([cor[z], cor[z + 1]]);
          }
        }
        for (const [a, b] of S) if (bien(a) && bien(b) && !fuera(a) && !fuera(b)) { const A = V(a), B = V(b); mete((A[2] + B[2]) / 2 + 0.035 * R, "lin", A, B, i.c, i.w); }
        for (const s of i.fl || []) { const h = (r1 - r0) / 400, x = r0 + (r1 - r0) * s, a = i.F(x - h, t, k), b = i.F(x + h, t, k); if (bien(a) && bien(b)) { const A = V(a), B = V(b); mete(B[2] + 0.05 * R, "pun", A, B, i.c, i.w); } }
      } else if (i.k === "v") {
        const p = i.p(0, t, k), q = i.q(0, t, k), N = i.e === 2 ? 24 : 8, X = []; if (!bien(p) || !bien(q)) continue;
        for (let j = 0; j <= N; j++) X.push(V(p.map((c, h) => c + q[h] * j / N)));
        if (Math.hypot(X[0][0] - X[N][0], X[0][1] - X[N][1]) < 0.02 * R) continue;
        for (let j = 0; j < N; j++) mete((X[j][2] + X[j + 1][2]) / 2 + (i.e === 1 ? 0.03 * R : 0), "lin", X[j], X[j + 1], i.c, i.w, j === N - 1);
        mete(X[N][2] + (i.e === 1 ? 0.04 * R : 0), "pun", X[N - 1], X[N], i.c, i.w);
      } else if (i.k === "f") {
        const [x0, x1] = i.x(0, t, k), [y0, y1] = i.y(0, t, k);
        for (let p = 0; p < i.nx; p++) for (let q = 0; q < i.ny; q++) {
          const x = x0 + (x1 - x0) * p / Math.max(1, i.nx - 1), y = y0 + (y1 - y0) * q / Math.max(1, i.ny - 1), g = i.F(x, y, t, k), m = Math.hypot(...g); if (!bien(g) || m < 1e-9) continue;
          const e = i.uni ? i.e / m : i.e, A = V([x, y]), B = V([x + e * g[0], y + e * g[1]]); mete(0, "lin", A, B, i.c, i.w, true); mete(0, "pun", A, B, i.c, i.w);
        }
      } else if (i.k === "b") {
        const [x0, x1] = i.x(0, t, k), [y0, y1] = i.y(0, t, k), n = Math.floor(i.n(0, t, k)[0]), hx = (x1 - x0) / n, hy = (y1 - y0) / n;
        for (let p = 0; p < n; p++) for (let q = 0; q < n; q++) {
          const a = x0 + p * hx, A = a + hx, b = y0 + q * hy, B = b + hy, h = i.f((a + A) / 2, (b + B) / 2, t, k)[0];
          for (const c of [[[a, b, 0], [A, b, 0], [A, b, h], [a, b, h]], [[a, B, 0], [A, B, 0], [A, B, h], [a, B, h]], [[a, b, 0], [a, B, 0], [a, B, h], [a, b, h]], [[A, b, 0], [A, B, 0], [A, B, h], [A, b, h]], [[a, b, h], [A, b, h], [A, B, h], [a, B, h]]]) { const e = c.map(V); mete(media(e), "pol", e, i.c, 0.95, 1); }
        }
      } else if (i.k === "g") { const e = i.ps.map(p => V(p(0, t, k))); mete(media(e), "pol", e, i.c, i.o, P.d === 3 ? 1 : 0); }
      else { const p = i.p(0, t, k); if (!bien(p)) continue; if (i.k === "p") { const q = V(p); mete(q[2] + 0.08 * R, "pto", q, i.c, i.r); } else rot.push(["txt", V(p), i.t, i.dx, i.dy, i.c]); }
    }
    return Z.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(z => z[2]).concat(rot);
  }
  function marco(Q, m = [1e9, -1e9, 1e9, -1e9]) { for (const q of Q) for (const p of q[0] === "pol" ? q[1] : q[0] === "lin" || q[0] === "pun" ? [q[1], q[2]] : [q[1]]) { if (p[0] < m[0]) m[0] = p[0]; if (p[0] > m[1]) m[1] = p[0]; if (p[1] < m[2]) m[2] = p[1]; if (p[1] > m[3]) m[3] = p[1]; } return m; }

  function pintar(Q, e, cx, cy, W, H) {
    const X = p => (W / 2 + (p[0] - cx) * e).toFixed(1), Y = p => (H / 2 - (p[1] - cy) * e).toFixed(1); let s = "", d = "", col, gr;
    const cierra = () => { if (d) s += `<path d="${d}" fill="none" stroke="${COL[col]}" stroke-width="${(gr * 1.45).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round"/>`; d = ""; };
    for (const q of Q) {
      if (q[0] === "lin") {
        let [, A, B, c, w, ult] = q; if (c !== col || w !== gr) { cierra(); col = c; gr = w; }
        if (ult) { const m = Math.hypot(A[0] - B[0], A[1] - B[1]) * e || 1, f = Math.max(0, m - 5) / m; B = [A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])]; }
        d += `M${X(A)} ${Y(A)}L${X(B)} ${Y(B)}`; continue;
      }
      cierra();
      if (q[0] === "pol") { const [f, b] = MALLA[q[2]]; s += `<path d="M${q[1].map(p => X(p) + " " + Y(p)).join("L")}Z" fill="${f}" fill-opacity="${q[3]}"${q[4] ? ` stroke="${b}" stroke-width=".5"` : ""}/>`; }
      else if (q[0] === "pun") {
        const [, A, B, c, w] = q; let dx = B[0] - A[0], dy = B[1] - A[1]; const m = Math.hypot(dx, dy); if (m < 1e-9) continue; dx /= m; dy /= m;
        const L = (0.13 + 0.06 * w) * CM / e, h = 0.42 * L; s += `<path d="M${[[B[0], B[1]], [B[0] - L * dx - h * dy, B[1] - L * dy + h * dx], [B[0] - 0.78 * L * dx, B[1] - 0.78 * L * dy], [B[0] - L * dx + h * dy, B[1] - L * dy - h * dx]].map(p => X(p) + " " + Y(p)).join("L")}Z" fill="${COL[c]}"/>`;
      } else if (q[0] === "pto") s += `<circle cx="${X(q[1])}" cy="${Y(q[1])}" r="${q[3] * 1.9}" fill="${COL[q[2]]}"/>`;
      else s += `<text x="${(+X(q[1]) + q[3] * CM).toFixed(1)}" y="${(+Y(q[1]) - q[4] * CM + 5).toFixed(1)}" fill="${COL[q[5]]}">${q[2]}</text>`;
    }
    cierra(); return s;
  }

  function montar(img) {
    const id = img.dataset.escena || img.getAttribute("src").match(/figuras\/([\w-]+)\.svg/)[1], S = window.ESCENAS[id]; if (!S) return;
    const caja = document.createElement("div"); caja.className = "escena"; caja.dataset.viva = id;
    const v = S.par.map(p => p.v); while (v.length < 2) v.push(0);
    const puntas = S.par.length ? [[S.par[0].a, v[1]], [S.par[0].b, v[1]], v.slice()].concat(S.par[1] ? [[v[0], S.par[1].a], [v[0], S.par[1].b], [S.par[0].b, S.par[1].b]] : []) : [v];
    const pan = document.createElement("div"); pan.className = "paneles"; caja.append(pan); const todo = [];
    S.pan.forEach(P => {
      const c = document.createElement("div"); c.className = "panel"; let az = P.az, el = P.el, an = 0, al = 0;
      for (let a = 0; a < (P.d === 3 ? 360 : 1); a += 20) for (const q of puntas) { const m = marco(piezas(P, P.d === 3 ? a : az, el, ...q)); an = Math.max(an, m[1] - m[0]); al = Math.max(al, m[3] - m[2]); }
      const propio = marco(piezas(P, az, el, ...v)); let e = P.w * CM / (propio[1] - propio[0]); if (P.h) e = Math.min(e, P.h * CM / (propio[3] - propio[2]));
      let W = Math.min(an * e, P.w * CM * 1.25) + 36; e = Math.min(e, (W - 36) / an); const H = al * e + 34;
      // El ancho alcanza para los rótulos largos de los lados en la vista inicial
      const M0 = [1e9, -1e9, 1e9, -1e9]; for (const q of puntas) marco(piezas(P, az, el, ...q), M0);
      for (const q of puntas) for (const r of piezas(P, az, el, ...q)) if (r[0] === "txt") W = Math.max(W, 2 * (Math.abs((r[1][0] - (M0[0] + M0[1]) / 2) * e + r[3] * CM) + 3.6 * r[2].replace(/<[^>]*>/g, "").length) + 4);
      W = Math.max(W, S.pan.length > 1 ? 190 : 0);
      c.style.maxWidth = Math.round(W * (S.pan.length > 1 ? 1.15 : 1.4)) + "px"; c.style.flexBasis = S.filas === 4 ? "145px" : Math.round(W * (S.pan.length > 2 ? 0.82 : 1.1)) + "px"; if (S.filas === 4) c.style.minWidth = "145px";
      c.innerHTML = `<svg viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img"></svg>${P.rot ? `<p class="rotulo">${html(P.rot)}</p>` : ""}`;
      const svg = c.firstChild; svg.setAttribute("aria-label", S.alt + (P.d === 3 ? " Se gira con las flechas del teclado." : ""));
      const dibuja = () => { const M = [1e9, -1e9, 1e9, -1e9]; for (const q of puntas) marco(piezas(P, az, el, ...q), M); svg.innerHTML = pintar(piezas(P, az, el, ...v), e, (M[0] + M[1]) / 2, (M[2] + M[3]) / 2, W, H); };
      if (P.d === 3) {
        svg.classList.add("gira"); svg.setAttribute("tabindex", "0"); let prev = null, pend = 0;
        const gira = (dx, dy) => { az -= dx * 0.6; el = Math.max(-89, Math.min(89, el + dy * 0.6)); if (!pend) pend = requestAnimationFrame(() => { pend = 0; dibuja(); }); vuelve.hidden = false; };
        svg.addEventListener("pointerdown", o => { prev = [o.clientX, o.clientY]; svg.setPointerCapture(o.pointerId); });
        svg.addEventListener("pointermove", o => { if (!prev) return; gira(o.clientX - prev[0], o.clientY - prev[1]); prev = [o.clientX, o.clientY]; });
        ["pointerup", "pointercancel"].forEach(n => svg.addEventListener(n, () => { prev = null; }));
        svg.addEventListener("keydown", o => { const q = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[o.key]; if (q) { o.preventDefault(); gira(...q); } });
      }
      todo.push({ dibuja, inicio: () => { az = P.az; el = P.el; } }); pan.append(c);
    });
    const pie = document.createElement("div"); pie.className = "pie"; const vuelve = document.createElement("button"); vuelve.type = "button"; vuelve.hidden = true; vuelve.textContent = "Volver a la vista inicial";
    const lee = document.createElement("p"); lee.className = "lee"; const pinta = () => { todo.forEach(q => q.dibuja()); if (S.lee) lee.innerHTML = S.lee(...v); };
    S.par.forEach((p, i) => {
      const f = document.createElement("label"); f.className = "mando"; f.innerHTML = `<span>${html(p.r)}</span><input type="range" min="${p.a}" max="${p.b}" step="${p.p}" value="${p.v}"><output></output>`;
      const o = f.querySelector("output"), r = f.querySelector("input"), ver = () => { o.textContent = num(v[i], p.f) + p.u; }; let pend = 0;
      r.addEventListener("input", () => { v[i] = +r.value; ver(); if (!pend) pend = requestAnimationFrame(() => { pend = 0; pinta(); }); }); ver(); caja.append(f);
    });
    if (S.lee) caja.append(lee);
    if (S.pan.some(P => P.d === 3)) { const a = document.createElement("span"); a.textContent = S.pan.length > 1 ? "Arrastre cada dibujo para girarlo." : "Arrastre el dibujo para girarlo."; pie.append(a, vuelve); caja.append(pie); }
    vuelve.onclick = () => { todo.forEach(q => { q.inicio(); q.dibuja(); }); vuelve.hidden = true; };
    const marcoImg = img.closest(".image-box") || img; marcoImg.replaceWith(caja); pinta();
  }
  // También las de los ejemplos que se abren como fragmento desde una referencia
  const BUSCA = '[data-escena], img[src*="figuras/"]'; let carga;
  function buscar(donde) {
    const L = [...donde.querySelectorAll(BUSCA)]; if (!L.length) return;
    carga = carga || new Promise(ya => { const s = document.createElement("script"); s.src = "external/escenas.js"; s.onload = ya; document.head.append(s); });
    // De a una, primero las que están a la vista, para que la página responda mientras tanto
    const lejos = m => { const r = m.getBoundingClientRect(); return r.bottom < 0 ? 1e6 - r.bottom : Math.max(0, r.top); };
    const sigue = () => { const m = L.sort((a, b) => lejos(b) - lejos(a)).pop(); if (!m) return; if (m.isConnected) try { montar(m); } catch (e) { console.error(m.dataset.escena, e); } setTimeout(sigue, 0); };
    carga.then(sigue);
  }
  function iniciar() {
    buscar(document);
    new MutationObserver(C => C.forEach(c => c.addedNodes.forEach(q => { if (q.nodeType === 1 && !q.closest("mjx-container, .escena")) buscar(q); }))).observe(document.querySelector(".ptx-content") || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
