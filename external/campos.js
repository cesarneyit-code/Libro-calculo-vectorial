// Divergencia y rotacional como lo que le pasa a un disco de fluido que se deja llevar (sección 6.3).
(function () {
  const { montar, num } = Explora;
  const A = montar("lienzo-campos", { lienzo: [600, 460], aria: "Campo de vectores del plano con un disco de partículas que el flujo arrastra" });
  const C = {
    fuente: { F: (x, y) => [x, y], d: 2, r: 0 }, giro: { F: (x, y) => [-y, x], d: 0, r: 2 },
    silla: { F: (x, y) => [x, -y], d: 0, r: 0 }, corte: { F: (x, y) => [y, 0], d: 0, r: -1 }
  };
  A.opciones("c", "Campo", [["fuente", "⟨<i>x</i>, <i>y</i>⟩"], ["giro", "⟨−<i>y</i>, <i>x</i>⟩"], ["silla", "⟨<i>x</i>, −<i>y</i>⟩"], ["corte", "⟨<i>y</i>, 0⟩"]], "silla");
  A.deslizador("t", "Tiempo", 0, 1, 0.02, 0);
  const M = A.plano([-3, 3, -2.3, 2.3]); let p = [0.5, 0.4]; const r0 = 0.45;
  A.arrastrar(q => { p = M.inv(q); }, (dx, dy) => { p = [p[0] + 0.1 * dx, p[1] + 0.1 * dy]; }, q => Math.hypot(q[0] - M.X(p[0]), q[1] - M.Y(p[1])) < 55);
  function llevar(F, [x, y], t) { const n = 24, h = t / n; for (let i = 0; i < n; i++) { const a = F(x, y), b = F(x + h / 2 * a[0], y + h / 2 * a[1]), c = F(x + h / 2 * b[0], y + h / 2 * b[1]), d = F(x + h * c[0], y + h * c[1]); x += h / 6 * (a[0] + 2 * b[0] + 2 * c[0] + d[0]); y += h / 6 * (a[1] + 2 * b[1] + 2 * c[1] + d[1]); } return [x, y]; }
  A.dibujar(v => {
    const K = C[v.c], F = K.F, borde = [], cruz = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([a, b]) => llevar(F, [p[0] + r0 * a, p[1] + r0 * b], v.t));
    for (let i = 0; i < 48; i++) borde.push(llevar(F, [p[0] + r0 * Math.cos(i * Math.PI / 24), p[1] + r0 * Math.sin(i * Math.PI / 24)], v.t));
    const q = llevar(F, p, v.t), area = Math.exp(K.d * v.t);
    let s = M.campo(F, 0.5, 0.42, "gris") + M.ejes() + M.curva(t => llevar(F, p, t), 0, 1, "azul", 1.6, 60, 'stroke-dasharray="5 4"');
    s += `<circle cx="${M.X(p[0])}" cy="${M.Y(p[1])}" r="${r0 * 100}" fill="none" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/>`;
    s += M.poligono(borde, "arena", 0.6, "rojo") + M.linea(...cruz[0], ...cruz[1], "rojo", 2) + M.linea(...cruz[2], ...cruz[3], "azul", 2) + M.punto(...q);
    A.lectura(`Divergencia <b>${num(K.d, 0)}</b> y rotacional escalar <b>${num(K.r, 0)}</b> en todos los puntos. El área del disco se multiplicó por <b>${num(area)}</b>.<br>Arrastre el disco para soltarlo en otro lugar.`);
    return s;
  });
  A.retos([
    { texto: "Antes de mover el tiempo, ¿qué le pasará al área del disco en el campo ⟨<i>x</i>, −<i>y</i>⟩?", opciones: [["Aumentará", false, "El disco se estira en <i>x</i>, pero también se aplasta en <i>y</i>. Mueva el tiempo y mire el área."], ["Disminuirá", false, "Se aplasta en <i>y</i>, pero también se estira en <i>x</i>. Mueva el tiempo y mire el área."], ["No cambiará", true, "Correcto. La divergencia es 1 − 1 = 0, y el estiramiento compensa al aplastamiento."]] },
    { texto: "Lleve el tiempo al final en un campo donde el disco crezca.", listo: v => v.c === "fuente" && v.t > 0.9, bien: "La divergencia es 2 y el área crece. Lo hace igual donde sea que suelte el disco." },
    { texto: "En el campo ⟨<i>y</i>, 0⟩ todas las partículas van en línea recta. ¿Puede tener rotacional?", opciones: [["No, porque nada da vueltas", false, "Elija el campo y mire la cruz dibujada dentro del disco."], ["Solo en el eje <i>x</i>", false, "Suelte el disco en otros lugares. El rotacional es el mismo en todos."], ["Sí", true, "Correcto. Las capas de arriba van más rápido. El brazo vertical de la cruz se inclina en el sentido de las manecillas del reloj y el horizontal no se mueve, así que en promedio la cruz gira. El rotacional mide ese giro local, no trayectorias circulares."]] }
  ]);
})();
