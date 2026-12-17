![MediMind banner](assets/banner.svg)

# MediMind — AI Healthcare Assistant

MediMind is an AI healthcare triage chatbot with doctor appointment booking, built for Indian users. It understands **Hindi, English, and Hinglish** (Hindi in Roman script), gives safe symptom guidance, and raises emergency red-flag alerts when symptoms look serious.

> MediMind does not diagnose or prescribe. It offers possible common causes and supportive care guidance only. For emergencies, call **112** or **108** and reach the nearest hospital.

**Live demo:** https://medimind-3.ai.studio

## Screenshots

### Home

![MediMind home page](assets/screenshot-home.png)

### AI Chat

![MediMind AI Chat](assets/screenshot-ai-chat.png)

### Doctors

![MediMind doctors page](assets/screenshot-doctors.png)

### Bookings

![MediMind bookings page](assets/screenshot-bookings.png)

### Profile

![MediMind profile page](assets/screenshot-profile.png)



## Features

- **Multilingual chat** — replies in the same language you write in: Hindi, English, or Hinglish
- **Safe symptom guidance** — asks follow-up questions (duration, severity, age, related symptoms) before advising
- **Emergency red-flag detection** — chest pain, breathing trouble, stroke signs, heavy bleeding and similar symptoms trigger an immediate emergency alert
- **Doctor appointment booking** — browse doctors and book appointments
- **Medicines, profile, and home sections** — organized, mobile-friendly UI

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS 4, Motion, Lucide icons
- **Backend:** Express server (`server.ts`) — the Gemini API key stays server-side and never reaches the browser
- **AI:** Google Gemini via `@google/genai`
- **Build:** Vite

## Getting Started

### Prerequisites

- Node.js 18 or newer
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Setup

```bash
git clone https://github.com/vanshrajput578/Medimind.git
cd Medimind
npm install
cp .env.example .env
```

Open `.env` and set your key:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Run

```bash
npm run dev
```

The app runs on `http://localhost:3000` by default (set `PORT` in `.env` to change it).

### Other scripts

```bash
npm run build    # production build
npm run lint     # TypeScript type check
npm start        # run the server
```

## Project Structure

```text
server.ts            Express server + Gemini chat endpoint (key stays here)
src/
  components/        UI sections: home, chat, doctors, appointments,
                     medicines, profile, layout, common
  context/           App state
  data/              Doctor data
  types/             TypeScript types
  utils/             Helpers
```

## Security

- The Gemini API key is read from the `GEMINI_API_KEY` environment variable on the server only.
- `.env` is git-ignored; only `.env.example` (with a placeholder) is committed.
- Never hardcode a real key in source code or commit a filled `.env` file.

## Disclaimer

This project is for educational purposes. It is not a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified doctor for health concerns.
