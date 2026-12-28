// Superficies parametrizadas: del dominio a la superficie (sección 10.1).
(function () {
  const { montar, num } = Explora, PI = Math.PI;
  const A = montar("lienzo-superficies", { lienzo: [600, 370], aria: "Un punto en el rectángulo de los parámetros y su imagen en una superficie, con los vectores tangentes y su producto cruz" });
  const S = {
    esfera: { F: (u, v) => [1.5 * Math.sin(u) * Math.cos(v), 1.5 * Math.sin(u) * Math.sin(v), 1.5 * Math.cos(u)], u: [0, PI], v: [0, 2 * PI], n: ["φ", "θ"], r: ["π", "2π"], z: 0 },
    cilindro: { F: (u, v) => [1.2 * Math.cos(u), 1.2 * Math.sin(u), v], u: [0, 2 * PI], v: [-1.2, 1.2], n: ["θ", "z"], r: ["2π", "1.2"], z: 0 },
    cono: { F: (u, v) => [u * Math.cos(v), u * Math.sin(v), u - 0.9], u: [0, 1.7], v: [0, 2 * PI], n: ["r", "θ"], r: ["1.7", "2π"], z: 0 }
  };
  A.opciones("s", "Superficie", [["esfera", "Esfera"], ["cilindro", "Cilindro"], ["cono", "Cono"]], "esfera");
  A.deslizador("a", "Primer parámetro", 0, 1, 0.01, 0.35, v => Math.round(100 * v) + " %");
  A.deslizador("b", "Segundo parámetro", 0, 1, 0.01, 0.19, v => Math.round(100 * v) + " %");
  const D = A.plano([-0.08, 1.08, -0.08, 1.08], [10, 60, 220, 220]), V = A.espacio(420, 195, 94);
  let enDominio = true;
  A.arrastrar((q, [dx, dy], inicio) => { if (inicio) enDominio = q[0] < 245; if (enDominio) { const [x, y] = D.inv(q); A.ajustes.a.poner(Math.round(x * 100) / 100); A.ajustes.b.poner(Math.round(y * 100) / 100); } else V.girar(dx, dy); }, null, q => q[0] < 245 || "giro");
  A.dibujar(v => {
    const K = S[v.s], F = K.F, u = K.u[0] + (K.u[1] - K.u[0]) * v.a, w = K.v[0] + (K.v[1] - K.v[0]) * v.b, h = 1e-4, p = F(u, w);
    const der = (q, r) => q.map((c, i) => (c - r[i]) / (2 * h)), Tu = der(F(u + h, w), F(u - h, w)), Tv = der(F(u, w + h), F(u, w - h));
    const N = [Tu[1] * Tv[2] - Tu[2] * Tv[1], Tu[2] * Tv[0] - Tu[0] * Tv[2], Tu[0] * Tv[1] - Tu[1] * Tv[0]], k = Math.hypot(...N); v.k = k; const ver = (i, c) => "φθ".includes(K.n[i]) ? num(c * 180 / PI, 0) + "°" : num(c);
    let s = D.poligono([[0, 0], [1, 0], [1, 1], [0, 1]], "arena", 0.18, "arena"); for (let i = 1; i < 8; i++) s += D.linea(i / 8, 0, i / 8, 1, "arena", 0.7) + D.linea(0, i / 8, 1, i / 8, "arena", 0.7);
    s += D.linea(0, v.b, 1, v.b, "azul", 2) + D.linea(v.a, 0, v.a, 1, "gris", 2) + D.punto(v.a, v.b) + D.texto(1, 0, `${K.n[0]} = ${K.r[0]}`, -20, 24) + D.texto(0, 1, `${K.n[1]} = ${K.r[1]}`, 30, -12);
    s += V.malla(F, K.u, K.v, v.s === "cilindro" ? 28 : 14, v.s === "cilindro" ? 8 : 28) + V.curva(t => F(t, w), ...K.u, "azul", 2.4) + V.curva(t => F(u, t), ...K.v, "gris", 2.4);
    s += V.flecha(p, Tu.map(c => c * 0.55), "azul") + V.flecha(p, Tv.map(c => c * 0.55), "gris") + V.flecha(p, N.map(c => c * 0.4), "rojo", 3) + V.punto(p);
    A.lectura(`Aquí ${K.n[0]} = <b>${ver(0, u)}</b> y ${K.n[1]} = <b>${ver(1, w)}</b>. La flecha roja es <b>T</b><sub>${K.n[0]}</sub> × <b>T</b><sub>${K.n[1]}</sub>. Su norma, <b>${num(k)}</b>, es el factor que convierte áreas del dominio en áreas de la superficie.<br>Arrastre el punto en el rectángulo. Arrastre la superficie para girarla.`);
    return s;
  });
  A.retos([
    { texto: "En la esfera, busque un punto donde el factor de área sea cero.", listo: v => v.s === "esfera" && v.k < 0.03, bien: "Es un polo. Todo un lado del rectángulo va a un solo punto y la parametrización no es regular allí." },
    { texto: "En la esfera, busque dónde es mayor el factor.", listo: v => v.s === "esfera" && v.k > 2.245, bien: "En el ecuador. El factor es <i>a</i>² sen φ, con <i>a</i> = 1.5." },
    { texto: "En el cilindro, ¿cambia el factor de un punto a otro?", opciones: [["No", true, "Correcto. El cilindro es una hoja enrollada, estirada por igual en todas partes. El factor es el radio."], ["Sí", false, "Elija el cilindro y mueva el punto por todo el rectángulo."], ["Solo cambia con la altura", false, "Mueva el segundo parámetro y mire la norma."]] }
  ]);
})();
