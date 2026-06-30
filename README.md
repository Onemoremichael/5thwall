# 5th Wall

A browser-fullscreen prototype for a calm, living storybook forest: layered Three.js parallax, deterministic tiny world events, quiet hotspots, and a local-only Gemini asset-generation pipeline.

## Quick Start

```bash
npm install
npm run dev
```

Open the local URL Vite prints, usually <http://127.0.0.1:5173>.

## Gemini Asset Pipeline

Add your key to `.env.local`:

```env
GEMINI_API_KEY=your_key_here
# Optional. Defaults to Nano Banana Pro / Gemini 3 Pro Image.
GEMINI_IMAGE_MODEL=gemini-3-pro-image
```

Then run:

```bash
npm run generate:assets
```

The browser app does not read `GEMINI_API_KEY`. Generated art is a local build-time step, and the app only loads static assets.

If the key/project does not have quota for `gemini-3-pro-image`, use the documented Nano Banana 2 model temporarily:

```bash
GEMINI_IMAGE_MODEL=gemini-3.1-flash-image npm run generate:assets
```

## Checks

```bash
npm run typecheck
npm run build
```

The build also scans `dist/` to make sure Gemini secret names are not present in client output.
