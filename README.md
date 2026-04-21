# Praktika Web (Feature Clone Starter)

This project is a web foundation inspired by Praktika's core learning loop:

- Tutor marketplace with persona + level positioning
- Roleplay lesson chat with instant coaching feedback
- Progress dashboard with streaks and weak-skill tracking

## Stack

- Next.js (App Router)
- TypeScript
- Plain CSS (for fast prototyping)

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Free offline voice mode (no paid APIs)

The lesson uses **browser-only** speech features:

- `SpeechRecognition` / `webkitSpeechRecognition` for dictation (where supported)
- `speechSynthesis` for tutor playback
- Progress is stored locally in `localStorage` on the device

If microphone access fails on mobile over `http://<LAN-IP>` that is normal in many browsers:
use `localhost` on the same machine, or expose your dev server over **HTTPS** (example: Cloudflare Tunnel / ngrok free tier).

## Optional free LLM API (no card required on some tiers)

You can enable smarter tutor replies with OpenRouter free models:

1. Create an OpenRouter account and API key.
2. Add environment variable in Netlify or local:

```bash
OPENROUTER_API_KEY=your_key
OPENROUTER_FREE_MODEL=meta-llama/llama-3.1-8b-instruct:free
```

3. In lesson UI, toggle **Free LLM ON**.

If key/rate-limit fails, the app automatically falls back to local coaching logic.

## Deploy on Netlify (free)

This repo includes `netlify.toml` and Next.js Netlify plugin setup.

### Quick deploy

1. Push the repo to GitHub.
2. In Netlify: **Add new site** -> **Import from Git**.
3. Build command: `npm run build` (auto from `netlify.toml`)
4. Publish directory: `.next` (handled by plugin)
5. Optional env vars:
   - `OPENROUTER_API_KEY`
   - `OPENROUTER_FREE_MODEL`

After deploy, open your Netlify URL on mobile.

## Current routes

- `/` landing page
- `/login` auth placeholder
- `/tutors` tutor selection hub
- `/lesson/[tutorId]` roleplay lesson screen
- `/progress` progress analytics view

## Next milestones to match Praktika more closely

1. Real auth + subscriptions (optional, can self-host Supabase later)
2. Multi-device sync (sync `localStorage` profiles to your own backend when you want)
3. Optional cloud voice models (OpenAI/Azure) behind feature flags - **never required for local demo**
4. Mobile-first responsive polish + streak notifications
