(() => {
  const root = document.querySelector("#product-detail-root");
  if (!root) return;
  const money = new Intl.NumberFormat("es-CO", {style:"currency",currency:"COP",maximumFractionDigits:0});
  const esc = (value) => String(value ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#039;");
  const $ = (selector) => document.querySelector(selector);
  const el = {
    image:$("#product-detail-image"), thumbs:$("#product-gallery-thumbnails"), category:$("#product-detail-category"),
    title:$("#product-detail-title"), price:$("#product-detail-price"), compare:$("#product-detail-compare"),
    description:$("#product-detail-description"), materials:$("#product-detail-materials"), specs:$("#product-detail-specs"),
    breadcrumb:$("#product-breadcrumb-category"), breadcrumbTitle:$("#product-breadcrumb-title"),
    quantity:$("#product-quantity-value"), stock:$("#product-stock-status"), add:$("#product-detail-add"), buy:$("#product-detail-buy"),
    components:$("#product-components"), componentsGrid:$("#product-components-grid"), relatedGrid:$("#product-related-grid")
  };
  let products=[], product=null, currentMode="suggestions";
  let pendingNames = [];
  let lotLogo = null;
  let inquiryLink = null;
  const isInquiry = item => Array.isArray(item?.tags) && item.tags.includes("solo-consulta");
  const setupInquiry = () => {
    if (!isInquiry(product)) return false;
    el.add.disabled = el.buy.disabled = true;
    el.add.hidden = el.buy.hidden = true;
    inquiryLink = document.createElement("a");
    inquiryLink.className = "ds-btn ds-btn--primary ds-btn--block";
    inquiryLink.textContent = "Consultar disponibilidad";
    inquiryLink.target = "_blank";
    inquiryLink.rel = "noopener noreferrer";
    el.add.before(inquiryLink);
    if (!window.KoraCart?.fixedLotSizes(product)) {
      el.quantity.value = "1";
      el.quantity.closest("label").hidden = true;
    }
    return true;
  };
  const usesNames = item => item?.customization?.type === "names"
    || (!item?.customization?.type && Array.isArray(item?.nameOptions) && item.nameOptions.length > 0);
  const maxForProduct = item => Math.min(
    window.KoraCart?.orderQuantityLimit(item) ?? (Number(item.stock) || 0),
    Number(item.maxQuantity) || Infinity,
    usesNames(item) ? 12 : Infinity
  );
  const setupNameQuantities = () => {
    if (!usesNames(product)) return;
    const valid = (product.nameOptions || []).map(Number)
      .filter(qty => Number.isInteger(qty) && qty >= 1 && qty <= 12);
    const options = valid.length ? [...new Set(valid)].sort((a,b)=>a-b) : [1,12];
    el.quantity.replaceChildren(...options.map(qty => new Option(String(qty), String(qty))));
  };
  const setupLotQuantities = () => {
    const sizes = window.KoraCart?.fixedLotSizes(product);
    if (!sizes && product.customization?.type !== 'logo') {
      if (window.KoraCart?.madeToOrderLimit(product)) {
        el.quantity.replaceChildren(...Array.from({length: maxForProduct(product)}, (_, i) => new Option(String(i + 1), String(i + 1))));
      }
      return;
    }
    el.quantity.replaceChildren(...(sizes ?? [1,12,20,100])
      .map(qty => new Option(sizes ? `${qty} unidades` : String(qty), String(qty))));
  };
  const setupLotLogo = () => {
    if(product.customization?.type !== 'logo') return;
    const section=document.createElement('section');
    section.innerHTML='<h3>Personaliza tu lote</h3><p>Un solo logo para todas las unidades del lote. PNG, JPG o WebP, máximo 500 KB.</p><label>Sube tu logo <input type="file" accept="image/png,image/jpeg,image/webp" required></label><p role="status" aria-live="polite"></p>';
    el.add.before(section);
    el.add.disabled=el.buy.disabled=true;
    section.querySelector('input').addEventListener('change',async e=>{
      lotLogo=null;el.add.disabled=el.buy.disabled=true;
      const file=e.target.files[0], status=section.querySelector('[role=status]');
      if(!file) return;
      if(file.size>500*1024||!['image/png','image/jpeg','image/webp'].includes(file.type)){status.textContent='Selecciona una imagen PNG, JPG o WebP de máximo 500 KB.';return;}
      const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
      lotLogo={name:file.name,data};status.textContent='Logo seleccionado: '+file.name;updatePriceAndStock();
    });
  };
  const idFromUrl=()=>new URLSearchParams(location.search).get("id");
  const readProducts=async()=>{
    const endpoint=window.koraEndpoint?.("catalog", "");
    if(endpoint){
      try{
        const response=await fetch(endpoint,{cache:"no-store"});
        if(!response.ok) throw new Error("Catalog unavailable");
        const payload=await response.json();
        if(Array.isArray(payload.products) && idFromUrl()!=="reno-navideno-con-bufanda" && payload.products.some(item=>item.id===idFromUrl())) return payload.products;
      }catch{}
    }
    const requestedId=idFromUrl();
    const configuredProduct=(window.KORA_PRODUCTS||[]).find(item=>item.id===requestedId);
    const mergeConfiguredProduct=(data)=>Array.isArray(data)&&data.length
      ?data.map(item=>item.id===requestedId&&configuredProduct?configuredProduct:item)
      :data;
    try { const r=await fetch("data/products.json",{cache:"no-store"}); if(!r.ok) throw 0; const data=await r.json(); if(Array.isArray(data)&&data.length) return mergeConfiguredProduct(data); }
    catch {}
    try { const r=await fetch("data/demo-products.json",{cache:"no-store"}); if(r.ok) return mergeConfiguredProduct(await r.json()); } catch {}
    return window.KORA_PRODUCTS||[];
  };
  const productCard=(item)=>{const hoverImage=(item.images||[]).find(src=>src&&src!==item.image)||"";return `<article class="product-card"><a class="product-media" href="producto.html?id=${encodeURIComponent(item.id)}"><img class="product-image-main" src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">${hoverImage?`<img class="product-image-hover" src="${esc(hoverImage)}" alt="" aria-hidden="true" loading="lazy">`:""}</a><div class="product-info"><h3>${esc(item.title)}</h3><div class="product-price"><strong>${money.format(item.price||0)}${window.KoraCart?.fixedLotSizes(item) ? " / unidad" : ""}</strong></div><a class="product-card-cta" href="producto.html?id=${encodeURIComponent(item.id)}">Ver producto</a></div></article>`;};
  const recentIds=()=>{try{return JSON.parse(localStorage.getItem("kora_recent_products")||"[]")}catch{return[]}};
  const remember=()=>{const list=[product.id,...recentIds().filter(id=>id!==product.id)].slice(0,8);localStorage.setItem("kora_recent_products",JSON.stringify(list));};
  const renderRelated=()=>{
    const recent=currentMode==="recent";
    const related=recent
      ?recentIds().filter(id=>id!==product.id).map(id=>products.find(p=>p.id===id)).filter(Boolean).slice(0,4)
      :products.filter(p=>p.id!==product.id).sort((a,b)=>Number((b.category===product.category))-Number((a.category===product.category))).slice(0,4);
    el.relatedGrid.hidden=false; el.relatedGrid.innerHTML=related.map(productCard).join("")||'<p class="product-related-empty">Pronto encontrarás más productos aquí.</p>';
  };
  const setGallery=(images)=>{
    const gallery=(Array.isArray(images)&&images.length?images:[product.image]).filter(Boolean).slice(0,3);
    el.image.src=gallery[0]; el.image.alt=product.title;
    el.thumbs.innerHTML=gallery.map((src,i)=>`<button type="button" class="product-gallery-thumb${i===0?" is-active":""}" data-gallery-index="${i}" aria-label="Ver foto ${i+1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`).join("");
  };
  const updatePriceAndStock=()=>{
    const qty=Number(el.quantity.value||1), tiers=product.priceTiers||[];
    const tier=[...tiers].sort((a,b)=>b.quantity-a.quantity).find(t=>qty>=Number(t.quantity))||null;
    const sizes = window.KoraCart?.fixedLotSizes(product);
    const unitPrice = Number(tier?.price??product.price??0);
    const hasLots = !sizes || isInquiry(product) || sizes.some(size => size <= maxForProduct(product));
    el.price.textContent = sizes
      ? (hasLots ? `${money.format(unitPrice * qty)} (${money.format(unitPrice)} / unidad)` : "Sin lotes disponibles")
      : money.format(unitPrice);
    if (inquiryLink) {
      const message = "Hola, Kora. Quisiera consultar disponibilidad y plazo de " + product.title
        + (sizes ? " (" + qty + " unidades)." : ".");
      inquiryLink.href = "https://wa.me/573137151054?text=" + encodeURIComponent(message);
      el.stock.textContent = "Consulta disponibilidad y plazo antes de comprar";
      el.stock.className = "product-stock-status";
      return;
    }
    const stock=Number(product.stock||0), maxQty=maxForProduct(product), label=stock<=0?"Agotado":stock<=5?`¡Últimas ${stock} unidades!`:stock<=15?`Solo ${stock} disponibles`:"Disponible";
    const delivery = window.KoraCart?.deliveryLabel(product);
    el.stock.textContent = delivery || label;
    el.stock.className = "product-stock-status " + (delivery ? "is-ready" : stock<=0 ? "is-out" : stock<=5 ? "is-low" : "is-ready");
    [...el.quantity.options].forEach(o=>{o.disabled=Number(o.value)>maxQty;});
    const firstAvailable = [...el.quantity.options].find(option=>!option.disabled);
    if (el.quantity.selectedOptions[0]?.disabled && firstAvailable) {
      el.quantity.value = firstAvailable.value;
      return updatePriceAndStock();
    }
    el.add.disabled=!firstAvailable||(product.customization?.type==='logo'&&!lotLogo); el.buy.disabled=el.add.disabled;
  };
  const addToCart=(goToCheckout,names=[])=>{
    const qty=Number(el.quantity.value||1);
    if(!product || isInquiry(product) || !Number.isInteger(qty) || qty < 1 || qty > maxForProduct(product)) return;
    const sizes = window.KoraCart?.fixedLotSizes(product);
    if (sizes && !sizes.includes(qty)) return;
    if(usesNames(product) && (names.length !== qty || names.some(name=>!name.trim()))) return;
    if(product.customization?.type==='logo'&&!lotLogo) return;
    const tiers=product.priceTiers||[];
    const tier=[...tiers].sort((a,b)=>Number(b.quantity)-Number(a.quantity)).find(t=>qty>=Number(t.quantity));
    const cartProduct={...product,price:Number(tier?.price??product.price??0)};
    if (usesNames(product)) cartProduct.maxQuantity = maxForProduct(product);
    const added = window.KoraCart?.add(product.id,qty,cartProduct,names,lotLogo);
    if (added === false) return;
    if(goToCheckout){location.href="carrito.html";return;}
    const original=el.add.textContent; el.add.textContent="Añadido al carrito";
    setTimeout(()=>el.add.textContent=original,1200);
  };
  const renderComponents=()=>{
    const rows=(product.components||[]).map(c=>{const p=products.find(item=>item.id===c.productId);return p?{...p,quantity:c.quantity||1}:null}).filter(Boolean);
    if(!rows.length){el.components.hidden=true;return;}
    el.components.hidden=false;
    el.componentsGrid.innerHTML=rows.map(item=>`<a class="product-component-card" href="producto.html?id=${encodeURIComponent(item.id)}"><img src="${esc(item.image)}" alt="${esc(item.title)}"><span><strong>${esc(item.title)}</strong><small>Cantidad ${item.quantity} · Comprar por separado</small></span></a>`).join("");
  };
  const render=()=>{
    document.title=`${product.title} | Kora Studio`;
    el.image.src=product.image; el.category.textContent=product.category||"Kora"; el.title.textContent=product.title;
    el.compare.textContent=product.compareAt?money.format(product.compareAt):""; el.compare.hidden=!product.compareAt;
    el.description.textContent=product.description||"Una pieza creada para acompañarte.";
    el.materials.textContent=product.material||"Materiales seleccionados y acabados cuidados para cada pieza.";
    if(el.breadcrumb){el.breadcrumb.textContent="Tienda"; el.breadcrumb.href="hazlotumismo.html";} el.breadcrumbTitle.textContent=product.title;
    const delivery = window.KoraCart?.deliveryLabel(product);
    const supply = delivery
      ? "<div><dt>Fabricación</dt><dd>Bajo pedido</dd></div>"
      : `<div><dt>Disponibilidad</dt><dd>${isInquiry(product) ? "Por confirmar" : `${Number(product.stock||0)} unidades`}</dd></div>`;
    el.specs.innerHTML=`<div><dt>Medida</dt><dd>${esc(product.size||"No aplica")}</dd></div>${supply}<div><dt>Tipo</dt><dd>${esc(product.category||"Producto")}</dd></div>`;
    if (delivery) $("#product-detail-shipping").textContent = delivery + " a partir de la confirmación de tu pedido.";
    setGallery(product.images); setupNameQuantities(); setupLotQuantities(); if (!setupInquiry()) setupLotLogo(); updatePriceAndStock(); renderComponents(); remember(); renderRelated();
  };
  const ensureNameModal=()=>{
    if(document.querySelector("#name-customization-modal")) return;
    const overlay=document.createElement("div"); overlay.id="name-customization-modal"; overlay.className="checkout-modal-overlay"; overlay.setAttribute("aria-hidden","true");
    overlay.innerHTML=`<article class="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="name-customization-title"><button class="modal-close" type="button" data-close-names aria-label="Cerrar">×</button><form id="name-customization-form" class="checkout-form"><header><p>Personalización</p><h2 id="name-customization-title">Agrega los nombres</h2><span>Escribe un nombre por unidad. Puedes usar hasta 12 nombres.</span></header><div id="name-fields" class="checkout-form-grid"></div><button class="button button-primary" type="submit">Agregar al carrito</button><p class="checkout-status" id="name-customization-status" aria-live="polite"></p></form></article>`;
    document.body.appendChild(overlay);
    overlay.addEventListener("click",e=>{if(e.target===overlay||e.target.closest("[data-close-names]")){overlay.classList.remove("is-open");overlay.setAttribute("aria-hidden","true");}});
    overlay.querySelector("form").addEventListener("submit",e=>{e.preventDefault(); const names=[...overlay.querySelectorAll("input[name='custom-name']")].map(i=>i.value.trim()); if(names.some(n=>!n)){overlay.querySelector("#name-customization-status").textContent="Completa todos los nombres.";return;} pendingNames=names; overlay.classList.remove("is-open"); overlay.setAttribute("aria-hidden","true"); addToCart(overlay.dataset.goCheckout==="true",pendingNames);});
  };
  const openNameModal=(qty,goToCheckout)=>{ensureNameModal(); const modal=document.querySelector("#name-customization-modal"),fields=document.querySelector("#name-fields"); fields.innerHTML=Array.from({length:qty},(_,i)=>`<label><span>Nombre ${i+1}</span><input name="custom-name" type="text" maxlength="24" required placeholder="Ej. Sol"></label>`).join(""); modal.classList.add("is-open"); modal.setAttribute("aria-hidden","false"); modal.dataset.goCheckout=String(goToCheckout); fields.querySelector("input")?.focus();};
  el.quantity.addEventListener("change",updatePriceAndStock);
  el.add.addEventListener("click",()=>{const qty=Number(el.quantity.value||1); if(usesNames(product)){openNameModal(qty,false);}else addToCart(false);});
  el.buy.addEventListener("click",()=>{const qty=Number(el.quantity.value||1); if(usesNames(product)){openNameModal(qty,true);}else addToCart(true);});
  el.thumbs.addEventListener("click",event=>{const button=event.target.closest("[data-gallery-index]");if(!button)return;const index=Number(button.dataset.galleryIndex);el.image.src=(product.images||[product.image])[index];el.thumbs.querySelectorAll(".product-gallery-thumb").forEach((b,i)=>b.classList.toggle("is-active",i===index));});
  document.querySelectorAll("[data-related-mode]").forEach(button=>button.addEventListener("click",()=>{currentMode=button.dataset.relatedMode;document.querySelectorAll("[data-related-mode]").forEach(b=>b.setAttribute("aria-selected",String(b===button)));renderRelated();}));
  readProducts().then(items=>{products=items;product=idFromUrl() ? products.find(p=>p.id===idFromUrl()) : products[0];if(!product){root.innerHTML='<section class="section-inner product-not-found"><h1>Pronto llegan nuevos productos</h1><a class="button button-primary" href="hazlotumismo.html">Ir a Tienda</a></section>';return;}render();});
})();
