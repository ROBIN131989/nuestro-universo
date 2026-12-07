// ===== galeria.js: lo nuevo (ramos de flores, videollamadas y visor de fotos) =====
// Va DESPUES de script.js en index.html y no lo modifica.

// ----- 1. Fase del cielo de cada pagina -----
// Cada <section> de <main> trae data-fase ("dia", "tarde", "atardecer" o "noche").
// Esto reemplaza la lista por orden que traia script.js, para que agregar paginas no la desacomode.
document.querySelectorAll("main .pantalla[data-fase]").forEach((p) => {
  p.dataset.cielo = p.dataset.fase;
});

// ----- 2. Boton "Ver mas fotos" -----
document.querySelectorAll("[data-mas]").forEach((boton) => {
  const destino = document.getElementById(boton.dataset.mas);
  const total = boton.dataset.total;
  boton.addEventListener("click", () => {
    const abrir = destino.hidden;
    destino.hidden = !abrir;
    boton.textContent = abrir ? "Ocultar las demás fotos" : "Ver más fotos (" + total + ")";
    boton.setAttribute("aria-expanded", String(abrir));
  });
});

// ----- 3. Visor de fotos (toca una foto para verla grande) -----
const ICONO_CERRAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
const ICONO_ANTERIOR =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg>';
const ICONO_SIGUIENTE =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg>';

const visor = document.createElement("div");
visor.id = "visor";
visor.hidden = true;
visor.setAttribute("role", "dialog");
visor.setAttribute("aria-modal", "true");
visor.setAttribute("aria-label", "Foto ampliada");
visor.innerHTML =
  '<button class="v-cerrar" aria-label="Cerrar">' + ICONO_CERRAR + "</button>" +
  '<button class="v-ant" aria-label="Foto anterior">' + ICONO_ANTERIOR + "</button>" +
  '<img class="v-img" alt="">' +
  '<button class="v-sig" aria-label="Foto siguiente">' + ICONO_SIGUIENTE + "</button>" +
  '<p class="v-cuenta"></p>';
document.body.appendChild(visor);

const vImg = visor.querySelector(".v-img");
const vCuenta = visor.querySelector(".v-cuenta");
const vCerrar = visor.querySelector(".v-cerrar");
let fotosGrupo = [];
let indice = 0;
let quienAbrio = null;

function mostrar() {
  const foto = fotosGrupo[indice];
  vImg.src = foto.src;
  vImg.alt = foto.alt;
  vCuenta.textContent = indice + 1 + " / " + fotosGrupo.length;
}

function abrirVisor(boton) {
  const grupo = boton.dataset.grupo;
  const botones = [...document.querySelectorAll('.abrir[data-grupo="' + grupo + '"]')];
  fotosGrupo = botones.map((b) => b.querySelector("img"));
  indice = botones.indexOf(boton);
  quienAbrio = boton;
  mostrar();
  visor.hidden = false;
  document.documentElement.style.overflow = "hidden";
  vCerrar.focus();
}

function cerrarVisor() {
  visor.hidden = true;
  vImg.removeAttribute("src");
  document.documentElement.style.overflow = "";
  if (quienAbrio) quienAbrio.focus({ preventScroll: true });
}

function mover(paso) {
  indice = (indice + paso + fotosGrupo.length) % fotosGrupo.length;
  mostrar();
}

document.querySelectorAll(".abrir").forEach((b) => {
  b.addEventListener("click", () => abrirVisor(b));
});
vCerrar.addEventListener("click", cerrarVisor);
visor.querySelector(".v-ant").addEventListener("click", () => mover(-1));
visor.querySelector(".v-sig").addEventListener("click", () => mover(1));
// Tocar el fondo oscuro tambien cierra
visor.addEventListener("click", (e) => {
  if (e.target === visor) cerrarVisor();
});
document.addEventListener("keydown", (e) => {
  if (visor.hidden) return;
  if (e.key === "Escape") cerrarVisor();
  if (e.key === "ArrowLeft") mover(-1);
  if (e.key === "ArrowRight") mover(1);
});

// Deslizar con el dedo para cambiar de foto
let inicioX = 0;
let inicioY = 0;
visor.addEventListener(
  "touchstart",
  (e) => {
    inicioX = e.changedTouches[0].clientX;
    inicioY = e.changedTouches[0].clientY;
  },
  { passive: true }
);
visor.addEventListener(
  "touchend",
  (e) => {
    const dx = e.changedTouches[0].clientX - inicioX;
    const dy = e.changedTouches[0].clientY - inicioY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) mover(dx < 0 ? 1 : -1);
  },
  { passive: true }
);
