// ===== extras.js: candado, contadores de días, índice, pozos guardados y botón de respuesta =====
//// ===== extras.js: candado, contadores de días, índice, pozos guardados y botón de respuesta =====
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

// ===== Ilustraciones del mundo del cuento (se dibujan solas, no hace falta tocar el HTML) =====
(function () {
  const motivos = {
    estrella:
      '<path class="macizo" d="M50 6 L58 42 L94 50 L58 58 L50 94 L42 58 L6 50 L42 42 Z"/>',
    planeta:
      '<circle class="relleno" cx="50" cy="62" r="26"/><ellipse cx="50" cy="62" rx="42" ry="9" transform="rotate(-18 50 62)"/><path d="M50 36 V22 M50 28 Q40 26 36 16 M50 26 Q60 24 64 14"/><circle cx="42" cy="70" r="3"/><circle cx="58" cy="56" r="2.2"/>',
    rosa:
      '<path d="M26 90 C22 26 78 26 74 90"/><path d="M18 90 H82"/><path d="M50 90 V54"/><path d="M50 76 Q38 76 33 64 Q46 62 50 76"/><circle class="relleno" cx="50" cy="45" r="10"/><path d="M45 45 Q50 38 55 45"/><path d="M36 38 Q36 30 42 26" stroke-opacity=".5"/>',
    zorro:
      '<path class="relleno" d="M12 88 C-2 84 -2 58 14 54 C22 62 22 76 32 82 Z"/><path d="M12 88 C26 92 40 92 54 88"/><path class="relleno" d="M30 88 C26 68 38 52 52 54 C64 56 70 72 66 88 Z"/><path class="relleno" d="M52 54 C52 42 56 34 64 30 L80 40 L72 50 C72 58 62 62 56 60 Z"/><path d="M58 33 L58 18 L68 29"/><path d="M70 33 L78 20 L80 38"/><circle class="macizo" cx="68" cy="42" r="1.8"/><path d="M80 40 L88 46 L76 49"/><path d="M44 88 V76 M56 88 V78"/>',
    aves:
      '<path d="M8 40 Q16 28 24 40 Q32 28 40 40"/><path d="M48 24 Q55 14 62 24 Q69 14 76 24"/><path d="M52 66 Q60 54 68 66 Q76 54 84 66"/>',
    trigo: (function () {
      let s = "";
      [[24, -6], [50, 0], [76, 6]].forEach(([x, g]) => {
        s += '<g transform="rotate(' + g + ' ' + x + ' 94)"><path d="M' + x + ' 96 V28"/>';
        for (let i = 0; i < 5; i++) {
          const y = 34 + i * 11;
          s += '<ellipse class="relleno" cx="' + (x - 6) + '" cy="' + y + '" rx="3.4" ry="6.5" transform="rotate(-32 ' + (x - 6) + ' ' + y + ')"/>';
          s += '<ellipse class="relleno" cx="' + (x + 6) + '" cy="' + y + '" rx="3.4" ry="6.5" transform="rotate(32 ' + (x + 6) + ' ' + y + ')"/>';
        }
        s += '<ellipse class="relleno" cx="' + x + '" cy="22" rx="3.4" ry="7"/></g>';
      });
      return s;
    })(),
    farol:
      '<circle class="luz" cx="50" cy="32" r="26"/><path d="M50 96 V42"/><path d="M38 96 H62"/><path class="relleno" d="M40 42 L44 22 H56 L60 42 Z"/><path d="M45 22 L50 12 L55 22"/><path d="M44 32 H56"/>',
    luna:
      '<path class="relleno" d="M64 10 A40 40 0 1 0 90 68 A31 31 0 1 1 64 10 Z"/><path class="macizo" d="M82 20 L84 28 L92 30 L84 32 L82 40 L80 32 L72 30 L80 28 Z"/>',
    fugaz:
      '<path d="M8 12 L60 54"/><path d="M20 6 L48 26" stroke-opacity=".5"/><path d="M4 30 L30 48" stroke-opacity=".5"/><path class="macizo" d="M74 60 L77 70 L88 73 L77 76 L74 86 L71 76 L60 73 L71 70 Z"/>',
  };

  // [texto que aparece en la página, dibujo, esquina]
  const lugares = [
    ["@0", "planeta", "tr", "grande"],
    ["Capítulo I", "aves", "tr"],
    ["Antes de ponerle nombre", "rosa", "tl"],
    ["Capítulo II", "planeta", "tl"],
    ["Capítulo III", "aves", "tl"],
    ["Capítulo IV", "trigo", "br", "grande"],
    ["Capítulo V", "estrella", "tr"],
    ["Capítulo VI", "aves", "tr"],
    ["Capítulo VII", "estrella", "tr"],
    ["Capítulo VIII", "farol", "bl"],
    ["Capítulo IX", "zorro", "br", "grande"],
    ["Capítulo X", "planeta", "tr"],
    ["Capítulo XI", "rosa", "tr"],
    ["Capítulo XII", "aves", "tr"],
    ["Capítulo XIII", "luna", "tr"],
    ["Capítulo XIV", "fugaz", "tr"],
    ["Capítulo XV", "estrella", "tr"],
    ["Dos poemas para ti", "farol", "tl"],
    ["Lo que quiero que nunca olvides", "rosa", "tr"],
    ["Capítulo XVI", "planeta", "tr"],
    ["@ultima", "luna", "tl", "grande"],
  ];

  const paginas = [...document.querySelectorAll("#contenido .pantalla, #portada")];
  function buscar(clave) {
    if (clave === "@0") return document.getElementById("inicio");
    if (clave === "@ultima") return paginas[paginas.length - 1];
    return paginas.find((p) => {
      const cap = p.querySelector(".cap");
      return cap && cap.textContent.trim() === clave;
    });
  }
  lugares.forEach(([clave, dibujo, esquina, tam]) => {
    const pagina = buscar(clave);
    if (!pagina) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", "deco " + esquina + (tam ? " " + tam : ""));
    svg.innerHTML = '<g filter="url(#mano)">' + motivos[dibujo] + "</g>";
    pagina.appendChild(svg);
  });

  // Estrellitas que titilan en los bordes de cada página
  const forma = '<path d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z"/>';
  paginas.forEach((pagina, i) => {
    for (let k = 0; k < 3; k++) {
      const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const tam = 0.55 + ((i * 7 + k * 5) % 5) * 0.12;
      const arriba = 18 + ((i * 29 + k * 31) % 66);
      const lado = (i + k) % 2 === 0 ? "left" : "right";
      s.setAttribute("viewBox", "0 0 100 100");
      s.setAttribute("aria-hidden", "true");
      s.setAttribute("class", "brillo");
      s.style.cssText = "width:" + tam + "rem;height:" + tam + "rem;top:" + arriba + "%;" + lado + ":1.2%;animation-delay:" + ((i + k * 2) % 5) * -0.7 + "s";
      s.innerHTML = forma;
      pagina.appendChild(s);
    }
  });
})();
