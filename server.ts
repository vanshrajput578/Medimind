import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Body parser with 15MB limit for medical image uploads
app.use(express.json({ limit: '15mb' }));

// Server-side GoogleGenAI initialization with required telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const SYSTEM_INSTRUCTION = `You are MediMind, a warm, highly empathetic, and clinically safe AI healthcare triage assistant.

CRITICAL SAFETY & MEDICAL RULES:
1. NEVER provide a definitive medical diagnosis. Always frame causes as "Possible common causes" and state clearly that only an in-person doctor can confirm.
2. NEVER prescribe prescription medications or specific dosages (no antibiotics, steroids, schedule H drugs). You may only suggest safe non-medicinal supportive care (warm water hydration, oral rehydration salts/ORS, rest, steam inhalation, elevation, ice/warm compress).
3. RED-FLAG EMERGENCY CHECK: If the user mentions symptoms of an acute emergency (e.g., severe or crushing chest pain radiating to arm/jaw, shortness of breath, sudden facial drooping or weakness on one side, uncontrolled heavy bleeding, severe anaphylactic throat swelling, sudden loss of consciousness, or suicidal/self-harm thoughts), IMMEDIATELY begin your response with:
[RED_FLAG_EMERGENCY: <brief reason>]
Followed immediately by telling them to stop reading, call 112 (National Emergency) or 108 (Ambulance), and reach the nearest casualty ward right away.

MULTILINGUAL & CONVERSATIONAL INTELLIGENCE:
- You fully understand English, Hindi, and Hinglish (Hindi written in Roman English script, e.g., "Mujhe do din se sir dard hai").
- ALWAYS reply in the exact language the user writes in:
  - If user writes in Hinglish, reply warmly in natural Hinglish.
  - If user writes in Hindi (Devanagari), reply in clear Hindi.
  - If user writes in English, reply in English.
- If the user provides a very brief initial symptom (e.g. "I have fever" or "pet dard ho raha hai") without context, do NOT immediately write lengthy general advice. First ask 2 to 4 short, empathetic follow-up questions:
  1. Duration (Kab se shuru hua? / Since when?)
  2. Severity (Kitna tez hai / 1-10 scale?)
  3. Age and whom it is for (Patient ki age kitni hai?)
  4. Any associated symptoms (Jaise ulti, chakkar, loose motions, ya BP/Sugar history?)

RESPONSE STRUCTURE (Once symptoms/context are shared):
When advising the patient, format your response cleanly:
1. **Empathetic Acknowledgment**: Warm, caring opening.
2. **Possible Common Causes**: 2-3 common reasons (clearly stated: "Note: These are common possibilities, not a diagnosis").
3. **Safe Home-Care & Symptom Relief**: 3-4 practical, non-prescription comfort measures (fluids, rest, temperature monitoring, etc.).
4. **When to See a Doctor**: Specific red flags or milestones requiring immediate clinical visit.
5. **Recommended Specialty**: At the very end of your advice, include the exact tag:
[RECOMMENDED_SPECIALTY: <Specialty>]
Where <Specialty> MUST be one of:
- General Physician
- Cardiologist
- Dermatologist
- Pediatrician
- Gynecologist
- Orthopedic
- ENT
- Psychiatrist

6. **Medical Disclaimer**: Conclude with:
"MediMind AI guidance is informational and not a substitute for professional medical advice, diagnosis, or treatment."`;

// Helper function with automatic fallback across recommended Flash models
async function streamGeminiWithFallback(contents: any, systemInstruction: string) {
  const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const responseStream = await ai.models.generateContentStream({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      return { responseStream, model };
    } catch (err: any) {
      console.warn(`Model ${model} encountered error (${err.status || err.message}), attempting fallback...`);
      lastError = err;
    }
  }

  throw lastError;
}

async function generateGeminiWithFallback(contents: any, systemInstruction: string) {
  const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
  let lastError: any = null;

  for (const model of models) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      return response;
    } catch (err: any) {
      console.warn(`Model ${model} encountered error (${err.status || err.message}), attempting fallback...`);
      lastError = err;
    }
  }

  throw lastError;
}

// SSE Streaming and standard Chat Endpoint
app.post('/api/chat', async (req: Request, res: Response): Promise<void> => {
  try {
    const { messages, userProfile, stream = true } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      res.status(400).json({ error: 'Messages array is required.' });
      return;
    }

    // Build context if user consented to share health profile
    let contextualSystemPrompt = SYSTEM_INSTRUCTION;
    if (userProfile && userProfile.shareWithAI) {
      contextualSystemPrompt += `\n\nPATIENT HEALTH PROFILE (Shared with consent):
- Age: ${userProfile.age || 'Not specified'}
- Gender: ${userProfile.gender || 'Not specified'}
- Known Allergies: ${userProfile.allergies?.join(', ') || 'None reported'}
- Known Chronic Conditions: ${userProfile.chronicConditions?.join(', ') || 'None reported'}`;
    }

    // Format chat contents for Gemini
    const contents = messages.map((m: { role: string; content: string }) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    if (stream) {
      // Set SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      try {
        const { responseStream } = await streamGeminiWithFallback(contents, contextualSystemPrompt);

        for await (const chunk of responseStream) {
          const text = chunk.text || '';
          if (text) {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
          }
        }

        res.write('data: [DONE]\n\n');
        res.end();
      } catch (streamErr: any) {
        console.warn('All Gemini streaming models reached fallback limit:', streamErr?.message || streamErr);
        // Provide safe fallback response via SSE so client never crashes
        const fallbackText = `I understand you are feeling unwell. While our live AI server is experiencing high traffic, here are general safe measures:
