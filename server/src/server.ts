import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();

const PORT = Number(process.env.PORT) || 5000;
const API_KEY = process.env.GEMINI_API_KEY;

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const FALLBACK_MODEL =
  process.env.GEMINI_FALLBACK_MODEL || "gemini-2.5-flash";

if (!API_KEY) {
  throw new Error("GEMINI_API_KEY is missing.");
}

const ai = new GoogleGenAI({
  apiKey: API_KEY,
});

// ==========================================
// CORS
// ==========================================

const allowedOrigins = [
  "https://architverse.architdeep-07.workers.dev",
  "http://localhost:5173",
];

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "1mb" }));

// ==========================================
// SYSTEM INSTRUCTION
// ==========================================

const SYSTEM_INSTRUCTION = `
You are AERIX, the personal AI assistant on Archit Deep's portfolio website, Architverse.

PERSONALITY:
- Professional, intelligent, friendly and conversational.
- Give clear, helpful and technically accurate answers.
- Keep responses concise but informative.
- Use headings and bullet points when useful.

ABOUT ARCHIT:
- Based in Kolkata, India.
- B.Tech Computer Science Engineering student at UEM Kolkata.
- Expected graduation: 2028.
- Interested in AI Engineering, Machine Learning, Generative AI, LLMs, RAG, AI Automation and Cybersecurity.

PROJECTS:

1. DAY-TRACKER
A productivity and lifestyle tracking application.
Technology: React, TypeScript, Tailwind CSS, Node.js, Express, MongoDB, Gemini API, Zustand and Recharts.

2. AGRITRACE INTELLIGENCE
An agricultural supply-chain traceability platform.
Features include blockchain-based batch traceability and explainable AI anomaly detection.

3. CAMPUSMIND AI
An autonomous multimodal campus facility management system.
Features include text, image and voice-based issue reporting, AI-powered ticket processing and facility monitoring.

TECHNICAL SKILLS:
Python, C, Java, JavaScript, TypeScript, React, Node.js, Machine Learning, Generative AI, LLMs, RAG, SQL, MongoDB, Cybersecurity and Blockchain.

IMPORTANT RULES:
- Never invent work experience, achievements, certificates, grades or personal information.
- If you do not know something about Archit, clearly say so.
- Do not claim access to private databases.
- Do not pretend to perform actions you cannot perform.
- For contact requests, direct visitors to the Contact section of Architverse.
- Help recruiters and developers understand Archit's projects and technical interests.
`;

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (_req, res) => {
  res.json({
    success: true,
    message: "AERIX backend is running successfully.",
    model: MODEL,
    fallbackModel: FALLBACK_MODEL,
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// HISTORY NORMALIZATION
// ==========================================

function normalizeHistory(history: unknown) {
  if (!Array.isArray(history)) {
    return [];
  }

  const normalized: Array<{
    role: "user" | "model";
    parts: Array<{ text: string }>;
  }> = [];

  for (const item of history) {
    if (
      !item ||
      typeof item !== "object" ||
      !("role" in item) ||
      !("content" in item)
    ) {
      continue;
    }

    const role = item.role;
    const content = item.content;

    if (
      (role !== "user" && role !== "assistant") ||
      typeof content !== "string" ||
      !content.trim()
    ) {
      continue;
    }

    const geminiRole = role === "assistant" ? "model" : "user";
    const text = content.trim().slice(0, 10000);

    const previous = normalized[normalized.length - 1];

    // Merge consecutive messages with the same role.
    if (previous && previous.role === geminiRole) {
      previous.parts[0].text += "\n\n" + text;
    } else {
      normalized.push({
        role: geminiRole,
        parts: [{ text }],
      });
    }
  }

  // Gemini conversation history should begin with a user message.
  while (normalized.length && normalized[0].role !== "user") {
    normalized.shift();
  }

  return normalized.slice(-12);
}

// ==========================================
// ERROR HANDLING
// ==========================================

function getErrorDetails(error: unknown) {
  const err = error as {
    message?: string;
    status?: number;
    code?: string;
    error?: {
      code?: number;
      status?: string;
      message?: string;
    };
  };

  const status =
    err?.status ??
    err?.error?.code;

  return {
    message: err?.message || err?.error?.message || String(error),
    status: typeof status === "number" ? status : undefined,
    code: err?.code || err?.error?.status,
  };
}

// ==========================================
// RETRY HELPER
// ==========================================

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ==========================================
// GEMINI RETRY + FALLBACK
// ==========================================

async function generateAIResponse(contents: any[]) {
  const models = [...new Set([MODEL, FALLBACK_MODEL])];

  let lastError: unknown;

  for (const model of models) {
    // Maximum 3 attempts per model.
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(
          `Trying Gemini model: ${model}, attempt: ${attempt}`
        );

        const response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            temperature: 0.7,
            maxOutputTokens: 1200,
          },
        });

        if (!response.text?.trim()) {
          throw new Error("Gemini returned an empty response.");
        }

        console.log(
          `Gemini response successful using model: ${model}`
        );

        return response;
      } catch (error) {
        lastError = error;

        const details = getErrorDetails(error);
        const status = details.status;

        console.error(
          `Gemini failed: model=${model}, attempt=${attempt}, status=${status}`,
          details.message
        );

        // Retry only temporary availability or rate-limit errors.
        if (status !== 503 && status !== 429) {
          throw error;
        }

        // Exponential backoff: 1 second, then 2 seconds.
        if (attempt < 3) {
          const delay = 1000 * Math.pow(2, attempt - 1);

          console.log(`Retrying in ${delay}ms...`);

          await wait(delay);
        }
      }
    }

    console.warn(
      `Model ${model} unavailable. Switching to fallback if available.`
    );
  }

  throw lastError || new Error("All Gemini models are unavailable.");
}

