// ===== videos.js: sala de cine =====
// Va DESPUES de canciones.js en index.html. Un solo reproductor y una tira de miniaturas.
// Mientras suena un video, la música de fondo y las canciones se pausan.
(function () {
  const video = document.getElementById("video-cine");
  const botones = [...document.querySelectorAll(".mini")];
  if (!video || !botones.length) return;

  function elegir(boton, reproducir) {
    botones.forEach((b) => b.classList.toggle("activo", b === boton));
    video.poster = boton.dataset.poster;
    video.src = boton.dataset.src;
    if (reproducir) video.play().catch(() => {});
  }
  botones.forEach((b) => b.addEventListener("click", () => elegir(b, true)));
  elegir(botones[0], false); // el primero queda listo, sin arrancar solo

  video.addEventListener("play", () => {
    hayVideo = true;
    if (!musica.paused) {
      fondoSonaba = true;
      musica.pause();
    }
    if (!reproductor.paused) reproductor.pause();
  });
  function terminoVideo() {
    hayVideo = false;
    volverAlFondo();
  }
  video.addEventListener("pause", terminoVideo);
  video.addEventListener("ended", terminoVideo);

  // Si algo más empieza a sonar, el video se pausa
  reproductor.addEventListener("play", () => video.pause());
  musica.addEventListener("play", () => {
    if (!video.paused) {
      fondoSonaba = false;
      video.pause();
    }
  });
})();
