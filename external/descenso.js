// Descenso por gradiente sobre x² + 2y², con tasa de aprendizaje variable (sección 2.3).
(function () {
  const { montar, num, vec } = Explora;
  const A = montar("lienzo-descenso", { lienzo: [600, 360], aria: "Curvas de nivel elípticas con los pasos del descenso por gradiente, y la gráfica del valor de la función en cada paso" });
  const f = (x, y) => x * x + 2 * y * y;
  let p = [5, 5];
  A.deslizador("a", "Tasa de aprendizaje <i>α</i>", 0.01, 0.6, 0.01, 0.1);
  A.deslizador("n", "Número de pasos", 0, 30, 1, 3, v => String(v));
  const M = A.plano([-7, 7, -7, 7], [0, 10, 340, 340]);
  const entero = c => Math.max(-6, Math.min(6, Math.round(c * 2) / 2));
  const mover = q => { p = q.map(entero); if (!p[0] && !p[1]) p = [0.5, 0.5]; };
  A.arrastrar(q => { if (M.dentro(q)) mover(M.inv(q)); }, (dx, dy) => mover([p[0] + 0.5 * dx, p[1] + 0.5 * dy]), q => Math.hypot(q[0] - M.X(p[0]), q[1] - M.Y(p[1])) < 45);
  A.dibujar(v => {
    const P = [p]; for (let k = 0; k < v.n; k++) { const [x, y] = P[k]; P.push([x - 2 * v.a * x, y - 4 * v.a * y]); }
    const E = P.map(q => f(...q)), fin = P[P.length - 1]; v.E0 = E[0]; v.E = E[E.length - 1]; v.zig = 1 - 4 * v.a < 0 && p[1] !== 0; v.baja = E.every((e, i) => !i || e < E[i - 1] + 1e-12); v.dist = Math.hypot(...fin);
    let s = [1, 4, 10, 20, 35, 55, 80, 110].map(c => M.nivel(f, c, "arena", 1.3)).join("") + M.ejes() + M.punto(0, 0, "gris", 3);
    for (let k = 0; k + 1 < P.length; k++) {
      // El tramo se recorta en el borde del dibujo
      const [a, b] = [P[k], P[k + 1]]; if (Math.max(Math.abs(a[0]), Math.abs(a[1])) > 7) break;
      let t = 1; for (const i of [0, 1]) if (Math.abs(b[i]) > 7) t = Math.min(t, (Math.sign(b[i]) * 7 - a[i]) / (b[i] - a[i]));
      s += M.flecha(...a, (b[0] - a[0]) * t, (b[1] - a[1]) * t, "rojo", 2);
      if (t === 1) s += M.punto(...b, "rojo", 3.2);
    }
    s += M.punto(...p) + M.texto(...p, vec("x") + '<tspan dy="4" font-size="12">0</tspan>', p[0] > 5 ? -16 : 18, p[1] > 5 ? 20 : -8);
    // Valor de f en cada paso
    const tope = Math.max(E[0], ...E.filter(e => e < 1e4)) * 1.1, Q = A.plano([0, Math.max(v.n, 5), 0, Math.min(tope, 4 * E[0])], [395, 55, 185, 240]);
    s += Q.linea(0, 0, Math.max(v.n, 5), 0, "gris", 1) + Q.linea(0, 0, 0, Math.min(tope, 4 * E[0]), "gris", 1);
    for (let k = 0; k < E.length; k++) { const h = Math.min(tope, 4 * E[0]); if (E[k] > h) break; if (k && E[k - 1] <= h) s += Q.linea(k - 1, E[k - 1], k, E[k], "azul", 1.6); s += Q.punto(k, E[k], "azul", 3.4); }
    s += Q.texto(Math.max(v.n, 5) / 2, Math.min(tope, 4 * E[0]), "valor de f en cada paso", 0, -14, "tinta", "n") + Q.texto(Math.max(v.n, 5) / 2, 0, "pasos", 0, 24, "gris", "n");
    const lejos = v.dist > 1e3;
    A.lectura(`<i>f</i>(<i>x</i>, <i>y</i>) = <i>x</i>² + 2<i>y</i>². Después de ${v.n} ${v.n === 1 ? "paso" : "pasos"}, ${lejos ? "el punto está a más de 1000 unidades del mínimo" : `el punto está en <b>(${num(fin[0])}, ${num(fin[1])})</b>`} y <i>f</i> pasó de ${num(E[0])} a <b>${v.E > 1e6 ? "más de un millón" : num(v.E)}</b>.<br>En cada paso <i>x</i> se multiplica por ${num(1 - 2 * v.a)} y <i>y</i>, por ${num(1 - 4 * v.a)}. Arrastre el punto de partida.`);
    return s;
  });
  A.retos([
    { texto: "Con 10 pasos o menos, consiga que <i>f</i> baje de 0.01. El punto de partida debe estar a más de 4 unidades del origen.", listo: v => v.n <= 10 && v.E < 0.01 && v.E0 > 32, bien: "Con una tasa pequeña harían falta muchos más pasos. Con una grande, el punto se aleja." },
    { texto: "Busque una tasa con la que el camino zigzaguee y <i>f</i> baje en todos los pasos. Use al menos 5 pasos.", listo: v => v.n >= 5 && v.zig && v.baja && v.a < 0.5, bien: "El factor de <i>y</i> es negativo, y el punto salta de un lado del eje al otro. Como su valor absoluto es menor que 1, se acerca." },
    { texto: "¿A partir de qué tasa deja de acercarse la coordenada <i>y</i> al mínimo?", opciones: [["0.25", false, "Con 0.25 el factor de <i>y</i> es cero, y llega en un paso."], ["0.5", true, "Correcto. Con 0.5 el factor es −1 y el punto salta entre dos valores. Con una tasa mayor, se aleja."], ["1", false, "Pruebe con 0.6 y mire el valor de <i>f</i>."]] }
  ]);
})();
