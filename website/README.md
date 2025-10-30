# Animal Diversity — Static Sample Website

This is a small static website that displays scientific data, images, and articles for a few sample animal species.

Files created under `website/`:

- `index.html` — main page and search UI
- `css/styles.css` — styling
- `js/script.js` — data loading, search, and detail view logic
- `data/species.json` — sample dataset (add species here)
- `images/*.svg` — sample SVG illustrations

How to run (PowerShell on Windows):

1. Open PowerShell and change to the website folder:

```powershell
cd "d:\animal diversityyy\website"
```

2. Start a local static server. If you have Python installed (recommended):

```powershell
python -m http.server 8000
```

3. Open http://localhost:8000 in your browser.

Notes and next steps:

- To add more species, edit `data/species.json`. Follow the existing object schema (id, common_name, scientific_name, taxonomy, description, images, articles, etc.).
- Images are referenced relative to `images/`. You can replace the placeholder SVGs with real photos; prefer optimized JPEG/WEBP for photos.
- If you want a richer backend (search indexing, larger datasets), I can add a small Node/Express API and/or integrate Lunr/Elasticlunr for client-side fuzzy search.
