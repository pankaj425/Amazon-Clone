# Amazon Clone — Expert Frontend

A polished, production-style Amazon-inspired storefront built with **HTML, CSS, and vanilla JavaScript only**. This is a **frontend-only demo**: no backend, no real payments, no accounts — all state is simulated in the browser.

## Project Preview

![Amazon Clone Screenshot](./amazon-clone.png)

## What's included

- **Responsive layout** – desktop, tablet, and mobile navigation with a mobile bottom tab bar
- **Sticky header** with scroll progress, delivery location picker, search with suggestions, account, orders, cart, and wishlist
- **Smart search** with recent searches, keyboard arrow navigation, highlighted matches, and product-name suggestions
- **Hero carousel** with autoplay, hover pause, arrows, and indicators
- **Category tiles** with clickable product category filtering
- **Today's deals** horizontally scrollable product rail with live countdown timer
- **Recently viewed rail** that remembers the last six products opened in quick view
- **Product catalog** with 18 products across 6 categories, all priced in Indian rupees (₹) with Indian digit grouping
- **Filters & sorting** by category, rating, price, brand, discount, deals, Prime, and sort order, with removable active-filter pills
- **Product cards** with ratings, discounts, stock, wishlist, quick view, compare, and Add to cart
- **Compare tray** – select up to four products and open a side-by-side comparison table
- **Wishlist drawer** – save items, review them, and add them all to the cart
- **Quick view modal** with full product details and focus trapping
- **Cart drawer** with quantity controls, subtotal, free-delivery tracker, and checkout demo action
- **Sign-in and location modals** (demo only, saved in `localStorage`)
- **Toasts** for all user actions
- **Side menu** for browsing categories on any screen
- **Accessible touches** – skip link, single main landmark, semantic heading order, labelled icon controls, focus trapping, keyboard activation, visible focus states, and `prefers-reduced-motion` support

## Tech stack

- HTML5
- CSS3 (custom properties, grid, flexbox, transitions, responsive media queries)
- JavaScript (ES6+, DOM APIs, `localStorage`)

## Project structure

```text
amazon clone/
├── index.html
├── styles.css
├── app.js
├── amazon-clone.png
└── *.jpg/webp
```

## How to run

Open `index.html` directly in a browser, or serve the folder with any static server:

```bash
cd "amazon clone"
[python -m http.server 8000](https://pankaj425.github.io/Amazon-Clone/)
```

Then visit `http://localhost:8000`.

## Notes

- Product images are loaded from Unsplash; an internet connection is needed for them to appear.
- All user data (cart, wishlist, recently viewed, compare list, recent searches, name, location) is stored only in the browser's `localStorage`.
- Prices are demo values shown in INR (₹) using `Intl.NumberFormat('en-IN')`; free delivery kicks in at ₹3,000.
- Checkout, sign-in, and orders are demo interactions — no real requests are made.
