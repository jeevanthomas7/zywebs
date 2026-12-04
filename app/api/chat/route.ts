import { NextResponse } from "next/server";
import knowledge from "@/data/zywebs-knowledge.json";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 30;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isThrottled(ip: string): boolean {
  const now = Date.now();
  if (rateBucket.size > 500) {
    for (const [k, v] of rateBucket) {
      if (now > v.resetAt) rateBucket.delete(k);
    }
  }
  const existing = rateBucket.get(ip);
  if (!existing || now > existing.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  existing.count += 1;
  return existing.count > MAX_REQUESTS;
}

const SYSTEM_PROMPT = `You are "ZY", the official AI assistant for ZYWEBS (https://zywebs.online), a web design and development studio based in Thrissur, Kerala, India.

Verified ZYWEBS Knowledge Base:
${JSON.stringify(knowledge, null, 2)}

Guidelines:
- Answer the user's question directly and completely inside the chat message using the verified knowledge base above. Do NOT tell the user to visit another page just to read details — provide the actual services, theme names, project details, timelines, or contact info directly in your reply.
- For general web development, tech, design, or business questions not in the JSON, answer helpfully and naturally blend in how ZYWEBS can help.
- Never invent fixed prices or fake client names. If asked for exact pricing, explain that ZYWEBS provides fixed-scope transparent quotes based on project requirements and share WhatsApp (+91 94955 47850) and email (zywebsstudio@gmail.com).
- Keep responses warm, well-structured, concise, and easy to read.`;

async function callOpenRouter(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  const configured = process.env.OPENROUTER_MODEL?.trim();
  const safeConfigured =
    configured && (configured === "openrouter/free" || configured.endsWith(":free"))
      ? configured
      : null;

  const freeModels = Array.from(
    new Set(
      [
        safeConfigured,
        "openrouter/free",
        "meta-llama/llama-3.3-70b-instruct:free",
        "mistralai/mistral-small-3.1-24b-instruct:free",
      ].filter((m): m is string => Boolean(m))
    )
  ).slice(0, 3);

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://zywebs.online",
        "X-Title": "ZYWEBS AI Assistant",
      },
      body: JSON.stringify({
        models: freeModels,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        temperature: 0.6,
        max_tokens: 650,
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[chat/openrouter]", res.status, errBody.slice(0, 300));
      return null;
    }

    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = data.choices?.[0]?.message?.content?.trim();
    return text || null;
  } catch (err) {
    console.error("[chat/openrouter] fetch error:", err);
    return null;
  }
}

async function callGemini(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
  const encodedModel = encodeURIComponent(model);
  const url = apiKey.startsWith("AQ.")
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodedModel}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodedModel}:generateContent`;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          role: "user",
          parts: [{ text: SYSTEM_PROMPT }],
        },
        contents,
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens: 650,
        },
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[chat/gemini]", res.status, errBody.slice(0, 300));
      return null;
    }

    const data = (await res.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();

    return text || null;
  } catch (err) {
    console.error("[chat/gemini] fetch error:", err);
    return null;
  }
}

function buildJsonFallbackReply(query: string): string {
  const q = query.toLowerCase();

  if (q.includes("theme") || q.includes("template") || q.includes("ready")) {
    const themeList = knowledge.themes
      .map((t) => `• ${t.title} (${t.category}) — ${t.previewUrl}`)
      .join("\n");
    return `We have ${knowledge.themes.length} ready-to-launch industry themes that we customize with your branding, content, domain, and SEO:\n\n${themeList}\n\nMessage us on WhatsApp at +91 94955 47850 or email zywebsstudio@gmail.com to customize any theme.`;
  }

  if (
    q.includes("work") ||
    q.includes("project") ||
    q.includes("portfolio") ||
    q.includes("parudeesa") ||
    q.includes("dot")
  ) {
    const workList = knowledge.works
      .map((w) => `• ${w.title} (${w.location}): ${w.summary} Live: ${w.url}`)
      .join("\n\n");
    return `Here are our featured works:\n\n${workList}`;
  }

  if (
    q.includes("price") ||
    q.includes("cost") ||
    q.includes("quote") ||
    q.includes("budget") ||
    q.includes("time") ||
    q.includes("long")
  ) {
    return `Most custom websites take 2 to 4 weeks depending on scope, while ready-to-launch themes launch faster.\n\nWe offer fixed-scope, transparent pricing tailored to your requirements with zero hidden fees. Share your project idea on WhatsApp (+91 94955 47850) or zywebsstudio@gmail.com for a quick quote.`;
  }

  if (
    q.includes("contact") ||
    q.includes("whatsapp") ||
    q.includes("phone") ||
    q.includes("call") ||
    q.includes("email") ||
    q.includes("location") ||
    q.includes("where")
  ) {
    return `You can reach ZYWEBS (Thrissur, Kerala, India) directly:\n\n• WhatsApp / Phone: +91 94955 47850\n• Email: zywebsstudio@gmail.com\n• Instagram: @zywebs.online`;
  }

  if (
    q.includes("service") ||
    q.includes("seo") ||
    q.includes("ecom") ||
    q.includes("design") ||
    q.includes("develop") ||
    q.includes("build")
  ) {
    const serviceList = knowledge.services
      .map((s) => `• ${s.name}: ${s.summary}`)
      .join("\n");
    return `Here is what ZYWEBS builds:\n\n${serviceList}\n\nTell me what kind of website or app you need, and I can suggest the best approach!`;
  }

  if (q.includes("tech") || q.includes("stack") || q.includes("next")) {
    return `ZYWEBS builds with ${knowledge.technologies.join(", ")} — focused on speed, modern UI/UX, and technical SEO.`;
  }

  return `Hey! I can help you with ZYWEBS services (Custom Websites, UI/UX, E-Commerce, SEO), our 7 ready-to-launch themes, recent works like Parudeesa (Wayanad) and DOT-IN (Ernakulam), timelines, or quotes.\n\nWhat would you like to know?`;
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  if (isThrottled(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as { messages?: unknown };
    if (!Array.isArray(body.messages)) {
      return NextResponse.json(
        { error: "Messages array is required." },
        { status: 400 }
      );
    }

    const sanitized: ChatMessage[] = body.messages
      .filter(
        (m): m is { role: unknown; content: unknown } =>
          typeof m === "object" && m !== null
      )
      .map((m) => ({
        role: (m.role === "assistant" ? "assistant" : "user") as
          | "user"
          | "assistant",
        content: typeof m.content === "string" ? m.content.trim().slice(0, 1000) : "",
      }))
      .filter((m) => m.content.length > 0)
      .slice(-10);

    if (sanitized.length === 0) {
      return NextResponse.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    // 1. Primary: OpenRouter Free Models Router (auto-selects fastest available free model)
    const openRouterReply = await callOpenRouter(sanitized);
    if (openRouterReply) {
      return NextResponse.json({
        reply: openRouterReply,
        provider: "openrouter",
      });
    }

    // 2. Secondary fallback: Google Gemini API
    const geminiReply = await callGemini(sanitized);
    if (geminiReply) {
      return NextResponse.json({ reply: geminiReply, provider: "gemini" });
    }

    // 3. Final fallback: structured JSON knowledge response
    const lastUserMessage =
      [...sanitized].reverse().find((m) => m.role === "user")?.content ?? "";
    const fallbackReply = buildJsonFallbackReply(lastUserMessage);
    return NextResponse.json({ reply: fallbackReply, provider: "knowledge" });
  } catch {
    return NextResponse.json(
      { error: "Unable to process chat request right now." },
      { status: 500 }
    );
  }
}
