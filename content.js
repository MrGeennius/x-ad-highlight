// Etiqueta de arriba a la derecha: "Anuncio" / "Ad".
const ETIQUETA = /^(anuncio|ad|promocionado|promoted)$/i;
// Etiqueta al pie: "Anuncio de starlink.com" / "Ad from starlink.com".
const ETIQUETA_PIE = /^(anuncio|ad|promocionado|promoted)\s*(de|from|por|by)\s+\S+\.\S+$/i;

// Zonas escritas por usuarios (nombre y texto del post): ahí no cuenta.
// Los data-testid son del diseño viejo de X; lang y dir="auto", del nuevo.
const IGNORAR =
  '[lang]:not(html), [dir="auto"], [data-testid="tweetText"], [data-testid="User-Name"]';

function buscarEtiquetas(post) {
  const encontradas = [];
  for (const el of post.querySelectorAll("a, span, div")) {
    const texto = el.textContent.trim();
    if (texto.length > 100) continue;
    if ((ETIQUETA.test(texto) || ETIQUETA_PIE.test(texto)) && !el.closest(IGNORAR)) {
      encontradas.push(el);
    }
  }
  // Si coinciden contenedor y contenido, queda solo el más interno.
  return encontradas.filter((el) => !encontradas.some((o) => o !== el && el.contains(o)));
}

function revisar() {
  for (const post of document.querySelectorAll("article")) {
    const etiquetas = buscarEtiquetas(post);
    // En el diseño nuevo, el contenedor del post (con sus márgenes) envuelve al article.
    const fondo = post.closest("[data-href]") ?? post;
    fondo.toggleAttribute("data-anuncio-x", etiquetas.length > 0);
    for (const vieja of post.querySelectorAll("[data-anuncio-x-etiqueta]")) {
      if (!etiquetas.includes(vieja)) vieja.removeAttribute("data-anuncio-x-etiqueta");
    }
    for (const el of etiquetas) el.setAttribute("data-anuncio-x-etiqueta", "");
  }
}

// X carga posts al hacer scroll: se revisa con cada cambio, una vez por cuadro.
let pendiente = false;
new MutationObserver(() => {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    revisar();
  });
}).observe(document.documentElement, { childList: true, subtree: true, characterData: true });

revisar();

// Opciones del popup: se aplican al instante, sin recargar la página.
const OPCIONES = { ocultar: false, color: "#ff0000" };

function aplicar({ ocultar, color }) {
  const raiz = document.documentElement;
  raiz.toggleAttribute("data-anuncio-x-ocultar", ocultar);
  raiz.style.setProperty("--anuncio-x-color", color);
  // Texto negro sobre colores claros, blanco sobre oscuros.
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const claro = 0.299 * r + 0.587 * g + 0.114 * b > 150;
  raiz.style.setProperty("--anuncio-x-texto", claro ? "#000000" : "#ffffff");
}

function leerOpciones() {
  chrome.storage.local.get(OPCIONES).then(aplicar);
}
chrome.storage.onChanged.addListener(leerOpciones);
leerOpciones();
