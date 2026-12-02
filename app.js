/* ==========================================================================
   AUREVEI SmartStore — Modular Vanilla JS Application Engine
   ========================================================================== */
(function () {
  "use strict";

  const STORAGE_KEYS = {
    THEME: "aurevei_theme",
    PRODUCTS: "aurevei_products_v1",
    CART: "aurevei_cart_v1",
    WISHLIST: "aurevei_wishlist_v1",
    USER: "aurevei_user_v1",
    USERS_DB: "aurevei_users_db_v1",
    ORDERS: "aurevei_orders_v1",
    RECENT_SEARCHES: "aurevei_recent_searches_v1",
    PROMO: "aurevei_promo_v1"
  };

  const FREE_SHIPPING_THRESHOLD = 2999;
  const SHIPPING_FEE = 149;
  const TAX_RATE = 0.12;
  const ADMIN_PIN = "admin123";
  const PROMO_CODES = {
    SMART10: { rate: 0.1, label: "SMART10 (10% Off)" },
    WELCOME20: { rate: 0.2, label: "WELCOME20 (20% Off)" }
  };

  const SEED_ORDERS = [
    {
      id: "ORD-8492",
      date: "2026-11-28T14:20:00.000Z",
      customer: {
        name: "Aarav Mehta",
        email: "aarav@aurevei.com",
        phone: "+91 98765 43210",
        address: "42 Cathedral Road, Gopalapuram",
        city: "Chennai",
        state: "Tamil Nadu",
        pin: "600086"
      },
      paymentMethod: "UPI / Instant QR",
      items: [
        { id: "prod-1", name: "Aurevei Cashmere Tailored Overcoat", category: "Men", price: 8999, qty: 1, color: "Charcoal", size: "L", isBundle: false },
        { id: "prod-7", name: "Aurevei Titanium Polarized Sunglasses", category: "Accessories", price: 1899, qty: 1, color: "Gold / Tortoise", size: "One Size", isBundle: true }
      ],
      subtotal: 10898,
      bundleDiscount: 285,
      promoDiscount: 0,
      promoCode: null,
      shipping: 0,
      tax: 1274,
      total: 11887,
      status: "Shipped"
    }
  ];

  // Application State
  const state = {
    products: [],
    cart: [],
    wishlist: [],
    user: null,
    orders: [],
    recentSearches: [],
    promoCode: null,
    filters: {
      category: "All",
      maxPrice: 25000,
      minRating: 0,
      hideOutOfStock: false,
      sort: "featured",
      search: "",
      flashOnly: false
    },
    quickView: {
      productId: null,
      colorIndex: 0,
      size: "",
      qty: 1
    },
    cardColorIndex: {},
    checkoutShipping: null,
    lastOrder: null
  };

  // DOM Helper
  const $ = (id) => document.getElementById(id);
  const formatINR = (num) => "₹" + Math.round(Number(num) || 0).toLocaleString("en-IN");

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveState(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
  }

  function showToast(message) {
    const container = $("toastContainer");
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3000);
  }

  // ========================================================================
  // Initialization & Persistence
  // ========================================================================
  function loadInitialData() {
    const savedProducts = safeParse(STORAGE_KEYS.PRODUCTS, null);
    state.products = Array.isArray(savedProducts) && savedProducts.length
      ? savedProducts
      : JSON.parse(JSON.stringify(window.AUREVEI_DEFAULT_PRODUCTS));
    saveState(STORAGE_KEYS.PRODUCTS, state.products);

    state.cart = safeParse(STORAGE_KEYS.CART, []);
    state.wishlist = safeParse(STORAGE_KEYS.WISHLIST, []);
    state.user = safeParse(STORAGE_KEYS.USER, null);
    state.recentSearches = safeParse(STORAGE_KEYS.RECENT_SEARCHES, ["Cashmere", "Smartwatch", "Sneakers"]);
    state.promoCode = safeParse(STORAGE_KEYS.PROMO, null);

    const savedOrders = safeParse(STORAGE_KEYS.ORDERS, null);
    state.orders = Array.isArray(savedOrders) ? savedOrders : JSON.parse(JSON.stringify(SEED_ORDERS));
    saveState(STORAGE_KEYS.ORDERS, state.orders);

    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
  }

  // ========================================================================
  // Theme Toggle & Countdown
  // ========================================================================
  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "light" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEYS.THEME, next);
    showToast(`Switched to ${next === "dark" ? "Dark" : "Light"} theme`);
  }

  function startFlashCountdown() {
    let totalSeconds = 4 * 3600 + 42 * 60 + 19;
    const tick = () => {
      if (totalSeconds <= 0) totalSeconds = 5 * 3600;
      totalSeconds -= 1;
      const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
      const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
      const secs = String(totalSeconds % 60).padStart(2, "0");
      if ($("flashHours")) $("flashHours").textContent = hrs;
      if ($("flashMinutes")) $("flashMinutes").textContent = mins;
      if ($("flashSeconds")) $("flashSeconds").textContent = secs;
    };
    setInterval(tick, 1000);
  }

  // ========================================================================
  // Filtering, Sorting & Product Grid Rendering
  // ========================================================================
  function getFilteredProducts() {
    const { category, maxPrice, minRating, hideOutOfStock, sort, search, flashOnly } = state.filters;
    const q = search.trim().toLowerCase();

    let list = state.products.filter((p) => {
      if (category !== "All" && p.category !== category) return false;
      if (flashOnly && !p.isFlashDeal) return false;
      if (p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (hideOutOfStock && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        list.sort((a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount);
        break;
      case "newest":
        list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        break;
      default:
        list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating);
    }
    return list;
  }

  function setCategoryFilter(cat, flashOnly = false) {
    state.filters.category = cat;
    state.filters.flashOnly = flashOnly;

    document.querySelectorAll(".nav-cat-btn, .cat-pill, .mobile-cat-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.category === cat);
    });
    renderProducts();
  }

  function renderProducts() {
    const grid = $("productGrid");
    const list = getFilteredProducts();
    $("resultsCount").textContent = `Showing ${list.length} product${list.length === 1 ? "" : "s"}${state.filters.flashOnly ? " (Flash Deals)" : ""}`;

    if (!list.length) {
      grid.innerHTML = `
        <div style="grid-column:1/-1;text-align:center;padding:48px 20px;background:var(--bg-surface);border-radius:var(--radius-md);border:1px solid var(--border-color);">
          <h3>No matching products found</h3>
          <p style="color:var(--text-muted);margin:8px 0 16px;">Try adjusting your price slider, rating, or search query.</p>
          <button class="btn btn-primary btn-sm" id="emptyResetBtn" type="button">Reset All Filters</button>
        </div>`;
      const btn = $("emptyResetBtn");
      if (btn) btn.addEventListener("click", resetFilters);
      return;
    }

    grid.innerHTML = list.map((p) => {
      const colorIdx = state.cardColorIndex[p.id] || 0;
      const activeColor = (p.colors && p.colors[colorIdx]) || (p.colors && p.colors[0]) || { name: "Default", hex: "#111827", image: "" };
      const imgUrl = activeColor.image || (p.gallery && p.gallery[0]) || window.AUREVEI_FALLBACK_SVG(p.name);
      const discountPct = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
      const inWishlist = state.wishlist.includes(p.id);
      const isLowStock = p.stock > 0 && p.stock <= 5;
      const stockPct = Math.min(100, Math.max(12, (p.stock / 15) * 100));

      return `
        <article class="product-card" data-id="${escapeHtml(p.id)}">
          <div class="product-media" data-qv="${escapeHtml(p.id)}">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(p.name)}" loading="lazy"
                 onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(p.name)}');" />
            <div class="card-badges">
              ${p.stock <= 0 ? `<span class="badge-pill oos">Out of Stock</span>` : ""}
              ${p.stock > 0 && discountPct > 0 ? `<span class="badge-pill sale">-${discountPct}%</span>` : ""}
              ${p.isFlashDeal && p.stock > 0 ? `<span class="badge-pill">⚡ Flash</span>` : ""}
            </div>
            <button class="card-wishlist-btn ${inWishlist ? "active" : ""}" data-wish="${escapeHtml(p.id)}" type="button" aria-label="Toggle wishlist">
              ${inWishlist ? "♥" : "♡"}
            </button>
          </div>
          <div class="product-body">
            <div class="product-top-row">
              <span>${escapeHtml(p.category)}</span>
              <span>★ ${p.rating.toFixed(1)} (${p.reviewsCount})</span>
            </div>
            <h3 class="product-title" data-qv="${escapeHtml(p.id)}">${escapeHtml(p.name)}</h3>
            <div class="product-price-row">
              <span class="price-now">${formatINR(p.price)}</span>
              ${p.originalPrice > p.price ? `<span class="price-old">${formatINR(p.originalPrice)}</span>` : ""}
            </div>
            <div class="swatch-row">
              ${(p.colors || []).map((c, idx) => `
                <button type="button" class="swatch-dot ${idx === colorIdx ? "active" : ""}"
                        style="background:${escapeHtml(c.hex)}"
                        title="${escapeHtml(c.name)}"
                        data-card-swatch="${escapeHtml(p.id)}"
                        data-color-idx="${idx}"
                        aria-label="Select color ${escapeHtml(c.name)}"></button>
              `).join("")}
            </div>
            ${isLowStock ? `
              <div class="scarcity-mini">
                <small>🔥 Only ${p.stock} left in stock!</small>
                <div class="scarcity-bar"><span style="width:${stockPct}%"></span></div>
              </div>` : ""}
            <div class="card-actions">
              <button class="btn btn-outline btn-sm flex-1" data-qv="${escapeHtml(p.id)}" type="button">Quick View</button>
              <button class="btn btn-primary btn-sm flex-1" data-add="${escapeHtml(p.id)}" type="button" ${p.stock <= 0 ? "disabled" : ""}>
                ${p.stock <= 0 ? "Sold Out" : "Add to Bag"}
              </button>
            </div>
          </div>
        </article>`;
    }).join("");
  }

  function resetFilters() {
    state.filters = {
      category: "All",
      maxPrice: 25000,
      minRating: 0,
      hideOutOfStock: false,
      sort: "featured",
      search: "",
      flashOnly: false
    };
    $("priceRange").value = 25000;
    $("priceRangeVal").textContent = formatINR(25000);
    $("ratingFilter").value = "0";
    $("hideOutOfStock").checked = false;
    $("sortSelect").value = "featured";
    $("searchInput").value = "";
    $("clearSearchBtn").classList.add("hidden");
    setCategoryFilter("All", false);
  }

  // ========================================================================
  // Smart Instant Search & Voice Search
  // ========================================================================
  function renderSearchDropdown() {
    const dd = $("searchDropdown");
    const query = $("searchInput").value.trim().toLowerCase();
    const matches = query
      ? state.products.filter((p) =>
          `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query)
        ).slice(0, 6)
      : state.products.slice(0, 4);

    let html = "";
    if (state.recentSearches.length) {
      html += `
        <div class="search-dd-section">
          <span>Recent Searches</span>
          <button type="button" class="link-btn" id="clearRecentSearchesBtn" style="font-size:0.72rem;">Clear</button>
        </div>
        <div class="search-recent-chips">
          ${state.recentSearches.map((term) => `<button type="button" class="recent-chip" data-recent="${escapeHtml(term)}">${escapeHtml(term)}</button>`).join("")}
        </div>`;
    }

    html += `<div class="search-dd-section"><span>${query ? "Instant Matches" : "Trending Products"}</span></div>`;
    if (!matches.length) {
      html += `<div style="padding:12px;text-align:center;color:var(--text-muted);font-size:0.85rem;">No products match "${escapeHtml(query)}"</div>`;
    } else {
      html += matches.map((p) => {
        const img = (p.colors && p.colors[0] && p.colors[0].image) || window.AUREVEI_FALLBACK_SVG(p.name);
        return `
          <div class="search-result-item" data-search-pick="${escapeHtml(p.id)}">
            <img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(p.name)}');" />
            <div class="search-result-info">
              <strong>${escapeHtml(p.name)}</strong>
              <small>${escapeHtml(p.category)} • ★ ${p.rating.toFixed(1)}</small>
            </div>
            <span class="search-result-price">${formatINR(p.price)}</span>
          </div>`;
      }).join("");
    }

    dd.innerHTML = html;
    dd.classList.remove("hidden");
  }

  function addRecentSearch(term) {
    const clean = term.trim();
    if (!clean) return;
    state.recentSearches = [clean, ...state.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
    saveState(STORAGE_KEYS.RECENT_SEARCHES, state.recentSearches);
  }

  function handleVoiceSearch() {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      showToast("Voice search isn't supported in this browser. Try typing in the search bar!");
      $("searchInput").focus();
      return;
    }
    const btn = $("voiceSearchBtn");
    const recognition = new SpeechRec();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    btn.classList.add("listening");
    showToast("Listening... Speak a product or category");

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      $("searchInput").value = transcript;
      $("clearSearchBtn").classList.remove("hidden");
      state.filters.search = transcript;
      addRecentSearch(transcript);
      renderProducts();
      renderSearchDropdown();
      showToast(`Searched for "${transcript}"`);
    };
    recognition.onerror = () => {
      showToast("Voice recognition unavailable or cancelled.");
    };
    recognition.onend = () => {
      btn.classList.remove("listening");
    };
    try {
      recognition.start();
    } catch {
      btn.classList.remove("listening");
      showToast("Could not start microphone.");
    }
  }

  // ========================================================================
  // Product Quick-View Modal & Smart Size Advisor
  // ========================================================================
  function openQuickView(productId) {
    const p = state.products.find((item) => item.id === productId);
    if (!p) return;

    state.quickView = {
      productId: p.id,
      colorIndex: state.cardColorIndex[p.id] || 0,
      size: (p.sizes && p.sizes[0]) || "One Size",
      qty: 1
    };

    $("qvCategory").textContent = p.category;
    $("qvRating").textContent = `★ ${p.rating.toFixed(1)} (${p.reviewsCount} reviews)`;
    $("qvTitle").textContent = p.name;
    $("qvPrice").textContent = formatINR(p.price);
    $("qvOriginalPrice").textContent = p.originalPrice > p.price ? formatINR(p.originalPrice) : "";
    const disc = p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
    $("qvDiscountTag").textContent = disc > 0 ? `Save ${disc}%` : "";
    $("qvDiscountTag").classList.toggle("hidden", disc <= 0);
    $("qvDescription").textContent = p.description;
    $("qvQtyVal").textContent = "1";

    // Scarcity box
    if (p.stock <= 0) {
      $("qvScarcityBox").innerHTML = `<span style="color:var(--danger);font-weight:700;">Currently Out of Stock</span>`;
    } else if (p.stock <= 5) {
      $("qvScarcityBox").innerHTML = `<div class="scarcity-mini"><small>🔥 High Demand: Only ${p.stock} left in stock!</small><div class="scarcity-bar"><span style="width:${(p.stock / 10) * 100}%"></span></div></div>`;
    } else {
      $("qvScarcityBox").innerHTML = `<span style="color:var(--success);font-size:0.84rem;font-weight:600;">✓ In Stock (${p.stock} available) — Dispatches in 24h</span>`;
    }

    $("qvAddToCartBtn").disabled = p.stock <= 0;
    $("qvBuyNowBtn").disabled = p.stock <= 0;
    $("sizeAdvisorPanel").classList.add("hidden");
    $("sizeAdvisorResult").classList.add("hidden");

    renderQuickViewVariants(p);
    renderQuickViewBundle(p);
    renderQuickViewReviews(p);

    $("productModal").classList.remove("hidden");
  }

  function renderQuickViewVariants(p) {
    const colors = p.colors || [{ name: "Default", hex: "#111827", image: "" }];
    const activeColor = colors[state.quickView.colorIndex] || colors[0];
    const mainImg = activeColor.image || (p.gallery && p.gallery[0]) || window.AUREVEI_FALLBACK_SVG(p.name);

    $("qvMainImg").src = mainImg;
    $("qvMainImg").alt = p.name;
    $("qvMainImg").onerror = function () {
      this.onerror = null;
      this.src = window.AUREVEI_FALLBACK_SVG(p.name);
    };

    const thumbs = Array.from(new Set([mainImg, ...(p.gallery || []), ...colors.map((c) => c.image).filter(Boolean)]));
    $("qvThumbs").innerHTML = thumbs.map((src, i) => `
      <button type="button" class="qv-thumb ${src === mainImg ? "active" : ""}" data-qv-thumb="${escapeHtml(src)}">
        <img src="${escapeHtml(src)}" alt="View ${i + 1}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(p.name)}');" />
      </button>`).join("");

    $("qvSelectedColor").textContent = activeColor.name;
    $("qvColors").innerHTML = colors.map((c, idx) => `
      <button type="button" class="swatch-dot ${idx === state.quickView.colorIndex ? "active" : ""}"
              style="background:${escapeHtml(c.hex)}" data-qv-color="${idx}" title="${escapeHtml(c.name)}"></button>`).join("");

    $("qvSelectedSize").textContent = state.quickView.size;
    $("qvSizes").innerHTML = (p.sizes || ["One Size"]).map((sz) => `
      <button type="button" class="size-pill ${sz === state.quickView.size ? "active" : ""}" data-qv-size="${escapeHtml(sz)}">${escapeHtml(sz)}</button>`).join("");

    const inWish = state.wishlist.includes(p.id);
    $("qvWishlistBtn").textContent = inWish ? "♥" : "♡";
    $("qvWishlistBtn").style.color = inWish ? "var(--danger)" : "";
  }

  function renderQuickViewBundle(p) {
    const box = $("qvBundleSection");
    const partner = state.products.find((item) => item.id === p.bundleWithId && item.stock > 0) ||
      state.products.find((item) => item.id !== p.id && item.stock > 0);
    if (!partner || p.stock <= 0) {
      box.classList.add("hidden");
      return;
    }
    const partnerImg = (partner.colors && partner.colors[0] && partner.colors[0].image) || window.AUREVEI_FALLBACK_SVG(partner.name);
    const bundleTotal = Math.round((p.price + partner.price) * 0.85);

    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="bundle-header">
        <span>⚡ Frequently Bought Together</span>
        <span>Save 15%</span>
      </div>
      <div class="bundle-items-row">
        <div class="bundle-mini-product">
          <img src="${escapeHtml(partnerImg)}" alt="${escapeHtml(partner.name)}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(partner.name)}');" />
          <div>
            <strong>+ ${escapeHtml(partner.name)}</strong>
            <small>Bundle Price: ${formatINR(bundleTotal)} (was ${formatINR(p.price + partner.price)})</small>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-add-bundle="${escapeHtml(p.id)}|${escapeHtml(partner.id)}">Add Bundle (Save 15%)</button>
      </div>`;
  }

  function renderQuickViewReviews(p) {
    const reviews = p.reviews || [];
    $("qvReviews").innerHTML = reviews.length
      ? reviews.map((r) => `
          <div class="review-item">
            <div><strong>${escapeHtml(r.author)}</strong><span style="color:var(--gold);">${"★".repeat(r.rating)}</span></div>
            <p style="color:var(--text-secondary);margin-top:3px;">${escapeHtml(r.comment)}</p>
          </div>`).join("")
      : `<p style="color:var(--text-muted);font-size:0.84rem;">No reviews yet. Be the first to review!</p>`;
  }

  function calculateRecommendedSize() {
    const height = Number($("advisorHeight").value) || 175;
    const weight = Number($("advisorWeight").value) || 72;
    const fit = $("advisorFit").value;

    const bmi = weight / Math.pow(height / 100, 2);
    let score = 0;
    if (height < 163 && weight < 56) score = 0; // XS
    else if (height < 170 && weight < 65) score = 1; // S
    else if (height < 178 && weight < 76) score = 2; // M
    else if (height < 185 && weight < 88) score = 3; // L
    else if (bmi < 30 && weight < 100) score = 4; // XL
    else score = 5; // XXL

    if (fit === "slim" && score > 0) score -= 1;
    if (fit === "relaxed" && score < 5) score += 1;

    const scale = ["XS", "S", "M", "L", "XL", "XXL"];
    const recommended = scale[score];
    const p = state.products.find((item) => item.id === state.quickView.productId);
    const availableSizes = (p && p.sizes) || [];

    const matched = availableSizes.includes(recommended)
      ? recommended
      : (availableSizes.find((s) => scale.includes(s)) || availableSizes[0] || recommended);

    state.quickView.size = matched;
    if (p) renderQuickViewVariants(p);

    const resEl = $("sizeAdvisorResult");
    resEl.textContent = `✓ Recommended Size: ${matched} (based on ${height}cm, ${weight}kg, ${fit} fit) — Auto-selected!`;
    resEl.classList.remove("hidden");
  }

  // ========================================================================
  // Cart, Wishlist & Bundles
  // ========================================================================
  function addToCart(productId, options = {}) {
    const p = state.products.find((item) => item.id === productId);
    if (!p || p.stock <= 0) {
      showToast("Sorry, this item is currently out of stock.");
      return;
    }
    const colorIdx = options.colorIndex !== undefined ? options.colorIndex : (state.cardColorIndex[p.id] || 0);
    const colorObj = (p.colors && p.colors[colorIdx]) || (p.colors && p.colors[0]) || { name: "Default", image: "" };
    const size = options.size || (p.sizes && p.sizes[0]) || "One Size";
    const qty = options.qty || 1;
    const isBundle = Boolean(options.isBundle);

    const existing = state.cart.find(
      (item) => item.id === p.id && item.color === colorObj.name && item.size === size && item.isBundle === isBundle
    );
    if (existing) {
      existing.qty = Math.min(p.stock, existing.qty + qty);
    } else {
      state.cart.push({
        id: p.id,
        name: p.name,
        category: p.category,
        price: p.price,
        image: colorObj.image || (p.gallery && p.gallery[0]) || "",
        color: colorObj.name,
        size,
        qty: Math.min(p.stock, qty),
        isBundle
      });
    }

    saveState(STORAGE_KEYS.CART, state.cart);
    updateCartUI();
    if (!options.silent) showToast(`Added "${p.name}" to your bag`);
  }

  function addBundleToCart(idA, idB) {
    addToCart(idA, {
      colorIndex: state.quickView.productId === idA ? state.quickView.colorIndex : 0,
      size: state.quickView.productId === idA ? state.quickView.size : undefined,
      qty: 1,
      isBundle: true,
      silent: true
    });
    addToCart(idB, { qty: 1, isBundle: true, silent: true });
    showToast("Smart Bundle added with 15% savings!");
    openCartDrawer();
  }

  function calculateTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
    const bundleDiscount = state.cart.reduce((sum, item) => sum + (item.isBundle ? Math.round(item.price * item.qty * 0.15) : 0), 0);
    const afterBundle = Math.max(0, subtotal - bundleDiscount);
    const promoRate = state.promoCode && PROMO_CODES[state.promoCode] ? PROMO_CODES[state.promoCode].rate : 0;
    const promoDiscount = Math.round(afterBundle * promoRate);
    const netMerchandise = Math.max(0, afterBundle - promoDiscount);
    const shipping = state.cart.length === 0 ? 0 : (netMerchandise >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE);
    const tax = Math.round(netMerchandise * TAX_RATE);
    const total = netMerchandise + shipping + tax;

    return { subtotal, bundleDiscount, promoDiscount, shipping, tax, total, netMerchandise };
  }

  function updateCartUI() {
    const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
    $("cartBadge").textContent = totalQty;
    $("cartDrawerCount").textContent = totalQty;

    const totals = calculateTotals();
    $("mobileBarCount").textContent = `${totalQty} item${totalQty === 1 ? "" : "s"}`;
    $("mobileBarTotal").textContent = formatINR(totals.total);
    $("mobileStickyBar").classList.toggle("hidden", totalQty === 0);

    // Free shipping progress
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - totals.netMerchandise);
    const pct = Math.min(100, (totals.netMerchandise / FREE_SHIPPING_THRESHOLD) * 100);
    $("shippingProgressFill").style.width = `${pct}%`;
    $("shippingProgressText").innerHTML = remaining === 0 && state.cart.length > 0
      ? `🎉 You unlocked <strong>Free Express Shipping</strong>!`
      : `Add <strong>${formatINR(remaining)}</strong> more for Free Express Shipping`;

    const listEl = $("cartItemsList");
    if (!state.cart.length) {
      listEl.innerHTML = `
        <div style="text-align:center;padding:40px 16px;color:var(--text-muted);">
          <p style="font-size:2rem;margin-bottom:8px;">🛍️</p>
          <strong>Your shopping bag is empty</strong>
          <p style="font-size:0.84rem;margin-top:6px;">Explore our curated collection or ask the AI Concierge for picks.</p>
        </div>`;
      $("cartBundleSection").classList.add("hidden");
    } else {
      listEl.innerHTML = state.cart.map((item, idx) => `
        <div class="cart-item">
          <img src="${escapeHtml(item.image || window.AUREVEI_FALLBACK_SVG(item.name))}" alt="${escapeHtml(item.name)}"
               onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(item.name)}');" />
          <div class="cart-item-info">
            <h4>${escapeHtml(item.name)}</h4>
            <div class="variant-tags">
              ${escapeHtml(item.color)} • ${escapeHtml(item.size)}
              ${item.isBundle ? `<span style="color:var(--success);font-weight:700;"> • Bundle -15%</span>` : ""}
            </div>
            <div class="cart-item-controls">
              <div class="qty-mini">
                <button type="button" data-cart-dec="${idx}" aria-label="Decrease">−</button>
                <span>${item.qty}</span>
                <button type="button" data-cart-inc="${idx}" aria-label="Increase">+</button>
              </div>
              <strong>${formatINR(item.price * item.qty)}</strong>
              <button type="button" class="link-btn" data-cart-rem="${idx}" style="color:var(--danger);font-size:0.78rem;">Remove</button>
            </div>
          </div>
        </div>`).join("");

      renderCartBundleRecommender();
    }

    $("cartSubtotal").textContent = formatINR(totals.subtotal);
    $("bundleDiscountRow").classList.toggle("hidden", totals.bundleDiscount <= 0);
    $("cartBundleDiscount").textContent = `-${formatINR(totals.bundleDiscount)}`;
    $("promoDiscountRow").classList.toggle("hidden", totals.promoDiscount <= 0);
    $("cartPromoDiscount").textContent = `-${formatINR(totals.promoDiscount)}`;
    $("cartShipping").textContent = totals.shipping === 0 && state.cart.length > 0 ? "FREE" : formatINR(totals.shipping);
    $("cartTax").textContent = formatINR(totals.tax);
    $("cartTotal").textContent = formatINR(totals.total);
    $("checkoutBtn").disabled = state.cart.length === 0;
  }

  function renderCartBundleRecommender() {
    const box = $("cartBundleSection");
    const cartIds = new Set(state.cart.map((c) => c.id));
    const firstProd = state.products.find((p) => cartIds.has(p.id));
    const rec = (firstProd && state.products.find((p) => p.id === firstProd.bundleWithId && !cartIds.has(p.id) && p.stock > 0)) ||
      state.products.find((p) => !cartIds.has(p.id) && p.stock > 0);

    if (!rec) {
      box.classList.add("hidden");
      return;
    }
    const img = (rec.colors && rec.colors[0] && rec.colors[0].image) || window.AUREVEI_FALLBACK_SVG(rec.name);
    const discounted = Math.round(rec.price * 0.85);
    box.classList.remove("hidden");
    box.innerHTML = `
      <div class="bundle-header">
        <span>✨ Frequently Bought Together</span>
        <span>Save 15%</span>
      </div>
      <div class="bundle-items-row">
        <div class="bundle-mini-product">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(rec.name)}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(rec.name)}');" />
          <div>
            <strong>${escapeHtml(rec.name)}</strong>
            <small>${formatINR(discounted)} <span style="text-decoration:line-through;">${formatINR(rec.price)}</span></small>
          </div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-cart-bundle-add="${escapeHtml(rec.id)}">Add +</button>
      </div>`;
  }

  function applyPromoCode() {
    const code = $("promoInput").value.trim().toUpperCase();
    const statusEl = $("promoStatus");
    if (!code) {
      state.promoCode = null;
      saveState(STORAGE_KEYS.PROMO, null);
      statusEl.classList.add("hidden");
      updateCartUI();
      return;
    }
    if (PROMO_CODES[code]) {
      state.promoCode = code;
      saveState(STORAGE_KEYS.PROMO, code);
      statusEl.textContent = `✓ Applied ${PROMO_CODES[code].label}`;
      statusEl.className = "promo-status ok";
      statusEl.classList.remove("hidden");
      updateCartUI();
      showToast(`Promo code ${code} applied!`);
    } else {
      statusEl.textContent = "Invalid code. Try SMART10 or WELCOME20.";
      statusEl.className = "promo-status err";
      statusEl.classList.remove("hidden");
    }
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      showToast("Removed from Wishlist");
    } else {
      state.wishlist.push(productId);
      showToast("Saved to Wishlist");
    }
    saveState(STORAGE_KEYS.WISHLIST, state.wishlist);
    updateWishlistUI();
    renderProducts();
    if (state.quickView.productId === productId) {
      const p = state.products.find((item) => item.id === productId);
      if (p) renderQuickViewVariants(p);
    }
  }

  function updateWishlistUI() {
    $("wishlistBadge").textContent = state.wishlist.length;
    $("wishlistDrawerCount").textContent = state.wishlist.length;
    const container = $("wishlistItemsList");
    const items = state.wishlist.map((id) => state.products.find((p) => p.id === id)).filter(Boolean);

    if (!items.length) {
      container.innerHTML = `<div style="text-align:center;padding:40px 16px;color:var(--text-muted);"><p style="font-size:2rem;">♡</p><strong>Your wishlist is empty</strong></div>`;
      return;
    }

    container.innerHTML = items.map((p) => {
      const img = (p.colors && p.colors[0] && p.colors[0].image) || window.AUREVEI_FALLBACK_SVG(p.name);
      return `
        <div class="cart-item">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(p.name)}');" />
          <div class="cart-item-info">
            <h4>${escapeHtml(p.name)}</h4>
            <div class="variant-tags">${escapeHtml(p.category)} • <strong>${formatINR(p.price)}</strong></div>
            <div class="cart-item-controls">
              <button type="button" class="btn btn-primary btn-sm" data-move-cart="${escapeHtml(p.id)}" ${p.stock <= 0 ? "disabled" : ""}>Move to Cart</button>
              <button type="button" class="link-btn" data-wish-rem="${escapeHtml(p.id)}" style="color:var(--danger);font-size:0.78rem;">Remove</button>
            </div>
          </div>
        </div>`;
    }).join("");
  }

  // Drawers
  function openCartDrawer() {
    closeAllDrawers();
    $("cartDrawer").classList.add("open");
    $("sideDrawerOverlay").classList.remove("hidden");
  }
  function openWishlistDrawer() {
    closeAllDrawers();
    $("wishlistDrawer").classList.add("open");
    $("sideDrawerOverlay").classList.remove("hidden");
  }
  function openMobileDrawer() {
    closeAllDrawers();
    $("mobileDrawer").classList.add("open");
    $("mobileDrawerOverlay").classList.remove("hidden");
  }
  function closeAllDrawers() {
    $("cartDrawer").classList.remove("open");
    $("wishlistDrawer").classList.remove("open");
    $("mobileDrawer").classList.remove("open");
    $("sideDrawerOverlay").classList.add("hidden");
    $("mobileDrawerOverlay").classList.add("hidden");
  }

  // ========================================================================
  // User Account & Order History
  // ========================================================================
  function updateAccountUI() {
    if (state.user) {
      $("accountBtnLabel").textContent = state.user.name.split(" ")[0];
      $("authView").classList.add("hidden");
      $("profileView").classList.remove("hidden");
      $("profileUserName").textContent = state.user.name;
      $("profileUserEmail").textContent = state.user.email;

      const addr = state.user.address || {};
      $("addrPhone").value = addr.phone || "";
      $("addrPin").value = addr.pin || "";
      $("addrStreet").value = addr.street || "";
      $("addrCity").value = addr.city || "";
      $("addrState").value = addr.state || "";
      renderMyOrders();
    } else {
      $("accountBtnLabel").textContent = "Sign In";
      $("authView").classList.remove("hidden");
      $("profileView").classList.add("hidden");
    }
  }

  function renderMyOrders() {
    const panel = $("myOrdersPanel");
    const myOrders = state.user
      ? state.orders.filter((o) => o.customer && o.customer.email.toLowerCase() === state.user.email.toLowerCase())
      : [];

    if (!myOrders.length) {
      panel.innerHTML = `<p style="color:var(--text-muted);padding:16px 0;">You haven't placed any orders yet.</p>`;
      return;
    }

    const stages = ["Confirmed", "Packed", "Shipped", "Delivered"];
    panel.innerHTML = myOrders.map((o) => {
      const stageIdx = Math.max(0, stages.indexOf(o.status));
      return `
        <div class="order-card">
          <div class="order-card-head">
            <strong>#${escapeHtml(o.id)}</strong>
            <span>${new Date(o.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
            <strong>${formatINR(o.total)}</strong>
          </div>
          <div style="font-size:0.82rem;color:var(--text-secondary);">
            ${o.items.map((it) => `${it.qty}× ${escapeHtml(it.name)}`).join(", ")}
          </div>
          <div class="status-timeline">
            ${stages.map((st, idx) => `<div class="timeline-step ${idx <= stageIdx ? "done" : ""}">${st}</div>`).join("")}
          </div>
        </div>`;
    }).join("");
  }

  function demoCustomerLogin() {
    state.user = {
      name: "Aarav Mehta",
      email: "aarav@aurevei.com",
      address: {
        phone: "+91 98765 43210",
        pin: "600086",
        street: "42 Cathedral Road, Gopalapuram",
        city: "Chennai",
        state: "Tamil Nadu"
      }
    };
    saveState(STORAGE_KEYS.USER, state.user);
    updateAccountUI();
    showToast("Signed in as Aarav Mehta (Demo Customer)");
  }

  // ========================================================================
  // 3-Step Checkout & Printable Digital Invoice
  // ========================================================================
  function openCheckout() {
    if (!state.cart.length) {
      showToast("Add items to your bag before checking out.");
      return;
    }
    closeAllDrawers();
    const totals = calculateTotals();
    $("coTotalStep1").textContent = formatINR(totals.total);
    $("coTotalStep2").textContent = formatINR(totals.total);

    if (state.user) {
      $("coName").value = state.user.name || "";
      $("coEmail").value = state.user.email || "";
      if (state.user.address) {
        $("coPhone").value = state.user.address.phone || "";
        $("coPin").value = state.user.address.pin || "";
        $("coAddress").value = state.user.address.street || "";
        $("coCity").value = state.user.address.city || "";
        $("coState").value = state.user.address.state || "";
      }
    }
    setCheckoutStep(1);
    $("checkoutModal").classList.remove("hidden");
  }

  function setCheckoutStep(step) {
    $("checkoutStep1").classList.toggle("hidden", step !== 1);
    $("checkoutStep2").classList.toggle("hidden", step !== 2);
    $("checkoutStep3").classList.toggle("hidden", step !== 3);
    document.querySelectorAll(".checkout-stepper .step-item").forEach((el) => {
      el.classList.toggle("active", Number(el.dataset.step) <= step);
    });
  }

  function placeOrder(paymentMethod) {
    const totals = calculateTotals();
    const orderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      customer: state.checkoutShipping,
      paymentMethod,
      items: state.cart.map((i) => ({ ...i })),
      subtotal: totals.subtotal,
      bundleDiscount: totals.bundleDiscount,
      promoDiscount: totals.promoDiscount,
      promoCode: state.promoCode,
      shipping: totals.shipping,
      tax: totals.tax,
      total: totals.total,
      status: "Confirmed"
    };

    // Deduct stock
    order.items.forEach((it) => {
      const prod = state.products.find((p) => p.id === it.id);
      if (prod) prod.stock = Math.max(0, prod.stock - it.qty);
    });
    saveState(STORAGE_KEYS.PRODUCTS, state.products);

    state.orders.unshift(order);
    saveState(STORAGE_KEYS.ORDERS, state.orders);
    state.lastOrder = order;

    // Clear cart & promo
    state.cart = [];
    state.promoCode = null;
    saveState(STORAGE_KEYS.CART, []);
    saveState(STORAGE_KEYS.PROMO, null);
    $("promoInput").value = "";
    $("promoStatus").classList.add("hidden");

    updateCartUI();
    renderProducts();
    if (state.user) renderMyOrders();

    $("confirmedOrderId").textContent = `#${order.id}`;
    renderInvoice(order);
    setCheckoutStep(3);
    showToast(`Order #${order.id} confirmed!`);
  }

  function renderInvoice(order) {
    $("invoiceReceipt").innerHTML = `
      <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;border-bottom:1px solid var(--border-color);padding-bottom:12px;">
        <div>
          <strong style="font-size:1.1rem;">AUREVEI SmartStore — Tax Invoice</strong>
          <div style="color:var(--text-muted);font-size:0.8rem;">GSTIN: 33AABCA9012M1Z5 • Digital Receipt</div>
        </div>
        <div style="text-align:right;">
          <div><strong>Invoice #${escapeHtml(order.id)}</strong></div>
          <div style="color:var(--text-muted);font-size:0.8rem;">${new Date(order.date).toLocaleString("en-IN")}</div>
        </div>
      </div>
      <div style="margin:12px 0;font-size:0.84rem;">
        <strong>Billed &amp; Shipped To:</strong> ${escapeHtml(order.customer.name)} (${escapeHtml(order.customer.phone)})<br/>
        ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}, ${escapeHtml(order.customer.state)} - ${escapeHtml(order.customer.pin)}<br/>
        <strong>Payment:</strong> ${escapeHtml(order.paymentMethod)}
      </div>
      <table class="invoice-table">
        <thead><tr><th>Item</th><th>Variant</th><th>Qty</th><th>Amount</th></tr></thead>
        <tbody>
          ${order.items.map((it) => `
            <tr>
              <td>${escapeHtml(it.name)}</td>
              <td>${escapeHtml(it.color)} / ${escapeHtml(it.size)}</td>
              <td>${it.qty}</td>
              <td>${formatINR(it.price * it.qty)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div style="display:flex;flex-direction:column;gap:4px;max-width:260px;margin-left:auto;font-size:0.84rem;">
        <div style="display:flex;justify-content:space-between;"><span>Subtotal</span><span>${formatINR(order.subtotal)}</span></div>
        ${order.bundleDiscount ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Bundle Savings</span><span>-${formatINR(order.bundleDiscount)}</span></div>` : ""}
        ${order.promoDiscount ? `<div style="display:flex;justify-content:space-between;color:var(--success);"><span>Promo (${escapeHtml(order.promoCode)})</span><span>-${formatINR(order.promoDiscount)}</span></div>` : ""}
        <div style="display:flex;justify-content:space-between;"><span>Shipping</span><span>${order.shipping === 0 ? "FREE" : formatINR(order.shipping)}</span></div>
        <div style="display:flex;justify-content:space-between;"><span>GST (12%)</span><span>${formatINR(order.tax)}</span></div>
        <div style="display:flex;justify-content:space-between;font-weight:800;font-size:1rem;border-top:1px solid var(--border-color);padding-top:6px;"><span>Grand Total</span><span>${formatINR(order.total)}</span></div>
      </div>`;
  }

  function downloadInvoiceFile() {
    if (!state.lastOrder) return;
    const o = state.lastOrder;
    const lines = [
      "AUREVEI SMARTSTORE - DIGITAL INVOICE",
      `Order ID: #${o.id}`,
      `Date: ${new Date(o.date).toLocaleString("en-IN")}`,
      `Customer: ${o.customer.name} (${o.customer.email}, ${o.customer.phone})`,
      `Address: ${o.customer.address}, ${o.customer.city}, ${o.customer.state} - ${o.customer.pin}`,
      `Payment Method: ${o.paymentMethod}`,
      "--------------------------------------------------",
      ...o.items.map((it) => `${it.qty}x ${it.name} [${it.color}/${it.size}] - ${formatINR(it.price * it.qty)}`),
      "--------------------------------------------------",
      `Subtotal: ${formatINR(o.subtotal)}`,
      `Bundle Savings: -${formatINR(o.bundleDiscount)}`,
      `Promo Discount: -${formatINR(o.promoDiscount)}`,
      `Shipping: ${o.shipping === 0 ? "FREE" : formatINR(o.shipping)}`,
      `GST (12%): ${formatINR(o.tax)}`,
      `GRAND TOTAL: ${formatINR(o.total)}`
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AUREVEI-Invoice-${o.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ========================================================================
  // AI Shopping Concierge Chatbot
  // ========================================================================
  function appendChatMessage(sender, htmlContent) {
    const box = $("chatMessages");
    const msg = document.createElement("div");
    msg.className = `chat-msg ${sender}`;
    msg.innerHTML = htmlContent;
    box.appendChild(msg);
    box.scrollTop = box.scrollHeight;
  }

  function renderChatProductCards(items) {
    return items.slice(0, 3).map((p) => {
      const img = (p.colors && p.colors[0] && p.colors[0].image) || window.AUREVEI_FALLBACK_SVG(p.name);
      return `
        <div class="chat-product-card" data-chat-qv="${escapeHtml(p.id)}">
          <img src="${escapeHtml(img)}" alt="${escapeHtml(p.name)}" onerror="this.onerror=null;this.src=window.AUREVEI_FALLBACK_SVG('${escapeHtml(p.name)}');" />
          <div style="flex:1;min-width:0;">
            <strong style="display:block;font-size:0.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(p.name)}</strong>
            <small style="color:var(--accent);font-weight:700;">${formatINR(p.price)} • ★ ${p.rating.toFixed(1)}</small>
          </div>
        </div>`;
    }).join("");
  }

  function handleChatQuery(rawQuery) {
    const query = rawQuery.trim();
    if (!query) return;
    appendChatMessage("user", escapeHtml(query));

    const q = query.toLowerCase();
    let reply = "";

    if (q.includes("2,000") || q.includes("2000") || q.includes("gift") || q.includes("under")) {
      const picks = state.products.filter((p) => p.price <= 2000 && p.stock > 0);
      reply = picks.length
        ? `Here are top-rated gifts under ₹2,000 (click any item to view):${renderChatProductCards(picks)}`
        : `All current gifts under ₹2,000 are sold out, but check out our Accessories category!`;
    } else if (q.includes("men") || q.includes("outfit")) {
      const picks = state.products.filter((p) => p.category === "Men" && p.stock > 0);
      reply = `Our signature Men's Luxury picks right now:${renderChatProductCards(picks)}`;
    } else if (q.includes("women") || q.includes("dress")) {
      const picks = state.products.filter((p) => p.category === "Women" && p.stock > 0);
      reply = `Curated Women's Edit favorites:${renderChatProductCards(picks)}`;
    } else if (q.includes("tech") || q.includes("watch") || q.includes("headphone")) {
      const picks = state.products.filter((p) => p.category === "Smart Tech" && p.stock > 0);
      reply = `Top Smart Tech essentials:${renderChatProductCards(picks)}`;
    } else if (q.includes("track") || q.includes("order")) {
      const latest = state.orders[0];
      reply = latest
        ? `Your latest order <strong>#${escapeHtml(latest.id)}</strong> (${formatINR(latest.total)}) is currently <strong>${escapeHtml(latest.status)}</strong>. Open <em>Account → My Orders</em> for the full timeline.`
        : `No orders found yet. Place an order or sign in with Demo Customer Login to track shipments.`;
    } else if (q.includes("return") || q.includes("refund") || q.includes("policy")) {
      reply = `AUREVEI offers a <strong>30-Day Effortless Return Policy</strong> with free doorstep pickup and instant refund/credit. Plus, use code <code>WELCOME20</code> for 20% off!`;
    } else {
      const matches = state.products.filter((p) =>
        `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)
      );
      const picks = matches.length ? matches : state.products.filter((p) => p.isFeatured);
      reply = `Here are my top recommendations for you:${renderChatProductCards(picks)}`;
    }

    setTimeout(() => appendChatMessage("bot", reply), 220);
  }

  // ========================================================================
  // Seller / Admin Dashboard
  // ========================================================================
  function renderAdminDashboard() {
    const totalRevenue = state.orders.reduce((sum, o) => sum + (o.total || 0), 0);
    const lowStockCount = state.products.filter((p) => p.stock > 0 && p.stock <= 5).length;

    $("kpiRevenue").textContent = formatINR(totalRevenue);
    $("kpiOrders").textContent = state.orders.length;
    $("kpiProducts").textContent = state.products.length;
    $("kpiLowStock").textContent = lowStockCount;

    // Category sales bars
    const categories = ["Men", "Women", "Footwear", "Accessories", "Smart Tech"];
    const catTotals = {};
    categories.forEach((c) => (catTotals[c] = 0));
    state.orders.forEach((o) => {
      o.items.forEach((it) => {
        if (catTotals[it.category] !== undefined) {
          catTotals[it.category] += it.price * it.qty;
        }
      });
    });
    const maxCat = Math.max(1, ...Object.values(catTotals));
    $("categorySalesChart").innerHTML = categories.map((c) => {
      const pct = Math.round((catTotals[c] / maxCat) * 100);
      return `
        <div class="cat-bar-row">
          <span>${c}</span>
          <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%"></div></div>
          <strong style="text-align:right;">${formatINR(catTotals[c])}</strong>
        </div>`;
    }).join("");

    // Inventory Table
    $("adminInventoryTable").innerHTML = state.products.map((p) => `
      <tr>
        <td><strong>${escapeHtml(p.name)}</strong></td>
        <td>${escapeHtml(p.category)}</td>
        <td>${formatINR(p.price)}</td>
        <td>
          <button type="button" class="btn btn-outline btn-sm" data-adm-stock="${escapeHtml(p.id)}" data-delta="-1">−</button>
          <span style="padding:0 8px;font-weight:700;">${p.stock}</span>
          <button type="button" class="btn btn-outline btn-sm" data-adm-stock="${escapeHtml(p.id)}" data-delta="1">+</button>
        </td>
        <td>${p.stock <= 0 ? `<span style="color:var(--danger);font-weight:700;">Out of Stock</span>` : (p.stock <= 5 ? `<span style="color:var(--warning);font-weight:700;">Low Stock</span>` : `<span style="color:var(--success);font-weight:700;">Active</span>`)}</td>
        <td>
          <button type="button" class="link-btn" data-adm-oos="${escapeHtml(p.id)}">${p.stock > 0 ? "Set OOS" : "Restock (10)"}</button>
          &nbsp;|&nbsp;
          <button type="button" class="link-btn" style="color:var(--danger);" data-adm-del="${escapeHtml(p.id)}">Delete</button>
        </td>
      </tr>`).join("");

    // Orders Table
    const statuses = ["Confirmed", "Packed", "Shipped", "Delivered"];
    $("adminOrdersTable").innerHTML = state.orders.map((o) => `
      <tr>
        <td><strong>#${escapeHtml(o.id)}</strong></td>
        <td>${escapeHtml(o.customer.name)}<br/><small style="color:var(--text-muted);">${escapeHtml(o.customer.city)}</small></td>
        <td>${o.items.reduce((s, i) => s + i.qty, 0)} items</td>
        <td><strong>${formatINR(o.total)}</strong></td>
        <td><span class="cat-tag">${escapeHtml(o.status)}</span></td>
        <td>
          <select data-adm-order-status="${escapeHtml(o.id)}">
            ${statuses.map((st) => `<option value="${st}" ${o.status === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </td>
      </tr>`).join("");
  }

  function exportOrdersCSV() {
    const headers = ["OrderID", "Date", "CustomerName", "Email", "City", "PaymentMethod", "ItemsCount", "TotalINR", "Status"];
    const rows = state.orders.map((o) => [
      o.id,
      new Date(o.date).toISOString(),
      `"${(o.customer.name || "").replace(/"/g, '""')}"`,
      o.customer.email,
      `"${(o.customer.city || "").replace(/"/g, '""')}"`,
      `"${o.paymentMethod}"`,
      o.items.reduce((s, i) => s + i.qty, 0),
      o.total,
      o.status
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aurevei-orders-export.csv";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Orders exported to CSV!");
  }

  function resetDemoStore() {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.CART);
    localStorage.removeItem(STORAGE_KEYS.WISHLIST);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.PROMO);
    loadInitialData();
    renderProducts();
    updateCartUI();
    updateWishlistUI();
    renderAdminDashboard();
    showToast("Demo store reset to factory defaults!");
  }

  // ========================================================================
  // Event Listeners
  // ========================================================================
  function bindEvents() {
    $("themeToggleBtn").addEventListener("click", toggleTheme);

    // Category buttons
    document.querySelectorAll(".nav-cat-btn, .cat-pill, .mobile-cat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        setCategoryFilter(btn.dataset.category, false);
        closeAllDrawers();
      });
    });
    document.querySelectorAll("[data-footer-cat]").forEach((link) => {
      link.addEventListener("click", () => setCategoryFilter(link.dataset.footerCat, false));
    });

    $("shopFlashBtn").addEventListener("click", () => {
      setCategoryFilter("All", true);
      $("catalogSection").scrollIntoView({ behavior: "smooth" });
    });
    $("heroSmartTechBtn").addEventListener("click", () => {
      setCategoryFilter("Smart Tech", false);
      $("catalogSection").scrollIntoView({ behavior: "smooth" });
    });
    $("heroOpenChatBtn").addEventListener("click", () => {
      $("chatbotWindow").classList.remove("hidden");
    });

    // Filters
    $("priceRange").addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.filters.maxPrice = val;
      $("priceRangeVal").textContent = formatINR(val);
      renderProducts();
    });
    $("ratingFilter").addEventListener("change", (e) => {
      state.filters.minRating = Number(e.target.value);
      renderProducts();
    });
    $("hideOutOfStock").addEventListener("change", (e) => {
      state.filters.hideOutOfStock = e.target.checked;
      renderProducts();
    });
    $("sortSelect").addEventListener("change", (e) => {
      state.filters.sort = e.target.value;
      renderProducts();
    });
    $("resetFiltersBtn").addEventListener("click", resetFilters);

    // Search
    $("searchInput").addEventListener("focus", renderSearchDropdown);
    $("searchInput").addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      $("clearSearchBtn").classList.toggle("hidden", !e.target.value);
      renderProducts();
      renderSearchDropdown();
    });
    $("searchInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.value.trim()) {
        addRecentSearch(e.target.value.trim());
        $("searchDropdown").classList.add("hidden");
      }
    });
    $("clearSearchBtn").addEventListener("click", () => {
      $("searchInput").value = "";
      state.filters.search = "";
      $("clearSearchBtn").classList.add("hidden");
      renderProducts();
      renderSearchDropdown();
    });
    $("voiceSearchBtn").addEventListener("click", handleVoiceSearch);

    document.addEventListener("click", (e) => {
      if (!$("searchWrapper").contains(e.target)) {
        $("searchDropdown").classList.add("hidden");
      }
    });

    $("searchDropdown").addEventListener("click", (e) => {
      const pick = e.target.closest("[data-search-pick]");
      const recent = e.target.closest("[data-recent]");
      if (e.target.id === "clearRecentSearchesBtn") {
        state.recentSearches = [];
        saveState(STORAGE_KEYS.RECENT_SEARCHES, []);
        renderSearchDropdown();
        return;
      }
      if (recent) {
        const term = recent.dataset.recent;
        $("searchInput").value = term;
        state.filters.search = term;
        $("clearSearchBtn").classList.remove("hidden");
        renderProducts();
        $("searchDropdown").classList.add("hidden");
      } else if (pick) {
        $("searchDropdown").classList.add("hidden");
        openQuickView(pick.dataset.searchPick);
      }
    });

    // Product Grid Delegation
    $("productGrid").addEventListener("click", (e) => {
      const swatch = e.target.closest("[data-card-swatch]");
      if (swatch) {
        state.cardColorIndex[swatch.dataset.cardSwatch] = Number(swatch.dataset.colorIdx);
        renderProducts();
        return;
      }
      const wish = e.target.closest("[data-wish]");
      if (wish) {
        toggleWishlist(wish.dataset.wish);
        return;
      }
      const add = e.target.closest("[data-add]");
      if (add) {
        addToCart(add.dataset.add);
        return;
      }
      const qv = e.target.closest("[data-qv]");
      if (qv) {
        openQuickView(qv.dataset.qv);
      }
    });

    // Quick View Modal Events
    $("closeProductModalBtn").addEventListener("click", () => $("productModal").classList.add("hidden"));
    $("productModal").addEventListener("click", (e) => {
      if (e.target === $("productModal")) $("productModal").classList.add("hidden");
      const thumb = e.target.closest("[data-qv-thumb]");
      if (thumb) {
        $("qvMainImg").src = thumb.dataset.qvThumb;
        document.querySelectorAll(".qv-thumb").forEach((t) => t.classList.toggle("active", t === thumb));
        return;
      }
      const col = e.target.closest("[data-qv-color]");
      if (col) {
        state.quickView.colorIndex = Number(col.dataset.qvColor);
        const p = state.products.find((item) => item.id === state.quickView.productId);
        if (p) renderQuickViewVariants(p);
        return;
      }
      const sz = e.target.closest("[data-qv-size]");
      if (sz) {
        state.quickView.size = sz.dataset.qvSize;
        const p = state.products.find((item) => item.id === state.quickView.productId);
        if (p) renderQuickViewVariants(p);
        return;
      }
      const bundleBtn = e.target.closest("[data-add-bundle]");
      if (bundleBtn) {
        const [a, b] = bundleBtn.dataset.addBundle.split("|");
        $("productModal").classList.add("hidden");
        addBundleToCart(a, b);
      }
    });

    $("toggleSizeAdvisorBtn").addEventListener("click", () => {
      $("sizeAdvisorPanel").classList.toggle("hidden");
    });
    $("calcSizeBtn").addEventListener("click", calculateRecommendedSize);
    $("qvQtyMinus").addEventListener("click", () => {
      state.quickView.qty = Math.max(1, state.quickView.qty - 1);
      $("qvQtyVal").textContent = state.quickView.qty;
    });
    $("qvQtyPlus").addEventListener("click", () => {
      state.quickView.qty = Math.min(10, state.quickView.qty + 1);
      $("qvQtyVal").textContent = state.quickView.qty;
    });
    $("qvAddToCartBtn").addEventListener("click", () => {
      addToCart(state.quickView.productId, state.quickView);
      $("productModal").classList.add("hidden");
      openCartDrawer();
    });
    $("qvBuyNowBtn").addEventListener("click", () => {
      addToCart(state.quickView.productId, state.quickView);
      $("productModal").classList.add("hidden");
      openCheckout();
    });
    $("qvWishlistBtn").addEventListener("click", () => {
      toggleWishlist(state.quickView.productId);
    });

    // Drawers
    $("cartBtn").addEventListener("click", openCartDrawer);
    $("mobileBarCartBtn").addEventListener("click", openCartDrawer);
    $("closeCartBtn").addEventListener("click", closeAllDrawers);
    $("wishlistBtn").addEventListener("click", openWishlistDrawer);
    $("closeWishlistBtn").addEventListener("click", closeAllDrawers);
    $("mobileMenuBtn").addEventListener("click", openMobileDrawer);
    $("closeMobileDrawerBtn").addEventListener("click", closeAllDrawers);
    $("sideDrawerOverlay").addEventListener("click", closeAllDrawers);
    $("mobileDrawerOverlay").addEventListener("click", closeAllDrawers);

    // Cart Drawer Events
    $("cartItemsList").addEventListener("click", (e) => {
      const dec = e.target.closest("[data-cart-dec]");
      const inc = e.target.closest("[data-cart-inc]");
      const rem = e.target.closest("[data-cart-rem]");
      if (dec) {
        const idx = Number(dec.dataset.cartDec);
        if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1;
        else state.cart.splice(idx, 1);
      } else if (inc) {
        const idx = Number(inc.dataset.cartInc);
        const prod = state.products.find((p) => p.id === state.cart[idx].id);
        const max = prod ? prod.stock : 10;
        if (state.cart[idx].qty < max) state.cart[idx].qty += 1;
        else showToast("Maximum available stock reached");
      } else if (rem) {
        state.cart.splice(Number(rem.dataset.cartRem), 1);
      } else {
        return;
      }
      saveState(STORAGE_KEYS.CART, state.cart);
      updateCartUI();
    });

    $("cartBundleSection").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cart-bundle-add]");
      if (btn) {
        addToCart(btn.dataset.cartBundleAdd, { isBundle: true });
      }
    });

    $("applyPromoBtn").addEventListener("click", applyPromoCode);
    $("checkoutBtn").addEventListener("click", openCheckout);

    // Wishlist Drawer Events
    $("wishlistItemsList").addEventListener("click", (e) => {
      const move = e.target.closest("[data-move-cart]");
      const rem = e.target.closest("[data-wish-rem]");
      if (move) {
        const id = move.dataset.moveCart;
        addToCart(id);
        state.wishlist = state.wishlist.filter((w) => w !== id);
        saveState(STORAGE_KEYS.WISHLIST, state.wishlist);
        updateWishlistUI();
        renderProducts();
      } else if (rem) {
        toggleWishlist(rem.dataset.wishRem);
      }
    });

    // Account Modal Events
    const openAccountModal = () => {
      closeAllDrawers();
      updateAccountUI();
      $("accountModal").classList.remove("hidden");
    };
    $("accountBtn").addEventListener("click", openAccountModal);
    $("mobileOrdersBtn").addEventListener("click", openAccountModal);
    $("footerAccountBtn").addEventListener("click", () => {
      demoCustomerLogin();
      openAccountModal();
    });
    $("closeAccountModalBtn").addEventListener("click", () => $("accountModal").classList.add("hidden"));
    $("demoLoginBtn").addEventListener("click", demoCustomerLogin);

    $("tabSignIn").addEventListener("click", () => {
      $("tabSignIn").classList.add("active");
      $("tabRegister").classList.remove("active");
      $("signInForm").classList.remove("hidden");
      $("registerForm").classList.add("hidden");
    });
    $("tabRegister").addEventListener("click", () => {
      $("tabRegister").classList.add("active");
      $("tabSignIn").classList.remove("active");
      $("registerForm").classList.remove("hidden");
      $("signInForm").classList.add("hidden");
    });

    $("signInForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("loginEmail").value.trim();
      const users = safeParse(STORAGE_KEYS.USERS_DB, []);
      const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      state.user = found || { name: email.split("@")[0], email, address: {} };
      saveState(STORAGE_KEYS.USER, state.user);
      updateAccountUI();
      showToast(`Welcome back, ${state.user.name}!`);
    });

    $("registerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("regName").value.trim();
      const email = $("regEmail").value.trim();
      const newUser = { name, email, address: {} };
      const users = safeParse(STORAGE_KEYS.USERS_DB, []);
      users.push(newUser);
      saveState(STORAGE_KEYS.USERS_DB, users);
      state.user = newUser;
      saveState(STORAGE_KEYS.USER, state.user);
      updateAccountUI();
      showToast("Account created & signed in!");
    });

    $("logoutBtn").addEventListener("click", () => {
      state.user = null;
      saveState(STORAGE_KEYS.USER, null);
      updateAccountUI();
      showToast("Signed out");
    });

    $("tabMyOrders").addEventListener("click", () => {
      $("tabMyOrders").classList.add("active");
      $("tabSavedAddress").classList.remove("active");
      $("myOrdersPanel").classList.remove("hidden");
      $("savedAddressForm").classList.add("hidden");
    });
    $("tabSavedAddress").addEventListener("click", () => {
      $("tabSavedAddress").classList.add("active");
      $("tabMyOrders").classList.remove("active");
      $("savedAddressForm").classList.remove("hidden");
      $("myOrdersPanel").classList.add("hidden");
    });

    $("savedAddressForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!state.user) return;
      state.user.address = {
        phone: $("addrPhone").value.trim(),
        pin: $("addrPin").value.trim(),
        street: $("addrStreet").value.trim(),
        city: $("addrCity").value.trim(),
        state: $("addrState").value.trim()
      };
      saveState(STORAGE_KEYS.USER, state.user);
      showToast("Delivery address saved!");
    });

    // Checkout Modal Events
    $("closeCheckoutModalBtn").addEventListener("click", () => $("checkoutModal").classList.add("hidden"));
    $("checkoutStep1").addEventListener("submit", (e) => {
      e.preventDefault();
      state.checkoutShipping = {
        name: $("coName").value.trim(),
        email: $("coEmail").value.trim(),
        phone: $("coPhone").value.trim(),
        pin: $("coPin").value.trim(),
        address: $("coAddress").value.trim(),
        city: $("coCity").value.trim(),
        state: $("coState").value.trim()
      };
      setCheckoutStep(2);
    });
    $("backToStep1Btn").addEventListener("click", () => setCheckoutStep(1));

    document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", (e) => {
        document.querySelectorAll(".payment-card").forEach((c) => c.classList.remove("active"));
        e.target.closest(".payment-card").classList.add("active");
        const val = e.target.value;
        $("upiBox").classList.toggle("hidden", val !== "UPI / Instant QR");
        $("cardBox").classList.toggle("hidden", val !== "Credit / Debit Card");
        $("codBox").classList.toggle("hidden", val !== "Cash on Delivery");
      });
    });

    $("cardNumber").addEventListener("input", (e) => {
      const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
      e.target.value = digits.replace(/(.{4})/g, "$1 ").trim();
    });
    $("cardExpiry").addEventListener("input", (e) => {
      const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
      e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });

    $("checkoutStep2").addEventListener("submit", (e) => {
      e.preventDefault();
      const method = document.querySelector('input[name="paymentMethod"]:checked').value;
      placeOrder(method);
    });

    $("printInvoiceBtn").addEventListener("click", () => window.print());
    $("downloadInvoiceBtn").addEventListener("click", downloadInvoiceFile);
    $("continueShoppingBtn").addEventListener("click", () => $("checkoutModal").classList.add("hidden"));

    // Admin PIN & Dashboard Events
    const openPinModal = () => {
      closeAllDrawers();
      $("adminPinInput").value = "";
      $("adminPinModal").classList.remove("hidden");
      $("adminPinInput").focus();
    };
    $("adminBtn").addEventListener("click", openPinModal);
    $("mobileAdminBtn").addEventListener("click", openPinModal);
    $("footerAdminBtn").addEventListener("click", openPinModal);
    $("closeAdminPinBtn").addEventListener("click", () => $("adminPinModal").classList.add("hidden"));

    $("adminPinForm").addEventListener("submit", (e) => {
      e.preventDefault();
      if ($("adminPinInput").value.trim() === ADMIN_PIN) {
        $("adminPinModal").classList.add("hidden");
        renderAdminDashboard();
        $("adminModal").classList.remove("hidden");
      } else {
        showToast("Incorrect PIN. Hint: admin123");
      }
    });

    $("closeAdminModalBtn").addEventListener("click", () => $("adminModal").classList.add("hidden"));
    $("adminTabInventory").addEventListener("click", () => {
      $("adminTabInventory").classList.add("active");
      $("adminTabOrders").classList.remove("active");
      $("adminInventoryPanel").classList.remove("hidden");
      $("adminOrdersPanel").classList.add("hidden");
    });
    $("adminTabOrders").addEventListener("click", () => {
      $("adminTabOrders").classList.add("active");
      $("adminTabInventory").classList.remove("active");
      $("adminOrdersPanel").classList.remove("hidden");
      $("adminInventoryPanel").classList.add("hidden");
    });

    $("addProductForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("npName").value.trim();
      const category = $("npCategory").value;
      const price = Number($("npPrice").value);
      const originalPrice = Number($("npOrigPrice").value) || price;
      const stock = Number($("npStock").value);
      const sizes = $("npSizes").value.split(",").map((s) => s.trim()).filter(Boolean);
      const img = $("npImage").value.trim() || window.AUREVEI_FALLBACK_SVG(name);
      const description = $("npDesc").value.trim();

      const newProd = {
        id: "prod-" + Date.now(),
        name,
        category,
        price,
        originalPrice,
        rating: 4.8,
        reviewsCount: 1,
        stock,
        isFeatured: true,
        isFlashDeal: false,
        createdAt: Math.floor(Date.now() / 1000),
        sizes: sizes.length ? sizes : ["One Size"],
        bundleWithId: "prod-7",
        description,
        colors: [{ name: "Signature", hex: "#4f46e5", image: img }],
        gallery: [img],
        reviews: [{ author: "AUREVEI Verified", rating: 5, comment: "Newly launched flagship edition." }]
      };

      state.products.unshift(newProd);
      saveState(STORAGE_KEYS.PRODUCTS, state.products);
      e.target.reset();
      renderProducts();
      renderAdminDashboard();
      showToast(`Published "${name}" to live storefront!`);
    });

    $("adminInventoryTable").addEventListener("click", (e) => {
      const stockBtn = e.target.closest("[data-adm-stock]");
      const oosBtn = e.target.closest("[data-adm-oos]");
      const delBtn = e.target.closest("[data-adm-del]");

      if (stockBtn) {
        const p = state.products.find((item) => item.id === stockBtn.dataset.admStock);
        if (p) {
          p.stock = Math.max(0, p.stock + Number(stockBtn.dataset.delta));
        }
      } else if (oosBtn) {
        const p = state.products.find((item) => item.id === oosBtn.dataset.admOos);
        if (p) {
          p.stock = p.stock > 0 ? 0 : 10;
        }
      } else if (delBtn) {
        state.products = state.products.filter((item) => item.id !== delBtn.dataset.admDel);
      } else {
        return;
      }

      saveState(STORAGE_KEYS.PRODUCTS, state.products);
      renderProducts();
      renderAdminDashboard();
    });

    $("adminOrdersTable").addEventListener("change", (e) => {
      const sel = e.target.closest("[data-adm-order-status]");
      if (!sel) return;
      const order = state.orders.find((o) => o.id === sel.dataset.admOrderStatus);
      if (order) {
        order.status = sel.value;
        saveState(STORAGE_KEYS.ORDERS, state.orders);
        if (state.user) renderMyOrders();
        showToast(`Order #${order.id} updated to ${order.status}`);
      }
    });

    $("exportCsvBtn").addEventListener("click", exportOrdersCSV);
    $("resetDemoBtn").addEventListener("click", resetDemoStore);

    // Chatbot Events
    $("chatbotToggle").addEventListener("click", () => {
      $("chatbotWindow").classList.toggle("hidden");
    });
    $("closeChatbotBtn").addEventListener("click", () => {
      $("chatbotWindow").classList.add("hidden");
    });
    $("chatQuickPrompts").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-prompt]");
      if (btn) handleChatQuery(btn.dataset.prompt);
    });
    $("chatForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const val = $("chatInput").value;
      $("chatInput").value = "";
      handleChatQuery(val);
    });
    $("chatMessages").addEventListener("click", (e) => {
      const card = e.target.closest("[data-chat-qv]");
      if (card) {
        openQuickView(card.dataset.chatQv);
      }
    });
  }

  // ========================================================================
  // Boot
  // ========================================================================
  document.addEventListener("DOMContentLoaded", () => {
    loadInitialData();
    bindEvents();
    renderProducts();
    updateCartUI();
    updateWishlistUI();
    updateAccountUI();
    startFlashCountdown();

    appendChatMessage(
      "bot",
      "Hi! I'm the <strong>AUREVEI AI Concierge</strong>. Ask me for gift ideas under ₹2,000, outfit picks, order tracking, or return policies!"
    );
  });
})();
