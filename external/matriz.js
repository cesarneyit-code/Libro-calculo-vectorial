// Una matriz de 2×2 actúa sobre el círculo y el cuadrado unitarios (apéndice A).
(function () {
  const { montar, num, vec } = Explora;
  const A = montar("lienzo-matriz", { lienzo: [600, 330], aria: "A la izquierda, el círculo unitario con un cuadrado. A la derecha, sus imágenes por una matriz, una elipse y un paralelogramo" });
  const ver = v => num(v, 2);
  A.deslizador("a", "Fila 1, columna 1", -2, 2, 0.25, 1.5, ver); A.deslizador("b", "Fila 1, columna 2", -2, 2, 0.25, 0.5, ver);
  A.deslizador("c", "Fila 2, columna 1", -2, 2, 0.25, 0, ver); A.deslizador("d", "Fila 2, columna 2", -2, 2, 0.25, 1, ver);
  A.deslizador("t", "Dirección de <b>v</b>", 0, 355, 5, 50, v => v + "°");
  const I = A.plano([-1.5, 1.5, -1.5, 1.5], [0, 65, 200, 200]), D = A.plano([-3, 3, -3, 3], [265, 0, 330, 330]);
  A.dibujar(v => {
    const T = (x, y) => [v.a * x + v.b * y, v.c * x + v.d * y], det = v.a * v.d - v.b * v.c, t = v.t * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], w = T(...u), m = Math.hypot(...w);
    v.det = det; v.m = m; v.cruz = u[0] * w[1] - u[1] * w[0];
    const C = [[0, 0], [1, 0], [1, 1], [0, 1]], circ = s => [Math.cos(s), Math.sin(s)];
    let s = I.poligono(C, "arena", 0.45, "arena") + I.ejes() + I.curva(circ, 0, 2 * Math.PI, "azul") + I.flecha(0, 0, ...u, "rojo", 3) + I.texto(...u, vec("v"), u[0] * 16, 5 - u[1] * 16, "rojo");
    s += `<text x="232" y="160" class="n" text-anchor="middle" fill="currentColor">matriz</text><line x1="206" y1="172" x2="256" y2="172" stroke="currentColor" stroke-width="1.6" marker-end="url(#lienzo-matriz-tinta)"/>`;
    s += D.poligono(C.map(q => T(...q)), "arena", 0.45, "arena") + D.ejes() + D.curva(q => T(...circ(q)), 0, 2 * Math.PI, "azul") + D.flecha(0, 0, ...w, "rojo", 3);
    if (m > 0.2) s += D.texto(...w, "M" + vec("v"), w[0] / m * 22, 5 - w[1] / m * 16, "rojo");
    A.lectura(`El determinante es <b>${num(det)}</b>. El cuadrado de área 1 va a un paralelogramo de área <b>${num(Math.abs(det))}</b>, y el círculo, de área π, a una región de área ${num(Math.abs(det))} π.${det < 0 ? " El signo negativo indica que la orientación se invierte." : ""}<br>El vector unitario <b>v</b> va a un vector de norma <b>${num(m)}</b>.`);
    return s;
  });
  A.retos([
    { texto: "Duplique las áreas sin usar ceros en la matriz.", listo: v => Math.abs(Math.abs(v.det) - 2) < 1e-9 && v.a && v.b && v.c && v.d, bien: "El valor absoluto del determinante es 2. Todas las regiones, no solo el cuadrado, duplican su área." },
    { texto: "Aplaste el círculo hasta que quede un segmento, sin anular toda la matriz.", listo: v => v.det === 0 && (v.a || v.b || v.c || v.d), bien: "El determinante es cero. Las columnas son paralelas y la transformación no tiene transformación inversa." },
    { texto: "Con la segunda fila igual a 0.5, 1.5 y la primera igual a 1.5, 0.5, gire <b>v</b> hasta que su imagen apunte en la misma dirección que <b>v</b>.", listo: v => v.a === 1.5 && v.b === 0.5 && v.c === 0.5 && v.d === 1.5 && Math.abs(v.cruz) < 1e-9 && v.m > 0, bien: v => `Ese <b>v</b> es un vector propio, y su imagen es ${num(v.m)} veces <b>v</b>. Hay otro en la dirección perpendicular.` }
  ]);
})();
