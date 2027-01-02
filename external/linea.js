// Trabajo a lo largo de curvas con los mismos extremos (sección 9.2).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-linea", { lienzo: [600, 400], aria: "Campo de vectores y una curva entre dos puntos fijos, con el trabajo acumulado" });
  const C = { giro: (x, y) => [-y, x], grad: (x, y) => [y, x], viento: () => [1, 0] };
  A.opciones("c", "Campo", [["viento", "⟨1, 0⟩"], ["giro", "⟨−<i>y</i>, <i>x</i>⟩"], ["grad", "⟨<i>y</i>, <i>x</i>⟩"]], "viento");
  A.deslizador("h", "Forma de la curva", -1.5, 1.5, 0.1, 1, v => num(v, 1));
  A.deslizador("s", "Avance", 0, 1, 0.01, 0.4, v => Math.round(100 * v) + " %");
  const M = A.plano([-2.4, 2.4, -1.75, 1.75], [0, 0, 600, 300]), a = 1.6;
  A.arrastrar(q => { if (q[1] < 300) A.ajustes.h.poner(Math.round(M.inv(q)[1] * 10) / 10); }, null, q => { const x = M.inv(q); return Math.abs(x[1] - A.valores.h * (1 - (x[0] / a) ** 2)) < 0.4; });
  A.dibujar(v => {
    const c = s => [-a + 2 * a * s, 4 * v.h * s * (1 - s)], dc = s => [2 * a, 4 * v.h * (1 - 2 * s)], F = C[v.c];
    const g = s => { const f = F(...c(s)), d = dc(s); return f[0] * d[0] + f[1] * d[1]; };
    const W = t => { const n = 40, h = t / n; let s = 0; for (let i = 0; i < n; i++) s += h / 6 * (g(i * h) + 4 * g((i + 0.5) * h) + g((i + 1) * h)); return s; };
    const p = c(v.s), f = F(...p), d = dc(v.s), m = Math.hypot(...d), T = d.map(k => k / m), ft = f[0] * T[0] + f[1] * T[1], total = W(1); v.total = total;
    let s = M.campo(F, 0.4, 0.32, "gris") + M.curva(c, 0, 1, "azul", 1.6) + M.curva(c, 0, Math.max(v.s, 1e-6), "azul", 4) + M.punto(...c(0), "azul") + M.punto(...c(1), "azul") + M.texto(...c(0), "A", -16, 5) + M.texto(...c(1), "B", 16, 5);
    s += M.linea(p[0] - T[0] * 0.7, p[1] - T[1] * 0.7, p[0] + T[0] * 0.7, p[1] + T[1] * 0.7, "tinta", 0.8) + M.flecha(...p, f[0] * 0.6, f[1] * 0.6, "rojo", 3) + M.linea(p[0], p[1], p[0] + T[0] * ft * 0.6, p[1] + T[1] * ft * 0.6, ft >= 0 ? "#2F7D4F" : "#7B3FA0", 6, 'opacity=".7"') + M.punto(...p);
    const Q = A.plano([0, 1, -6.8, 6.8], [40, 312, 540, 82]);
    s += Q.linea(0, 0, 1, 0, "gris", 1) + Q.curva(t => [t, W(t)], 0, 1, "arena", 1.6, 50) + Q.curva(t => [t, W(t)], 0, Math.max(v.s, 1e-6), "rojo", 3, 50) + Q.texto(0, 0, "0", -12, 5, "gris", "n") + Q.texto(0.12, 6.8, "trabajo acumulado", 0, 4, "tinta", "n");
    A.lectura(`Trabajo acumulado <b>${num(W(v.s))}</b>. De <i>A</i> a <i>B</i> son <b>${num(total)}</b>. La franja junto al punto es la parte de <b>F</b> que va a lo largo de la curva, verde si ayuda y morada si estorba.`);
    return s;
  });
  A.retos([
    { texto: "Con el campo ⟨−<i>y</i>, <i>x</i>⟩, busque una curva de <i>A</i> a <i>B</i> con trabajo positivo.", listo: v => v.c === "giro" && v.total > 0.2, bien: "Por debajo se avanza en el sentido del giro. Por encima se va contra él y el trabajo es negativo." },
    { texto: "Elija el campo ⟨<i>y</i>, <i>x</i>⟩ y cambie la forma de la curva. ¿Qué ocurre con el trabajo de <i>A</i> a <i>B</i>?", opciones: [["Es siempre el mismo", true, "Correcto. El campo es el gradiente de <i>xy</i>, y el trabajo es <i>f</i>(<i>B</i>) − <i>f</i>(<i>A</i>) = 0."], ["Cambia con la curva", false, "Eso pasa con el giro. Elija ⟨<i>y</i>, <i>x</i>⟩ y mire el total mientras mueve la forma."], ["Solo depende de la longitud", false, "Alargue la curva y mire el total."]] },
    { texto: "El trabajo del giro cambia con la curva. ¿Puede ser ⟨−<i>y</i>, <i>x</i>⟩ un campo gradiente?", opciones: [["Sí", false, "Si lo fuera, el teorema fundamental daría el mismo trabajo por todas las curvas de <i>A</i> a <i>B</i>."], ["Solo por debajo del eje", false, "Por debajo del eje el trabajo también cambia con la curva. Compruébelo."], ["No", true, "Correcto. Un campo gradiente da el mismo trabajo por todas las curvas con los mismos extremos."]] }
  ]);
})();
