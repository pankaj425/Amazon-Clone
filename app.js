/* ============================================
   Amazon Clone - App
   Vanilla JS: products, cart, search, filters,
   quick view, modals, slider, persistence.
   ============================================ */

(() => {
  'use strict';

  // ---------- Utilities ----------
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  });
  const fmtPrice = (n) => inrFormatter.format(Number(n));
  const FREE_DELIVERY_MIN = 3000;
  const STORAGE = {
    cart: 'amz_cart_v2',
    wishlist: 'amz_wishlist_v2',
    user: 'amz_user',
    location: 'amz_location',
    recent: 'amz_recent_v2',
    compare: 'amz_compare_v2',
    searches: 'amz_searches_v2'
  };
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  const uid = () => Math.random().toString(36).slice(2, 9);

  const debounce = (fn, ms = 250) => {
    let t;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), ms);
    };
  };

  const starsHTML = (rating) => {
    const full = Math.floor(rating);
    const half = rating - full >= 0.5;
    let out = '';
    for (let i = 0; i < 5; i++) {
      if (i < full) out += '<i class="fa-solid fa-star"></i>';
      else if (i === full && half) out += '<i class="fa-solid fa-star-half-stroke"></i>';
      else out += '<i class="fa-regular fa-star"></i>';
    }
    return out;
  };

  const escapeHTML = (str) =>
    String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

  // ---------- Product Data ----------
  const PRODUCTS = [
    {
      id: 'p1',
      name: 'Wireless Noise Cancelling Headphones, Over-Ear Bluetooth 5.3',
      brand: 'SoundMax',
      category: 'electronics',
      price: 4999,
      mrp: 8999,
      rating: 4.5,
      reviews: 2841,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 40,
      prime: true,
      stock: 'In stock',
      about: [
        'Active noise cancellation blocks out distractions for immersive listening.',
        'Up to 30 hours of playtime on a single charge with quick charge support.',
        'Comfortable over-ear cushions and adjustable headband for all-day wear.',
        'Built-in mic for clear calls and voice assistant support.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p2',
      name: 'Smart Fitness Watch with Heart Rate & Sleep Monitor',
      brand: 'FitPulse',
      category: 'electronics',
      price: 2799,
      mrp: 5999,
      rating: 4.2,
      reviews: 1923,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 44,
      prime: true,
      stock: 'In stock',
      about: [
        'Track heart rate, steps, calories, and sleep with precision sensors.',
        '1.69" bright display with customizable watch faces.',
        'Water resistant up to 5 ATM — perfect for workouts and swims.',
        '7-day battery life on typical use.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p3',
      name: 'Portable Bluetooth Speaker, Waterproof, 12H Playtime',
      brand: 'BoomBox',
      category: 'electronics',
      price: 1999,
      mrp: 3999,
      rating: 4.6,
      reviews: 3560,
      image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 40,
      prime: true,
      stock: 'In stock',
      about: [
        'Rich bass and crisp sound in a compact, travel-ready design.',
        'IPX7 waterproof — take it to the pool, beach, or shower.',
        '12 hours of continuous playtime with USB-C fast charging.',
        'Pair two speakers together for stereo sound.'
      ],
      delivery: 'FREE delivery by Mon'
    },
    {
      id: 'p4',
      name: 'Ergonomic Wireless Mouse, Silent Clicks, 2.4G + Bluetooth',
      brand: 'ClickPro',
      category: 'electronics',
      price: 999,
      mrp: 1999,
      rating: 4.3,
      reviews: 987,
      image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'Ergonomic shape reduces wrist strain during long work sessions.',
        'Silent click buttons keep your workspace quiet.',
        'Connect via 2.4G USB receiver or Bluetooth to up to 3 devices.',
        'Adjustable DPI (800/1200/1600) for precise control.'
      ],
      delivery: 'FREE delivery by Wed'
    },
    {
      id: 'p5',
      name: 'Premium Cotton Crew Neck T-Shirt, Pack of 2',
      brand: 'UrbanWear',
      category: 'fashion',
      price: 499,
      mrp: 999,
      rating: 4.1,
      reviews: 1542,
      image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 43,
      prime: true,
      stock: 'In stock',
      about: [
        '100% breathable cotton for everyday comfort.',
        'Classic crew neck with a clean, versatile fit.',
        'Pre-shrunk fabric that holds its shape wash after wash.',
        'Pack of 2 — great value for your wardrobe basics.'
      ],
      delivery: 'FREE delivery by Tue'
    },
    {
      id: 'p6',
      name: 'Classic Leather Sneakers, Comfortable Everyday Shoes',
      brand: 'StrideCo',
      category: 'fashion',
      price: 2499,
      mrp: 4999,
      rating: 4.4,
      reviews: 2108,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 39,
      prime: true,
      stock: 'In stock',
      about: [
        'Premium synthetic leather upper with a timeless silhouette.',
        'Cushioned insole and grippy rubber outsole for all-day comfort.',
        'Pairs easily with jeans, chinos, or casual wear.',
        'Easy to clean and built to last.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p7',
      name: 'Minimalist Analog Wrist Watch with Leather Strap',
      brand: 'TimeCraft',
      category: 'fashion',
      price: 5999,
      mrp: 12999,
      rating: 4.7,
      reviews: 864,
      image: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'Slim minimalist dial with a refined, modern look.',
        'Genuine leather strap that softens with wear.',
        'Stainless steel case with water resistance up to 3 ATM.',
        'A perfect gift for any occasion.'
      ],
      delivery: 'FREE delivery by Thu'
    },
    {
      id: 'p8',
      name: 'Travel Backpack, 28L, Water Resistant with Laptop Compartment',
      brand: 'Northway',
      category: 'fashion',
      price: 1499,
      mrp: 2999,
      rating: 4.5,
      reviews: 3210,
      image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'Dedicated padded compartment fits laptops up to 15.6 inches.',
        'Water-resistant fabric keeps your gear safe in light rain.',
        'Multiple organizer pockets for chargers, bottles, and essentials.',
        'Breathable back panel and padded straps for comfortable carry.'
      ],
      delivery: 'FREE delivery by Mon'
    },
    {
      id: 'p9',
      name: 'Aroma Diffuser & Essential Oil Humidifier, 300ml',
      brand: 'CalmHome',
      category: 'home',
      price: 1299,
      mrp: 2499,
      rating: 4.3,
      reviews: 1780,
      image: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 38,
      prime: true,
      stock: 'In stock',
      about: [
        'Ultrasonic mist quietly humidifies and fills your room with fragrance.',
        '300ml tank runs up to 8 hours with auto shut-off protection.',
        '7 ambient LED light colors to match your mood.',
        'Perfect for bedroom, office, or yoga space.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p10',
      name: 'Non-Stick Cookware Set, 5 Pieces, Induction Friendly',
      brand: 'KitchenPro',
      category: 'home',
      price: 3499,
      mrp: 6999,
      rating: 4.4,
      reviews: 2455,
      image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 41,
      prime: true,
      stock: 'In stock',
      about: [
        'Durable non-stick coating for easy cooking and cleanup.',
        'Even heat distribution for consistent results every time.',
        'Works on gas, electric, and induction cooktops.',
        'Includes frying pan, saucepan, kadai, and lids.'
      ],
      delivery: 'FREE delivery by Wed'
    },
    {
      id: 'p11',
      name: 'Ceramic Coffee Mug Set, 350ml, Set of 4',
      brand: 'MugLife',
      category: 'home',
      price: 899,
      mrp: 1499,
      rating: 4.6,
      reviews: 1320,
      image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'Premium ceramic with a smooth glazed finish.',
        'Comfortable handle and 350ml capacity for your favorite brew.',
        'Microwave and dishwasher safe for everyday convenience.',
        'Comes in a set of 4 assorted colors.'
      ],
      delivery: 'FREE delivery by Tue'
    },
    {
      id: 'p12',
      name: 'Modern Table Lamp with Fabric Shade, Warm Light',
      brand: 'GlowNest',
      category: 'home',
      price: 1699,
      mrp: 2999,
      rating: 4.2,
      reviews: 760,
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'Only 8 left in stock',
      about: [
        'Soft warm light creates a cozy atmosphere for any room.',
        'Minimal fabric shade with a sturdy wooden base.',
        'E27 bulb compatible (bulb not included).',
        'Perfect for bedside tables, desks, or living rooms.'
      ],
      delivery: 'FREE delivery by Thu'
    },
    {
      id: 'p13',
      name: 'Hydrating Face Serum with Vitamin C, 30ml',
      brand: 'GlowLab',
      category: 'beauty',
      price: 599,
      mrp: 1199,
      rating: 4.5,
      reviews: 4021,
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 40,
      prime: true,
      stock: 'In stock',
      about: [
        'Brightens skin and evens tone with stabilized Vitamin C.',
        'Lightweight, fast-absorbing formula suitable for all skin types.',
        'Hydrates deeply with hyaluronic acid and botanical extracts.',
        'Dermatologically tested and cruelty-free.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p14',
      name: 'Gentle Daily Face Cleanser, 150ml',
      brand: 'PureSkin',
      category: 'beauty',
      price: 399,
      mrp: 699,
      rating: 4.1,
      reviews: 1890,
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'Removes dirt and excess oil without stripping moisture.',
        'Soap-free, pH-balanced formula gentle enough for daily use.',
        'Enriched with aloe vera and green tea extracts.',
        'Leaves skin feeling fresh, soft, and clean.'
      ],
      delivery: 'FREE delivery by Tue'
    },
    {
      id: 'p15',
      name: 'Bestselling Self-Help Paperback: Atomic Habits (Illustrated)',
      brand: 'Penguin Books',
      category: 'books',
      price: 399,
      mrp: 699,
      rating: 4.8,
      reviews: 12540,
      image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 38,
      prime: true,
      stock: 'In stock',
      about: [
        'A practical guide to building good habits and breaking bad ones.',
        'Packed with proven strategies backed by science.',
        'Easy-to-read chapters with actionable takeaways.',
        'A must-read for personal growth and productivity.'
      ],
      delivery: 'FREE delivery by Tomorrow'
    },
    {
      id: 'p16',
      name: 'The Art of Thinking Clearly — Decision Making Guide',
      brand: 'HarperCollins',
      category: 'books',
      price: 349,
      mrp: 599,
      rating: 4.4,
      reviews: 5340,
      image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        '99 short chapters on cognitive biases and better thinking.',
        'Clear, engaging writing with real-world examples.',
        'Helps you avoid common thinking errors in daily life.',
        'A great addition to any personal library.'
      ],
      delivery: 'FREE delivery by Mon'
    },
    {
      id: 'p17',
      name: 'Building Blocks Set, 500 Pieces, Creative STEM Toy',
      brand: 'PlayWise',
      category: 'toys',
      price: 1499,
      mrp: 2499,
      rating: 4.7,
      reviews: 2890,
      image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?auto=format&fit=crop&w=800&q=80',
      deal: true,
      dealPct: 38,
      prime: true,
      stock: 'In stock',
      about: [
        '500 colorful pieces to spark creativity and imagination.',
        'Supports STEM learning, fine motor skills, and problem solving.',
        'Compatible with major brick brands.',
        'Safe, non-toxic materials for ages 6+.'
      ],
      delivery: 'FREE delivery by Tue'
    },
    {
      id: 'p18',
      name: 'Remote Control Racing Car, Rechargeable, High Speed',
      brand: 'TurboToy',
      category: 'toys',
      price: 1899,
      mrp: 2999,
      rating: 4.3,
      reviews: 1675,
      image: 'https://images.unsplash.com/photo-1594787318286-3d835c1d207f?auto=format&fit=crop&w=800&q=80',
      deal: false,
      dealPct: 0,
      prime: true,
      stock: 'In stock',
      about: [
        'High-speed RC car with responsive 2.4GHz remote control.',
        'Rechargeable battery provides up to 40 minutes of play.',
        'Durable build handles indoor and outdoor surfaces.',
        'A fun gift for kids and RC enthusiasts.'
      ],
      delivery: 'FREE delivery by Wed'
    }
  ];

  const DEALS = PRODUCTS.filter(p => p.deal).slice(0, 8);
  // ---------- State ----------
  const state = {
    search: '',
    category: 'all',
    rating: 0,
    price: 'all',
    dealOnly: false,
    primeOnly: false,
    brands: [],
    discount: 0,
    sort: 'featured',
    cart: loadJSON(STORAGE.cart, []),
    wishlist: loadJSON(STORAGE.wishlist, []),
    user: loadJSON(STORAGE.user, null),
    location: loadJSON(STORAGE.location, 'Kushinagar 274403'),
    recentlyViewed: loadJSON(STORAGE.recent, []),
    compare: loadJSON(STORAGE.compare, []),
    recentSearches: loadJSON(STORAGE.searches, []),
    lastFocused: null,
  };

  function loadJSON(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (_) {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* ignore */ }
  }

  // ---------- DOM refs ----------
  const productGrid = $('#productGrid');
  const dealsTrack = $('#dealsTrack');
  const resultsCount = $('#resultsCount');
  const activeFiltersEl = $('#activeFilters');
  const noResults = $('#noResults');
  const cartCountEl = $('#cartCount');
  const cartItemsEl = $('#cartItems');
  const cartSubtotalEl = $('#cartSubtotal');
  const cartShippingNote = $('#cartShippingNote');
  const wishlistCountEl = $('#wishlistCount');
  const wishlistItemsEl = $('#wishlistItems');
  const recentTrack = $('#recentTrack');
  const recentSection = $('#recentlyViewedSection');
  const compareBar = $('#compareBar');
  const compareItemsEl = $('#compareItems');
  const compareCountEl = $('#compareCount');

  // ---------- Toast ----------
  function showToast(message, type = 'info', icon = 'fa-circle-check') {
    const container = $('#toastContainer');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<i class="fa-solid ${icon}"></i><span>${escapeHTML(message)}</span>`;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3000);
  }

  // ---------- Cart ----------
  function cartQtyTotal() {
    return state.cart.reduce((sum, item) => sum + item.qty, 0);
  }
  function cartSubtotal() {
    return state.cart.reduce((sum, item) => sum + item.qty * item.price, 0);
  }
  function saveCart() {
    saveJSON(STORAGE.cart, state.cart);
  }
  function updateCartBadge() {
    cartCountEl.textContent = cartQtyTotal();
  }

  function addToCart(productId, qty = 1) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;
    const existing = state.cart.find(i => i.id === productId);
    if (existing) {
      existing.qty += qty;
    } else {
      state.cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: qty
      });
    }
    saveCart();
    updateCartBadge();
    renderCart();
    showToast(`${product.name.slice(0, 42)}${product.name.length > 42 ? '...' : ''} added to cart.`, 'success', 'fa-cart-plus');
  }

  function setCartQty(productId, newQty) {
    const item = state.cart.find(i => i.id === productId);
    if (!item) return;
    item.qty = Math.max(0, newQty);
    if (item.qty === 0) {
      state.cart = state.cart.filter(i => i.id !== productId);
    }
    saveCart();
    updateCartBadge();
    renderCart();
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter(i => i.id !== productId);
    saveCart();
    updateCartBadge();
    renderCart();
  }

  function renderCart() {
    if (state.cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon"><i class="fa-solid fa-cart-shopping"></i></div>
          <h4>Your cart is empty</h4>
          <p>Looks like you haven't added anything yet. Explore our picks and find something you'll love.</p>
        </div>`;
      cartSubtotalEl.textContent = fmtPrice(0);
      cartShippingNote.textContent = 'Add items to see shipping details.';
      return;
    }

    cartItemsEl.innerHTML = state.cart.map(item => `
      <div class="cart-item">
        <img class="cart-item-img" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">
        <div class="cart-item-info">
          <p class="cart-item-name" title="${escapeHTML(item.name)}">${escapeHTML(item.name)}</p>
          <p class="cart-item-price">${fmtPrice(item.price)}</p>
          <p class="cart-item-stock">In stock</p>
          <div class="cart-item-controls">
            <div class="qty-control" aria-label="Quantity controls">
              <button class="qty-btn" data-qty-dec="${item.id}" aria-label="Decrease quantity"><i class="fa-solid fa-minus"></i></button>
              <span class="qty-value">${item.qty}</span>
              <button class="qty-btn" data-qty-inc="${item.id}" aria-label="Increase quantity"><i class="fa-solid fa-plus"></i></button>
            </div>
            <button class="cart-remove" data-remove="${item.id}">Delete</button>
          </div>
        </div>
      </div>
    `).join('');

    const sub = cartSubtotal();
    cartSubtotalEl.textContent = fmtPrice(sub);
    if (sub >= FREE_DELIVERY_MIN) {
      cartShippingNote.textContent = 'Your order qualifies for FREE delivery.';
      cartShippingNote.style.color = '#007600';
    } else {
      const remaining = FREE_DELIVERY_MIN - sub;
      cartShippingNote.textContent = `Add ${fmtPrice(remaining)} more for FREE delivery.`;
      cartShippingNote.style.color = '#565959';
    }
  }
  // ---------- Wishlist ----------
  function updateWishlistBadge() {
    wishlistCountEl.textContent = state.wishlist.length;
  }

  function syncWishButtons() {
    $$('.wishlist-btn[data-wish]').forEach(btn => {
      const id = btn.getAttribute('data-wish');
      const active = state.wishlist.includes(id);
      btn.classList.toggle('active', active);
      btn.innerHTML = `<i class="${active ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`;
      btn.setAttribute('aria-label', active ? 'Remove from wishlist' : 'Add to wishlist');
    });
  }

  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx === -1) {
      state.wishlist.push(productId);
      showToast('Saved to your wishlist.', 'success', 'fa-heart');
    } else {
      state.wishlist.splice(idx, 1);
      showToast('Removed from wishlist.', 'info', 'fa-heart-crack');
    }
    saveJSON(STORAGE.wishlist, state.wishlist);
    updateWishlistBadge();
    syncWishButtons();
    renderWishlist();
  }

  function renderWishlist() {
    if (!wishlistItemsEl) return;
    if (state.wishlist.length === 0) {
      wishlistItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon"><i class="fa-regular fa-heart"></i></div>
          <h4>Your wishlist is empty</h4>
          <p>Tap the heart on any product to save it here for later.</p>
        </div>`;
      return;
    }
    wishlistItemsEl.innerHTML = state.wishlist.map(id => {
      const p = PRODUCTS.find(x => x.id === id);
      if (!p) return '';
      return `
        <div class="cart-item">
          <img class="cart-item-img" src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
          <div class="cart-item-info">
            <p class="cart-item-name" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</p>
            <p class="cart-item-price">${fmtPrice(p.price)}</p>
            <p class="cart-item-stock">${escapeHTML(p.stock)}</p>
            <div class="cart-item-controls">
              <button class="btn-add-cart" data-wish-add="${p.id}">Add to cart</button>
              <button class="cart-remove" data-wish-remove="${p.id}">Remove</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function openWishlistDrawer() {
    closeSideMenu();
    rememberFocus();
    const d = $('#wishlistDrawer');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderWishlist();
  }
  function closeWishlistDrawer() {
    const d = $('#wishlistDrawer');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    if (!overlayActive()) document.body.style.overflow = '';
    restoreFocus();
  }

  // ---------- Filtering / Sorting ----------
  function getFilteredProducts() {
    let list = PRODUCTS.slice();
    const q = state.search.trim().toLowerCase();

    if (q) {
      list = list.filter(p => {
        const hay = `${p.name} ${p.brand} ${p.category}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (state.category !== 'all') {
      list = list.filter(p => p.category === state.category);
    }
    if (state.rating > 0) {
      list = list.filter(p => p.rating >= state.rating);
    }
    if (state.price !== 'all') {
      list = list.filter(p => {
        if (state.price === 'under1000') return p.price < 1000;
        if (state.price === '1000-3000') return p.price >= 1000 && p.price <= 3000;
        if (state.price === '3000-10000') return p.price > 3000 && p.price <= 10000;
        if (state.price === '10000plus') return p.price > 10000;
        return true;
      });
    }
    if (state.dealOnly) list = list.filter(p => p.deal);
    if (state.primeOnly) list = list.filter(p => p.prime);
    if (state.brands.length > 0) {
      list = list.filter(p => state.brands.includes(p.brand));
    }
    if (state.discount > 0) {
      list = list.filter(p => p.mrp > p.price && Math.round((1 - p.price / p.mrp) * 100) >= state.discount);
    }

    switch (state.sort) {
      case 'price-low': list.sort((a, b) => a.price - b.price); break;
      case 'price-high': list.sort((a, b) => b.price - a.price); break;
      case 'rating': list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews); break;
      case 'newest': list.sort((a, b) => b.id.localeCompare(a.id)); break;
      default: // featured: deals first, then rating
        list.sort((a, b) => (b.deal === a.deal ? 0 : b.deal ? 1 : -1) || b.rating - a.rating);
    }
    return list;
  }

  function renderProducts() {
    const list = getFilteredProducts();
    resultsCount.textContent = `${list.length} ${list.length === 1 ? 'result' : 'results'}`;

    if (list.length === 0) {
      productGrid.innerHTML = '';
      noResults.classList.add('show');
      renderActiveFilters();
      return;
    }

    noResults.classList.remove('show');
    productGrid.innerHTML = list.map(p => productCardHTML(p)).join('');
    renderActiveFilters();
  }

  function productCardHTML(p) {
    const wished = state.wishlist.includes(p.id);
    const comparing = state.compare.includes(p.id);
    const badge = p.deal
      ? `<span class="product-badge">Limited time deal</span>`
      : (p.rating >= 4.7 ? `<span class="product-badge best">Best seller</span>` : '');
    const discount = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;

    return `
      <article class="product-card" data-product-id="${p.id}">
        <div class="product-media" data-quick-view="${p.id}" role="button" tabindex="0">
          ${badge}
          <button class="wishlist-btn ${wished ? 'active' : ''}" data-wish="${p.id}" aria-label="${wished ? 'Remove from wishlist' : 'Add to wishlist'}">
            <i class="${wished ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
          </button>
          <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
        </div>
        <div class="product-body">
          <p class="product-brand">${escapeHTML(p.brand)}</p>
          <h3 class="product-name" data-quick-view="${p.id}" title="${escapeHTML(p.name)}">${escapeHTML(p.name)}</h3>
          <div class="product-rating">
            <span class="stars-display" role="img" aria-label="Rated ${p.rating} out of 5">${starsHTML(p.rating)}</span>
            <span class="rating-count">${p.reviews.toLocaleString()}</span>
          </div>
          <div class="product-price-row">
            <span class="product-price">${fmtPrice(p.price)}</span>
            ${p.mrp > p.price ? `<span class="product-mrp">M.R.P.: <s>${fmtPrice(p.mrp)}</s></span>` : ''}
            ${discount > 0 ? `<span class="product-discount">(${discount}% off)</span>` : ''}
          </div>
          <div class="product-meta">
            ${p.prime ? `<span class="meta-prime"><span class="prime-badge-inline">prime</span> FREE Delivery</span>` : ''}
            <span class="meta-delivery">${escapeHTML(p.delivery)}</span>
            <span class="meta-stock ${p.stock.toLowerCase().includes('only') ? 'low' : ''}">${escapeHTML(p.stock)}</span>
          </div>
          <div class="product-actions">
            <button class="btn-add-cart" data-add-cart="${p.id}">Add to cart</button>
            <button class="btn-quick-view" data-quick-view="${p.id}" aria-label="Quick view"><i class="fa-regular fa-eye"></i></button>
            <button class="btn-compare ${comparing ? 'active' : ''}" data-compare="${p.id}" aria-label="${comparing ? 'Remove from compare' : 'Add to compare'}" title="Compare"><i class="fa-solid ${comparing ? 'fa-check' : 'fa-code-compare'}"></i></button>
          </div>
        </div>
      </article>
    `;
  }

  function renderDeals() {
    dealsTrack.innerHTML = DEALS.map(p => {
      const discount = Math.round((1 - p.price / p.mrp) * 100);
      return `
        <article class="deal-card" data-quick-view="${p.id}" role="button" tabindex="0">
          <div class="deal-card-media">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
          </div>
          <div class="deal-card-body">
            <div class="deal-badge-row">
              <span class="deal-badge">${discount}% off</span>
              <span class="deal-badge-text">Limited time deal</span>
            </div>
            <p class="deal-card-name">${escapeHTML(p.name)}</p>
            <div class="deal-card-price">
              <span class="price-now">${fmtPrice(p.price)}</span>
              <span class="price-was">M.R.P.: ${fmtPrice(p.mrp)}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }
  // ---------- Recently viewed ----------
  function addRecentlyViewed(productId) {
    state.recentlyViewed = [productId, ...state.recentlyViewed.filter(id => id !== productId)].slice(0, 6);
    saveJSON(STORAGE.recent, state.recentlyViewed);
    renderRecentlyViewed();
  }

  function renderRecentlyViewed() {
    if (!recentSection || !recentTrack) return;
    if (state.recentlyViewed.length === 0) {
      recentSection.classList.add('is-empty');
      return;
    }
    recentSection.classList.remove('is-empty');
    recentTrack.innerHTML = state.recentlyViewed.map(id => {
      const p = PRODUCTS.find(x => x.id === id);
      if (!p) return '';
      return `
        <article class="deal-card" data-quick-view="${p.id}" role="button" tabindex="0">
          <div class="deal-card-media">
            <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}" loading="lazy">
          </div>
          <div class="deal-card-body">
            <div class="deal-badge-row">
              <span class="deal-badge best">Viewed recently</span>
            </div>
            <p class="deal-card-name">${escapeHTML(p.name)}</p>
            <div class="deal-card-price">
              <span class="price-now">${fmtPrice(p.price)}</span>
              <span class="price-was">${escapeHTML(p.brand)}</span>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // ---------- Compare ----------
  function syncCompareButtons() {
    $$('.btn-compare[data-compare]').forEach(btn => {
      const id = btn.getAttribute('data-compare');
      const active = state.compare.includes(id);
      btn.classList.toggle('active', active);
      btn.innerHTML = `<i class="fa-solid ${active ? 'fa-check' : 'fa-code-compare'}"></i>`;
      btn.setAttribute('aria-label', active ? 'Remove from compare' : 'Add to compare');
    });
  }

  function renderCompareBar() {
    if (!compareBar) return;
    compareCountEl.textContent = state.compare.length;
    if (state.compare.length === 0) {
      compareBar.classList.remove('open');
      compareBar.setAttribute('aria-hidden', 'true');
      compareItemsEl.innerHTML = '';
      return;
    }
    compareBar.classList.add('open');
    compareBar.setAttribute('aria-hidden', 'false');
    compareItemsEl.innerHTML = state.compare.map(id => {
      const p = PRODUCTS.find(x => x.id === id);
      if (!p) return '';
      return `
        <span class="compare-chip" title="${escapeHTML(p.name)}">
          <span>${escapeHTML(p.name)}</span>
          <button data-compare-remove="${p.id}" aria-label="Remove ${escapeHTML(p.name)} from compare"><i class="fa-solid fa-xmark"></i></button>
        </span>
      `;
    }).join('');
    syncCompareButtons();
  }

  function toggleCompare(productId) {
    const idx = state.compare.indexOf(productId);
    if (idx === -1) {
      if (state.compare.length >= 4) {
        showToast('You can compare up to 4 products at a time.', 'error', 'fa-triangle-exclamation');
        return;
      }
      state.compare.push(productId);
      showToast('Added to compare.', 'success', 'fa-code-compare');
    } else {
      state.compare.splice(idx, 1);
      showToast('Removed from compare.', 'info', 'fa-code-compare');
    }
    saveJSON(STORAGE.compare, state.compare);
    renderCompareBar();
    syncCompareButtons();
  }

  function removeCompare(productId) {
    state.compare = state.compare.filter(id => id !== productId);
    saveJSON(STORAGE.compare, state.compare);
    renderCompareBar();
    syncCompareButtons();
  }

  function clearCompare() {
    state.compare = [];
    saveJSON(STORAGE.compare, state.compare);
    renderCompareBar();
    syncCompareButtons();
  }

  function openCompareModal() {
    if (state.compare.length < 2) {
      showToast('Select at least 2 products to compare.', 'error', 'fa-triangle-exclamation');
      return;
    }
    const items = state.compare.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
    const rows = [
      ['Product', p => `<img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}"><p class="compare-prod-name">${escapeHTML(p.name)}</p><span class="compare-price">${fmtPrice(p.price)}</span>`],
      ['Price', p => `<strong>${fmtPrice(p.price)}</strong>`],
      ['M.R.P.', p => fmtPrice(p.mrp)],
      ['Discount', p => p.mrp > p.price ? `${Math.round((1 - p.price / p.mrp) * 100)}% off` : '—'],
      ['Rating', p => `<span class="stars-display" role="img" aria-label="Rated ${p.rating} out of 5">${starsHTML(p.rating)}</span> <span>(${p.reviews.toLocaleString()})</span>`],
      ['Brand', p => escapeHTML(p.brand)],
      ['Category', p => categoryLabel(p.category)],
      ['Availability', p => escapeHTML(p.stock)],
      ['Delivery', p => escapeHTML(p.delivery)],
      ['Highlights', p => `<ul class="compare-feature-list">${p.about.slice(0, 2).map(a => `<li>${escapeHTML(a)}</li>`).join('')}</ul>`]
    ];

    $('#compareContent').innerHTML = `
      <h2>Compare products</h2>
      <p class="compare-modal-sub">Side-by-side view of your selected items.</p>
      <div class="compare-table-wrap">
        <table class="compare-table">
          <thead>
            <tr><th>Details</th>${items.map(p => `<th>${escapeHTML(p.brand)}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows.map(([label, render]) => `
              <tr>
                <th>${label}</th>
                ${items.map(p => `<td>${render(p)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    openModal($('#compareModal'));
  }

  // ---------- Active filter pills ----------
  function renderActiveFilters() {
    const pills = [];
    if (state.search) {
      pills.push({ key: 'search', label: `Search: "${state.search}"` });
    }
    if (state.category !== 'all') {
      const label = categoryLabel(state.category);
      pills.push({ key: 'category', label: `Category: ${label}` });
    }
    if (state.rating > 0) {
      pills.push({ key: 'rating', label: `${state.rating}★ & up` });
    }
    if (state.price !== 'all') {
      const map = {
        under1000: 'Under ₹1,000',
        '1000-3000': '₹1,000 to ₹3,000',
        '3000-10000': '₹3,000 to ₹10,000',
        '10000plus': '₹10,000 & above'
      };
      pills.push({ key: 'price', label: map[state.price] || state.price });
    }
    if (state.dealOnly) pills.push({ key: 'dealOnly', label: "Today's deals" });
    if (state.primeOnly) pills.push({ key: 'primeOnly', label: 'Prime eligible' });
    state.brands.forEach(b => pills.push({ key: `brand:${b}`, label: `Brand: ${b}` }));
    if (state.discount > 0) pills.push({ key: 'discount', label: `${state.discount}% or more off` });

    if (pills.length === 0) {
      activeFiltersEl.innerHTML = '';
      activeFiltersEl.classList.remove('has-filters');
      return;
    }
    activeFiltersEl.classList.add('has-filters');
    activeFiltersEl.innerHTML = pills.map(p => `
      <span class="filter-pill">
        ${escapeHTML(p.label)}
        <button data-clear-filter="${p.key}" aria-label="Remove ${escapeHTML(p.label)}"><i class="fa-solid fa-xmark"></i></button>
      </span>
    `).join('');
  }

  function categoryLabel(cat) {
    const map = {
      electronics: 'Electronics',
      fashion: 'Fashion',
      home: 'Home & Kitchen',
      beauty: 'Beauty',
      books: 'Books',
      toys: 'Toys & Games',
      all: 'All'
    };
    return map[cat] || cat;
  }

  function clearFilter(key) {
    if (key === 'search') {
      state.search = '';
      $('#searchInput').value = '';
      $('#mobileSearchInput').value = '';
    } else if (key === 'category') {
      state.category = 'all';
      syncCategoryControls();
    } else if (key === 'rating') {
      state.rating = 0;
      syncRadio('rating', '0');
    } else if (key === 'price') {
      state.price = 'all';
      syncRadio('price', 'all');
    } else if (key === 'dealOnly') {
      state.dealOnly = false;
      $('#dealOnly').checked = false;
    } else if (key === 'primeOnly') {
      state.primeOnly = false;
      $('#primeOnly').checked = false;
    } else if (key.startsWith('brand:')) {
      const brand = key.slice(6);
      state.brands = state.brands.filter(b => b !== brand);
      syncBrandControls();
    } else if (key === 'discount') {
      state.discount = 0;
      syncRadio('discount', '0');
    }
    renderProducts();
    updateShopTitle();
  }

  function clearAllFilters() {
    state.search = '';
    state.category = 'all';
    state.rating = 0;
    state.price = 'all';
    state.dealOnly = false;
    state.primeOnly = false;
    state.brands = [];
    state.discount = 0;
    state.sort = 'featured';
    $('#searchInput').value = '';
    $('#mobileSearchInput').value = '';
    $('#sortSelect').value = 'featured';
    $('#dealOnly').checked = false;
    $('#primeOnly').checked = false;
    syncCategoryControls();
    syncRadio('rating', '0');
    syncRadio('price', 'all');
    syncRadio('discount', '0');
    syncBrandControls();
    renderProducts();
    updateShopTitle();
  }

  function syncRadio(name, value) {
    $$(`input[name="${name}"]`, document).forEach(r => { r.checked = r.value === String(value); });
  }
  function syncCategoryControls() {
    syncRadio('category', state.category);
    const sel = $('#searchCategory');
    if (sel) sel.value = state.category === 'all' ? 'all' : state.category;
  }

  function syncBrandControls() {
    $$('#brandFilters input[data-brand]').forEach(cb => {
      cb.checked = state.brands.includes(cb.getAttribute('data-brand'));
    });
  }

  function renderBrandFilters() {
    const box = $('#brandFilters');
    if (!box) return;
    const brands = [...new Set(PRODUCTS.map(p => p.brand))].sort();
    box.innerHTML = brands.map(brand => `
      <label class="filter-option">
        <input type="checkbox" data-brand="${escapeHTML(brand)}" />
        <span>${escapeHTML(brand)}</span>
      </label>
    `).join('');
    syncBrandControls();
  }

  function updateShopTitle() {
    const title = $('#shopTitle');
    const sub = $('#shopSubtitle');
    if (state.search) {
      title.textContent = `Results for "${state.search}"`;
      sub.textContent = `Showing matches across ${state.category === 'all' ? 'all categories' : categoryLabel(state.category).toLowerCase()}.`;
    } else if (state.dealOnly) {
      title.textContent = "Today's deals";
      sub.textContent = 'Limited-time offers picked for you.';
    } else if (state.category !== 'all') {
      title.textContent = categoryLabel(state.category);
      sub.textContent = `Browse top picks in ${categoryLabel(state.category).toLowerCase()}.`;
    } else {
      title.textContent = 'Recommended for you';
      sub.textContent = 'Explore popular picks across every category';
    }

    if (state.brands.length || state.discount > 0) {
      const extras = [];
      if (state.brands.length) extras.push(state.brands.join(', '));
      if (state.discount > 0) extras.push(`${state.discount}% or more off`);
      sub.textContent += ` · ${extras.join(' · ')}`;
    }
  }
  // ---------- Quick View ----------
  function openQuickView(productId) {
    const p = PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    addRecentlyViewed(p.id);
    const discount = p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
    const save = p.mrp - p.price;
    const wished = state.wishlist.includes(p.id);

    $('#quickViewContent').innerHTML = `
      <div class="qv-media">
        <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">
      </div>
      <div class="qv-body">
        <a class="qv-brand" data-filter-brand="${escapeHTML(p.brand)}" href="#">Brand: ${escapeHTML(p.brand)}</a>
        <h2 class="qv-title">${escapeHTML(p.name)}</h2>
        <div class="qv-rating">
          <span class="stars-display" role="img" aria-label="Rated ${p.rating} out of 5">${starsHTML(p.rating)}</span>
          <span class="qv-rating-count">${p.reviews.toLocaleString()} ratings</span>
        </div>
        <div class="qv-price-block">
          ${p.deal ? `<span class="qv-deal-tag">Limited time deal</span>` : ''}
          <div class="qv-price">${fmtPrice(p.price)}</div>
          ${p.mrp > p.price ? `<p class="qv-mrp">M.R.P.: <s>${fmtPrice(p.mrp)}</s> <span class="save">Save ${fmtPrice(save)} (${discount}%)</span></p>` : ''}
        </div>
        <div class="qv-meta">
          <div><span class="label">Delivery:</span> <strong>${escapeHTML(p.delivery)}</strong></div>
          <div><span class="label">Category:</span> ${escapeHTML(categoryLabel(p.category))}</div>
          <div><span class="label">Availability:</span> <span class="in-stock">${escapeHTML(p.stock)}</span></div>
        </div>
        <div class="qv-about">
          <h4>About this item</h4>
          <ul>
            ${p.about.map(a => `<li>${escapeHTML(a)}</li>`).join('')}
          </ul>
        </div>
        <div class="qv-actions">
          <button class="btn-primary" id="qvAddToCart" data-qv-add="${p.id}"><i class="fa-solid fa-cart-plus"></i> Add to cart</button>
          <button class="btn-ghost" id="qvWishBtn" data-qv-wish="${p.id}">
            <i class="${wished ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${wished ? 'Saved to wishlist' : 'Add to wishlist'}
          </button>
        </div>
      </div>
    `;

    openModal($('#quickViewModal'));
  }

  // ---------- Modal / overlay helpers ----------
  function overlayActive() {
    return !!(document.querySelector('.modal.open') || document.querySelector('.drawer.open') || document.querySelector('.side-menu.open'));
  }

  function rememberFocus() {
    if (!overlayActive()) state.lastFocused = document.activeElement;
  }

  function restoreFocus() {
    if (overlayActive()) return;
    if (state.lastFocused && typeof state.lastFocused.focus === 'function') {
      state.lastFocused.focus();
    }
    state.lastFocused = null;
  }

  function trapFocus(container, e) {
    if (e.key !== 'Tab' || !container) return;
    const focusable = $$(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      container
    ).filter(el => el.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function openModal(modal) {
    if (!modal) return;
    rememberFocus();
    $$('.modal.open').forEach(m => m.classList.remove('open'));
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    if (!overlayActive()) document.body.style.overflow = '';
    restoreFocus();
  }

  function closeAllModals() {
    $$('.modal.open').forEach(m => closeModal(m));
  }

  // ---------- Drawer / Side menu ----------
  function openDrawer() {
    rememberFocus();
    const d = $('#cartDrawer');
    d.classList.add('open');
    d.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderCart();
  }
  function closeDrawer() {
    const d = $('#cartDrawer');
    d.classList.remove('open');
    d.setAttribute('aria-hidden', 'true');
    if (!overlayActive()) document.body.style.overflow = '';
    restoreFocus();
  }
  function openSideMenu() {
    rememberFocus();
    const m = $('#sideMenu');
    m.classList.add('open');
    m.setAttribute('aria-hidden', 'false');
    const toggle = $('#menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeSideMenu() {
    const m = $('#sideMenu');
    m.classList.remove('open');
    m.setAttribute('aria-hidden', 'true');
    const toggle = $('#menuToggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (!overlayActive()) document.body.style.overflow = '';
    restoreFocus();
  }

  // ---------- User / Location ----------
  function applyUserToUI() {
    const name = state.user && state.user.name ? state.user.name : null;
    $('#accountName').textContent = name ? name.split(' ')[0] : 'sign in';
    $('#menuAccountName').textContent = name ? name.split(' ')[0] : 'sign in';
  }
  function applyLocationToUI() {
    const text = state.location || 'Select location';
    $('#deliverLocation').textContent = text;
    $('#deliverToBtn').setAttribute('aria-label', `Deliver to ${text}. Choose delivery location.`);
  }

  function openSignIn() {
    closeSideMenu();
    $('#signInName').value = state.user && state.user.name ? state.user.name : '';
    openModal($('#signInModal'));
    setTimeout(() => $('#signInName').focus(), 100);
  }
  function openLocation() {
    closeSideMenu();
    $('#locationInput').value = state.location || '';
    openModal($('#locationModal'));
    setTimeout(() => $('#locationInput').focus(), 100);
  }

  // ---------- Search suggestions ----------
  const SUGGESTIONS = [
    'wireless headphones', 'smart watch', 'bluetooth speaker', 'running shoes',
    'coffee mug', 'backpack', 'face serum', 'table lamp', 'cookware set',
    't-shirt', 'books', 'toys', 'air conditioner', 'refrigerator'
  ];

  let suggestionIndex = -1;

  function showSuggestions(query) {
    const box = $('#searchSuggestions');
    const q = query.trim().toLowerCase();
    suggestionIndex = -1;

    let items;
    if (!q) {
      items = state.recentSearches.slice(0, 5).map(term => ({ term, recent: true }));
    } else {
      const matches = SUGGESTIONS
        .filter(s => s.toLowerCase().includes(q))
        .slice(0, 6)
        .map(term => ({ term, recent: false }));
      const productMatches = PRODUCTS
        .filter(p => p.name.toLowerCase().includes(q))
        .slice(0, 3)
        .map(p => ({
          term: p.name.length > 50 ? p.name.slice(0, 50) + '...' : p.name,
          recent: false
        }));
      const deduped = [...new Map([...matches, ...productMatches].map(i => [i.term, i])).values()];
      items = deduped.slice(0, 7);
    }

    if (items.length === 0) { box.classList.remove('open'); box.innerHTML = ''; return; }

    box.innerHTML = items.map(item => {
      const s = item.term;
      const idx = q ? s.toLowerCase().indexOf(q) : -1;
      let label = escapeHTML(s);
      if (idx >= 0) {
        const before = escapeHTML(s.slice(0, idx));
        const match = escapeHTML(s.slice(idx, idx + q.length));
        const after = escapeHTML(s.slice(idx + q.length));
        label = `${before}<span class="match">${match}</span>${after}`;
      }
      const icon = item.recent ? 'fa-clock-rotate-left' : 'fa-magnifying-glass';
      return `<div class="suggestion-item" role="option" data-suggestion="${escapeHTML(s)}"><i class="fa-solid ${icon}"></i><span>${label}</span></div>`;
    }).join('');
    box.classList.add('open');
  }

  function hideSuggestions() {
    const box = $('#searchSuggestions');
    box.classList.remove('open');
  }

  function runSearch(query) {
    state.search = query.trim();
    if (state.search) {
      state.recentSearches = [state.search, ...state.recentSearches.filter(s => s.toLowerCase() !== state.search.toLowerCase())].slice(0, 5);
      saveJSON(STORAGE.searches, state.recentSearches);
    }
    $('#searchInput').value = state.search;
    $('#mobileSearchInput').value = state.search;
    hideSuggestions();
    updateShopTitle();
    renderProducts();
    scrollToShop();
  }
  // ---------- Scroll ----------
  function scrollToShop() {
    const shop = $('#shop');
    if (shop) {
      const headerH = $('#siteHeader').offsetHeight;
      const top = shop.getBoundingClientRect().top + window.scrollY - headerH - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  }

  function updateScrollProgress() {
    const bar = $('#scrollProgress');
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
    bar.style.width = `${pct * 100}%`;
  }

  // ---------- Hero Slider ----------
  let heroIndex = 0;
  let heroTimer = null;
  const heroSlides = () => $$('.hero-slide');
  const heroDots = () => $$('.hero-dot');

  function goToSlide(index) {
    const slides = heroSlides();
    const dots = heroDots();
    if (slides.length === 0) return;
    heroIndex = (index + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('active', i === heroIndex));
    dots.forEach((d, i) => d.classList.toggle('active', i === heroIndex));
  }
  function nextSlide() { goToSlide(heroIndex + 1); }
  function prevSlide() { goToSlide(heroIndex - 1); }
  function startHeroAuto() {
    stopHeroAuto();
    heroTimer = setInterval(nextSlide, 5000);
  }
  function stopHeroAuto() { if (heroTimer) { clearInterval(heroTimer); heroTimer = null; } }

  // ---------- Deal Timer ----------
  function startDealTimer() {
    // Set a countdown to the end of "today" + some hours to feel real
    function getTarget() {
      const now = new Date();
      const target = new Date(now);
      target.setHours(23, 59, 59, 999);
      // if less than 2 hours left, push to tomorrow night
      if (target - now < 2 * 60 * 60 * 1000) {
        target.setDate(target.getDate() + 1);
      }
      return target;
    }
    const target = getTarget();
    const el = $('#dealTimer');

    function tick() {
      const now = new Date();
      let diff = Math.max(0, target - now);
      const h = Math.floor(diff / 3600000);
      diff %= 3600000;
      const m = Math.floor(diff / 60000);
      diff %= 60000;
      const s = Math.floor(diff / 1000);
      el.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }
    tick();
    setInterval(tick, 1000);
  }

  // ---------- Event Wiring ----------
  function bindEvents() {
    // Promo close
    $('#promoClose').addEventListener('click', () => {
      $('.promo-bar').classList.add('hidden');
    });

    // Scroll top
    $$('#backToTop, [data-scroll-top]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        // only prevent default for the # link
        if (btn.getAttribute('href') === '#') e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // Hero
    $('#heroNext').addEventListener('click', () => { nextSlide(); startHeroAuto(); });
    $('#heroPrev').addEventListener('click', () => { prevSlide(); startHeroAuto(); });
    $$('.hero-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.dataset.slide));
        startHeroAuto();
      });
    });
    // pause on hover
    const hero = $('.hero');
    hero.addEventListener('mouseenter', stopHeroAuto);
    hero.addEventListener('mouseleave', startHeroAuto);

    // Hero CTA
    $('#heroShopBtn').addEventListener('click', (e) => { e.preventDefault(); scrollToShop(); });

    // Deals strip arrows
    $('#dealsPrev').addEventListener('click', () => {
      dealsTrack.scrollBy({ left: -520, behavior: 'smooth' });
    });
    $('#dealsNext').addEventListener('click', () => {
      dealsTrack.scrollBy({ left: 520, behavior: 'smooth' });
    });

    // Recently viewed strip
    $('#recentPrev').addEventListener('click', () => {
      recentTrack.scrollBy({ left: -520, behavior: 'smooth' });
    });
    $('#recentNext').addEventListener('click', () => {
      recentTrack.scrollBy({ left: 520, behavior: 'smooth' });
    });
    $('#clearRecent').addEventListener('click', (e) => {
      e.preventDefault();
      state.recentlyViewed = [];
      saveJSON(STORAGE.recent, state.recentlyViewed);
      renderRecentlyViewed();
      showToast('Recently viewed history cleared.', 'info', 'fa-clock-rotate-left');
    });

    // Search (desktop)
    $('#searchBtn').addEventListener('click', () => runSearch($('#searchInput').value));
    $('#searchInput').addEventListener('keydown', (e) => {
      const items = $$('.suggestion-item', $('#searchSuggestions'));
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (items.length === 0) return;
        e.preventDefault();
        suggestionIndex = e.key === 'ArrowDown'
          ? (suggestionIndex + 1) % items.length
          : (suggestionIndex - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('active', i === suggestionIndex));
        items[suggestionIndex].scrollIntoView({ block: 'nearest' });
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        if (suggestionIndex >= 0 && items[suggestionIndex]) {
          runSearch(items[suggestionIndex].getAttribute('data-suggestion'));
        } else {
          runSearch($('#searchInput').value);
        }
        return;
      }
      if (e.key === 'Escape') hideSuggestions();
    });
    $('#searchInput').addEventListener('input', (e) => showSuggestions(e.target.value));
    $('#searchInput').addEventListener('focus', (e) => showSuggestions(e.target.value));

    // Search category select
    $('#searchCategory').addEventListener('change', (e) => {
      const val = e.target.value;
      state.category = val;
      // Category selection starts a fresh browse so results are predictable
      state.search = '';
      $('#searchInput').value = '';
      $('#mobileSearchInput').value = '';
      syncCategoryControls();
      updateShopTitle();
      renderProducts();
      scrollToShop();
    });

    // Suggestions click
    $('#searchSuggestions').addEventListener('mousedown', (e) => {
      const item = e.target.closest('[data-suggestion]');
      if (item) {
        e.preventDefault();
        runSearch(item.getAttribute('data-suggestion'));
      }
    });
    // hide suggestions on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-bar')) hideSuggestions();
    });

    // Mobile search
    $('#mobileSearchBtn').addEventListener('click', () => runSearch($('#mobileSearchInput').value));
    $('#mobileSearchInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); runSearch($('#mobileSearchInput').value); }
    });

    // Filters
    $$('#searchCategory, .filters input[name="category"]').forEach(el => {
      // handled separately
    });
    $$('.filters input[name="category"]').forEach(r => {
      r.addEventListener('change', () => {
        state.category = r.value;
        // Selecting a category starts a fresh browse to avoid confusing stale search terms
        state.search = '';
        $('#searchInput').value = '';
        $('#mobileSearchInput').value = '';
        syncCategoryControls();
        updateShopTitle();
        renderProducts();
      });
    });
    $$('.filters input[name="rating"]').forEach(r => {
      r.addEventListener('change', () => {
        state.rating = Number(r.value);
        renderProducts();
      });
    });
    $$('.filters input[name="price"]').forEach(r => {
      r.addEventListener('change', () => {
        state.price = r.value;
        renderProducts();
      });
    });
    $$('.filters input[name="discount"]').forEach(r => {
      r.addEventListener('change', () => {
        state.discount = Number(r.value);
        updateShopTitle();
        renderProducts();
      });
    });
    $('#brandFilters').addEventListener('change', (e) => {
      const cb = e.target.closest('input[data-brand]');
      if (!cb) return;
      const brand = cb.getAttribute('data-brand');
      if (cb.checked) {
        if (!state.brands.includes(brand)) state.brands.push(brand);
      } else {
        state.brands = state.brands.filter(b => b !== brand);
      }
      updateShopTitle();
      renderProducts();
    });
    $('#dealOnly').addEventListener('change', (e) => { state.dealOnly = e.target.checked; updateShopTitle(); renderProducts(); });
    $('#primeOnly').addEventListener('change', (e) => { state.primeOnly = e.target.checked; renderProducts(); });
    $('#sortSelect').addEventListener('change', (e) => { state.sort = e.target.value; renderProducts(); });
    $('#clearFilters').addEventListener('click', clearAllFilters);
    $('#resetFromEmpty').addEventListener('click', clearAllFilters);

    // Active filter pill removal
    activeFiltersEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-clear-filter]');
      if (btn) clearFilter(btn.getAttribute('data-clear-filter'));
    });

    // Category links / tiles / menu items with data-filter
    document.addEventListener('click', (e) => {
      const filterLink = e.target.closest('[data-filter]');
      if (filterLink) {
        // ignore if it's inside the filter sidebar radios (they use name=category)
        if (filterLink.matches('input')) return;
        e.preventDefault();
        const cat = filterLink.getAttribute('data-filter');
        const search = filterLink.getAttribute('data-search');
        if (cat) {
          if (cat === 'deals') {
            state.category = 'all';
            state.dealOnly = true;
          } else {
            state.category = cat;
            state.dealOnly = false;
          }
        }
        if (search) {
          state.search = search;
          $('#searchInput').value = search;
          $('#mobileSearchInput').value = search;
        } else if (!filterLink.closest('.search-bar')) {
          // don't wipe search when clicking category pills from menu unless explicit
          // but keep it simple: clear search when picking a category from nav/tiles
          if (!search) {
            state.search = '';
            $('#searchInput').value = '';
            $('#mobileSearchInput').value = '';
          }
        }
        $('#dealOnly').checked = state.dealOnly;
        syncCategoryControls();
        updateShopTitle();
        renderProducts();
        closeSideMenu();
        scrollToShop();
      }
    });
    // Delegated clicks for dynamic product cards
    document.addEventListener('click', (e) => {
      // Add to cart
      const addBtn = e.target.closest('[data-add-cart]');
      if (addBtn) {
        e.stopPropagation();
        addToCart(addBtn.getAttribute('data-add-cart'));
        return;
      }
      // Compare toggle
      const compareBtn = e.target.closest('[data-compare]');
      if (compareBtn) {
        e.stopPropagation();
        toggleCompare(compareBtn.getAttribute('data-compare'));
        return;
      }
      // Wishlist drawer actions
      const wishAdd = e.target.closest('[data-wish-add]');
      if (wishAdd) {
        addToCart(wishAdd.getAttribute('data-wish-add'));
        return;
      }
      const wishRemove = e.target.closest('[data-wish-remove]');
      if (wishRemove) {
        toggleWishlist(wishRemove.getAttribute('data-wish-remove'));
        return;
      }
      const compareRemove = e.target.closest('[data-compare-remove]');
      if (compareRemove) {
        removeCompare(compareRemove.getAttribute('data-compare-remove'));
        return;
      }
      // Wishlist must be checked before quick view because the heart sits inside the card.
      const wishBtn = e.target.closest('[data-wish]');
      if (wishBtn) {
        e.stopPropagation();
        toggleWishlist(wishBtn.getAttribute('data-wish'));
        return;
      }
      // Quick view (including media and names)
      const qvBtn = e.target.closest('[data-quick-view]');
      if (qvBtn) {
        e.preventDefault();
        openQuickView(qvBtn.getAttribute('data-quick-view'));
        return;
      }
      // Cart qty controls
      const inc = e.target.closest('[data-qty-inc]');
      if (inc) {
        const id = inc.getAttribute('data-qty-inc');
        const item = state.cart.find(i => i.id === id);
        if (item) setCartQty(id, item.qty + 1);
        return;
      }
      const dec = e.target.closest('[data-qty-dec]');
      if (dec) {
        const id = dec.getAttribute('data-qty-dec');
        const item = state.cart.find(i => i.id === id);
        if (item) setCartQty(id, item.qty - 1);
        return;
      }
      const rem = e.target.closest('[data-remove]');
      if (rem) {
        removeFromCart(rem.getAttribute('data-remove'));
        return;
      }
      // Quick view modal actions
      const qvAdd = e.target.closest('[data-qv-add]');
      if (qvAdd) {
        addToCart(qvAdd.getAttribute('data-qv-add'));
        return;
      }
      const qvWish = e.target.closest('[data-qv-wish]');
      if (qvWish) {
        const id = qvWish.getAttribute('data-qv-wish');
        toggleWishlist(id);
        const wished = state.wishlist.includes(id);
        qvWish.innerHTML = `<i class="${wished ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${wished ? 'Saved to wishlist' : 'Add to wishlist'}`;
        return;
      }
      // Brand link in quick view
      const brandLink = e.target.closest('[data-filter-brand]');
      if (brandLink) {
        e.preventDefault();
        const brand = brandLink.getAttribute('data-filter-brand');
        state.search = brand;
        $('#searchInput').value = brand;
        updateShopTitle();
        renderProducts();
        closeModal($('#quickViewModal'));
        scrollToShop();
      }
    });

    // Keyboard activation for quick view cards
    document.addEventListener('keydown', (e) => {
      const activeOverlay = $('.modal.open .modal-panel, .drawer.open .drawer-panel, .side-menu.open .side-menu-panel');
      if (activeOverlay) trapFocus(activeOverlay, e);
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-quick-view]')) {
        e.preventDefault();
        openQuickView(e.target.getAttribute('data-quick-view'));
      }
      if (e.key === 'Escape') {
        closeAllModals();
        closeDrawer();
        closeWishlistDrawer();
        closeSideMenu();
        hideSuggestions();
      }
    });

    // Wishlist drawer
    $('#wishlistBtn').addEventListener('click', openWishlistDrawer);
    $('#menuWishlist').addEventListener('click', openWishlistDrawer);
    $('#wishlistClose').addEventListener('click', closeWishlistDrawer);
    $('#wishlistOverlay').addEventListener('click', closeWishlistDrawer);
    $('#closeWishlist').addEventListener('click', closeWishlistDrawer);
    $('#addWishlistToCart').addEventListener('click', () => {
      if (state.wishlist.length === 0) {
        showToast('Your wishlist is empty.', 'error', 'fa-triangle-exclamation');
        return;
      }
      state.wishlist.slice().forEach(id => addToCart(id));
      showToast(`${state.wishlist.length} item(s) moved to your cart.`, 'success', 'fa-cart-plus');
    });

    // Compare
    $('#clearCompare').addEventListener('click', clearCompare);
    $('#compareNow').addEventListener('click', openCompareModal);
    $('#compareClose').addEventListener('click', () => closeModal($('#compareModal')));
    $('#compareOverlay').addEventListener('click', () => closeModal($('#compareModal')));

    // Mobile bottom navigation
    $$('[data-mobile-nav]').forEach(btn => {
      btn.addEventListener('click', () => {
        $$('[data-mobile-nav]').forEach(b => b.classList.toggle('active', b === btn));
        const action = btn.getAttribute('data-mobile-nav');
        if (action === 'home') {
          closeAllModals();
          closeDrawer();
          closeWishlistDrawer();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (action === 'deals') {
          state.category = 'all';
          state.dealOnly = true;
          $('#dealOnly').checked = true;
          syncCategoryControls();
          updateShopTitle();
          renderProducts();
          scrollToShop();
        } else if (action === 'search') {
          $('#mobileSearchInput').focus();
        } else if (action === 'wishlist') {
          openWishlistDrawer();
        } else if (action === 'cart') {
          openDrawer();
        }
      });
    });

    // Scroll progress
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);

    // Cart open/close
    $('#cartBtn').addEventListener('click', openDrawer);
    $('#cartClose').addEventListener('click', closeDrawer);
    $('#cartOverlay').addEventListener('click', closeDrawer);
    $('#continueShopping').addEventListener('click', () => { closeDrawer(); scrollToShop(); });
    $('#checkoutBtn').addEventListener('click', () => {
      if (state.cart.length === 0) {
        showToast('Your cart is empty. Add something first!', 'error', 'fa-triangle-exclamation');
        return;
      }
      showToast('Checkout is a demo — your order would be placed here.', 'info', 'fa-credit-card');
    });

    // Side menu
    $('#menuToggle').addEventListener('click', openSideMenu);
    $('#sideMenuClose').addEventListener('click', closeSideMenu);
    $('#sideMenuOverlay').addEventListener('click', closeSideMenu);
    $('#menuSignIn').addEventListener('click', openSignIn);
    $('#menuLocation').addEventListener('click', openLocation);

    // Account / location
    $('#accountBtn').addEventListener('click', openSignIn);
    $('#ordersBtn').addEventListener('click', () => {
      showToast('Your orders would appear here in a full app.', 'info', 'fa-box');
    });
    $('#deliverToBtn').addEventListener('click', openLocation);
    $('#tileSignInBtn').addEventListener('click', openSignIn);
    $('#bannerSignInBtn').addEventListener('click', openSignIn);
    $('#bannerStartHere').addEventListener('click', (e) => { e.preventDefault(); openSignIn(); });

    // Modal closures
    $('#quickViewClose').addEventListener('click', () => closeModal($('#quickViewModal')));
    $('#quickViewOverlay').addEventListener('click', () => closeModal($('#quickViewModal')));
    $('#signInClose').addEventListener('click', () => closeModal($('#signInModal')));
    $('#signInOverlay').addEventListener('click', () => closeModal($('#signInModal')));
    $('#locationClose').addEventListener('click', () => closeModal($('#locationModal')));
    $('#locationOverlay').addEventListener('click', () => closeModal($('#locationModal')));

    // Forms
    $('#signInForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = $('#signInName').value.trim();
      if (!name) return;
      state.user = { name: name };
      saveJSON(STORAGE.user, state.user);
      applyUserToUI();
      closeModal($('#signInModal'));
      showToast(`Welcome, ${name.split(' ')[0]}! Your experience is now personalized.`, 'success', 'fa-user-check');
    });
    $('#locationForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const loc = $('#locationInput').value.trim();
      if (!loc) return;
      state.location = loc;
      saveJSON(STORAGE.location, loc);
      applyLocationToUI();
      closeModal($('#locationModal'));
      showToast(`Delivering to ${loc}.`, 'success', 'fa-location-dot');
    });

    // Footer / extra selectors
    $$('.footer-select').forEach(btn => {
      btn.addEventListener('click', () => {
        showToast('Preference change is a demo feature.', 'info', 'fa-gear');
      });
    });
  }
  // ---------- Init ----------
  function init() {
    // Discard stale IDs from earlier demo sessions.
    state.wishlist = state.wishlist.filter(id => PRODUCTS.some(p => p.id === id));
    state.compare = state.compare.filter(id => PRODUCTS.some(p => p.id === id)).slice(0, 4);
    state.recentlyViewed = state.recentlyViewed.filter(id => PRODUCTS.some(p => p.id === id)).slice(0, 6);

    renderDeals();
    renderBrandFilters();
    renderProducts();
    renderRecentlyViewed();
    renderWishlist();
    renderCompareBar();
    updateCartBadge();
    updateWishlistBadge();
    renderCart();
    applyUserToUI();
    applyLocationToUI();
    bindEvents();
    goToSlide(0);
    startHeroAuto();
    startDealTimer();
    updateScrollProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
