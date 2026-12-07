// ===== extras.js: candado, contadores de días, índice, pozos guardados y botón de respuesta =====
// Va DESPUES de videos.js en index.html.

// ----------------------------------------------------------------
// AJUSTES QUE PUEDES CAMBIAR
// Tu número de WhatsApp con lada de país y sin signos, por ejemplo "5215512345678".
// Si lo dejas vacío (""), el botón "Cuéntame qué sentiste" no aparece.
const NUMERO_WHATSAPP = "";
const MENSAJE_WHATSAPP = "Hola, mi amor. Ya vi nuestra página y quiero contarte lo que sentí...";
// Fechas (año, mes, día)
const FECHA_CONOCERNOS = [2026, 7, 20];
const FECHA_NOVIOS = [2026, 9, 7];
// ----------------------------------------------------------------

(function () {
  const entrar = document.getElementById("entrar");
  const contenido = document.getElementById("contenido");

  // ===== 1. Candado: "¿Qué día empezó todo?" =====
  const candado = document.getElementById("candado");
  const respuesta = document.getElementById("respuesta");
  const errorCandado = document.getElementById("error-candado");
  const botonPista = document.getElementById("pista-candado");
  let desbloqueado = false;
  let fallos = 0;

  function esFecha(texto) {
    const t = texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
    const hay20 = /(^|\D)20(\D|$)/.test(t);
    const julio = /jul/.test(t) || /(^|\D)0?7(\D|$)/.test(t);
    return hay20 && julio;
  }

  if (entrar && candado) {
    // Se escucha en la portada (fase de captura): corre antes que script.js y detiene el clic hasta desbloquear
    document.getElementById("portada").addEventListener(
      "click",
      (e) => {
        if (desbloqueado || !e.target.closest("#entrar")) return;
        e.stopPropagation();
        entrar.hidden = true;
        candado.hidden = false;
        respuesta.focus();
      },
      true
    );

    botonPista.addEventListener("click", () => {
      errorCandado.textContent = "Pista: fue en verano, y te escribí a las 7:44 p. m.";
    });

    candado.addEventListener("submit", (e) => {
      e.preventDefault();
      if (esFecha(respuesta.value)) {
        desbloqueado = true;
        candado.hidden = true;
        entrar.hidden = false;
        entrar.click(); // ahora sí abre el libro y arranca la música
      } else {
        fallos++;
        errorCandado.textContent =
          fallos >= 3
            ? "Casi. Es el día 20, y el mes empieza con J."
            : "Mmm, no es esa. Piénsalo con el corazón.";
        respuesta.select();
      }
    });
  }

  // ===== 2. Contadores de días =====
  function diasDesde(f) {
    const hoy = new Date();
    const h = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    return Math.max(0, Math.round((h - Date.UTC(f[0], f[1] - 1, f[2])) / 86400000));
  }
  const contadores = [
    [document.getElementById("dias-conocernos"), diasDesde(FECHA_CONOCERNOS)],
    [document.getElementById("dias-novios"), diasDesde(FECHA_NOVIOS)],
  ].filter(([el]) => el);
  contadores.forEach(([el, n]) => (el.textContent = n));

  function contar(el, n) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || n === 0) return;
    const inicio = performance.now();
    function paso(t) {
      const p = Math.min(1, (t - inicio) / 1600);
      el.textContent = Math.round(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    }
    requestAnimationFrame(paso);
  }
  if ("IntersectionObserver" in window && contadores.length) {
    const vigilante = new IntersectionObserver(
      (entradas) =>
        entradas.forEach((e) => {
          if (!e.isIntersecting) return;
          const par = contadores.find(([el]) => el === e.target);
          contar(par[0], par[1]);
          vigilante.unobserve(e.target);
        }),
      { threshold: 0.6 }
    );
    contadores.forEach(([el]) => vigilante.observe(el));
  }

  // ===== 3. Índice de capítulos =====
  const ICONO_LISTA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>';
  const ICONO_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  const btnIndice = document.createElement("button");
  btnIndice.id = "btn-indice";
  btnIndice.hidden = true;
  btnIndice.setAttribute("aria-label", "Ver el índice");
  btnIndice.innerHTML = ICONO_LISTA;
  document.body.appendChild(btnIndice);

  const indice = document.createElement("div");
  indice.id = "indice";
  indice.hidden = true;
  indice.setAttribute("role", "dialog");
  indice.setAttribute("aria-modal", "true");
  indice.setAttribute("aria-label", "Índice");
  indice.innerHTML =
    '<button class="cerrar-indice" aria-label="Cerrar">' + ICONO_X + '</button><h2>Nuestro libro</h2><ol></ol>';
  document.body.appendChild(indice);
  const lista = indice.querySelector("ol");

  function armarIndice() {
    lista.innerHTML = "";
    const paginas = [...document.querySelectorAll("#contenido .pantalla")];
    paginas.forEach((p, i) => {
      const cap = p.querySelector(".cap");
      const titulo = p.querySelector("h2");
      let pequeno = "";
      let grande = "";
      if (cap) {
        pequeno = cap.textContent;
        grande = titulo && !titulo.classList.contains("final") ? titulo.textContent : "";
        if (!grande) {
          grande = pequeno;
          pequeno = "";
        }
      } else if (i === 0) {
        grande = "Al principio";
      } else if (i === paginas.length - 1) {
        grande = "El final";
      } else {
        return;
      }
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.innerHTML = (pequeno ? "<small></small>" : "") + "<span></span>";
      if (pequeno) b.querySelector("small").textContent = pequeno;
      b.querySelector("span").textContent = grande;
      b.addEventListener("click", () => {
        cerrarIndice();
        p.scrollIntoView({ behavior: "auto" });
      });
      li.appendChild(b);
      lista.appendChild(li);
    });
  }
  function cerrarIndice() {
    indice.hidden = true;
    document.documentElement.style.overflow = "";
  }
  btnIndice.addEventListener("click", () => {
    if (!lista.children.length) armarIndice();
    indice.hidden = false;
    document.documentElement.style.overflow = "hidden";
    indice.scrollTop = 0;
  });
  indice.querySelector(".cerrar-indice").addEventListener("click", cerrarIndice);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !indice.hidden) cerrarIndice();
  });

  // El botón del índice aparece cuando el libro ya está abierto
  if (entrar) {
    entrar.addEventListener("click", () => {
      if (contenido && !contenido.hidden) btnIndice.hidden = false;
    });
  }

  // ===== 4. Pozos encontrados: se recuerdan aunque recargue =====
  const CLAVE = "pozos-henry";
  function leerPozos() {
    try {
      return JSON.parse(localStorage.getItem(CLAVE) || "[]");
    } catch (e) {
      return [];
    }
  }
  leerPozos().forEach((n) => {
    const b = document.querySelector('.pozo[data-n="' + n + '"]');
    if (b && !b.classList.contains("hallado")) {
      b.classList.add("hallado");
      hallados++;
    }
  });
  document.querySelectorAll(".pozo").forEach((b) => {
    b.addEventListener("click", () => {
      try {
        const g = leerPozos();
        if (!g.includes(b.dataset.n)) {
          g.push(b.dataset.n);
          localStorage.setItem(CLAVE, JSON.stringify(g));
        }
      } catch (e) {}
    });
  });

  // ===== 5. Botón "Cuéntame qué sentiste" =====
  const responder = document.getElementById("responder");
  if (responder && NUMERO_WHATSAPP) {
    responder.href = "https://wa.me/" + NUMERO_WHATSAPP + "?text=" + encodeURIComponent(MENSAJE_WHATSAPP);
    responder.hidden = false;
  }
})();
