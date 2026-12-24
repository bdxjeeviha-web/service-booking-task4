import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const errors = [];
const results = [];

function record(id, testCase, passed, detail) {
  results.push({ id, testCase, passed, detail });
  if (!passed) errors.push(`${id} (${testCase}): ${detail}`);
}

// Check 1: Validate mock-input.json schema & normal records (T01)
const mockPath = path.join(root, "data", "mock-input.json");
let services = [];
try {
  services = JSON.parse(fs.readFileSync(mockPath, "utf8"));
  const validShape =
    Array.isArray(services) &&
    services.length === 24 &&
    services.every(
      (s) =>
        typeof s.service_id === "string" &&
        /^SERVICE-\d{4}$/.test(s.service_id) &&
        typeof s.name === "string" &&
        typeof s.duration_min === "number" &&
        s.duration_min > 0 &&
        typeof s.price === "number" &&
        s.price > 0 &&
        /^\d{2}:\d{2}$/.test(s.available_slot)
    );
  record("T01", "Normal input schema (mock-input.json)", validShape, `Loaded ${services.length} valid synthetic services.`);
} catch (err) {
  record("T01", "Normal input schema (mock-input.json)", false, err.message);
}

// Check 2: index.html mobile viewport, keyboard skip-link, ARIA live regions, and local asset integrity
const indexPath = path.join(root, "index.html");
if (fs.existsSync(indexPath)) {
  const html = fs.readFileSync(indexPath, "utf8");
  record("M01", "Mobile viewport meta tag", /name=["']viewport["']/i.test(html), "Viewport meta tag verified.");
  record("K01", "Keyboard skip link present", /class=["']skip-link["']/i.test(html), "Skip-to-main link verified.");
  record("A01", "ARIA live/alert regions present", /role=["']alert["']/i.test(html) && /aria-live=/i.test(html), "Error and status regions verified.");

  const localRefs = [...html.matchAll(/(?:src|href)=["'](?!https?:\/\/|\/\/|#|mailto:|tel:)([^"']+)["']/gi)]
    .map((m) => m[1].split("?")[0]);
  const missingRefs = localRefs.filter((ref) => !fs.existsSync(path.join(root, ref)));
  record("S01", "Local asset references", missingRefs.length === 0, missingRefs.length === 0 ? "All local assets exist." : `Missing: ${missingRefs.join(", ")}`);
} else {
  record("S01", "index.html exists", false, "Missing index.html");
}

// Check 3: Failed-request simulation and constraint validation hooks exist in app.js
const appPath = path.join(root, "app.js");
if (fs.existsSync(appPath)) {
  const js = fs.readFileSync(appPath, "utf8");
  record("F01", "Failed request handling hook", /simulateFailToggle/.test(js) && /non-existent-endpoint\.json/.test(js), "Fetch error fallback & retry UI present.");
  record("T03", "Slot mismatch constraint check", /slotSelect\.value !== svc\.available_slot/.test(js), "Constraint violation check verified.");
} else {
  record("F01", "app.js exists", false, "Missing app.js");
}

for (const r of results) {
  console.log(`[${r.passed ? "PASS" : "FAIL"}] ${r.id} - ${r.testCase}: ${r.detail}`);
}

if (errors.length > 0) {
  console.error("\nValidation FAILED:\n- " + errors.join("\n- "));
  process.exit(1);
}

console.log("\nAll automated QA checks PASSED.");
