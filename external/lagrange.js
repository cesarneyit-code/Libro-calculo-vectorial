// Multiplicadores de Lagrange para f = x + 2y en la circunferencia x² + y² = 5 (sección 5.1).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-lagrange", { lienzo: [600, 370], aria: "Una circunferencia, las rectas de nivel de f y un punto que se mueve sobre la circunferencia con los dos gradientes" });
  A.deslizador("t", "Punto", 0, 359, 1, 10, v => v + "°");
  const M = A.plano([-4.2, 4.2, -4.2, 4.2], [0, 5, 360, 360]), R = Math.sqrt(5), G = Math.PI / 180;
  A.arrastrar(q => { if (q[0] < 370) { const [x, y] = M.inv(q); A.ajustes.t.poner((Math.round(Math.atan2(y, x) / G) + 360) % 360); } }, null, q => Math.abs(Math.hypot(...M.inv(q)) - R) < 1);
  A.dibujar(v => {
    const x = R * Math.cos(v.t * G), y = R * Math.sin(v.t * G), z = x + 2 * y, f = (a, b) => a + 2 * b; v.z = z;
    let s = [-6, -4, -2, 0, 2, 4, 6].map(c => M.nivel(f, c, "arena", 1.1, 24)).join("") + M.ejes() + M.nivel(f, z, "rojo", 2, 24);
    s += M.curva(t => [R * Math.cos(t), R * Math.sin(t)], 0, 2 * Math.PI, "azul", 2.6) + M.flecha(x, y, 0.3, 0.6, "rojo", 3.4) + M.flecha(x, y, x * 0.6, y * 0.6, "azul", 2.4) + M.punto(x, y);
    s += M.texto(x + 0.3, y + 0.6, "∇f", 20, 12, "rojo") + M.texto(x * 1.6, y * 1.6, "∇g", y / R * -20, 5 - x / R * 20, "azul");
    const Q = A.plano([0, 360, -5.8, 5.8], [395, 50, 195, 250]);
    s += Q.linea(0, 0, 360, 0, "gris", 1) + Q.linea(0, -5.8, 0, 5.8, "gris", 1) + Q.curva(g => [g, R * (Math.cos(g * G) + 2 * Math.sin(g * G))], 0, 360, "rojo") + Q.punto(v.t, z) + Q.texto(180, 5.8, "f en la circunferencia", 0, -14, "tinta", "n");
    A.lectura(`Con <i>g</i> = <i>x</i>² + <i>y</i>², en (${num(x)}, ${num(y)}) se tiene <i>f</i> = <b>${num(z)}</b>. La recta roja es la curva de nivel de <i>f</i> que pasa por el punto. Los gradientes son ∇<i>f</i> = ⟨1, 2⟩ y ∇<i>g</i> = ⟨${num(2 * x)}, ${num(2 * y)}⟩.`);
    return s;
  });
  A.retos([
    { texto: "Lleve el punto al lugar donde <i>f</i> es máxima. Mire la recta roja y los gradientes.", listo: v => v.z > 4.996, bien: "En (1, 2) la recta es tangente a la circunferencia y los gradientes son paralelos. ∇<i>g</i> es el doble de ∇<i>f</i>, así que λ = ½." },
    { texto: "Encuentre el mínimo.", listo: v => v.z < -4.996, bien: "También hay tangencia. Los gradientes son paralelos y apuntan en sentidos contrarios, así que λ es negativo." },
    { texto: "Suponga que el punto está donde la recta roja corta a la circunferencia en dos puntos. ¿Puede haber allí un extremo de <i>f</i>?", opciones: [["Sí, si los gradientes son perpendiculares", false, "Mueva el punto un poco a cada lado. En uno <i>f</i> sube y en el otro baja."], ["No", true, "Correcto. La circunferencia cruza la recta de nivel, y a un lado <i>f</i> es mayor y al otro, menor."], ["Sí, pero solo un mínimo", false, "Al cruzar la recta de nivel, <i>f</i> baja en un sentido y sube en el otro. No es mínimo ni máximo."]] }
  ]);
})();
