import type { IncomingMessage, ServerResponse } from "node:http";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

interface HistoryPart {
  text: string;
}

interface HistoryEntry {
  role: "user" | "model";
  parts: HistoryPart[];
}

interface TutorRequestBody {
  prompt?: string;
  history?: HistoryEntry[];
  grade?: string;
  mode?: string;
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function parseBody(req: IncomingMessage & { body?: unknown }): Promise<TutorRequestBody> {
  if (req.body && typeof req.body === "object") {
    return req.body as TutorRequestBody;
  }
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body) as TutorRequestBody;
    } catch {
      return {};
    }
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
    if (Buffer.concat(chunks).length > 1024 * 1024) {
      throw new Error("Payload too large");
    }
  }
  const raw = Buffer.concat(chunks).toString("utf-8").trim();
  if (!raw) return {};
  try {
    return JSON.parse(raw) as TutorRequestBody;
  } catch {
    return {};
  }
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Faqat POST so'rovlari qabul qilinadi." });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    sendJson(res, 503, {
      error:
        "GEMINI_API_KEY sozlanmagan. Vercel Settings > Environment Variables bo'limida GEMINI_API_KEY qo'shing.",
    });
    return;
  }

  let body: TutorRequestBody;
  try {
    body = await parseBody(req);
  } catch {
    sendJson(res, 413, { error: "So'rov hajmi juda katta." });
    return;
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    sendJson(res, 400, { error: "Savol matni bo'sh bo'lmasligi kerak." });
    return;
  }

  const gradeLabel = body.grade === "3" ? "3-sinf" : body.grade === "4" ? "4-sinf" : "3-4-sinf";
  const modeGuidance: Record<string, string> = {
    explain: "Mavzuni o'quvchi uchun sodda, qiziqarli va hayotiy misollar bilan tushuntirib bering.",
    lesson:
      "O'qituvchi uchun aniq tuzilgan dars rejasi (maqsad, kirish, asosiy qism, mustahkamlash va uyga vazifa) tuzib bering.",
    experiment:
      "Boshlang'ich sinf o'quvchilari uchun xavfsiz, oddiy uy sharoitida bajarish mumkin bo'lgan qiziqarli tajriba va tushuntirish bering.",
    quiz: "Mavzu bo'yicha 5 ta qiziqarli test savoli (4 ta variant bilan) va oxirida to'g'ri javoblar kalitini bering.",
  };

  const extraMode = body.mode && modeGuidance[body.mode] ? ` ${modeGuidance[body.mode]}` : "";
  const systemInstruction =
    `Siz boshlang'ich ta'lim (${gradeLabel}) Tabiiy fanlar (Biologiya, Fizika, Kimyo, Geografiya, Koinot) bo'yicha aqlli AI ustozsiz. ` +
    `Barcha javoblarni sof, ravon va tushunarli o'zbek tilida (lotin alifbosida) yozing. ` +
    `Javoblaringiz aniq, ilmiy jihatdan to'g'ri, bolalar va o'qituvchilar uchun qulay tuzilgan bo'lsin.${extraMode}`;

  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const safeHistory = rawHistory
    .filter(
      (item): item is HistoryEntry =>
        (item?.role === "user" || item?.role === "model") &&
        Array.isArray(item.parts) &&
        item.parts.some((p) => typeof p?.text === "string" && p.text.trim().length > 0)
    )
    .slice(-12)
    .map((item) => ({
      role: item.role,
      parts: item.parts
        .filter((p) => typeof p?.text === "string" && p.text.trim().length > 0)
        .map((p) => ({ text: p.text })),
    }));

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 20000,
      retryOptions: { attempts: 2 },
    },
  });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: [...safeHistory, { role: "user", parts: [{ text: prompt }] }],
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        abortSignal: controller.signal,
      },
    });

    clearTimeout(timeoutId);
    const text = response.text?.trim();
    if (!text) {
      sendJson(res, 502, { error: "AI javob qaytarmadi. Iltimos, savolni qayta yuboring." });
      return;
    }

    sendJson(res, 200, { text });
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const errObj = err as { status?: number; message?: string; name?: string };
    const status = typeof errObj?.status === "number" ? errObj.status : 500;
    const message = errObj?.message || "Server xatoligi yuz berdi.";
    console.error("Vercel Gemini API error:", status, errObj?.name, message);

    if (errObj?.name === "AbortError" || status === 504) {
      sendJson(res, 504, {
        error: "AI javobi kutish vaqti tugadi. Iltimos, qayta urinib ko'ring.",
      });
      return;
    }
    if (status === 400 || status === 403) {
      sendJson(res, status, {
        error:
          "API kalit bilan bog'liq xatolik (Vercel Settings > Environment Variables bo'limida GEMINI_API_KEY ni tekshiring).",
      });
      return;
    }
    if (status === 429) {
      sendJson(res, 429, {
        error: "So'rovlar limiti vaqtincha tugadi. Birozdan so'ng qayta urinib ko'ring.",
      });
      return;
    }
    sendJson(res, status >= 400 && status < 600 ? status : 500, {
      error: `AI xizmatida xatolik: ${message}`,
    });
  }
}
