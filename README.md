# Service Booking Website (Simulated) — Swynex Task 04: Test and Deploy

A mobile-first, keyboard-accessible **simulated service booking website** built with synthetic practice data, automated CI validation, and GitHub Pages deployment.

## Original-to-Output Workflow
1. **Input (`data/`):** Supplied `mock-input.json` (24 synthetic services), `data-dictionary.csv`, and synthetic `practice-data.csv`.
2. **Application (`index.html`, `styles.css`, `app.js`):** Responsive catalog with slot filtering, accessible booking form, constraint checks, and QA failed-request toggles.
3. **Automated Validation (`tests/smoke-check.mjs`):** Verifies JSON schema, mobile viewport meta tag, keyboard skip link, ARIA alert regions, local asset paths, and failure/constraint hooks.
4. **CI/CD (`.github/workflows/test-and-deploy.yml`):** Runs automated checks on every push to `main` and deploys to GitHub Pages only when checks pass.
5. **QA & Documentation (`docs/`):** `validation-results.csv` (matching `validation-template.csv`) and `DECISIONS.md`.

## How to Run Locally
```bash
# 1. Run automated QA checks
node tests/smoke-check.mjs

# 2. Serve locally (required for fetch("data/mock-input.json"))
python3 -m http.server 8000
# Open http://localhost:8000
```

## How to Deploy on GitHub Pages
1. Upload all files in this folder to your GitHub repository (`main` branch).
2. Go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Push to `main` (or trigger **Actions → Test and Deploy (Swynex Task 04) → Run workflow**).
4. Once green, open the generated GitHub Pages URL to capture mobile, keyboard, and failed-request screenshots for `docs/validation-results.csv`.

## Assumptions & Limitations
See [`docs/DECISIONS.md`](docs/DECISIONS.md).
