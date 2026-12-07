// ===== cartas.js: segunda carta y cartas "Ábrela cuando..." =====
// Va DESPUES de galeria.js en index.html y no modifica los demás archivos.

// Hace que los párrafos de una carta aparezcan uno por uno
function escribirCarta(carta) {
  [...carta.children].forEach((p, i) => {
    p.style.animationDelay = 0.2 + i * 0.9 + "s";
  });
}

// ----- Segundo sobre (la carta nueva, en el capítulo de la carta) -----
const sobre2 = document.getElementById("sobre2");
const carta2 = document.getElementById("carta2");
if (sobre2 && carta2) {
  sobre2.addEventListener("click", () => {
    const abrir = carta2.hidden;
    carta2.hidden = !abrir;
    sobre2.classList.toggle("abierto", abrir);
    document.getElementById("pista-sobre2").hidden = abrir;
    if (abrir) {
      escribirCarta(carta2);
      carta2.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

// ----- Cartas para abrir cuando... (cada sobre se abre y se cierra solo) -----
document.querySelectorAll(".cuando-boton").forEach((boton) => {
  const carta = boton.parentElement.querySelector(".carta");
  boton.addEventListener("click", () => {
    const abrir = carta.hidden;
    carta.hidden = !abrir;
    boton.setAttribute("aria-expanded", String(abrir));
    if (abrir) {
      escribirCarta(carta);
      carta.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
});

// ----- Frases destacadas: aparecen suavemente al llegar a ellas -----
document.documentElement.classList.add("js");
const destacadas = document.querySelectorAll(".destacada");
if ("IntersectionObserver" in window) {
  const vigilante = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("vista");
          vigilante.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -10% 0px" }
  );
  destacadas.forEach((d) => vigilante.observe(d));
} else {
  destacadas.forEach((d) => d.classList.add("vista"));
}
