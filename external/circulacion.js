// Circulación por unidad de área de F = (−y, x³) en un cuadrado de lado s con centro en (a, 0) (sección 11.1).
// Valor exacto del cociente: 3a² + 1 + s²/4.
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-circulacion", { lienzo: [600, 400], aria: "Campo de vectores y un cuadrado orientado cuyo tamaño y posición se pueden cambiar" });
  A.deslizador("a", "Centro <i>a</i>", -1, 1, 0.05, 0.5);
  A.deslizador("s", "Lado <i>s</i>", 0.05, 1.2, 0.05, 1);
  const M = A.plano([-2.1, 2.1, -1.4, 1.4]);
  A.arrastrar(q => A.ajustes.a.poner(Math.round(M.inv(q)[0] * 20) / 20), null, q => { const x = M.inv(q), h = A.valores.s / 2 + 0.2; return Math.abs(x[0] - A.valores.a) < h && Math.abs(x[1]) < h; });
  A.dibujar(v => {
    const { a, s: l } = v, h = l / 2, k = 3 * a * a + 1 + l * l / 4, rot = 3 * a * a + 1; v.dif = k - rot;
    let s = M.campo((x, y) => [-y, x ** 3], 0.35, 0.3, "gris") + M.ejes() + M.poligono([[a - h, -h], [a + h, -h], [a + h, h], [a - h, h]], "arena", 0.45, "rojo");
    if (l > 0.35) s += M.flecha(a - h, -h, h * 1.15, 0, "rojo", 2) + M.flecha(a + h, -h, 0, h * 1.15, "rojo", 2) + M.flecha(a + h, h, -h * 1.15, 0, "rojo", 2) + M.flecha(a - h, h, 0, -h * 1.15, "rojo", 2);
    s += M.punto(a, 0, "tinta", l < 0.3 ? 2 : 5);
    A.lectura(`Circulación <b>${num(k * l * l, 4)}</b>, área <b>${num(l * l, 4)}</b>, cociente <b>${num(k, 4)}</b>.<br>El rotacional escalar en el centro es <b>${num(rot, 4)}</b>.`);
    return s;
  });
  A.retos([
    { texto: "Sin mover el centro, acerque el cociente al rotacional escalar, con una diferencia menor que 0.01.", listo: v => v.dif < 0.01, bien: "Al encoger el cuadrado, la circulación por unidad de área tiende al rotacional escalar." },
    { texto: "¿Dónde es menor el rotacional escalar de este campo a lo largo del eje <i>x</i>?", opciones: [["Es igual en todos los puntos", false, "Eso pasaría con ⟨−<i>y</i>, <i>x</i>⟩. Mueva el centro y mire el valor."], ["En el origen", true, "Correcto. Vale 3<i>a</i>² + 1, que es menor en <i>a</i> = 0. Aun así es positivo."], ["En los extremos del dibujo", false, "Mueva el centro y mire el valor del rotacional."]] }
  ]);
})();
