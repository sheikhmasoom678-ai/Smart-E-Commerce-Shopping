/* ==========================================================================
   AUREVEI SmartStore — Pre-Loaded Product Catalog & SVG Fallback Handler
   ========================================================================== */

window.AUREVEI_FALLBACK_SVG = function (title) {
  const safe = String(title || "AUREVEI Item").replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="840" viewBox="0 0 800 840">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e1b4b"/>
        <stop offset="50%" stop-color="#312e81"/>
        <stop offset="100%" stop-color="#4f46e5"/>
      </linearGradient>
    </defs>
    <rect width="800" height="840" fill="url(#g)"/>
    <circle cx="400" cy="360" r="110" fill="rgba(255,255,255,0.1)"/>
    <text x="400" y="378" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="64" fill="#ffffff">A</text>
    <text x="400" y="520" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="28" fill="#e0e7ff">${safe.slice(0, 28)}</text>
    <text x="400" y="560" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#a5b4fc">AUREVEI SmartStore</text>
  </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
};

window.AUREVEI_DEFAULT_PRODUCTS = [
  {
    id: "prod-1",
    name: "Aurevei Cashmere Tailored Overcoat",
    category: "Men",
    price: 8999,
    originalPrice: 12999,
    rating: 4.9,
    reviewsCount: 148,
    stock: 3,
    isFeatured: true,
    isFlashDeal: true,
    createdAt: 1733000012,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    bundleWithId: "prod-7",
    description: "Italian-inspired double-breasted cashmere-blend overcoat with breathable satin lining and precision-structured shoulders.",
    colors: [
      { name: "Charcoal", hex: "#1f2937", image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80" },
      { name: "Camel", hex: "#c29b61", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Rohan K.", rating: 5, comment: "Impeccable drape and warmth. The AI size advisor nailed my L fit." },
      { author: "Vikram S.", rating: 5, comment: "Looks and feels like a ₹30,000 designer coat." }
    ]
  },
  {
    id: "prod-2",
    name: "Selvedge Merino Knit Polo",
    category: "Men",
    price: 2499,
    originalPrice: 3499,
    rating: 4.7,
    reviewsCount: 92,
    stock: 14,
    isFeatured: true,
    isFlashDeal: false,
    createdAt: 1733000011,
    sizes: ["XS", "S", "M", "L", "XL"],
    bundleWithId: "prod-5",
    description: "Ultra-fine breathable merino wool knit polo engineered for boardroom-to-evening versatility.",
    colors: [
      { name: "Midnight Navy", hex: "#1e293b", image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80" },
      { name: "Ivory", hex: "#e5e7eb", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Siddharth M.", rating: 5, comment: "Softest knit polo I own. Zero itch and holds shape after wash." }
    ]
  },
  {
    id: "prod-3",
    name: "Lumiere Silk Midi Wrap Dress",
    category: "Women",
    price: 5499,
    originalPrice: 7499,
    rating: 4.9,
    reviewsCount: 210,
    stock: 4,
    isFeatured: true,
    isFlashDeal: true,
    createdAt: 1733000010,
    sizes: ["XS", "S", "M", "L", "XL"],
    bundleWithId: "prod-8",
    description: "Fluid mulberry-silk blend wrap dress with waist-defining tie and subtle architectural pleats.",
    colors: [
      { name: "Emerald", hex: "#065f46", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80" },
      { name: "Champagne", hex: "#d6c3a5", image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Ananya R.", rating: 5, comment: "Wore this to a gallery opening—got compliments all night!" }
    ]
  },
  {
    id: "prod-4",
    name: "Atelier Linen Structured Blazer",
    category: "Women",
    price: 4799,
    originalPrice: 6499,
    rating: 4.8,
    reviewsCount: 84,
    stock: 11,
    isFeatured: false,
    isFlashDeal: false,
    createdAt: 1733000009,
    sizes: ["XS", "S", "M", "L", "XL"],
    bundleWithId: "prod-3",
    description: "Tailored European linen-cotton blazer with mother-of-pearl buttons and relaxed modern silhouette.",
    colors: [
      { name: "Sandstone", hex: "#d1bfa7", image: "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=800&q=80" },
      { name: "Obsidian", hex: "#18181b", image: "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Meera N.", rating: 5, comment: "Crisp tailoring that stays breathable even in warm weather." }
    ]
  },
  {
    id: "prod-5",
    name: "AeroStride Full-Grain Leather Sneakers",
    category: "Footwear",
    price: 4299,
    originalPrice: 5999,
    rating: 4.8,
    reviewsCount: 176,
    stock: 3,
    isFeatured: true,
    isFlashDeal: true,
    createdAt: 1733000008,
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
    bundleWithId: "prod-2",
    description: "Hand-stitched calfskin court sneakers featuring memory-foam Ortholite insoles and ultra-light Vibram soles.",
    colors: [
      { name: "Pure White", hex: "#f3f4f6", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80" },
      { name: "Slate Black", hex: "#1f2937", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Kabir V.", rating: 5, comment: "Zero break-in time. Walked 12k steps on day one." }
    ]
  },
  {
    id: "prod-6",
    name: "Monarch Suede Chelsea Boots",
    category: "Footwear",
    price: 6299,
    originalPrice: 8499,
    rating: 4.7,
    reviewsCount: 67,
    stock: 9,
    isFeatured: false,
    isFlashDeal: false,
    createdAt: 1733000007,
    sizes: ["UK 7", "UK 8", "UK 9", "UK 10"],
    bundleWithId: "prod-1",
    description: "Water-repellent Italian suede Chelsea boots with Goodyear-welted sole and elasticated ankle gussets.",
    colors: [
      { name: "Espresso", hex: "#4a3222", image: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80" },
      { name: "Onyx", hex: "#111827", image: "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1608256246200-53e635b5b65f?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Dev P.", rating: 5, comment: "Rich suede texture and super sturdy welt construction." }
    ]
  },
  {
    id: "prod-7",
    name: "Aurevei Titanium Polarized Sunglasses",
    category: "Accessories",
    price: 1899,
    originalPrice: 2799,
    rating: 4.9,
    reviewsCount: 134,
    stock: 18,
    isFeatured: true,
    isFlashDeal: false,
    createdAt: 1733000006,
    sizes: ["One Size"],
    bundleWithId: "prod-10",
    description: "Featherweight aerospace titanium frames with UV400 anti-glare polarized lenses and leather case.",
    colors: [
      { name: "Gold / Tortoise", hex: "#b48a48", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80" },
      { name: "Matte Black", hex: "#111827", image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Neha T.", rating: 5, comment: "Incredible clarity for driving and barely feels like I'm wearing anything." }
    ]
  },
  {
    id: "prod-8",
    name: "Saffiano Minimalist Crossbody Tote",
    category: "Accessories",
    price: 3899,
    originalPrice: 5299,
    rating: 4.8,
    reviewsCount: 112,
    stock: 5,
    isFeatured: false,
    isFlashDeal: false,
    createdAt: 1733000005,
    sizes: ["One Size"],
    bundleWithId: "prod-3",
    description: "Scratch-resistant Saffiano leather crossbody bag with magnetic clasp, AirTag pocket, and detachable strap.",
    colors: [
      { name: "Cognac", hex: "#9a5b32", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80" },
      { name: "Noir", hex: "#18181b", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Priya D.", rating: 5, comment: "Structured, roomy, and the hidden tracker slot is genius." }
    ]
  },
  {
    id: "prod-9",
    name: "MagSafe Vegan Leather Smart Cardholder",
    category: "Accessories",
    price: 1299,
    originalPrice: 1799,
    rating: 4.6,
    reviewsCount: 89,
    stock: 22,
    isFeatured: false,
    isFlashDeal: false,
    createdAt: 1733000004,
    sizes: ["One Size"],
    bundleWithId: "prod-11",
    description: "RFID-blocking slim cardholder with N52 magnetic snap alignment and quick-eject thumb slot.",
    colors: [
      { name: "Saddle Brown", hex: "#8b5a2b", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80" },
      { name: "Graphite", hex: "#374151", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Arjun B.", rating: 5, comment: "Best gift under ₹2,000. Strong magnet and sleek finish." }
    ]
  },
  {
    id: "prod-10",
    name: "Aurevei Chronos AMOLED Smartwatch",
    category: "Smart Tech",
    price: 11999,
    originalPrice: 15999,
    rating: 4.9,
    reviewsCount: 245,
    stock: 2,
    isFeatured: true,
    isFlashDeal: true,
    createdAt: 1733000003,
    sizes: ["42mm", "46mm"],
    bundleWithId: "prod-11",
    description: "Sapphire-glass 1.43\" AMOLED smartwatch with 14-day battery, ECG/SpO2 sensors, Bluetooth calling & 5ATM waterproofing.",
    colors: [
      { name: "Titanium Silver", hex: "#9ca3af", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80" },
      { name: "Stealth Black", hex: "#111827", image: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Karan G.", rating: 5, comment: "Display is razor-sharp outdoors and battery easily lasts 12+ days." }
    ]
  },
  {
    id: "prod-11",
    name: "SonicPulse ANC Studio Headphones",
    category: "Smart Tech",
    price: 7499,
    originalPrice: 9999,
    rating: 4.8,
    reviewsCount: 164,
    stock: 7,
    isFeatured: true,
    isFlashDeal: true,
    createdAt: 1733000002,
    sizes: ["One Size"],
    bundleWithId: "prod-10",
    description: "45dB Hybrid Active Noise Cancellation wireless headphones with spatial audio, 60-hr battery, and plush protein-leather earcups.",
    colors: [
      { name: "Matte Onyx", hex: "#1f2937", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80" },
      { name: "Silver Mist", hex: "#d1d5db", image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Ishaan L.", rating: 5, comment: "ANC silences flight cabin noise effortlessly. Balanced bass." }
    ]
  },
  {
    id: "prod-12",
    name: "AuraCharge 3-in-1 Qi2 Magnetic Dock",
    category: "Smart Tech",
    price: 1699,
    originalPrice: 2499,
    rating: 4.7,
    reviewsCount: 73,
    stock: 0,
    isFeatured: false,
    isFlashDeal: false,
    createdAt: 1733000001,
    sizes: ["One Size"],
    bundleWithId: "prod-9",
    description: "Foldable anodized-aluminum 15W Qi2 fast charger for phone, smartwatch, and wireless earbuds.",
    colors: [
      { name: "Space Gray", hex: "#4b5563", image: "https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?auto=format&fit=crop&w=800&q=80" }
    ],
    gallery: [
      "https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?auto=format&fit=crop&w=800&q=80"
    ],
    reviews: [
      { author: "Tanvi S.", rating: 5, comment: "Cleaned up my entire nightstand setup in seconds." }
    ]
  }
];
