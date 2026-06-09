# 🏏 ZNYK Cricket — 3D Cricket Kits Store

A professional, fully **3D animated** ecommerce web application for a cricket-kits
shop. Browse pro-grade bats, balls, gloves, helmets and full kits — each presented
in interactive 3D — add to cart and check out.

- **Frontend:** React (Create React App — *not* Vite) + Three.js (React Three Fiber + drei)
- **Backend:** Django + Django REST Framework
- **Styling:** Separate responsive CSS files, single professional colour theme (deep cricket green)
- **3D:** Interactive hero scene, a live floating-ball backdrop behind the whole app,
  3D product viewer on each product page, and 3D-tilt product cards.

---

## Project structure

```
Znyk/
├── backend/                # Django project (settings, urls)
├── store/                  # Django app: models, serializers, DRF viewsets, admin
│   └── management/commands/seed_data.py   # demo catalogue seeder
├── manage.py
├── requirements.txt
├── db.sqlite3
└── frontend/               # React (CRA) app
    ├── public/
    └── src/
        ├── api/api.js              # axios API service
        ├── context/CartContext.js  # cart state (localStorage persisted)
        ├── components/
        │   ├── Navbar / Footer / ProductCard / Loader  (.js + .css each)
        │   └── three/              # 3D engine
        │       ├── CricketModels.js     # procedural bat / ball / stumps
        │       ├── HeroScene.js         # homepage hero 3D scene
        │       ├── BackgroundScene.js   # app-wide floating 3D backdrop
        │       └── Product3DViewer.js   # 3D viewer on product pages
        └── pages/              # Home, Shop, ProductDetail, Cart, Checkout,
                                #   OrderSuccess, About, Contact, NotFound (.js + .css)
```

Every component has its **CSS in a separate file**. The single colour theme lives in
`frontend/src/index.css` as CSS custom properties (`--green-*`, `--accent`, etc.).

---

## Getting started

### 1. Backend (Django) — port 8000

```bash
cd Znyk
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data          # loads 8 categories + 20 demo products
python manage.py runserver          # http://127.0.0.1:8000
```

Admin panel: http://127.0.0.1:8000/admin/ — user **admin** / pass **admin12345**
(created during setup; change it for anything real).

API root: http://127.0.0.1:8000/api/

| Endpoint | Purpose |
|---|---|
| `GET /api/categories/` | list categories |
| `GET /api/products/` | list products (`?category=`, `?search=`, `?ordering=`, `?featured=1`) |
| `GET /api/products/featured/` | featured products |
| `GET /api/products/<slug>/` | product detail |
| `POST /api/orders/` | place an order |
| `POST /api/contact/` | send a contact message |

### 2. Frontend (React) — port 3000

```bash
cd frontend
npm install
npm start                           # http://localhost:3000
```

The frontend reads the API base from `frontend/.env`
(`REACT_APP_API_URL=http://127.0.0.1:8000/api`).

Run **both** servers at once for the full experience.

---

## Features

- 🧊 **Fully 3D**: hero scene, animated floating-ball background on every page,
  rotatable 3D product viewer, and cursor-tracking 3D-tilt product cards.
- 🛒 Cart with quantity controls, persisted to `localStorage`.
- 💳 Checkout that creates real orders in the database and decrements stock.
- 🔎 Category filtering, search and sorting.
- 📱 Fully responsive (desktop / tablet / mobile) with a single green theme.
- ⚙️ Django admin to manage products, categories, orders and messages.

## Production build

```bash
cd frontend && npm run build        # outputs static bundle to frontend/build/
```
