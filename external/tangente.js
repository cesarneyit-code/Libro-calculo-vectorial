// Plano tangente a una gráfica, con el gradiente en el plano xy (sección 2.1).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-tangente", { lienzo: [600, 400], aria: "Gráfica de una función en el espacio con un punto, su plano tangente y el vector gradiente en el plano xy" });
  const K = {
    cumbre: { f: (x, y) => 2 - 0.5 * x * x - 0.3 * y * y, g: (x, y) => [-x, -0.6 * y] },
    silla: { f: (x, y) => 1.3 + 0.4 * (x * x - y * y), g: (x, y) => [0.8 * x, -0.8 * y] },
    cono: { f: (x, y) => 2 - 0.9 * Math.hypot(x, y), g: (x, y) => { const r = Math.hypot(x, y); return r > 1e-9 ? [-0.9 * x / r, -0.9 * y / r] : null; } }
  };
  A.opciones("s", "Superficie", [["cumbre", "Cumbre"], ["silla", "Silla de montar"], ["cono", "Cono"]], "cumbre");
  A.deslizador("x", "<i>x</i><sub>0</sub>", -1.2, 1.2, 0.1, 0.8, v => num(v, 1));
  A.deslizador("y", "<i>y</i><sub>0</sub>", -1.2, 1.2, 0.1, 0.6, v => num(v, 1));
  A.deslizador("h", "Distancia <i>d</i>", 0.05, 0.8, 0.05, 0.6);
  const V = A.espacio(300, 265, 118);
  A.arrastrar((q, [dx, dy]) => V.girar(dx, dy));
  A.dibujar(v => {
    const F = K[v.s], x0 = v.x, y0 = v.y, z0 = F.f(x0, y0), g = F.g(x0, y0), L = 1.4, h = v.h; v.g = g;
    const T = (x, y) => z0 + g[0] * (x - x0) + g[1] * (y - y0);
    let s = V.ejes(1.9) + V.curva(t => [[-L, -L], [L, -L], [L, L], [-L, L], [-L, -L]][Math.round(t)].concat(0), 0, 4, "arena", 1, 4);
    s += v.s === "cono" ? V.malla((r, t) => [r * Math.cos(t), r * Math.sin(t), F.f(r * Math.cos(t), r * Math.sin(t))], [0, 1.5], [0, 2 * Math.PI], 7, 30) : V.malla((x, y) => [x, y, F.f(x, y)], [-L, L], [-L, L], 14, 14);
    s += V.linea([x0, y0, 0], [x0, y0, z0], "gris", 1.2, 'stroke-dasharray="4 3"');
    if (g) {
      const q = [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => V.p([x0 + a, y0 + b, T(x0 + a, y0 + b)]));
      s += `<path d="M${q.map(t => t[0].toFixed(1) + " " + t[1].toFixed(1)).join("L")}Z" fill="#1F6F82" fill-opacity=".38" stroke="#1F6F82" stroke-width="1.6"/>`;
      s += V.linea([x0 - h, y0, T(x0 - h, y0)], [x0 + h, y0, T(x0 + h, y0)], "azul", 2) + V.linea([x0, y0 - h, T(x0, y0 - h)], [x0, y0 + h, T(x0, y0 + h)], "azul", 2);
      s += V.flecha([x0, y0, 0], [g[0], g[1], 0], "rojo", 3);
      if (Math.hypot(...g) > 0.15) s += V.texto([x0 + 1.18 * g[0], y0 + 1.18 * g[1], 0], "∇f", 12, 4, "rojo");
      const e = Math.max(...Array.from({ length: 72 }, (_, k) => { const a = x0 + h * Math.cos(k * Math.PI / 36), b = y0 + h * Math.sin(k * Math.PI / 36); return Math.abs(F.f(a, b) - T(a, b)); }));
      v.c = e / h;
      A.lectura(`Las pendientes son <i>f<sub>x</sub></i> = <b>${num(g[0])}</b> y <i>f<sub>y</sub></i> = <b>${num(g[1])}</b>, y el gradiente, en rojo, es ⟨${num(g[0])}, ${num(g[1])}⟩.<br>A distancia <i>d</i> = ${num(h)} del punto, el mayor error del plano es <b>${num(e, 3)}</b>. Dividido por <i>d</i>, es <b>${num(e / h, 3)}</b>. Arrastre el dibujo para girarlo.`);
    } else { v.c = null; A.lectura("En el vértice del cono no existen las derivadas parciales. La pendiente cambia de signo al cruzarlo, y ningún plano se parece a la superficie cerca de él."); }
    return s + V.punto([x0, y0, z0]);
  });
  A.retos([
    { texto: "En la cumbre, lleve el punto al lugar donde el plano tangente es horizontal.", listo: v => v.s === "cumbre" && v.g && Math.hypot(...v.g) < 0.01, bien: "Las dos pendientes son cero, y el gradiente también." },
    { texto: "En la silla de montar, acerque <i>d</i> a cero. ¿Qué pasa con el error dividido por <i>d</i>?", opciones: [["Tiende a cero", true, "Correcto. El error es mucho menor que la distancia. Eso es ser diferenciable."], ["Se queda igual", false, "Mire la lectura mientras reduce <i>d</i>."], ["Crece", false, "Reduzca <i>d</i> paso a paso y compare los valores."]] },
    { texto: "Busque una superficie y un punto sin plano tangente.", listo: v => v.s === "cono" && !v.g, bien: "Es el vértice del cono. Por más que se acerque, la punta sigue siendo una punta." }
  ]);
})();
