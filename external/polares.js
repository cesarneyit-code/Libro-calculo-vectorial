// El factor r de las coordenadas polares (sección 8.2).
(function () {
  const { montar, num } = Explora, G = Math.PI / 180;
  const A = montar("lienzo-polares", { lienzo: [600, 330], aria: "Un rectángulo del plano r theta y su imagen, un trozo de corona circular, en el plano x y" });
  A.deslizador("r", "<i>r</i> inicial", 0, 2.4, 0.05, 0.8, v => num(v, 2));
  A.deslizador("dr", "Ancho Δ<i>r</i>", 0.1, 0.8, 0.1, 0.4, v => num(v, 1));
  A.deslizador("dt", "Alto Δ<i>θ</i>", 5, 60, 5, 30, v => v + "°");
  const P = A.plano([-0.45, 3.4, -12, 100], [10, 10, 260, 300]), M = A.plano([-0.3, 3.4, -0.3, 3.4], [300, 10, 300, 300]);
  A.dibujar(v => {
    const a = v.r, b = v.r + v.dr, t0 = 20, t1 = 20 + v.dt, img = [], area = (b * b - a * a) / 2 * v.dt * G, rect = v.dr * v.dt * G; v.k = area / rect; v.err = area ? Math.abs(a * rect / area - 1) : 1;
    for (let i = 0; i <= 20; i++) img.push([a * Math.cos((t0 + v.dt * i / 20) * G), a * Math.sin((t0 + v.dt * i / 20) * G)]);
    for (let i = 20; i >= 0; i--) img.push([b * Math.cos((t0 + v.dt * i / 20) * G), b * Math.sin((t0 + v.dt * i / 20) * G)]);
    let s = ""; for (let r = 0.4; r < 3.3; r += 0.4) s += P.linea(r, 0, r, 90, "arena", 0.8) + M.curva(t => [r * Math.cos(t), r * Math.sin(t)], 0, Math.PI / 2, "arena", 0.8);
    for (let t = 15; t <= 90; t += 15) s += P.linea(0, t, 3.2, t, "arena", 0.8) + M.linea(0, 0, 3.2 * Math.cos(t * G), 3.2 * Math.sin(t * G), "arena", 0.8);
    s += P.ejes("r", "θ") + M.ejes() + [1, 2, 3].map(k => P.texto(k, 0, k, 0, 18, "gris", "n") + M.texto(k, 0, k, 0, 18, "gris", "n")).join("") + P.texto(0, 45, "45°", -16, 5, "gris", "n") + P.texto(0, 90, "90°", -16, 5, "gris", "n") + P.poligono([[a, t0], [b, t0], [b, t1], [a, t1]], "azul", 0.35, "azul") + M.poligono(img, "rojo", 0.35, "rojo");
    A.lectura(`Área del rectángulo <b>${num(rect, 3)}</b> y área de su imagen <b>${num(area, 3)}</b>. El cociente es <b>${num(v.k)}</b>, el valor de <i>r</i> en la mitad del rectángulo.`);
    return s;
  });
  A.retos([
    { texto: "Mueva solo <i>r</i> hasta que la imagen tenga el doble de área que el rectángulo.", listo: v => Math.abs(v.k - 2) < 0.011, bien: "El centro del rectángulo quedó en <i>r</i> = 2. Lejos del origen, el mismo Δ<i>θ</i> abarca un arco más largo." },
    { texto: "Consiga que la imagen tenga menos área que el rectángulo.", listo: v => v.k < 0.99, bien: "Cerca del origen el factor <i>r</i> es menor que 1 y la transformación encoge las áreas." },
    { texto: "¿Qué pasa con el cociente al cambiar solo Δ<i>θ</i>?", opciones: [["No cambia", true, "Correcto. El factor depende de <i>r</i> y no de <i>θ</i>. Por eso el elemento de área es <i>r</i> d<i>r</i> d<i>θ</i>."], ["Disminuye", false, "Disminuiría si la imagen creciera menos que el rectángulo. Mire los dos números."], ["Aumenta", false, "Aumentan las dos áreas. Mire el cociente mientras mueve Δ<i>θ</i>."]] }
  ]);
})();
