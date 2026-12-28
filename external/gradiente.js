// Derivada direccional y gradiente sobre un mapa de curvas de nivel (sección 3.3).
(function () {
  const { montar, num, vec } = Explora;
  const A = montar("lienzo-gradiente", { lienzo: [600, 345], aria: "Mapa de curvas de nivel con un punto, el gradiente y una dirección, y la gráfica de la derivada direccional" });
  const FUN = {
    elipses: { f: (x, y) => x * x + 4 * y * y, g: (x, y) => [2 * x, 8 * y], n: [0.5, 1, 2, 4, 6, 9, 13, 18, 24], e: 0.09 },
    silla: { f: (x, y) => x * y, g: (x, y) => [y, x], n: [-4, -2.5, -1.5, -0.8, -0.3, 0.3, 0.8, 1.5, 2.5, 4], e: 0.45 }
  };
  let p = [1.4, 0.7];
  A.opciones("f", "Función", [["elipses", "<i>f</i> = <i>x</i>² + 4<i>y</i>²"], ["silla", "<i>f</i> = <i>xy</i>"]], "elipses");
  A.deslizador("t", "Dirección <b>u</b>", 0, 359, 1, 150, v => v + "°");
  const M = A.plano([-2.5, 2.5, -2.5, 2.5], [0, 0, 340, 340]);
  A.arrastrar(q => { if (M.dentro(q)) { p = M.inv(q).map(c => Math.max(-2, Math.min(2, Math.round(c * 20) / 20))); if (Math.hypot(...p) < 0.2) p = [0, 0]; } }, (dx, dy) => { p = [p[0] + 0.1 * dx, p[1] + 0.1 * dy].map(c => Math.max(-2, Math.min(2, Math.round(c * 20) / 20))); }, q => Math.hypot(q[0] - M.X(p[0]), q[1] - M.Y(p[1])) < 45);
  A.dibujar(v => {
    const F = FUN[v.f], [a, b] = F.g(...p), m = Math.hypot(a, b), t = v.t * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], D = a * u[0] + b * u[1];
    v.D = D; v.m = m;
    let s = F.n.map(c => M.nivel(F.f, c, "arena", 1.3)).join("") + M.ejes() + M.nivel(F.f, F.f(...p), "azul", 2.2);
    s += M.flecha(...p, a * F.e * 1.6, b * F.e * 1.6, "rojo", 3) + M.flecha(...p, u[0] * 0.9, u[1] * 0.9, "tinta", 2.4) + M.punto(...p);
    s += M.texto(p[0] + u[0] * 0.9, p[1] + u[1] * 0.9, vec("u"), u[0] * 14, 5 - u[1] * 14);
    if (m > 0.3) s += M.texto(p[0] + a * F.e * 1.6, p[1] + b * F.e * 1.6, "∇f", a / m * 18, 5 - b / m * 16, "rojo");
    // Gráfica de la derivada direccional al girar u
    const R = Math.max(m, 1) * 1.15, Q = A.plano([0, 360, -R, R], [380, 60, 210, 220]);
    s += Q.linea(0, 0, 360, 0, "gris", 1) + Q.linea(0, -R, 0, R, "gris", 1) + Q.curva(g => [g, a * Math.cos(g * Math.PI / 180) + b * Math.sin(g * Math.PI / 180)], 0, 360, "rojo");
    s += Q.linea(v.t, 0, v.t, D, "tinta", 1.4, 'stroke-dasharray="4 3"') + Q.punto(v.t, D);
    s += Q.texto(180, R, "derivada según " + vec("u"), 0, -12, "tinta", "n") + Q.texto(180, -R, "180°", 0, 16, "gris", "n") + Q.texto(332, -R, "360°", 0, 16, "gris", "n");
    A.lectura(`En (${num(p[0])}, ${num(p[1])}) el gradiente es <b>⟨${num(a)}, ${num(b)}⟩</b>, de norma ${num(m)}.<br>La derivada en la dirección <b>u</b> es <b>${num(D)}</b>. Arrastre el punto sobre el mapa.`);
    return s;
  });
  A.retos([
    { texto: "Gire <b>u</b> hasta la dirección en que <i>f</i> crece más rápido.", listo: v => v.m > 0.5 && v.D > 0.998 * v.m, bien: "Eso es. <b>u</b> apunta como el gradiente, y la derivada es igual a la norma del gradiente." },
    { texto: "Ahora busque una dirección en la que <i>f</i> no cambie.", listo: v => v.m > 0.5 && Math.abs(v.D) < 0.05 * v.m, bien: "Bien. <b>u</b> es tangente a la curva de nivel azul y perpendicular al gradiente." },
    { texto: "Lleve el punto a un lugar donde la derivada sea cero en todas las direcciones.", listo: v => v.m < 0.2, bien: "Es un punto crítico. El gradiente es cero y ninguna dirección se distingue de las demás." }
  ]);
})();
