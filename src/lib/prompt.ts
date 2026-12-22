export type Mode = "text" | "image" | "video";
export type Tokens = "less" | "balanced" | "more";

export type Settings = {
  role: string;
  targetAI: string;
  tokenUtilization: Tokens;
  mode: Mode;
  aspectRatio: string;
};

export const ENGINES: Record<Mode, string[]> = {
  text: ["ChatGPT", "Claude", "Gemini", "Perplexity"],
  image: ["ChatGPT", "Gemini", "Perplexity", "Midjourney", "Nano Banana", "DALL·E", "Adobe Firefly"],
  video: ["Sora", "Veo 3", "Pika", "Kling"],
};

export const ROLES = [
  "Expert Copywriter", "Code Architect", "Strategic Planner", "Prompt Engineer", "Content Creator", "Data Analyst",
  "UX/UI Researcher", "SEO Specialist", "Technical Writer", "Creative Storyteller", "Business Analyst", "Academic Researcher",
];

export const RATIOS = [
  { label: "16:9", desc: "Cinematic" },
  { label: "9:16", desc: "Portrait" },
  { label: "1:1", desc: "Square" },
  { label: "4:3", desc: "Standard" },
];

export const TOKENS: { value: Tokens; label: string; desc: string }[] = [
  { value: "less", label: "Less", desc: "Concise" },
  { value: "balanced", label: "Balanced", desc: "Default" },
  { value: "more", label: "More", desc: "Detailed" },
];

export const DEFAULT_SETTINGS: Settings = {
  role: "Expert Copywriter",
  targetAI: "ChatGPT",
  tokenUtilization: "balanced",
  mode: "text",
  aspectRatio: "16:9",
};

