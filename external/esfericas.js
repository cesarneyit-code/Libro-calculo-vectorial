// Coordenadas esféricas (sección 1.2). φ se mide desde el eje z positivo.
(function () {
  const { montar, num } = Explora, G = Math.PI / 180;
  const A = montar("lienzo-esfericas", { lienzo: [600, 400], aria: "Un punto del espacio con sus coordenadas esféricas y las tres superficies que se cortan en él" });
  A.opciones("ver", "Superficie que se muestra", [["rho", "<i>ρ</i> constante"], ["theta", "<i>θ</i> constante"], ["phi", "<i>φ</i> constante"], ["nada", "ninguna"]], "rho");
  A.deslizador("rho", "Distancia <i>ρ</i>", 0.4, 2, 0.1, 1.6, v => num(v, 1));
  A.deslizador("theta", "Ángulo <i>θ</i>", 0, 360, 5, 60, v => v + "°");
  A.deslizador("phi", "Ángulo <i>φ</i>", 0, 180, 5, 50, v => v + "°");
  const V = A.espacio(300, 215, 92), E = (r, t, f) => [r * Math.sin(f * G) * Math.cos(t * G), r * Math.sin(f * G) * Math.sin(t * G), r * Math.cos(f * G)];
  A.arrastrar((q, [dx, dy]) => V.girar(dx, dy), (dx, dy) => V.girar(10 * dx, -10 * dy));
  A.dibujar(v => {
    const { rho: r, theta: t, phi: f } = v, p = E(r, t, f), R = 2, ra = Math.min(0.55, 0.7 * r); let s = "";
    if (v.ver === "rho") s += V.malla((a, b) => E(r, b, a), [0, 180], [0, 360], 12, 24);
    if (v.ver === "phi") s += f === 90 ? V.malla((a, b) => E(a, b, 90), [0, R], [0, 360], 6, 24) : V.malla((a, b) => E(a, b, f), [0, R], [0, 360], 8, 24);
    if (v.ver === "theta") s += V.malla((a, b) => E(a, t, b), [0, R], [0, 180], 6, 18);
    s += V.ejes(2.1);
    s += V.curva(a => E(r, a, f), 0, 360, "azul", v.ver === "nada" ? 1 : 1.8) + V.curva(a => E(r, t, a), 0, 180, "rojo", v.ver === "nada" ? 1 : 1.8);
    s += V.curva(a => E(ra, a, 90), 0, t, "azul", 3) + V.curva(a => E(ra + 0.05, t, a), 0, f, "rojo", 3);
    s += V.linea([0, 0, 0], p, "tinta", 2.4) + V.linea(p, [p[0], p[1], 0], "tinta", 1, 'stroke-dasharray="4 3"') + V.linea([0, 0, 0], [p[0], p[1], 0], "tinta", 1, 'stroke-dasharray="4 3"') + V.punto(p);
    s += V.texto(p, "P", 14, -8) + V.texto(E(ra + 0.2, t / 2, 90), "θ", 0, 6, "azul") + V.texto(E(ra + 0.25, t, f / 2), "φ", 0, 4, "rojo") + V.texto(E(r * 0.62, t, f), "ρ", 12, 12);
    v.x = p[0]; v.y = p[1]; v.z = p[2];
    A.lectura(`Coordenadas rectangulares de <i>P</i>, <b>(${num(p[0])}, ${num(p[1])}, ${num(p[2])})</b>. Arrastre el dibujo para girarlo.`);
    return s;
  });
  A.retos([
    { texto: "Lleve <i>P</i> al eje <i>y</i> negativo.", listo: v => v.theta === 270 && v.phi === 90, bien: "Hacen falta <i>θ</i> = 270° y <i>φ</i> = 90°. El valor de <i>ρ</i> no importa." },
    { texto: "Deje fijo <i>φ</i> = 90°, muestre la superficie <i>φ</i> constante y mueva lo demás. ¿Qué superficie es?", opciones: [["Un cono abierto hacia arriba", false, "Eso ocurre si <i>φ</i> es menor que 90°. Ponga exactamente 90°."], ["El plano <i>xy</i>", true, "Correcto. El cono se abre hasta volverse plano."], ["El eje <i>z</i>", false, "El eje <i>z</i> positivo corresponde a <i>φ</i> = 0."]] },
    { texto: "Ponga <i>φ</i> = 0 y mueva <i>θ</i>. ¿Qué le pasa a <i>P</i>?", opciones: [["No se mueve", true, "Correcto. Sobre el eje <i>z</i> cualquier <i>θ</i> da el mismo punto."], ["Da una vuelta alrededor del eje", false, "Mire las coordenadas rectangulares mientras mueve <i>θ</i>."], ["Sube por el eje", false, "La altura depende de <i>ρ</i> y de <i>φ</i>, y no han cambiado."]] }
  ]);
})();
