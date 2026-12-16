# Contributing to MediMind

Thanks for your interest in improving MediMind.

## Setup

```bash
git clone https://github.com/vanshrajput578/Medimind.git
cd Medimind
npm install
cp .env.example .env   # add your GEMINI_API_KEY
npm run dev
```

## Before you push

- Run `npm run lint` (TypeScript check) and `npm run build`.
- Never commit a real API key or a filled `.env` file. Keys belong in environment variables or your host's Secrets panel only.
- Keep medical safety rules intact: no definitive diagnosis, no prescription medicines or dosages, and emergency red-flag handling must stay first.

## Pull requests

- One change per PR, with a clear title.
- Describe what changed and how you tested it.
