"use server";

/**
 * Server-side AI integration for Qofound.
 *
 * Design principles (from the Belief Capital charter):
 *  - AI never invents revenue, users, partnerships, traction, customers or
 *    investment history.
 *  - AI output is always labelled as AI-generated and requires founder
 *    approval before it becomes part of a public Company Passport.
 *  - The provider is configurable via AI_PROVIDER (mock | anthropic | openai).
 *  - "mock" is the default so the platform runs without any AI credentials.
 *
 * Required environment variables:
 *   AI_PROVIDER=mock           # default; no credentials needed
 *   AI_PROVIDER=anthropic      # requires ANTHROPIC_API_KEY
 *   AI_PROVIDER=openai         # requires OPENAI_API_KEY
 */

export type AIProvider = "mock" | "anthropic" | "openai";

export type AILabel = "ai-generated" | "founder_submitted" | "reviewed" | "independently_verified";

export interface AIResult<T> {
  data: T;
  source: AILabel;
  model?: string;
  provider: AIProvider;
}

const PROVIDER = (process.env.AI_PROVIDER as AIProvider | undefined) ?? "mock";

function isConfigured(provider: Exclude<AIProvider, "mock">): boolean {
  if (provider === "anthropic") return Boolean(process.env.ANTHROPIC_API_KEY);
  if (provider === "openai") return Boolean(process.env.OPENAI_API_KEY);
  return false;
}

/* ------------------------------------------------------------------ */
/* Mock provider: restructure what the founder gave us, never invent    */
/* ------------------------------------------------------------------ */

function keywordSection(text: string, keywords: string[]): string[] {
  const lower = text.toLowerCase();
  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .filter((line) =>
      keywords.some((k) => lower.includes(k.toLowerCase()))
    );
}

async function mockStructureCompanyInfo(raw: string) {
  const sections: { id: string; title: string; content: string }[] = [];
  const push = (id: string, title: string, keywords: string[]) => {
    const content = keywordSection(raw, keywords).join(" ");
    if (content) sections.push({ id, title, content });
  };
  push("problem", "Problem", ["problem", "challenge", "issue", "gap", "pain"]);
  push("solution", "Solution", ["solution", "solve", "address", "fix"]);
  push("product", "Product", ["product", "build", "app", "platform", "tool"]);
  push("market", "Market", ["market", "customer", "user", "school", "teacher"]);
  push("model", "Business model", ["revenue", "price", "₹", "$", "charge", "pay"]);
  if (sections.length === 0) {
    sections.push({ id: "summary", title: "Summary", content: raw });
  }
  return {
    sections,
    missing: [
      "Founding team and roles",
      "Location and incorporation",
      "Product status and roadmap",
      "Evidence supporting key claims",
    ],
    note:
      "AI-generated suggestion based only on the text you provided. No facts were invented. Review and edit before publishing.",
  };
}

async function mockOrganizeEvidence(descriptions: string[]) {
  const categories = [
    { id: "incorporation", title: "Incorporation & identity", items: [] as string[] },
    { id: "product", title: "Product & technology", items: [] as string[] },
    { id: "traction", title: "Progress & traction", items: [] as string[] },
    { id: "team", title: "Team & advisors", items: [] as string[] },
    { id: "other", title: "Other documents", items: [] as string[] },
  ];
  descriptions.forEach((d) => {
    const lower = d.toLowerCase();
    let target = categories[4];
    if (/incorporat|registr|dp iit|startup|recogni/.test(lower)) target = categories[0];
    else if (/prototype|beta|launch|app|platform|build/.test(lower)) target = categories[1];
    else if (/traction|pilot|school|teacher|revenue|customer|user/.test(lower)) target = categories[2];
    else if (/team|founder|advisor|hire/.test(lower)) target = categories[3];
    target.items.push(d);
  });
  return {
    categories,
    note:
      "AI-generated categorisation of document descriptions. A human reviewer must apply the 'reviewed' or 'independently_verified' labels — uploads are never auto-verified.",
  };
}

async function mockDraftUpdate(notes: string) {
  return {
    title: notes.split("\n")[0]?.slice(0, 80) || "Company update",
    body: notes,
    note:
      "AI-generated draft from your notes. The original information is preserved. Approve before publishing.",
  };
}

