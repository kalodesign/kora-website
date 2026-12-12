const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.querySelector(".nav-menu");
const cartCount = document.querySelector(".cart-count");

navToggle?.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

const shopDropdown = document.querySelector(".nav-dropdown");
const shopDropdownTrigger = shopDropdown?.querySelector(".nav-dropdown-trigger");
const closeShopDropdown = () => {
  if (!shopDropdown || !shopDropdownTrigger) return;
  shopDropdown.classList.remove("is-open");
  shopDropdownTrigger.setAttribute("aria-expanded", "false");
  shopDropdown.querySelector(".nav-dropdown-menu")?.setAttribute("hidden", "");
};
shopDropdownTrigger?.addEventListener("click", () => {
  const isOpen = shopDropdown.classList.toggle("is-open");
  shopDropdownTrigger.setAttribute("aria-expanded", String(isOpen));
  shopDropdown.querySelector(".nav-dropdown-menu")?.toggleAttribute("hidden", !isOpen);
});
document.addEventListener("click", (event) => {
  if (shopDropdown && !shopDropdown.contains(event.target)) closeShopDropdown();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shopDropdown?.classList.contains("is-open")) {
    closeShopDropdown();
    shopDropdownTrigger?.focus();
  }
});

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0
});

const formatMoney = (value) => money.format(Number(value || 0));

const store = {
  products: [],
  filteredProducts: [],
  activeCategory: "Todos",
  cart: JSON.parse(localStorage.getItem("kora_cart") || "[]")
};

const ensureCartDrawer = () => {
  if (!document.querySelector(".cart-button") || document.querySelector("#cart-drawer")) return;

  const overlay = document.createElement("div");
  overlay.className = "cart-overlay ds-overlay ds-cart-overlay";
  overlay.id = "cart-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const drawer = document.createElement("aside");
  drawer.className = "cart-drawer ds-drawer ds-cart";
  drawer.id = "cart-drawer";
  drawer.setAttribute("aria-hidden", "true");
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-labelledby", "cart-title");
  drawer.innerHTML = `
    <div class="cart-head">
      <div><h2 id="cart-title">Carrito</h2><p class="ds-cart__subtitle" id="cart-items-count">0 productos</p></div>
      <button type="button" class="modal-close" data-close-cart aria-label="Cerrar carrito">×</button>
    </div>
    <div class="cart-items" id="cart-items"></div>
    <p class="cart-empty" id="cart-empty">Tu carrito está vacío.</p>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total</span>
        <strong id="cart-total">$0</strong>
      </div>
      <button class="ds-btn ds-btn--primary ds-btn--block" type="button" data-checkout-open disabled>Finalizar pedido</button>
      <a class="ds-btn ds-btn--secondary ds-btn--block" href="carrito.html">Ver carrito</a>
    </div>
  `;

  document.body.append(overlay, drawer);
};

ensureCartDrawer();

