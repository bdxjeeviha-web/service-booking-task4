# Assumptions, Decisions, Inputs & Limitations

## Inputs (Synthetic Only)
- `data/mock-input.json` — Supplied 24 synthetic service records (`SERVICE-0001` to `SERVICE-0024`).
- `data/data-dictionary.csv` — Supplied field definitions (`service_id`, `name`, `duration_min`, `price`, `available_slot`).
- `data/practice-data.csv` — CSV mirror generated strictly from the supplied synthetic `mock-input.json` for reproducibility.
- No passwords, API keys, real customer records, or production systems are used.

## Key Decisions
- **Zero-dependency static architecture:** Plain HTML5, CSS3, and ES modules ensure immediate browser preview, fast load times, and reliable GitHub Pages deployment with no build secrets.
- **Built-in QA controls:** Included a **Simulate Failed Request (QA)** toggle and **Simulate failed booking submission** checkbox so reviewers can directly verify error states before previewing or deploying.
- **Accessibility & mobile-first layout:** Used a skip-to-content link, semantic landmarks, `aria-invalid`, `role="alert"`, global `:focus-visible` outlines, 44px minimum button heights, and a responsive CSS Grid.
- **CI quality gate:** GitHub Actions runs `node tests/smoke-check.mjs` and blocks deployment to GitHub Pages if any structural, schema, or accessibility check fails.

## Assumptions
- All service durations (`duration_min`), prices (`price`), and time slots (`available_slot`) are fictional practice values.
- A simulated booking is considered valid only when the chosen time slot matches the selected service's `available_slot`.

## Limitations
- **Client-side only:** Bookings are stored in browser memory for the current session only and reset on page reload (no backend database or double-booking lock).
- **Simulated network failure:** The QA failure toggles simulate fetch/submit failures client-side; no live backend API exists.
- **Manual visual evidence required:** Automated Node checks verify structure and logic hooks; reviewers should attach screenshots from the live GitHub Pages URL before marking manual cases as `PASS`.
