// Límites por caminos que llegan al origen (sección 2.2).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-limites", { lienzo: [600, 340], aria: "Mapa de valores de una función cerca del origen, con un camino que llega a él, y la gráfica de los valores a lo largo del camino" });
  const FUN = {
    a: (x, y) => x * y / (x * x + y * y), b: (x, y) => x * x * y / (x ** 4 + y * y), c: (x, y) => 2 * x * x * y / (x * x + y * y)
  };
  A.opciones("f", "Función", [["a", "<i>xy</i> / (<i>x</i>² + <i>y</i>²)"], ["b", "<i>x</i>²<i>y</i> / (<i>x</i>⁴ + <i>y</i>²)"], ["c", "2<i>x</i>²<i>y</i> / (<i>x</i>² + <i>y</i>²)"]], "a");
  A.opciones("camino", "Camino", [["recta", "por la recta <i>y</i> = <i>kx</i>"], ["parabola", "por la parábola <i>y</i> = <i>kx</i>²"]], "recta");
  A.deslizador("k", "Valor de <i>k</i>", -1.2, 1.2, 0.1, 0.4, v => num(v, 1));
  A.deslizador("x", "Punto <i>x</i>", 0.01, 1, 0.01, 0.9);
  const M = A.plano([-1.2, 1.2, -1.2, 1.2], [0, 10, 320, 320]);
  const tono = v => { const t = Math.max(-1, Math.min(1, v * 2)); return t >= 0 ? `rgba(178,58,50,${(0.75 * t).toFixed(2)})` : `rgba(31,111,130,${(-0.75 * t).toFixed(2)})`; };
  const fondo = {}; Object.keys(FUN).forEach(k => {
    let s = ""; const n = 48, h = 2.4 / n, l = 320 / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -1.2 + (i + 0.5) * h, y = -1.2 + (j + 0.5) * h; s += `<rect x="${(M.X(x) - l / 2).toFixed(1)}" y="${(M.Y(y) - l / 2).toFixed(1)}" width="${l + 0.3}" height="${l + 0.3}" fill="${tono(FUN[k](x, y))}"/>`; }
    fondo[k] = s;
  });
  A.dibujar(v => {
    const y = x => v.camino === "recta" ? v.k * x : v.k * x * x, f = FUN[v.f], z = f(v.x, y(v.x)); v.z = z;
    let s = fondo[v.f] + M.ejes() + M.curva(x => [x, y(x)], 0, 1.2, "tinta", 2.4) + M.punto(v.x, y(v.x)) + M.punto(0, 0, "arena", 4);
    const Q = A.plano([0, 1.05, -1.1, 1.1], [370, 40, 220, 240]);
    s += Q.linea(0, 0, 1.05, 0, "gris", 1) + Q.linea(0, -1.1, 0, 1.1, "gris", 1) + Q.curva(x => [x, f(x, y(x))], 0.004, 1, "rojo", 2.6, 200) + Q.punto(v.x, z);
    s += [-1, -0.5, 0.5, 1].map(c => Q.linea(-0.02, c, 0.02, c, "gris", 1) + Q.texto(0, c, num(c, 1), -20, 5, "gris", "n")).join("");
    s += Q.texto(0.5, 1.1, "<tspan font-style='italic'>f</tspan> a lo largo del camino", 0, -14, "tinta", "n") + Q.texto(1, 0, "x", 6, 20);
    A.lectura(`En el punto (${num(v.x)}, ${num(y(v.x), 4)}) la función vale <b>${num(z, 3)}</b>. En el mapa, el rojo es positivo y el azul, negativo.`);
    return s;
  });
  A.retos([
    { texto: "Con la primera función, encuentre una recta por la que los valores sean siempre ½.", listo: v => v.f === "a" && v.camino === "recta" && Math.abs(v.k - 1) < 0.01, bien: "La recta <i>y</i> = <i>x</i>. Por otras rectas el valor es otro, así que no hay límite." },
    { texto: "Con la segunda función, lleve <i>x</i> cerca de 0 por varias rectas. Después encuentre un camino por el que los valores no se acerquen a 0.", listo: v => v.f === "b" && v.camino === "parabola" && Math.abs(v.z) > 0.3 && v.x < 0.1, bien: "Todas las rectas dan 0, pero una parábola da otro valor. No hay límite, y probar solo con rectas engaña." },
    { texto: "Con la tercera función, ¿encontrará algún camino por el que los valores no se acerquen a 0?", opciones: [["Sí, con un <i>k</i> bien escogido", false, "Pruebe con varios. Como <i>x</i>² ≤ <i>x</i>² + <i>y</i>², el valor absoluto no pasa de 2|<i>y</i>|."], ["Sí, con la parábola", false, "Pruébela. Los valores también bajan a 0 cuando <i>x</i> se acerca a 0."], ["No, por ninguno", true, "Correcto. El valor absoluto no pasa de 2|<i>y</i>|, que tiende a 0 por cualquier camino. Los dibujos lo sugieren y la cota lo demuestra."]] }
  ]);
})();