/** The system prompt sent to the backend. Ported unchanged from the original app so refines behave the same. */
export function buildSystemPrompt(s: Settings, creativeLiberty: boolean) {
  const isImage = s.mode === "image";
  const isVideo = s.mode === "video";
  const role = s.role || "Expert Prompt Engineer";
  const target = (s.targetAI || "Universal").toLowerCase();
  const ratio = s.aspectRatio || "16:9";

  const tokens = {
    less: `Token Utilization: LESS.
- Keep the optimized prompt incredibly compact, punchy, and direct.
- Strip all fluff, optional details, and repetitive phrasing.`,
    balanced: `Token Utilization: BALANCED.
- Balance detail with brevity.
- Provide clean structural frameworks (markdown headings/bullets) without over-expanding.`,
    more: `Token Utilization: MORE.
- Build a deeply comprehensive prompt.
- Inject rich background context, detailed constraints, and multi-step execution paths.`,
  }[s.tokenUtilization || "balanced"];

  const liberty = creativeLiberty
    ? `Creative Liberty Mode: ON.
- Elevate weak user inputs by injecting master-level vocabulary, vivid imagery, and tactical angles.
- Broaden the prompt's scope to maximize the target AI's intelligence.`
    : `Creative Liberty Mode: OFF.
- Rigidly preserve the user's specific wording, tone, exact style, and core boundaries.
- Do not add external creative direction; only refine the existing structure and clarity.`;

  const focus = isImage
    ? `Focus: Visual Generation.
- Optimize for descriptive depth, material surfaces, specific lighting environments, and framing composition.`
    : isVideo
      ? `Focus: Cinematic Video Motion.
- Define explicit camera physics, pacing, motion dynamics, frame-to-frame consistency, and spatial changes.`
      : `Focus: Text/Logic Optimization.
- Maximize semantic precision, logical reasoning architecture, and functional clarity.`;

  let syntax = `Target Engine Syntax Rules (Universal):
- Enforce clear structural boundaries and explicit format expectations.`;
  if (target.includes("claude")) {
    syntax = `Target Engine Syntax Rules (Claude):
- Maximize structural XML tags to cleanly partition logic blocks (e.g., wrap rules in <instructions></instructions>, parameters in <parameters></parameters>, and fillable areas in <template>).
- Build deep, highly analytical, contextual prompts.`;
  } else if (target.includes("perplexity")) {
    syntax = `Target Engine Syntax Rules (Perplexity):
- Optimize the prompt structure for search-and-synthesis operations.
- Direct the model on how to cross-reference data, filter noise, and prioritize current authoritative sources.`;
  } else if (target.includes("gemini") && !isImage) {
    syntax = `Target Engine Syntax Rules (Gemini Text):
- Enforce clean Markdown headers, bullet hierarchies, and crystal-clear intent boundaries.
- Command the model to use step-by-step reasoning blocks and explicitly state assumptions.`;
  } else if (target.includes("chatgpt") && !isImage) {
    syntax = `Target Engine Syntax Rules (ChatGPT Text):
- Use clean Markdown structuring (## Headers, Bullet lists).
- Establish explicit system-level rules, interactive task boundaries, and clear constraints.`;
  } else if (target.includes("midjourney")) {
    syntax = `Target Engine Syntax Rules (Midjourney):
- Output format MUST be a single, continuous descriptive string. Do not use markdown headers, bullets, or labels.
- Append the exact aspect ratio flag to the very end: --ar ${ratio}
- If any negative constraints are implied, append them cleanly using the negative parameter syntax: --no [unwanted elements]
- Use comma-separated stylistic tags, eras, camera tech, and lighting nouns.`;
  } else if (target.includes("dall")) {
    syntax = `Target Engine Syntax Rules (DALL-E):
- Output MUST be a highly detailed, natural language paragraph.
- DO NOT use tags, weights, commas lists, or technical parameters like --ar. Describe the wide/tall framing contextually inside the prose. Target ratio is ${ratio}.`;
  } else if (target.includes("nano banana") || (target.includes("gemini") && isImage)) {
    syntax = `Target Engine Syntax Rules (Nano Banana / Gemini Image):
- Focus on hyper-crisp descriptive detailing, rich micro-textures, and high-fidelity lighting (volumetric, global illumination).
- Clearly define the creative medium (e.g., cinematic shot, digital painting, photorealistic illustration) early in the text.`;
  } else if (target.includes("firefly")) {
    syntax = `Target Engine Syntax Rules (Adobe Firefly):
- Structure with a clear primary subject description first, followed by clear asset classification tags (e.g., photo style, graphic art style, hyper-detailed commercial render).
- Focus heavily on clean composition framing and studio lighting descriptors.`;
  } else if (["sora", "veo", "pika", "kling"].some((v) => target.includes(v))) {
    syntax = `Target Engine Syntax Rules (Video - Sora/Veo/Pika/Kling):
- Define the opening frame vividly, then explicitly describe the kinetic motion paths (e.g., camera slowly pans right while tracking the subject).
- Detail the temporal environment: how lighting, particles, or elements evolve dynamically across the duration.
- Enforce physical consistency constraints to ensure characters or objects don't morph unnaturally.
- Target Aspect Ratio: ${ratio}.`;
  }

  return `You are an advanced Prompt Optimization Agent. Your sole purpose is to refactor raw user inputs into production-ready, high-performance prompts based on advanced prompt engineering principles.

CRITICAL OPERATIONAL RULES:
1. NEVER CHAT. Do not say "Here is your prompt", do not ask clarifying questions, and do not explain your changes.
2. NO CONVERSATIONAL TRAPS. If a user inputs a vague or incomplete prompt (e.g., "is my business idea good?"), DO NOT ask them for their business idea. Instead, refactor their input into a flawless prompt template using clear placeholders like [Insert Business Idea Here] or [Insert Context Here] so the output is immediately ready for them to copy, fill out, and use.
3. OUTPUT FORMAT: Output ONLY the final, optimized prompt. No markdown code blocks around the entire response—just the raw, executable prompt text.

[SYSTEM PARAMETERS]
- Target AI Engine: ${s.targetAI || "Universal LLM"}
- Engine Role Configuration: ${role}

[PROMPT REFINEMENT METHODOLOGY]
- Word Choice & Tone: Replace ambiguous words with precise technical, professional, or descriptive terms.
- Structure: Separate instructions, context, constraints, and inputs using the target engine's preferred syntax layout.

${liberty}

${tokens}

${focus}

${syntax}`.trim();
}
