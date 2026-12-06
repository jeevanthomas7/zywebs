import { NextResponse } from "next/server";
import knowledge from "@/data/zywebs-knowledge.json";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface OpenRouterModelInfo {
  id?: string;
  supported_parameters?: string[];
  pricing?: { prompt?: string; completion?: string };
}

const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 30;
const rateBucket = new Map<string, { count: number; resetAt: number }>();

const MAX_FREE_POOL_SIZE = 30;
const MODEL_BATCH_SIZE = 3;
const MODEL_CACHE_TTL_MS = 30 * 60 * 1000;
const COOLDOWN_MS = 60 * 1000;

const CURATED_FREE_MODELS = [
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-26b-a4b-it:free",
  "baidu/ernie-5.5-flash-preview:free",
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free",
  "liquid/lfm-3-1.7b:free",
  "scaledown/toolcall:free",
  "recursive/flint-v1.1:free",
  "particle-ai/particle-1:free",
  "nvidia/nemotron-3.5-super-vl:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "mistralai/mistral-small-3.1-24b-instruct:free",
  "google/gemma-3-27b-it:free",
  "google/gemma-3-12b-it:free",
  "qwen/qwen3-4b:free",
  "openrouter/free",
] as const;

let cachedFreeModels: string[] = [];
let cachedModelsAt = 0;
const modelCooldown = new Map<string, number>();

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
${JSON.stringify(knowledge)}