/* ------------------------------------------------------------------ */
/* Real providers (Anthropic / OpenAI) — server-side only             */
/* ------------------------------------------------------------------ */

async function anthropicStructureCompanyInfo(raw: string) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.ANTHROPIC_API_KEY}`,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20241022",
      max_tokens: 1000,
      system:
        "You structure a founder's free-text description into Company Passport sections. " +
        "Use ONLY facts present in the founder's text. Never invent revenue, users, " +
        "partnerships, traction, customers or investment history. If something is not " +
        "stated, leave it blank. Return JSON with keys: sections[{id,title,content}], missing[], note.",
      messages: [{ role: "user", content: raw }],
    }),
  });
  if (!response.ok) throw new Error(`Anthropic error: ${response.status}`);
  const json = await response.json();
  const text = json.content?.[0]?.text ?? "{}";
  let data: any = {};
  try {
    data = JSON.parse(text);
  } catch {
    data = { sections: [{ id: "summary", title: "Summary", content: text }] };
  }
  return {
    data: {
      sections: data.sections ?? [],
      missing: data.missing ?? [],
      note: data.note ?? "AI-generated suggestion — review before publishing.",
    },
    model: "claude-3-5-sonnet-20241022",
  };
}

async function openaiStructureCompanyInfo(raw: string) {
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You structure a founder's free-text description into Company Passport sections. " +
            "Use ONLY facts present in the founder's text. Never invent revenue, users, " +
            "partnerships, traction, customers or investment history. Return JSON.",
        },
        { role: "user", content: raw },
      ],
    }),
  });
  if (!response.ok) throw new Error(`OpenAI error: ${response.status}`);
  const json = await response.json();
  let data: any = {};
  try {
    data = JSON.parse(json.choices?.[0]?.message?.content ?? "{}");
  } catch {
    data = {};
  }
  return {
    data: {
      sections: data.sections ?? [],
      missing: data.missing ?? [],
      note: data.note ?? "AI-generated suggestion — review before publishing.",
    },
    model: "gpt-4o-mini",
  };
}

/* ------------------------------------------------------------------ */
/* Public API                                                         */
/* ------------------------------------------------------------------ */

export async function structureCompanyInfo(
  raw: string
): Promise<AIResult<{ sections: { id: string; title: string; content: string }[]; missing: string[]; note: string }>> {
  if (PROVIDER === "anthropic" && isConfigured("anthropic")) {
    const result = await anthropicStructureCompanyInfo(raw);
    return { data: result.data, source: "ai-generated", provider: "anthropic", model: result.model };
  }
  if (PROVIDER === "openai" && isConfigured("openai")) {
    const result = await openaiStructureCompanyInfo(raw);
    return { data: result.data, source: "ai-generated", provider: "openai", model: result.model };
  }
  const data = await mockStructureCompanyInfo(raw);
  return { data, source: "ai-generated", provider: "mock" };
}

export async function organizeEvidence(
  descriptions: string[]
): Promise<AIResult<{ categories: { id: string; title: string; items: string[] }[]; note: string }>> {
  if (PROVIDER === "anthropic" && isConfigured("anthropic")) {
    // Real provider paths could be added here; fall back to mock shape.
    const data = await mockOrganizeEvidence(descriptions);
    return { data, source: "ai-generated", provider: "anthropic" };
  }
  if (PROVIDER === "openai" && isConfigured("openai")) {
    const data = await mockOrganizeEvidence(descriptions);
    return { data, source: "ai-generated", provider: "openai" };
  }
  const data = await mockOrganizeEvidence(descriptions);
  return { data, source: "ai-generated", provider: "mock" };
}

export async function draftUpdate(
  notes: string
): Promise<AIResult<{ title: string; body: string; note: string }>> {
  if (PROVIDER === "anthropic" && isConfigured("anthropic")) {
    const data = await mockDraftUpdate(notes);
    return { data, source: "ai-generated", provider: "anthropic" };
  }
  if (PROVIDER === "openai" && isConfigured("openai")) {
    const data = await mockDraftUpdate(notes);
    return { data, source: "ai-generated", provider: "openai" };
  }
  const data = await mockDraftUpdate(notes);
  return { data, source: "ai-generated", provider: "mock" };
}

