# AUREVEI SmartStore — Luxury & Smart Marketplace

A complete, responsive, zero-dependency **Smart E-Commerce Shopping Website** built with **pure HTML5, CSS3, and modular Vanilla JavaScript**. Designed to run 100% client-side with `localStorage` persistence—making it effortless to open locally or deploy directly to **GitHub Pages**.

---

## ✨ Complete Feature List

### 1. Visual Design & Responsiveness
- **Modern Luxury & Smart UI**: Bento-grid promotional hero banners, glassmorphic sticky navigation bar, smooth hover zoom micro-interactions, and clean elevation shadows.
- **Typography**: Google Fonts (`Plus Jakarta Sans` for headings & `Inter` for body).
- **Dark / Light Theme Toggle**: Persistent theme switcher in the navbar saved in `localStorage`.
- **100% Responsive**: Mobile-first CSS Grid & Flexbox layouts, collapsible mobile navigation drawer, touch-friendly modals, and a sticky mobile cart/checkout bar across mobile (`360px`), tablet (`768px`), and desktop (`1440px`).

### 2. Smart Shopping & AI-Powered Features
- **Smart Instant Search & Voice Search**: Live autocomplete dropdown with product thumbnails, category tags, prices, persistent recent searches, and Web Speech API voice search with graceful fallback.
- **AI Shopping Concierge Chatbot**: Floating assistant widget with quick-prompt chips (*"Gifts under ₹2,000"*, *"Best outfits for men"*, *"Track my order"*, *"Return policy"*) and clickable in-chat product cards.
- **Smart Size & Fit Advisor**: Interactive *"Find My Size"* calculator inside product Quick-View modals (Height, Weight, Fit Preference → auto-calculates and selects `XS–XXL`).
- **Smart Bundle Recommender ("Frequently Bought Together")**: Suggests complementary products inside Quick-View and the Cart drawer with one-click **"Add Bundle (Save 15%)"**.
- **Live Flash Sale & Scarcity Indicators**: Real-time ticking countdown timer on the hero banner and dynamic low-stock progress bars (*"Only 3 left in stock!"*).

### 3. Complete Storefront & 3-Step Checkout
- **User Account & Order History**: Sign In / Register modal, one-click **Demo Customer Login**, saved delivery address, and **My Orders** modal with live 4-stage status timelines (`Confirmed → Packed → Shipped → Delivered`).
- **Advanced Filtering & Sorting**: Filter by Category (`All`, `Men`, `Women`, `Footwear`, `Accessories`, `Smart Tech`), Max Price range slider, Minimum Rating (`4.0★+`, `4.5★+`, `4.8★+`), *Hide Out-of-Stock* toggle, and Sort selector.
- **Interactive Product Cards & Quick-View Modal**: Multi-image gallery switcher, clickable color swatches, size pills, customer reviews, and *Add to Bag* / *Buy Now*.
- **Persistent Wishlist Drawer**: Live badge counter and one-click *Move to Cart*.
- **Smart Slide-Over Cart**: Live quantity controls, free-shipping threshold progress bar (`₹2,999`), promo code engine, bundle savings, and itemized GST/subtotal breakdown.
- **3-Step Checkout & Printable Digital Invoice**:
  1. Shipping Details (auto-filled when logged in)
  2. Payment Method Selector (UPI / Instant QR Code preview, formatted Credit/Debit Card, or Cash on Delivery)
  3. Order Confirmation (`#ORD-XXXX`) with printable (`window.print()`) and downloadable Digital Invoice receipt.

### 4. Seller / Admin Inventory Dashboard
- **Live Store Analytics**: KPI cards (Total Revenue, Total Orders, Active Products, Low-Stock Alerts) and visual category sales bars.
- **Product & Stock Manager**: Add new products directly to the live storefront, adjust stock (`+/-`), toggle Out-of-Stock, or delete items.
- **Order Fulfillment & CSV Export**: Update order statuses, reset demo store data, and export all orders as a real `.csv` file.

---

## 🔑 Demo Credentials & Coupon Codes

| Feature | Value | Notes |
| :--- | :--- | :--- |
| **Admin Dashboard PIN** | `admin123` | Click **Admin Panel** in the navbar |
| **Customer Demo Login** | One-Click Button | Inside **Sign In** modal (`aarav@aurevei.com`) |
| **Promo Code (10% Off)** | `SMART10` | Apply inside the Shopping Cart drawer |
| **Promo Code (20% Off)** | `WELCOME20` | Apply inside the Shopping Cart drawer |

---

## 📁 Folder Structure

```text
smart-ecommerce-store/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── products.js
│   └── app.js
└── README.md
```

---

## 🛠️ Tech Stack
- **HTML5** (Semantic markup, ARIA accessibility)
- **CSS3** (Custom properties, CSS Grid, Flexbox, Glassmorphism, `@media print`)
- **Vanilla JavaScript (ES6+)** (Modular IIFE architecture, `localStorage`, Web Speech API, Blob CSV/Receipt export)

---

## 🚀 Deploy Live on GitHub Pages

1. Create a new repository on GitHub (e.g., `aurevei-smartstore`).
2. Upload the contents of `smart-ecommerce-store/` (`index.html`, `css/`, `js/`, `README.md`) to the root of your `main` branch.
3. Go to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~30–60 seconds and open your live GitHub Pages URL (`https://<your-username>.github.io/aurevei-smartstore/`).
