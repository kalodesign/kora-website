(async () => {
  const track = document.querySelector("#best-sellers-track");
  const status = document.querySelector("#best-sellers-status");
  if (!track || !status) return;

  const heading = document.querySelector("#best-sellers-title");
  const previous = document.querySelector("[data-carousel-prev]");
  const next = document.querySelector("[data-carousel-next]");
  const arrows = previous?.parentElement;
  const money = new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0
  });
  const fallbackImage = "assets/icon-06.svg";

  const imageUrl = value => {
    const src = String(value || "").trim();
    if (/^assets\/[a-zA-Z0-9_./%-]+$/.test(src) && !src.split("/").includes("..")) return src;
    try {
      const url = new URL(src);
      if (url.protocol === "https:" && !url.username && !url.password) return url.href;
    } catch {}
    return "";
  };
  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  };
  const detailUrl = id => "producto.html?id=" + encodeURIComponent(id);
  const forInquiry = product => Array.isArray(product.tags) && product.tags.includes("solo-consulta");
  const promoted = product => forInquiry(product) || product.tags?.includes("destacado-tienda");
  const needsDetail = product => forInquiry(product) || window.KoraCart?.madeToOrderLimit(product) || product.customization?.type
    || product.productType === "a_medida"
    || product.nameOptions?.length
    || product.availableColors?.length
    || product.priceTiers?.length;

  let products = Array.isArray(window.KORA_PRODUCTS) ? window.KORA_PRODUCTS : [];
  const catalogUrl = window.koraEndpoint?.("catalog", "");
  let failed = false;
  if (catalogUrl) {
    try {
      const response = await fetch(catalogUrl, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error("Catalog unavailable");
      const payload = await response.json();
      if (!Array.isArray(payload.products)) throw new Error("Invalid catalog");
      products = payload.products;
    } catch {
      failed = true;
    }
  }

  const featured = products
    .filter(product => typeof product?.id === "string" && product.id
      && product.title && product.isActive !== false && (forInquiry(product) || (window.KoraCart?.orderQuantityLimit(product) ?? Number(product.stock)) > 0))
    .sort((a, b) => Number(promoted(b)) - Number(promoted(a)) || (Number(b.soldCount) || 0) - (Number(a.soldCount) || 0))
    .slice(0, 10);
  const hasSales = !featured.some(promoted) && featured.some(product => Number(product.soldCount) > 0);

  if (heading && hasSales) {
    heading.textContent = "Los más vendidos";
    track.setAttribute("aria-label", heading.textContent);
  }
  if (!featured.length) {
    status.textContent = failed
      ? "No pudimos cargar los destacados. Puedes volver a intentarlo desde la tienda."
      : "Pronto verás más piezas de Kora aquí.";
    track.hidden = true;
    return;
  }

  for (const product of featured) {
    const href = detailUrl(product.id);
    const card = element("article", "best-card");
    card.dataset.productId = product.id;
    const media = element("div", "best-card-media");
    const gallery = [...new Set([product.image, ...(Array.isArray(product.images) ? product.images : [])].map(imageUrl).filter(Boolean))];
    const link = element("a", "best-card-link");
    link.href = href;
    link.setAttribute("aria-label", "Ver " + product.title);
    const primary = element("img", "best-card-primary");
    primary.src = gallery[0] || fallbackImage;
    primary.alt = product.title;
    primary.width = 329;
    primary.height = 362;
    primary.loading = "lazy";
    primary.addEventListener("error", () => { primary.src = fallbackImage; }, { once: true });
    link.append(primary);
    if (gallery[1]) {
      const secondary = element("img", "best-card-secondary");
      secondary.src = gallery[1];
      secondary.alt = "";
      secondary.width = 329;
      secondary.height = 362;
      secondary.loading = "lazy";
      secondary.setAttribute("aria-hidden", "true");
      secondary.addEventListener("load", () => media.classList.add("has-secondary"), { once: true });
      secondary.addEventListener("error", () => secondary.remove(), { once: true });
      link.append(secondary);
    }
    media.append(link);

    const info = element("div", "best-card-info");
    const title = element("a", "best-card-title", product.title);
    title.href = href;
    const regularPrice = Number(product.price);
    const price = element("span", "best-card-price", Number.isFinite(regularPrice) && regularPrice > 0
      ? money.format(regularPrice) + (product.customization?.lotQuantities ? " / unidad" : "") : "Consultar precio");
    info.append(title, price);

    const quickBuy = !needsDetail(product) && regularPrice > 0 && typeof window.KoraCart?.add === "function";
    const action = quickBuy
      ? element("button", "best-card-quick", "Añadir al carrito")
      : element("a", "best-card-quick", forInquiry(product) ? "Consultar disponibilidad" : needsDetail(product) ? "Ver opciones" : "Ver producto");
    action.setAttribute("aria-label", action.textContent + ": " + product.title);
    if (quickBuy) {
      action.type = "button";
      action.addEventListener("click", () => {
        window.KoraCart.add(product.id, 1, product);
        window.KoraCart.open();
      });
    } else {
      action.href = href;
    }
    card.append(media, info, action);
    track.append(card);
  }
  status.hidden = true;

  if (!previous || !next || !arrows) return;
  const updateArrows = () => {
    arrows.hidden = track.scrollWidth <= track.clientWidth + 2;
    previous.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  const move = direction => {
    const width = track.firstElementChild.getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({ left: direction * (width + gap), behavior: reduced ? "instant" : "smooth" });
  };
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
})();