const ensureCheckoutModal = () => {
  if (!document.querySelector(".cart-button") || document.querySelector("#checkout-modal")) return;

  const modal = document.createElement("div");
  modal.className = "checkout-modal-overlay ds-cart-checkout";
  modal.id = "checkout-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.innerHTML = `
    <article class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
      <button class="modal-close" type="button" data-close-checkout aria-label="Cerrar checkout">×</button>
      <form class="checkout-form" id="checkout-form" novalidate>
        <header>
          <p>Checkout seguro</p>
          <h2 id="checkout-title">Finaliza tu pedido</h2>
          <span>Completa tus datos y te llevamos a Wompi para pagar de forma segura.</span>
        </header>
        <div class="checkout-form-grid">
          <label>
            <span>Nombre completo *</span>
            <input name="name" type="text" autocomplete="name" required />
          </label>
          <label>
            <span>Correo electrónico *</span>
            <input name="email" type="email" autocomplete="email" required />
          </label>
          <label>
            <span>Celular *</span>
            <input name="phone" type="tel" autocomplete="tel" required />
          </label>
          <label>
            <span>Ciudad *</span>
            <input name="city" type="text" autocomplete="address-level2" required />
          </label>
          <label>
            <span>Departamento</span>
            <input name="region" type="text" autocomplete="address-level1" />
          </label>
          <label>
            <span>Dirección de entrega *</span>
            <input name="address" type="text" autocomplete="street-address" required />
          </label>
          <label class="checkout-full">
            <span>Notas del pedido</span>
            <textarea name="notes" rows="3" placeholder="Detalles de entrega o personalización"></textarea>
          </label>
        </div>
        <div class="checkout-summary">
          <span>Total a pagar</span>
          <strong id="checkout-total">$0</strong>
        </div>
        <button class="button button-primary checkout-submit" type="submit">Pagar con Wompi</button>
        <p class="checkout-status" id="checkout-status" aria-live="polite"></p>
      </form>
    </article>
  `;

  document.body.append(modal);
};

ensureCheckoutModal();

const selectors = {
  productGrid: document.querySelector("#productos"),
  filterWrap: document.querySelector("#shop-filters"),
  search: document.querySelector("#shop-search"),
  sort: document.querySelector("#shop-sort"),
  visibleCount: document.querySelector("#shop-visible-count"),
  empty: document.querySelector("#shop-empty"),
  cartButton: document.querySelector(".cart-button"),
  cartDrawer: document.querySelector("#cart-drawer"),
  cartOverlay: document.querySelector("#cart-overlay"),
  cartItems: document.querySelector("#cart-items"),
  cartEmpty: document.querySelector("#cart-empty"),
  cartTotal: document.querySelector("#cart-total"),
  checkoutModal: document.querySelector("#checkout-modal"),
  checkoutForm: document.querySelector("#checkout-form"),
  checkoutTotal: document.querySelector("#checkout-total"),
  checkoutStatus: document.querySelector("#checkout-status"),
  productModal: document.querySelector("#product-modal"),
  productModalImage: document.querySelector("#product-modal-image"),
  productModalCategory: document.querySelector("#product-modal-category"),
  productModalTitle: document.querySelector("#product-modal-title"),
  productModalDescription: document.querySelector("#product-modal-description"),
  productModalSize: document.querySelector("#product-modal-size"),
  productModalPrice: document.querySelector("#product-modal-price"),
  productModalCompare: document.querySelector("#product-modal-compare"),
  productModalQty: document.querySelector("#product-modal-qty"),
  productModalAdd: document.querySelector("#product-modal-add")
};

let selectedProductId = null;
const productSource = selectors.productGrid?.dataset.productsSrc || "data/products.json";
const productFallbackKey = selectors.productGrid?.dataset.productsFallback || "KORA_PRODUCTS";
const initialCategory = new URLSearchParams(window.location.search).get("categoria");

const saveCart = () => {
  localStorage.setItem("kora_cart", JSON.stringify(store.cart));
};

const getCartQuantity = () => store.cart.reduce((total, item) => total + item.qty, 0);

const updateCartCount = () => {
  if (cartCount) cartCount.textContent = String(getCartQuantity());
};

const getProduct = (id) => {
  const item=store.cart.find(item=>item.id===id);
  const product=store.products.find(product=>product.id===id)||item?.product;
  if(!product) return product;
  const tier=[...(product.priceTiers||[])].sort((a,b)=>b.quantity-a.quantity).find(t=>Number(item?.qty||1)>=t.quantity);
  return {...product,price:tier?.price??product.price};
};

// Si el producto define lotes, ninguna cantidad intermedia debe llegar al carrito.
const isInquiryOnly = product => Array.isArray(product?.tags) && product.tags.includes("solo-consulta");
const madeToOrderLimit = (product) => {
  const limit = product?.customization?.orderLimit;
  return product?.tags?.includes("bajo-pedido") && Number.isSafeInteger(limit) && limit > 0 ? limit : null;
};
const orderQuantityLimit = (product) => madeToOrderLimit(product) ?? Number(product?.stock ?? 0);
const deliveryLabel = (product) => {
  const days = product?.customization?.deliveryBusinessDays;
  if (!madeToOrderLimit(product) || !Array.isArray(days) || days.length !== 2 ||
      !days.every(day => Number.isSafeInteger(day) && day > 0) || days[0] > days[1]) return "";
  return `Entrega en ${days[0]} a ${days[1]} días hábiles`;
};
const fixedLotSizes = (product) => {
  const options = product?.customization?.lotQuantities;
  return Array.isArray(options)
    ? [...new Set(options.filter(value => Number.isSafeInteger(value) && value > 0))].sort((a, b) => a - b)
    : null;
};
const availableLotSizes = (product) => {
  const sizes = fixedLotSizes(product);
  const limit = Math.min(Number(product?.maxQuantity ?? Infinity), orderQuantityLimit(product));
  return sizes?.filter(qty => qty <= limit) ?? null;
};

const addToCart = (productId, qty = 1, fallbackProduct = null, customNames = [], lotLogo = null) => {
  const product = getProduct(productId) || fallbackProduct;
  if (!product) return;
  if (isInquiryOnly(product)) return false;
  if(product.customization?.type==='logo'&&!lotLogo){location.href='producto.html?id='+encodeURIComponent(productId);return;}
  const lotSizes = availableLotSizes(product);
  const nextQty = lotSizes ? Number(qty) : Math.max(1, Number(qty) || 1);
  if (madeToOrderLimit(product) && (!Number.isSafeInteger(nextQty) || nextQty > orderQuantityLimit(product))) return false;
  if (lotSizes && !lotSizes.includes(nextQty)) {
    if (!fallbackProduct) location.href = 'producto.html?id=' + encodeURIComponent(productId);
    return false;
  }
  const existing = store.cart.find((item) => item.id === productId);
  if (existing) {
    if(lotLogo && existing.lotLogo?.data !== lotLogo.data){alert('Este lote ya tiene un logo. Elimínalo del carrito para cambiarlo.');return;}
    if (lotSizes) {
      existing.qty = nextQty;
      saveCart();
      renderCart();
      return true;
    }
    const max = Number(product.maxQuantity || madeToOrderLimit(product) || product.stock || Infinity);
    const addedQty = Math.min(nextQty, Math.max(0, max - Number(existing.qty)));
    if (!addedQty) return;
    existing.qty += addedQty;
    if (Array.isArray(customNames) && customNames.length) {
      existing.customNames = [...(existing.customNames || []), ...customNames.slice(0, addedQty)];
    }
  } else {
    store.cart.push({
      id: productId,
      qty: nextQty,
      lotLogo,
      customNames: Array.isArray(customNames) ? customNames : [],
      product: {
        id: product.id,
        title: product.title,
        category: product.category,
        image: product.image,
        description: product.description,
        size: product.size,
        price: product.price,
        priceTiers: product.priceTiers || [],
        compareAt: product.compareAt,
        maxQuantity: product.maxQuantity || null,
        stock: product.stock,
        tags: Array.isArray(product.tags) ? product.tags : [],
        customization: product.customization || null
      }
    });
  }
  saveCart();
  renderCart();
  return true;
};

const removeFromCart = (productId) => {
  store.cart = store.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
};

const updateCartItem = (productId, qty) => {
  const item = store.cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;
  if (item.customNames?.length && Number(qty) !== Number(item.qty)) return;
  const product = getProduct(productId);
  const sizes = availableLotSizes(product);
  if (sizes && !sizes.includes(Number(qty))) return;
  item.qty = sizes ? Number(qty) : Math.max(1, Math.min(Number(qty), Number(product?.maxQuantity || madeToOrderLimit(product) || product?.stock || Infinity)));
  saveCart();
  renderCart();
};

const safeCatalogImage = (value) => {
  const src = String(value || "").trim();
  if (/^assets\/[a-zA-Z0-9_./%-]+$/.test(src) && !src.split("/").includes("..")) return src;
  try { const url = new URL(src); if (url.protocol === "https:" && !url.username && !url.password) return url.href; } catch {}
  return "assets/icon-06.svg";
};

const renderFilters = () => {
  if (!selectors.filterWrap) return;
  const categories = ["Todos", ...new Set(store.products.map((product) => product.category).filter(Boolean))];
  selectors.filterWrap.innerHTML = categories
    .map((category) => {
      const active = category === store.activeCategory ? " active" : "";
      return `<button class="filter-chip${active}" type="button" data-filter="${escapeCart(category)}">${escapeCart(category)}</button>`;
    })
    .join("");
};

const getFilteredProducts = () => {
  const term = selectors.search?.value.trim().toLowerCase() || "";
  let products = [...store.products];
  if (store.activeCategory !== "Todos") {
    const category = store.activeCategory.trim().toLocaleLowerCase("es");
    products = products.filter((product) => [product.category, ...(Array.isArray(product.tags) ? product.tags : [])].some(value => String(value || "").trim().toLocaleLowerCase("es") === category));
  }
  if (term) {
    products = products.filter((product) => {
      const text = `${escapeCart(product.title)} ${product.category} ${product.description}`.toLowerCase();
      return text.includes(term);
    });
  }
  const sortValue = selectors.sort?.value || "featured";
  if (sortValue === "price-asc") products.sort((a, b) => a.price - b.price);
  if (sortValue === "price-desc") products.sort((a, b) => b.price - a.price);
  if (sortValue === "name") products.sort((a, b) => a.title.localeCompare(b.title));
  return products;
};

const renderProducts = () => {
  if (!selectors.productGrid) return;
  store.filteredProducts = getFilteredProducts();
  selectors.visibleCount.textContent = String(store.filteredProducts.length);
  selectors.empty.hidden = store.filteredProducts.length > 0;
  const media = document.body.classList.contains("shop-page") ? window.KoraShopMedia : null;
  selectors.productGrid.innerHTML = store.filteredProducts
    .map((product, index) => {
      const compare = product.compareAt ? `<span>${formatMoney(product.compareAt)}</span>` : "";
      const variant = product.category === "A medida" ? "A medida" : product.size || product.category || "";
      const discountPercent = Number(product.compareAt) > Number(product.price)
        ? Math.round((1 - Number(product.price) / Number(product.compareAt)) * 100) : 0;
      const inquiry = isInquiryOnly(product);
      const lotSizes = availableLotSizes(product);
      const soldOut = !inquiry && (lotSizes ? lotSizes.length === 0 : orderQuantityLimit(product) <= 0);
      const delivery = soldOut ? "" : deliveryLabel(product);
      const gallery = [...new Set((Array.isArray(product.images) ? product.images : []).filter(Boolean))];
      const hoverImage = gallery.find((image) => image !== product.image) || "";
      const original = safeCatalogImage(product.image);
      const photo = media?.primary(original, index);
      const responsive = photo?.srcset
        ? `srcset="${escapeCart(photo.srcset)}" sizes="${escapeCart(photo.sizes)}" data-shop-original="${escapeCart(original)}"` : "";
      const loading = photo
        ? `loading="${photo.loading}" fetchpriority="${photo.fetchPriority}" decoding="async"` : "";
      return `
        <article class="product-card${soldOut ? " is-sold-out" : ""}">
          <a class="product-media" href="producto.html?id=${encodeURIComponent(product.id)}" aria-label="Ver producto ${escapeCart(product.title)}" ${media && hoverImage ? `data-shop-alternate="${escapeCart(safeCatalogImage(hoverImage))}"` : ""}>
            <img class="product-image-main" src="${escapeCart(photo?.src ?? original)}" alt="${escapeCart(product.title)}" ${responsive} ${loading} />
            ${hoverImage && !media ? `<img class="product-image-hover" src="${escapeCart(safeCatalogImage(hoverImage))}" alt="" aria-hidden="true" loading="lazy" />` : ""}
            ${soldOut ? '<span class="product-badge product-badge-sold-out">Agotado</span>' : ""}
            ${discountPercent ? `<span class="product-badge product-badge-discount">Ahorre ${discountPercent}%</span>` : ""}
          </a>
          <div class="product-info">
            <a class="product-info-link" href="producto.html?id=${encodeURIComponent(product.id)}" aria-label="Ver detalle de ${escapeCart(product.title)}">
              <div class="product-heading-row">
                <h3>${escapeCart(product.title)}</h3>
                <span>${escapeCart(variant)}</span>
              </div>
              <div class="product-price">
                <strong>${formatMoney(product.price)}${lotSizes ? " / unidad" : ""}</strong>
                ${compare}
              </div>
              ${delivery ? `<small>${escapeCart(delivery)}</small>` : ""}
            </a>
            <button class="product-add-button" type="button" data-add="${escapeCart(product.id)}" ${inquiry ? "data-inquiry" : ""}>
              <img src="assets/llaveros-cart.svg" alt="" />
              <span>${inquiry ? "Consultar disponibilidad" : lotSizes ? "Ver lotes" : "Agregar al carrito"}</span>
            </button>
          </div>
        </article>
      `;
    })
    .join("");
};

const openProductModal = (productId) => {
  const product = getProduct(productId);
  if (!product || !selectors.productModal) return;
  selectedProductId = productId;
  selectors.productModalImage.src = product.image;
  selectors.productModalImage.alt = product.title;
  selectors.productModalCategory.textContent = product.category;
  selectors.productModalTitle.textContent = product.title;
  selectors.productModalDescription.textContent = product.description;
  selectors.productModalSize.textContent = product.size ? `Medida: ${product.size}` : "";
  selectors.productModalPrice.textContent = formatMoney(product.price);
  selectors.productModalCompare.textContent = product.compareAt ? formatMoney(product.compareAt) : "";
  selectors.productModalQty.value = "1";
  selectors.productModal.classList.add("is-open");
  selectors.productModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
};

const closeProductModal = () => {
  if (!selectors.productModal) return;
  selectors.productModal.classList.remove("is-open");
  selectors.productModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
};

let cartReturnFocus = null;
const openCart = () => {
  if (!selectors.cartDrawer || !selectors.cartOverlay) return;
  cartReturnFocus = document.activeElement;
  selectors.cartDrawer.classList.add("is-open");
  selectors.cartOverlay.classList.add("is-open");
  selectors.cartDrawer.setAttribute("aria-hidden", "false");
  selectors.cartOverlay.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  selectors.cartDrawer.querySelector("[data-close-cart]")?.focus();
};

const closeCart = () => {
  if (!selectors.cartDrawer || !selectors.cartOverlay || !selectors.cartDrawer.classList.contains("is-open")) return;
  selectors.cartDrawer.classList.remove("is-open");
  selectors.cartOverlay.classList.remove("is-open");
  selectors.cartDrawer.setAttribute("aria-hidden", "true");
  selectors.cartOverlay.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (cartReturnFocus?.isConnected) cartReturnFocus.focus();
  cartReturnFocus = null;
};

const getCartTotal = () =>
  store.cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);

const openCheckout = () => {
  if (!selectors.checkoutModal || !selectors.checkoutForm) return;
  if (!store.cart.length) {
    openCart();
    selectors.cartEmpty.textContent = "Agrega al menos un producto para finalizar tu pedido.";
    return;
  }
  selectors.checkoutStatus.textContent = "";
  selectors.checkoutTotal.textContent = formatMoney(getCartTotal());
  selectors.checkoutModal.classList.add("is-open");
  selectors.checkoutModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  selectors.checkoutForm.querySelector("input, select, textarea")?.focus();
};

const closeCheckout = () => {
  if (!selectors.checkoutModal) return;
  selectors.checkoutModal.classList.remove("is-open");
  selectors.checkoutModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
};

window.KoraCart = {
  add: addToCart,
  open: openCart,
  remove: removeFromCart,
  setQuantity: updateCartItem,
  fixedLotSizes,
  availableLotSizes,
  isInquiryOnly,
  madeToOrderLimit,
  orderQuantityLimit,
  deliveryLabel,
  snapshot: () => store.cart.map((item) => ({ ...item, product: getProduct(item.id) || item.product }))
};

const escapeCart = (value) => String(value ?? "")
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#039;");

const renderCart = () => {
  updateCartCount();
  if (!selectors.cartItems) return;
  const rows = store.cart
    .map((item) => {
      const product = getProduct(item.id);
      if (!product) return "";
      const id = escapeCart(item.id);
      const href = "producto.html?id=" + encodeURIComponent(item.id);
      const src = String(product.image || "");
      const image = src.startsWith("assets/") || src.startsWith("https://") ? src : "assets/icon-06.svg";
      const customized = Boolean(item.customNames?.length);
      const lotSizes = availableLotSizes(product);
      const max = Number(product.maxQuantity || madeToOrderLimit(product) || product.stock || Infinity);
      const delivery = deliveryLabel(product);
      return `
        <article class="cart-item">
          <a class="ds-cart__media" href="${escapeCart(href)}" aria-label="Ver ${escapeCart(product.title)}">
            <img src="${escapeCart(image)}" alt="${escapeCart(product.title)}" loading="lazy" width="88" height="88" />
          </a>
          <div class="ds-cart__details">
            <h3><a href="${escapeCart(href)}">${escapeCart(product.title)}</a></h3>
            <p>${formatMoney(product.price)} · ${escapeCart(product.size || product.category || "")}</p>
            ${delivery ? `<p>${escapeCart(delivery)}</p>` : ""}
            ${customized ? `<p class="cart-item-customization">Nombres: ${escapeCart(item.customNames.join(", "))}</p>` : ""}
            ${item.lotLogo ? `<p>Logo del lote: ${escapeCart(item.lotLogo.name)}</p>` : ''}
            <div class="cart-item-controls">
              ${lotSizes ? (lotSizes.length
                ? `<label>Lote <select data-cart-lot="${id}">${lotSizes.map(qty => `<option value="${qty}" ${qty === Number(item.qty) ? "selected" : ""}>${qty} unidades</option>`).join("")}</select></label>`
                : '<span>No hay lotes disponibles</span>') : `
              <button type="button" data-cart-dec="${id}" aria-label="Restar una unidad de ${escapeCart(product.title)}" ${customized || item.qty <= 1 ? "disabled" : ""}>−</button>
              <strong>${Number(item.qty) || 1}</strong>
              <button type="button" data-cart-inc="${id}" aria-label="Añadir una unidad de ${escapeCart(product.title)}" ${customized || item.qty >= max ? "disabled" : ""}>+</button>`}
              <button class="cart-remove" type="button" data-cart-remove="${id}">Eliminar</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
  selectors.cartItems.innerHTML = rows;
  const itemCount = document.querySelector("#cart-items-count");
  if (itemCount) itemCount.textContent = `${getCartQuantity()} ${getCartQuantity() === 1 ? "producto" : "productos"}`;
  const checkoutButton = selectors.cartDrawer?.querySelector("[data-checkout-open]");
  if (checkoutButton) checkoutButton.disabled = store.cart.length === 0;
  const total = store.cart.reduce((sum, item) => {
    const product = getProduct(item.id);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  selectors.cartTotal.textContent = formatMoney(total);
  if (selectors.checkoutTotal) selectors.checkoutTotal.textContent = formatMoney(total);
  selectors.cartEmpty.classList.toggle("is-visible", store.cart.length === 0);
  document.dispatchEvent(new CustomEvent("kora:cart-updated"));
};

const mergeConfiguredProducts = (items) => {
  const configured = Array.isArray(window.KORA_PRODUCTS) ? window.KORA_PRODUCTS : [];
  const merged = Array.isArray(items) ? [...items] : [];
  configured.forEach((product) => { if (!merged.some((item) => item.id === product.id)) merged.push(product); });
  return merged;
};

const loadProducts = async () => {
  let loadedFromCatalog = false;
  const catalogUrl = window.koraEndpoint?.("catalog", "");
  if (catalogUrl) {
    try {
      if (window.loadKoraShopCatalog) {
        store.products = await window.loadKoraShopCatalog();
      } else {
        const response = await fetch(catalogUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("No se pudo consultar el catálogo");
        const payload = await response.json();
        if (!Array.isArray(payload.products)) throw new Error("Respuesta de catálogo no válida");
        store.products = payload.products;
      }
      loadedFromCatalog = true;
    } catch {}
  }
  if (!loadedFromCatalog) {
    try {
      const response = await fetch(productSource, { cache: "no-store" });
      if (!response.ok) throw new Error("No products JSON");
      store.products = mergeConfiguredProducts(await response.json());
      if (!Array.isArray(store.products) || store.products.length === 0) {
        try {
          const demoResponse = await fetch("data/demo-products.json", { cache: "no-store" });
          if (demoResponse.ok) store.products = mergeConfiguredProducts(await demoResponse.json());
        } catch {
          store.products = window[productFallbackKey] || window.KORA_PRODUCTS || [];
        }
      }
    } catch {
      try {
        const demoResponse = await fetch("data/demo-products.json", { cache: "no-store" });
        store.products = demoResponse.ok ? mergeConfiguredProducts(await demoResponse.json()) : (window[productFallbackKey] || window.KORA_PRODUCTS || []);
      } catch {
        store.products = window[productFallbackKey] || window.KORA_PRODUCTS || [];
      }
    }
  }
  if (selectors.productGrid && initialCategory) {
    store.activeCategory = initialCategory;
  }
  if (selectors.productGrid) {
    renderFilters();
    renderProducts();
  }
  renderCart();
};

selectors.filterWrap?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;
  store.activeCategory = button.dataset.filter;
  renderFilters();
  renderProducts();
});

selectors.search?.addEventListener("input", renderProducts);
selectors.sort?.addEventListener("change", renderProducts);

selectors.productGrid?.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) {
    const product = getProduct(addButton.dataset.add);
    if (isInquiryOnly(product) || fixedLotSizes(product)) location.href = "producto.html?id=" + encodeURIComponent(product.id);
    else addToCart(addButton.dataset.add);
    return;
  }

  // En móvil también permite abrir el detalle tocando el espacio libre de la tarjeta.
  if (event.target.closest("a, button, input, select, textarea")) return;
  const card = event.target.closest(".product-card");
  const productLink = card?.querySelector(".product-media[href]");
  if (productLink) window.location.assign(productLink.href);
});