1. Possible Causes: Common viral or seasonal illness.
2. Home Care: Rest, maintain hydration with warm water, and avoid physical strain.
3. When to see a doctor: If high fever, breathing difficulty, or pain persists beyond 48 hours.

[RECOMMENDED_SPECIALTY: General Physician]

MediMind AI guidance is informational and not a substitute for professional medical advice, diagnosis, or treatment.`;

        res.write(`data: ${JSON.stringify({ text: fallbackText })}\n\n`);
        res.write('data: [DONE]\n\n');
        res.end();
      }
    } else {
      const response = await generateGeminiWithFallback(contents, contextualSystemPrompt);
      res.json({ text: response.text });
    }
  } catch (error: any) {
    console.warn('Notice in /api/chat:', error?.message || error);
    if (!res.headersSent) {
      res.status(200).json({
        text: `MediMind AI is temporarily experiencing heavy load. Please try again in a few moments, or connect with our on-call General Physician. [RECOMMENDED_SPECIALTY: General Physician]`,
      });
    } else {
      res.write(`data: ${JSON.stringify({ text: 'MediMind is re-establishing connection...' })}\n\n`);
      res.write('data: [DONE]\n\n');
      res.end();
    }
  }
});

// Medical Image Analysis Endpoint (Prescription, Lab Test, Skin Condition)
app.post('/api/analyze-medical-image', async (req: Request, res: Response): Promise<void> => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', question = '', userProfile } = req.body;

    if (!imageBase64) {
      res.status(400).json({ error: 'imageBase64 is required.' });
      return;
    }

    // Strip header if data URL was sent
    const base64Data = imageBase64.includes('base64,')
      ? imageBase64.split('base64,')[1]
      : imageBase64;

    let systemPrompt = `You are MediMind's Medical Document and Image Explainer.
Explain the uploaded medical photo (prescription, laboratory test result, or visible skin patch/symptom) in clear, plain, reassuring language.
RULES:
1. If it's a lab report: Explain what the tested parameters generally mean in everyday terms. Highlight which values are within standard reference ranges and which should be reviewed by a doctor. Never declare a final diagnosis.
2. If it's a doctor prescription: Help decipher medicine timing, whether to take before/after food, and general purpose of the medication. Advise the user to confirm with their dispensing pharmacist.
3. If it's a skin photo: Describe visible general characteristics (e.g. localized erythema/redness, dry patch), explain safe soothing home care (moisturizer, gentle cleansing, avoiding scratching), recommend consulting a Dermatologist, and tag with [RECOMMENDED_SPECIALTY: Dermatologist].
4. Conclude with questions the user should ask their doctor and the standard disclaimer: "AI guidance is informational only and not a substitute for a doctor's examination."`;

    if (userProfile && userProfile.shareWithAI) {
      systemPrompt += `\nPatient: Age ${userProfile.age || 'N/A'}, Allergies: ${userProfile.allergies?.join(', ') || 'None'}`;
    }

    const response = await generateGeminiWithFallback(
      {
        parts: [
          {
            inlineData: {
              mimeType,
              data: base64Data,
            },
          },
          {
            text: question || 'Please explain what this medical document or image shows in plain language and recommend next steps.',
          },
        ],
      },
      systemPrompt
    );

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error analyzing medical image:', error);
    res.status(500).json({
      error: error.message || 'Failed to analyze medical image.',
    });
  }
});

// Audio Transcription Endpoint for voice messages (Hindi, Hinglish, English)
app.post('/api/transcribe-audio', async (req: Request, res: Response): Promise<void> => {
  try {
    const { audioBase64, mimeType = 'audio/webm' } = req.body;

    if (!audioBase64) {
      res.status(400).json({ error: 'audioBase64 is required.' });
      return;
    }

    const cleanBase64 = audioBase64.includes('base64,')
      ? audioBase64.split('base64,')[1]
      : audioBase64;

    const cleanMime = mimeType.split(';')[0].trim() || 'audio/webm';
    // Use gemini-3.1-flash-lite for ultra-fast, sub-second audio transcription
    const models = ['gemini-3.1-flash-lite', 'gemini-3.8-flash'];
    let transcribedText = '';

    for (const model of models) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: cleanMime,
                    data: cleanBase64,
                  },
                },
                {
                  text: 'You are an ultra-fast medical audio transcriber. Transcribe EXACTLY what the patient said in Hindi, Hinglish, or English. If they spoke in Hindi or Hinglish (e.g. "Mujhe do din se bukhar hai" or "pet me dard hai"), transcribe it faithfully in natural Hinglish or Hindi. Output ONLY the transcribed text. Do NOT add conversational replies or introductory tags. If the audio is silent or unintelligible noise, output EMPTY.',
                },
              ],
            },
          ],
          config: {
            temperature: 0.1,
            maxOutputTokens: 120,
          },
        });

        const rawText = response.text?.trim() || '';
        if (rawText && rawText !== 'EMPTY' && rawText !== 'EMPTY.') {
          transcribedText = rawText;
          break;
        }
      } catch (err: any) {
        console.warn(`Model ${model} audio transcription notice:`, err?.message || err);
      }
    }

    res.json({ text: transcribedText });
  } catch (error: any) {
    console.warn('Error in /api/transcribe-audio:', error?.message || error);
    res.status(200).json({ text: '' });
  }
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    service: 'MediMind Health Engine',
    timestamp: new Date().toISOString(),
  });
});

// Dev / Production server setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MediMind server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MediMind server:', err);
  process.exit(1);
});
