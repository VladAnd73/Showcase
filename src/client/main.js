// Progressive enhancement only: the page is complete without this file.
// Loaded as <script type="module" src="/assets/main.js"> (deferred by default, CSP script-src 'self').
// BUILD STEP: scroll-spy, filter chips, compact toggle, copy email (spec 5.8, design 5).
import { matchRoles, resultLine } from './filter-core.js';

for (const el of document.querySelectorAll('[data-js-only]')) el.hidden = false;

// Keep the imports referenced until the build step wires them up.
export { matchRoles, resultLine };