selectors.productModalAdd?.addEventListener("click", () => {
  if (!selectedProductId) return;
  addToCart(selectedProductId, selectors.productModalQty.value);
  closeProductModal();
});

document.querySelectorAll("[data-close-product-modal]").forEach((button) => {
  button.addEventListener("click", closeProductModal);
});

selectors.productModal?.addEventListener("click", (event) => {
  if (event.target === selectors.productModal) closeProductModal();
});

selectors.cartDrawer?.addEventListener("keydown", (event) => {
  if (event.key !== "Tab" || !selectors.cartDrawer.classList.contains("is-open")) return;
  const focusable = [...selectors.cartDrawer.querySelectorAll('a[href], button:not([disabled])')];
  if (!focusable.length) return;
  if (event.shiftKey && document.activeElement === focusable[0]) {
    event.preventDefault();
    focusable.at(-1).focus();
  } else if (!event.shiftKey && document.activeElement === focusable.at(-1)) {
    event.preventDefault();
    focusable[0].focus();
  }
});
selectors.cartButton?.addEventListener("click", openCart);
selectors.cartOverlay?.addEventListener("click", closeCart);
selectors.checkoutModal?.addEventListener("click", (event) => {
  if (event.target === selectors.checkoutModal) closeCheckout();
});

document.addEventListener("click", (event) => {
  if (event.target.closest("[data-checkout-open]")) {
    closeCart();
    openCheckout();
  }
  if (event.target.closest("[data-close-checkout]")) closeCheckout();
});

