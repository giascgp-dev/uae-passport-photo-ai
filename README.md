# UAE Passport Photo AI — Free Browser Editor

A Next.js app that prepares a basic passport-style portrait entirely in the visitor's browser. It does not call an AI API, does not require an API key, and does not upload the selected photo to the app server.

## Features
- JPG, PNG and WEBP input (15 MB maximum)
- Center crop to 3:4 portrait canvas (600 × 800 output)
- Brightness and contrast adjustments
- Optional edge-connected whitening of near-white background pixels
- Download as JPEG
- Fixed preparation instructions are not user-editable

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy for free

1. Create a free GitHub account and upload this project as a repository.
2. Create a Vercel account and import the GitHub repository.
3. Keep the default Next.js build settings and deploy. No environment variables or API key are needed.
4. Vercel provides a free `*.vercel.app` URL. Free-plan limits and terms apply; custom domains usually cost extra.

## Important limitations
This is not generative AI. It cannot identify/center a face, alter facial expression, retouch skin, brighten eyes, or reliably remove complex/coloured backgrounds. Background whitening is a simple edge-connected near-white pixel operation and may affect light clothing/hair touching the edges. The crop is centered on the whole image, not face-aware. Review the output before use. No guarantee of acceptance by UAE ICA, MOHRE, or any authority; follow the current authority-specific photo specifications.

## Privacy
The image is processed using the browser's Canvas API and is not sent to an app backend. Vercel hosts the static/server-rendered app code; no image-processing API route is included.
