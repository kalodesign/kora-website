/* Shop-card derivatives only: the original photos are still shown on product pages. */
(() => {
  const thumbs = Object.freeze({
    "assets/bola-nombre-personalizado-1.webp": [["assets/tienda/bola-nombre-personalizado-360.webp", 360], ["assets/tienda/bola-nombre-personalizado-640.webp", 640]],
    "assets/image-12.png": [["assets/tienda/dije-corazon-rojo-360.webp", 360], ["assets/tienda/dije-corazon-rojo-416.webp", 416]],
    "assets/galleta-clickleable-1.png": [["assets/tienda/galleta-clickleable-360.webp", 360], ["assets/tienda/galleta-clickleable-640.webp", 640]],
    "assets/galleta-clickleable-2.jpg": [["assets/tienda/galleta-clickleable-alternativa-640.webp", 640]],
    "assets/llaveros-image-03.jpeg": [["assets/tienda/kit-coqueta-rosada-360.webp", 360], ["assets/tienda/kit-coqueta-rosada-640.webp", 640]],
    "assets/llavero-3-en-1-compartimento.webp": [["assets/tienda/llavero-3-en-1-con-logo-360.webp", 360], ["assets/tienda/llavero-3-en-1-con-logo-640.webp", 640]],
    "assets/llavero-3-en-1-soporte.webp": [["assets/tienda/llavero-3-en-1-con-logo-alternativa-640.webp", 640]],
    "assets/esmalte-abridor-frente.webp": [["assets/tienda/llavero-abridor-esmalte-360.webp", 360], ["assets/tienda/llavero-abridor-esmalte-640.webp", 640]],
    "assets/esmalte-abridor-angulo.webp": [["assets/tienda/llavero-abridor-esmalte-alternativa-640.webp", 640]],
    "assets/llavero-barra-chocolate.webp": [["assets/tienda/llavero-barra-chocolate-360.webp", 360], ["assets/tienda/llavero-barra-chocolate-640.webp", 640]],
    "assets/esmalte-logo-1.webp": [["assets/tienda/llavero-esmalte-logo-360.webp", 360], ["assets/tienda/llavero-esmalte-logo-640.webp", 640]],
    "assets/esmalte-logo-2.webp": [["assets/tienda/llavero-esmalte-logo-alternativa-640.webp", 640]],
    "assets/llavero-estuche-anillos-cerrado.webp": [["assets/tienda/llavero-estuche-anillos-con-logo-360.webp", 360], ["assets/tienda/llavero-estuche-anillos-con-logo-640.webp", 640]],
    "assets/llavero-estuche-anillos-abierto.webp": [["assets/tienda/llavero-estuche-anillos-con-logo-alternativa-640.webp", 640]],
    "assets/soporte-celular-monitor-instalado.webp": [["assets/tienda/soporte-celular-para-monitor-360.webp", 360], ["assets/tienda/soporte-celular-para-monitor-640.webp", 640]],
    "assets/soporte-celular-monitor-horizontal.webp": [["assets/tienda/soporte-celular-para-monitor-alternativa-640.webp", 640]],
  });
  // Matches the spacing and 2/3/4-column breakpoints of .shop-grid.
  const sizes = "(max-width: 760px) calc(50vw - 22px), (max-width: 1100px) calc(33.333vw - 32px), calc(25vw - 31px)";
  const primary = (src, index) => {
    const options = Object.hasOwn(thumbs, src) ? thumbs[src] : [];
    const columns = matchMedia("(max-width: 760px)").matches ? 2 : matchMedia("(max-width: 1100px)").matches ? 3 : 4;
    return {
      src: options.at(-1)?.[0] || src,
      srcset: options.length ? options.map(([file, width]) => file + " " + width + "w").join(", ") : "",
      sizes,
      loading: index < 4 ? "eager" : "lazy",
      fetchPriority: index < columns ? "high" : "auto",
    };
  };
  const grid = document.querySelector("#productos");
  if (!grid) return;
  const loadAlternate = (event) => {
    if (event.type === "pointerover" && event.pointerType === "touch") return;
    const card = event.target.closest(".product-card");
    const media = card?.querySelector("[data-shop-alternate]");
    if (!media || media.dataset.shopAlternateState) return;
    const src = media.dataset.shopAlternate;
    const img = document.createElement("img");
    media.dataset.shopAlternateState = "loading";
    img.className = "product-image-hover";
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.decoding = "async";
    img.style.opacity = "0";
    img.addEventListener("load", () => { img.style.removeProperty("opacity"); }, { once: true });
    img.addEventListener("error", () => {
      if (img.getAttribute("src") !== src) { img.src = src; return; }
      img.remove();
    });
    media.append(img);
    img.src = Object.hasOwn(thumbs, src) ? thumbs[src].at(-1)[0] : src;
  };
  grid.addEventListener("pointerover", loadAlternate);
  grid.addEventListener("focusin", loadAlternate);
  grid.addEventListener("error", (event) => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.dataset.shopOriginal) return;
    const original = img.dataset.shopOriginal;
    delete img.dataset.shopOriginal;
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    img.src = original;
  }, true);
  window.KoraShopMedia = { primary };
})();
