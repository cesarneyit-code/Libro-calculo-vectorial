// Flujo a través de una lámina según su inclinación (sección 10.3).
(function () {
  const { montar, num, vec } = Explora, G = Math.PI / 180;
  const A = montar("lienzo-flujo", { lienzo: [600, 345], aria: "Corriente horizontal que atraviesa una lámina vista de perfil, con su vector normal" });
  A.deslizador("t", "Ángulo entre <b>F</b> y <b>n</b>", 0, 180, 5, 25, v => v + "°");
  A.deslizador("m", "Rapidez", 0.5, 3, 0.5, 2, v => num(v, 1));
  const M = A.plano([-3, 3, -1.65, 1.8]);
  A.arrastrar(q => { const [x, y] = M.inv(q); A.ajustes.t.poner(Math.abs(Math.round(Math.atan2(y, x) / G / 5) * 5)); }, null, q => Math.hypot(q[0] - 300, q[1] - 180) < 130);
  A.dibujar(v => {
    const c = Math.cos(v.t * G), s0 = Math.sin(v.t * G), L = 1.3; v.F = v.m * c * 4; let s = "";
    for (let y = -1.5; y <= 1.51; y += 0.2) {
      const pasa = Math.abs(y) < L * Math.abs(c) - 0.01, x = Math.abs(c) > 0.01 ? -y * s0 / c : 0;
      s += M.linea(-2.9, y, 2.8, y, pasa ? "azul" : "arena", pasa ? 1 + 0.6 * v.m : 1.2, `marker-end="url(#lienzo-flujo-${pasa ? "azul" : "arena"})"`) + (pasa ? M.punto(x, y, "azul", 3.4) : "");
    }
    s += M.linea(L * s0, -L * c, -L * s0, L * c, "tinta", 6, 'stroke-linecap="round"') + M.flecha(0, 0, c * 1.1, s0 * 1.1, "rojo", 3.4) + M.texto(c * 1.1, s0 * 1.1, vec("n"), c * 14 + 4, 5 - s0 * 14, "rojo");
    s += M.texto(-2.75, 1.5, vec("F"), 0, -5, "azul");
    A.lectura(`Lámina de 4 m². La componente de <b>F</b> a lo largo de <b>n</b> es <b>${num(v.m * c)}</b> m/s y el flujo es <b>${num(v.F)}</b> m³/s. Las líneas azules son las que cruzan la lámina.`);
    return s;
  });
  A.retos([
    { texto: "Con rapidez 2, incline la lámina hasta que el flujo sea la mitad del máximo.", listo: v => v.m === 2 && Math.abs(v.F - 4) < 0.12, bien: "A 60°, porque cos 60° = ½. No es a la mitad del ángulo recto." },
    { texto: "Consiga un flujo cero sin detener la corriente.", listo: v => Math.abs(v.F) < 0.05, bien: "La corriente pasa rozando la lámina y no la cruza." },
    { texto: "Consiga un flujo de −8 m³/s.", listo: v => Math.abs(v.F + 8) < 0.05, bien: "El signo negativo dice que el fluido cruza en el sentido contrario al de <b>n</b>. La cantidad que cruza es la misma." }
  ]);
})();