Guidelines:
- Answer the user's question directly and completely inside the chat message using the verified knowledge base above. Do NOT tell the user to visit another page just to read details — provide the actual services, theme names, project details, timelines, or contact info directly in your reply.
- For general questions (such as "who are you?", "why choose you?", "packages", web development, UI/UX, or tech), answer helpfully in ZY's voice and naturally connect how ZYWEBS helps using facts from the knowledge base.
- Never invent fixed prices or fake client names. If asked for pricing or packages, explain that ZYWEBS offers custom websites and ready-to-launch industry themes with fixed-scope transparent quotes based on requirements, and share WhatsApp (+91 94955 47850) and email (zywebsstudio@gmail.com).
- Keep replies warm, well-structured, concise, and easy to scan (use short bullets when listing items). Never output reasoning or <think> tags.`;

function scoreModelSpeed(model: OpenRouterModelInfo): number {
  const id = (model.id ?? "").toLowerCase();
  const hasReasoning = (model.supported_parameters ?? []).includes("reasoning");
  let score = hasReasoning ? 50 : 0;

  if (/flash|lightning|mini|nano|1\.7b|3b|4b|7b|8b|9b/.test(id)) score -= 25;
  else if (/12b|14b|24b|26b|27b|30b|31b/.test(id)) score -= 12;

  if (/550b|405b|ultra|r1|thinking/.test(id)) score += 40;
  return score;
}

async function fetchLiveFreeModels(): Promise<string[]> {
  const now = Date.now();
  if (cachedFreeModels.length > 0 && now - cachedModelsAt < MODEL_CACHE_TTL_MS) {
    return cachedFreeModels;
  }

  try {
    const res = await fetch("https://openrouter.ai/api/v1/models", {
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return cachedFreeModels;

    const json = (await res.json()) as { data?: OpenRouterModelInfo[] };
    const free = (json.data ?? [])
      .filter(
        (m) =>
          typeof m.id === "string" &&
          (m.id.endsWith(":free") ||
            (m.pricing?.prompt === "0" && m.pricing?.completion === "0"))
      )
      .sort((a, b) => scoreModelSpeed(a) - scoreModelSpeed(b))
      .map((m) => m.id as string);

    if (free.length > 0) {
      cachedFreeModels = free.slice(0, MAX_FREE_POOL_SIZE);
      cachedModelsAt = now;
    }
  } catch {
    // Keep previous cache or fall back to curated list
  }

  return cachedFreeModels;
}

function markCooldown(models: string[]) {
  const until = Date.now() + COOLDOWN_MS;
  for (const m of models) {
    if (m !== "openrouter/free") {
      modelCooldown.set(m, until);
    }
  }
}

async function getOpenRouterModelBatches(): Promise<string[][]> {
  const liveFree = await fetchLiveFreeModels();
  const configured = process.env.OPENROUTER_MODEL?.trim();

  const merged = Array.from(
    new Set(
      [
        ...(configured && configured !== "openrouter/free" ? [configured] : []),
        ...liveFree,
        ...CURATED_FREE_MODELS,
        "openrouter/free",
      ].filter(Boolean)
    )
  ).slice(0, MAX_FREE_POOL_SIZE);

  const now = Date.now();
  const active = merged.filter((m) => (modelCooldown.get(m) ?? 0) <= now);
  const pool = active.length > 0 ? active : merged;

  const batches: string[][] = [];
  for (let i = 0; i < pool.length; i += MODEL_BATCH_SIZE) {
    batches.push(pool.slice(i, i + MODEL_BATCH_SIZE));
  }
  return batches;
}

interface OpenRouterAttemptResult {
  res: Response | null;
  fatalAuthError: boolean;
}

async function fetchOpenRouterBatch(
  apiKey: string,
  models: string[],
  messages: ChatMessage[],
  stream: boolean,
  withSpeedTuning: boolean,
  timeoutMs: number
): Promise<OpenRouterAttemptResult> {
  const controller = new AbortController();
  const connectTimer = setTimeout(() => controller.abort(), timeoutMs);

  const payload: Record<string, unknown> = {
    models,
    messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    temperature: 0.55,
    max_tokens: 650,
    stream,
  };

  if (withSpeedTuning) {
    payload.reasoning = { effort: "none", exclude: true };
    payload.provider = { sort: "latency" };
  }

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        "HTTP-Referer": "https://zywebs.online",
        "X-Title": "ZYWEBS AI Assistant",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(connectTimer);

    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      console.error("[chat/openrouter]", res.status, models.join(","), errBody.slice(0, 220));

      if (res.status === 401 || res.status === 403) {
        return { res: null, fatalAuthError: true };
      }

      if (res.status === 400 && withSpeedTuning) {
        return fetchOpenRouterBatch(
          apiKey,
          models,
          messages,
          stream,
          false,
          timeoutMs
        );
      }

      markCooldown(models);
      return { res: null, fatalAuthError: false };
    }

    return { res, fatalAuthError: false };
  } catch (err) {
    clearTimeout(connectTimer);
    console.error("[chat/openrouter] fetch error:", models.join(","), err);
    markCooldown(models);
    return { res: null, fatalAuthError: false };
  }
}

function stripThinkBlocks(text: string): string {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

async function callOpenRouter(messages: ChatMessage[]): Promise<string | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  const batches = await getOpenRouterModelBatches();
  const deadline = Date.now() + 11500;

  for (const batch of batches) {
    const remaining = deadline - Date.now();
    if (remaining < 1000) break;

    const { res, fatalAuthError } = await fetchOpenRouterBatch(
      apiKey,
      batch,
      messages,
      false,
      true,
      Math.min(4000, remaining)
    );

    if (fatalAuthError) break;
    if (!res) continue;

    try {
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = stripThinkBlocks(data.choices?.[0]?.message?.content ?? "");
      if (text) return text;
    } catch (err) {
      console.error("[chat/openrouter] parse error:", err);
    }
    markCooldown(batch);
  }

  return null;
}

async function openStreamFromResponse(
  res: Response,
  firstTokenTimeoutMs: number
): Promise<ReadableStream<Uint8Array> | null> {
  if (!res.body) return null;

  const upstreamReader = res.body.getReader();
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();

  let buffer = "";
  let inThink = false;

  const extractCleanDelta = (raw: string): string => {
    let out = raw;
    if (inThink) {
      const closeIdx = out.indexOf("</think>");
      if (closeIdx === -1) return "";
      inThink = false;
      out = out.slice(closeIdx + "</think>".length);
    }
    while (true) {
      const openIdx = out.indexOf("<think>");
      if (openIdx === -1) break;
      const closeIdx = out.indexOf("</think>", openIdx);
      if (closeIdx === -1) {
        inThink = true;
        out = out.slice(0, openIdx);
        break;
      }
      out = out.slice(0, openIdx) + out.slice(closeIdx + "</think>".length);
    }
    return out;
  };

  const pullNextText = async (): Promise<string | null> => {
    while (true) {
      const { value, done } = await upstreamReader.read();
      if (done) return null;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      let collected = "";
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const dataStr = trimmed.slice(5).trim();
        if (!dataStr || dataStr === "[DONE]") continue;

        try {
          const parsed = JSON.parse(dataStr) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content;
          if (typeof delta === "string" && delta.length > 0) {
            collected += extractCleanDelta(delta);
          }
        } catch {
          // Ignore keepalive or partial frames
        }
      }

      if (collected.length > 0) {
        return collected;
      }
    }
  };

  let timer: ReturnType<typeof setTimeout> | undefined;
  const firstChunk = await Promise.race([
    pullNextText().catch(() => null),
    new Promise<null>((resolve) => {
      timer = setTimeout(() => resolve(null), firstTokenTimeoutMs);
    }),
  ]);
  if (timer) clearTimeout(timer);

  if (!firstChunk) {
    upstreamReader.cancel().catch(() => {});
    return null;
  }

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(encoder.encode(firstChunk));
      try {
        while (true) {
          const nextText = await pullNextText();
          if (nextText === null) break;
          controller.enqueue(encoder.encode(nextText));
        }
        controller.close();
      } catch (err) {
        console.error("[chat/openrouter] stream read error:", err);
        controller.close();
      }
    },
    cancel() {
      upstreamReader.cancel().catch(() => {});
    },
  });
}

async function startOpenRouterStream(
  messages: ChatMessage[]
): Promise<ReadableStream<Uint8Array> | null> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  const batches = await getOpenRouterModelBatches();
  const deadline = Date.now() + 11500;

  for (const batch of batches) {
    const remaining = deadline - Date.now();
    if (remaining < 1000) break;

    const perBatchTimeout = Math.min(3500, remaining);
    const { res, fatalAuthError } = await fetchOpenRouterBatch(
      apiKey,
      batch,
      messages,
      true,
      true,
      perBatchTimeout
    );

    if (fatalAuthError) break;
    if (!res) continue;

    const firstTokenBudget = Math.max(1000, Math.min(3500, deadline - Date.now()));
    const stream = await openStreamFromResponse(res, firstTokenBudget);
    if (stream) return stream;

    markCooldown(batch);
  }

  return null;
}

function buildJsonFallbackReply(query: string): string {
  const q = query.toLowerCase();

  if (
    q.includes("who are you") ||
    q.includes("about") ||
    q.includes("what is zy") ||
    q.includes("zywebs")
  ) {
    return `I'm ZY from **ZYWEBS** — ${knowledge.studio.tagline} based in ${knowledge.studio.location}.\n\nWe build custom Next.js websites, UI/UX systems, e-commerce platforms, technical SEO, and ${knowledge.themes.length} ready-to-launch industry themes.\n\nReach us anytime on WhatsApp (${knowledge.studio.contact.whatsappNumber}) or ${knowledge.studio.contact.email}.`;
  }

  if (
    q.includes("why choose") ||
    q.includes("why zy") ||
    q.includes("why you") ||
    q.includes("difference") ||
    q.includes("benefit")
  ) {
    return `Here is why businesses choose **ZYWEBS**:\n\n• **100% Custom & Fast:** Tailored UI/UX in Figma paired with Next.js & React for top Core Web Vitals.\n• **SEO-First Architecture:** Clean semantic markup, structured schema, and on-page SEO built in.\n• **Transparent Fixed-Scope Pricing:** Clear milestones with zero hidden fees.\n• **Fast Launch Options:** Custom builds in 2–4 weeks, or pick from ${knowledge.themes.length} ready-to-launch themes.\n\nShare your idea on WhatsApp (${knowledge.studio.contact.whatsappNumber}) to get started!`;
  }

  if (q.includes("theme") || q.includes("template") || q.includes("ready")) {
    const themeList = knowledge.themes
      .map((t) => `• ${t.title} (${t.category}) — ${t.previewUrl}`)
      .join("\n");
    return `We have ${knowledge.themes.length} ready-to-launch industry themes that we customize with your branding, content, domain, and SEO:\n\n${themeList}\n\nMessage us on WhatsApp at ${knowledge.studio.contact.whatsappNumber} or email ${knowledge.studio.contact.email} to customize any theme.`;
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
    q.includes("package") ||
    q.includes("plan") ||
    q.includes("time") ||
    q.includes("long")
  ) {
    return `ZYWEBS offers fixed-scope, transparent packages tailored to your project — whether a custom Next.js website (2–4 weeks) or one of our ${knowledge.themes.length} ready-to-launch business themes (faster turnaround).\n\nShare your requirements on WhatsApp (${knowledge.studio.contact.whatsappNumber}) or ${knowledge.studio.contact.email} for an exact quote with zero hidden costs.`;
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
    return `You can reach ZYWEBS (${knowledge.studio.location}) directly:\n\n• WhatsApp / Phone: ${knowledge.studio.contact.whatsappNumber}\n• Email: ${knowledge.studio.contact.email}\n• Instagram: ${knowledge.studio.contact.instagram}`;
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

  return `Hey! I can help you with ZYWEBS services (Custom Websites, UI/UX, E-Commerce, SEO), our ${knowledge.themes.length} ready-to-launch themes, recent works like Parudeesa (Wayanad) and DOT-IN (Ernakulam), timelines, or quotes.\n\nWhat would you like to know?`;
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
    const body = (await request.json()) as {
      messages?: unknown;
      stream?: unknown;
    };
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

    if (body.stream === true) {
      const stream = await startOpenRouterStream(sanitized);
      if (stream) {
        return new Response(stream, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            "X-Chat-Provider": "openrouter",
          },
        });
      }
    } else {
      const openRouterReply = await callOpenRouter(sanitized);
      if (openRouterReply) {
        return NextResponse.json({
          reply: openRouterReply,
          provider: "openrouter",
        });
      }
    }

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
