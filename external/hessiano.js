// Forma de la gráfica cerca de un punto crítico según los coeficientes (sección 4.2).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-hessiano", { lienzo: [600, 330], aria: "Gráfica de una función cuadrática y sus curvas de nivel" });
  const paso = v => num(v, 1);
  A.deslizador("a", "<i>a</i> (en <i>x</i>²)", -2, 2, 0.5, 1, paso);
  A.deslizador("b", "<i>b</i> (en <i>xy</i>)", -4, 4, 0.5, 1, paso);
  A.deslizador("c", "<i>c</i> (en <i>y</i>²)", -2, 2, 0.5, 1, paso);
  const M = A.plano([-1.5, 1.5, -1.5, 1.5], [300, 20, 290, 290]), V = A.espacio(145, 175, 78);
  A.arrastrar((q, [dx, dy]) => { if (q[0] < 300) V.girar(dx, dy); });
  A.dibujar(v => {
    const f = (x, y) => v.a * x * x + v.b * x * y + v.c * y * y, D = 4 * v.a * v.c - v.b * v.b; v.D = D;
    const E = 0.45, S = (r, t) => [r * Math.cos(t), r * Math.sin(t), Math.max(-1.7, Math.min(1.7, E * f(r * Math.cos(t), r * Math.sin(t))))];
    let s = V.malla(S, [0, 1.25], [0, 2 * Math.PI], 7, 32) + V.linea([0, 0, 0], [1.7, 0, 0], "gris", 1) + V.linea([0, 0, 0], [0, 1.7, 0], "gris", 1) + V.texto([1.8, 0, 0], "x", 0, 5) + V.texto([0, 1.8, 0], "y", 0, 5) + V.punto([0, 0, 0]);
    s += [0.2, 0.6, 1.2, 2, 3].map(c => M.nivel(f, c, "rojo", 1.5) + M.nivel(f, -c, "azul", 1.5)).join("") + M.ejes() + M.punto(0, 0);
    const tipo = D > 0 ? (v.a > 0 ? "un mínimo" : "un máximo") : D < 0 ? "un punto de silla" : "un caso que el criterio no decide";
    A.lectura(`El discriminante es <i>D</i> = <i>f<sub>xx</sub></i> <i>f<sub>yy</sub></i> − <i>f<sub>xy</sub></i>² = 4<i>ac</i> − <i>b</i>² = <b>${num(D, 1)}</b>. El origen es <b>${tipo}</b>.<br>En el mapa, las curvas rojas tienen valor positivo y las azules, negativo.`);
    return s;
  });
  A.retos([
    { texto: "Deje <i>a</i> y <i>c</i> positivos y consiga un punto de silla.", listo: v => v.a > 0 && v.c > 0 && v.D < 0, bien: "Aunque la función crece a lo largo de los dos ejes, decrece en una dirección intermedia. Por eso no basta mirar los ejes." },
    { texto: "Consiga un máximo.", listo: v => v.a < 0 && v.D > 0, bien: "Hace falta <i>D</i> &gt; 0 y además <i>a</i> &lt; 0. Entonces <i>c</i> también es negativo." },
    { texto: "Consiga <i>D</i> = 0 con <i>a</i>, <i>b</i> y <i>c</i> distintos de cero y mire las curvas de nivel.", listo: v => v.D === 0 && v.a && v.b && v.c, bien: v => `Las curvas de nivel son rectas paralelas y la función es cero en toda una recta que pasa por el origen. El criterio no decide, pero aquí se ve que el origen es un ${v.a > 0 ? "mínimo" : "máximo"} no estricto.` }
  ]);
})();
