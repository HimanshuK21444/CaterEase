# 🍽️ CaterEase

A modern, bilingual (English/Hindi) catering management web application for creating, managing, and exporting professional catering menus.

## ✨ Features

- **Menu Management** — Create and organize catering menus with categorized items
- **Bilingual Support** — Seamlessly switch between English and Hindi
- **Ingredient Tracking** — Manage ingredients with automatic translation
- **Menu Review & Export** — Preview menus in a print-ready A4 layout and export to `.docx`
- **Order History** — Track and review past catering orders
- **Settings Panel** — Customize business details, branding, and preferences

## 🛠️ Tech Stack

- **HTML5** / **CSS3** / **Vanilla JavaScript** (ES Modules)
- Client-side SPA with hash-based routing
- No build tools required — runs directly in the browser

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge)
- A local HTTP server (required for ES modules)

### Run Locally

You can use any static file server. For example, with Python:

```bash
# Python 3
python -m http.server 8000

# Then open http://localhost:8000 in your browser
```

Or with Node.js:

```bash
npx serve .
```

## 📁 Project Structure

```
CaterEase/
├── index.html          # Entry point
├── css/
│   └── style.css       # All styles
└── js/
    ├── app.js          # Application bootstrap
    ├── router.js       # Hash-based SPA router
    ├── store.js        # State management
    ├── data.js         # Default data & translations
    ├── translate.js    # Translation utility
    └── pages/
        ├── home.js         # Dashboard
        ├── menu.js         # Menu builder
        ├── menuItems.js    # Item management
        ├── menuReview.js   # Print-ready preview & export
        ├── ingredients.js  # Ingredient management
        ├── history.js      # Order history
        └── settings.js     # App settings
```

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Himanshu Kesarwani**