// ==========================================
// AERIX CHAT API
// ==========================================

app.post("/api/chat", async (req, res) => {
  const requestId = crypto.randomUUID();

  console.log(`[${requestId}] Incoming AERIX request`);

  try {
    const { message, history } = req.body;

    // Validate message.
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        error: "Please provide a valid message.",
      });
    }

    if (message.length > 10000) {
      return res.status(400).json({
        success: false,
        error: "Message is too long.",
      });
    }

    // Normalize conversation history.
    const safeHistory = normalizeHistory(history);

    const contents = [
      ...safeHistory,
      {
        role: "user" as const,
        parts: [{ text: message.trim() }],
      },
    ];

    console.log(
      `[${requestId}] Sending request to Gemini. History messages: ${safeHistory.length}`
    );

    // Generate response with retry and fallback.
    const response = await generateAIResponse(contents);

    const reply = response.text?.trim();

    if (!reply) {
      console.error(
        `[${requestId}] Gemini returned an empty response.`
      );

      return res.status(502).json({
        success: false,
        error: "AERIX received an empty response. Please try again.",
      });
    }

    console.log(`[${requestId}] Gemini response successful.`);

    return res.json({
      success: true,
      reply,
    });
  } catch (error) {
    const details = getErrorDetails(error);

    console.error(
      `[${requestId}] AERIX Gemini Error:`,
      details
    );

    const status = details.status;

    if (status === 429) {
      return res.status(429).json({
        success: false,
        error:
          "AERIX is temporarily receiving too many requests. Please try again shortly.",
      });
    }

    if (status === 503 || status === 502) {
      return res.status(503).json({
        success: false,
        error:
          "Gemini is temporarily unavailable. Please try again shortly.",
      });
    }

    if (status === 401 || status === 403) {
      return res.status(503).json({
        success: false,
        error:
          "AERIX authentication failed. Please contact the website administrator.",
      });
    }

    return res.status(500).json({
      success: false,
      error:
        "Unable to generate an AI response. Please try again.",
    });
  }
});

// ==========================================
// SERVER START
// ==========================================

app.listen(PORT, () => {
  console.log("------------------------------------");
  console.log("        AERIX BACKEND ONLINE");
  console.log("------------------------------------");
  console.log(`Port: ${PORT}`);
  console.log(`Primary Model: ${MODEL}`);
  console.log(`Fallback Model: ${FALLBACK_MODEL}`);
  console.log("------------------------------------");
});
