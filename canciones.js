// ===== canciones.js: reproductor de las canciones dedicadas y el mensaje de voz =====
// Va DESPUES de cartas.js en index.html. Suena una sola cosa a la vez:
// mientras suena una canción, la música de fondo se pausa y vuelve al terminar.

const ICONO_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
const ICONO_PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';

const reproductor = new Audio();
reproductor.preload = "none";
let filaActiva = null;
let fondoSonaba = false;
let cambiando = false;
let hayVideo = false; // lo usa videos.js

function formato(s) {
  s = Math.floor(s || 0);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function limpiarFila(fila) {
  if (!fila) return;
  fila.classList.remove("activa", "sonando");
  fila.querySelector(".cancion-btn").innerHTML = ICONO_PLAY;
  fila.querySelector(".barra i").style.width = "0";
  fila.querySelector(".tiempo").textContent = "";
}

function volverAlFondo() {
  if (fondoSonaba && reproductor.paused && !hayVideo) {
    fondoSonaba = false;
    musica.play().catch(() => {});
  }
}

function crearFila(src, numero) {
  const fila = document.createElement("div");
  fila.className = "cancion";
  fila.dataset.src = src;
  fila.innerHTML =
    '<button class="cancion-btn" aria-label="Escuchar ' + numero + '">' + ICONO_PLAY + "</button>" +
    '<div class="barra" aria-hidden="true"><i></i></div>' +
    '<span class="tiempo"></span>';

  fila.querySelector(".cancion-btn").addEventListener("click", () => {
    if (filaActiva === fila) {
      reproductor.paused ? reproductor.play().catch(() => {}) : reproductor.pause();
      return;
    }
    cambiando = true;
    limpiarFila(filaActiva);
    filaActiva = fila;
    fila.classList.add("activa");
    reproductor.src = src;
    reproductor.play().catch(() => {
      cambiando = false;
      limpiarFila(fila);
      filaActiva = null;
      volverAlFondo();
    });
  });

  // Tocar la barra para adelantar o regresar
  fila.querySelector(".barra").addEventListener("click", (e) => {
    if (filaActiva !== fila || !reproductor.duration) return;
    const caja = e.currentTarget.getBoundingClientRect();
    reproductor.currentTime = Math.max(0, Math.min(1, (e.clientX - caja.left) / caja.width)) * reproductor.duration;
  });
  return fila;
}

// Arma las listas: data-carpeta + data-total (10 canciones) o data-fuentes (una o varias, separadas por coma)
document.querySelectorAll(".canciones").forEach((lista) => {
  let fuentes = [];
  if (lista.dataset.fuentes) {
    fuentes = lista.dataset.fuentes.split(",").map((s) => s.trim());
  } else {
    const total = Number(lista.dataset.total);
    for (let i = 1; i <= total; i++) {
      fuentes.push(lista.dataset.carpeta + String(i).padStart(2, "0") + ".mp3");
    }
  }
  fuentes.forEach((src, i) => {
    lista.appendChild(crearFila(src, lista.dataset.etiqueta ? lista.dataset.etiqueta : "canción " + (i + 1)));
  });
});

// Cada vez que una canción empieza o se reanuda, la música de fondo se pausa
reproductor.addEventListener("play", () => {
  if (!musica.paused) {
    fondoSonaba = true;
    musica.pause();
  }
});
reproductor.addEventListener("playing", () => {
  cambiando = false;
  if (!filaActiva) return;
  filaActiva.classList.add("sonando");
  filaActiva.querySelector(".cancion-btn").innerHTML = ICONO_PAUSA;
});
reproductor.addEventListener("pause", () => {
  if (cambiando || !filaActiva) return;
  filaActiva.classList.remove("sonando");
  filaActiva.querySelector(".cancion-btn").innerHTML = ICONO_PLAY;
  if (!reproductor.ended) volverAlFondo();
});
reproductor.addEventListener("ended", () => {
  limpiarFila(filaActiva);
  filaActiva = null;
  volverAlFondo();
});
reproductor.addEventListener("timeupdate", () => {
  if (!filaActiva || !reproductor.duration) return;
  filaActiva.querySelector(".barra i").style.width = (reproductor.currentTime / reproductor.duration) * 100 + "%";
  filaActiva.querySelector(".tiempo").textContent = formato(reproductor.currentTime);
});
reproductor.addEventListener("error", () => {
  if (!filaActiva) return;
  limpiarFila(filaActiva);
  filaActiva = null;
  cambiando = false;
  volverAlFondo();
});

// Si alguien enciende la música de fondo con el botón de arriba, la canción se pausa
musica.addEventListener("play", () => {
  if (!reproductor.paused) {
    fondoSonaba = false;
    reproductor.pause();
  }
});