selectors.checkoutForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectors.checkoutForm.reportValidity()) return;

  const submitButton = selectors.checkoutForm.querySelector("button[type='submit']");
  const formData = new FormData(selectors.checkoutForm);
  const payload = {
    items: store.cart.map((item) => ({ id: item.id, qty: item.qty, customNames: item.customNames || [], lotLogo: item.lotLogo || null })),
    customer: Object.fromEntries(formData.entries())
  };

  submitButton.disabled = true;
  submitButton.textContent = "Creando checkout";
  selectors.checkoutStatus.className = "checkout-status";
  selectors.checkoutStatus.textContent = "";

  try {
    const checkoutEndpoint = window.koraEndpoint?.("checkout-wompi", "/api/checkout/wompi") || "/api/checkout/wompi";
    const response = await fetch(checkoutEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const checkout = await response.json();
    if (!response.ok) throw new Error(checkout.error || "No se pudo crear el pago");

    const params = new URLSearchParams({
      "public-key": checkout.publicKey,
      currency: checkout.currency,
      "amount-in-cents": String(checkout.amountInCents),
      reference: checkout.reference,
      "signature:integrity": checkout.integrity,
      "redirect-url": checkout.redirectUrl,
      "customer-data:email": checkout.customer?.email || "",
      "customer-data:full-name": checkout.customer?.name || "",
      "customer-data:phone-number": checkout.customer?.phone || "",
      "shipping-address:address-line-1": checkout.customer?.address || "",
      "shipping-address:country": "CO",
      "shipping-address:city": checkout.customer?.city || "",
      "shipping-address:phone-number": checkout.customer?.phone || "",
      "shipping-address:region": checkout.customer?.region || "",
      "shipping-address:name": checkout.customer?.name || ""
    });
    window.location.href = `${checkout.checkoutUrl}?${params.toString()}`;
  } catch (error) {
    selectors.checkoutStatus.className = "checkout-status is-error";
    selectors.checkoutStatus.textContent = error.message || "No pudimos abrir Wompi. Escríbenos para finalizar tu pedido.";
    submitButton.disabled = false;
    submitButton.textContent = "Pagar con Wompi";
  }
});

