# kylin-atom12.github.io

Personal developer portfolio and showcase for **kylin-atom12**, built with pure HTML, CSS, and JavaScript for instant GitHub Pages deployment.

## Structure

```text
.
├── .nojekyll           # Serves static files directly on GitHub Pages
├── index.html          # Main semantic portfolio page
├── css/styles.css      # Dark-mode theme, grid layout, spotlight & reveal styles
├── js/main.js          # Navigation, filters, clipboard toast, and GitHub repo feed
└── assets/favicon.svg  # Vector monogram icon
```

## Local Preview

Run any static HTTP server from the repository root:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploying to GitHub Pages

When you're ready to publish to `https://kylin-atom12.github.io`:

```bash
git add .
git commit -m "Build initial personal portfolio website"
git push -u origin main
```
