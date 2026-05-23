# Agents

## Cursor Cloud specific instructions

### Overview
This is a Three.js learning project using Vite as the dev server and bundler.

### Services
| Service | Command | Port | Notes |
|---------|---------|------|-------|
| Dev server | `npm run dev` | 5173 | Vite dev server with HMR; binds `0.0.0.0` |

### Common commands
- **Dev server**: `npm run dev`
- **Lint**: `npm run lint`
- **Build**: `npm run build`
- **Preview build**: `npm run preview`

### Notes
- No database or external services are required.
- The Vite dev server supports hot module replacement (HMR) — changes to JS/CSS are reflected instantly in the browser without a full reload.
- Three.js addon imports use the `three/addons/` path (e.g., `three/addons/controls/OrbitControls.js`).
- The build output is in `dist/` (gitignored).