document.querySelectorAll("[data-close-cart]").forEach((button) => {
  button.addEventListener("click", closeCart);
});

selectors.cartItems?.addEventListener("change", event => {
  const select = event.target.closest("select[data-cart-lot]");
  if (select) updateCartItem(select.dataset.cartLot, select.value);
});

selectors.cartItems?.addEventListener("click", (event) => {
  const inc = event.target.closest("[data-cart-inc]");
  const dec = event.target.closest("[data-cart-dec]");
  const remove = event.target.closest("[data-cart-remove]");
  if (inc) {
    const item = store.cart.find((cartItem) => cartItem.id === inc.dataset.cartInc);
    updateCartItem(inc.dataset.cartInc, (item?.qty || 0) + 1);
  }
  if (dec) {
    const item = store.cart.find((cartItem) => cartItem.id === dec.dataset.cartDec);
    if (item && item.qty <= 1) removeFromCart(dec.dataset.cartDec);
    else updateCartItem(dec.dataset.cartDec, (item?.qty || 1) - 1);
  }
  if (remove) removeFromCart(remove.dataset.cartRemove);
});

const petModal = document.querySelector("#pet-modal");
const petModalOpenButtons = document.querySelectorAll("[data-open-pet-modal]");
const petModalCloseButtons = document.querySelectorAll("[data-close-pet-modal]");
const petModalForm = document.querySelector(".pet-modal-form");
let petModalLastFocus = null;

const openPetModal = () => {
  if (!petModal) return;
  petModalLastFocus = document.activeElement;
  petModal.classList.add("is-open");
  petModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  petModal.querySelector(".pet-modal-form input, .pet-modal-form select, .pet-modal-form textarea")?.focus();
};

const closePetModal = () => {
  if (!petModal) return;
  petModal.classList.remove("is-open");
  petModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  petModalLastFocus?.focus?.();
};

petModalOpenButtons.forEach((button) => {
  button.addEventListener("click", openPetModal);
});

petModalCloseButtons.forEach((button) => {
  button.addEventListener("click", closePetModal);
});

petModal?.addEventListener("click", (event) => {
  if (event.target === petModal) closePetModal();
});

petModalForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const submitButton = petModalForm.querySelector("button[type='submit']");
  if (!submitButton) return;
  if (!petModalForm.reportValidity()) return;

  submitButton.disabled = true;
  submitButton.textContent = "Enviando solicitud";
  const petRequestEndpoint = window.koraEndpoint?.("pet-request", "/api/pet-request") || "/api/pet-request";
  fetch(petRequestEndpoint, {
    method: "POST",
    body: new FormData(petModalForm)
  })
    .then((response) => {
      if (!response.ok) throw new Error("No se pudo enviar");
      submitButton.textContent = "Solicitud enviada";
      petModalForm.reset();
      window.setTimeout(closePetModal, 900);
      window.setTimeout(() => {
        submitButton.textContent = "Enviar solicitud";
        submitButton.disabled = false;
      }, 1400);
    })
    .catch(() => {
      submitButton.textContent = "Intenta de nuevo";
      window.setTimeout(() => {
        submitButton.textContent = "Enviar solicitud";
        submitButton.disabled = false;
      }, 1600);
    });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeProductModal();
    closeCart();
    closeCheckout();
    closePetModal();
  }
});

loadProducts();


/* Mantiene la navbar del home visible y cambia su fondo después del hero. */
(() => {
  const header = document.querySelector("body.home-reference .site-header");
  if (!header) return;
  const syncNavbar = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  syncNavbar();
  window.addEventListener("scroll", syncNavbar, { passive: true });
})();


document.addEventListener("error", (event) => {
  const image = event.target;
  if (image instanceof HTMLImageElement && image.matches(".ds-cart .cart-item img") && !image.src.endsWith("/assets/icon-06.svg")) {
    image.src = "assets/icon-06.svg";
  }
  if (image instanceof HTMLImageElement && image.matches(".product-image-hover, .best-card-secondary")) {
    image.remove();
  }
}, true);


/* Sesiones agregadas por origen/dispositivo; sin IP ni identificadores persistentes. */
(() => {
  if (document.body.classList.contains("admin-page")) return;
  const endpoint = window.koraEndpoint?.("track-visit", "");
  if (!endpoint || !window.KORA_CONFIG?.supabaseAnonKey) return;
  const storageKey = "kora_analytics_session_v2";
  const now = Date.now(), duration = 30 * 60 * 1000;
  let previous = null;
  try { previous = JSON.parse(sessionStorage.getItem(storageKey) || "null"); } catch {}
  if (previous?.lastSeen && now - previous.lastSeen < duration) {
    previous.lastSeen = now;
    try { sessionStorage.setItem(storageKey, JSON.stringify(previous)); } catch {}
    return;
  }
  const referrerHost = (() => { try { return document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""; } catch { return ""; } })();
  const campaignSource = new URLSearchParams(location.search).get("utm_source") || "";
  const host = referrerHost.replace(/^www\./, ""), campaign = campaignSource.toLowerCase();
  const source = ["instagram","ig"].includes(campaign) || (host === "instagram.com" || host.endsWith(".instagram.com")) ? "instagram"
    : ["facebook","fb","meta"].includes(campaign) || (host === "facebook.com" || host.endsWith(".facebook.com")) || host === "fb.com" ? "facebook"
    : ["google","bing","yahoo","duckduckgo","ecosia"].includes(campaign) || ["google.com","bing.com","yahoo.com","duckduckgo.com","ecosia.org"].some((domain) => host === domain || host.endsWith("." + domain)) ? "organic_search"
    : ["tiktok","pinterest","youtube","x","twitter"].includes(campaign) || ["tiktok.com","pinterest.com","youtube.com","x.com","twitter.com"].some((domain) => host === domain || host.endsWith("." + domain)) ? "other_social"
    : referrerHost && !["kora3d.co","www.kora3d.co"].includes(host) ? "referral" : "direct";
  const device = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ? "mobile" : "desktop";
  const page = (location.pathname || "/").replace(/[^a-zA-Z0-9/_.-]/g, "").slice(0, 100) || "/";
  try { sessionStorage.setItem(storageKey, JSON.stringify({ source, lastSeen: now })); } catch {}
  fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", apikey: window.KORA_CONFIG.supabaseAnonKey }, body: JSON.stringify({ page, referrerHost, campaignSource: source, device }), keepalive: true }).catch(() => {});
})();
