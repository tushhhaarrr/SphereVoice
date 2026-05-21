"use client";

/**
 * Provider brand registry — SVG logos, colors, descriptions.
 * All logos are inline SVG to avoid external network requests and ensure
 * they work in any environment (no CDN dependency).
 */

import React from "react";

export interface ProviderBrand {
  logo: React.ReactNode;
  color: string;
  bgColor: string;
  borderColor: string;
  description: string;
  tags: string[];
  category: "llm" | "voice" | "stt" | "telephony";
}

// ── SVG Logo Components ─────────────────────────────────────────────────────

function OpenAILogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="OpenAI">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.677l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0L4.073 14.5A4.501 4.501 0 0 1 2.34 7.896zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.742 2.816a4.5 4.5 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.39-.692zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.74-2.812a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  );
}

function AnthropicLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Anthropic Claude">
      <path d="M17.304 3.541 12 14.451 6.696 3.541H2.029L9.891 20.46h4.218L22.97 3.541z" />
    </svg>
  );
}

function GroqLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Groq">
      <text x="0" y="18" fontSize="16" fontWeight="800" fontFamily="monospace">G</text>
      <circle cx="18" cy="14" r="5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M16 14h4M18 12v4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function GeminiLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Google Gemini">
      <path d="M12 24A14.304 14.304 0 0 0 0 12 14.304 14.304 0 0 0 12 0a14.305 14.305 0 0 0 12 12 14.305 14.305 0 0 0-12 12" />
    </svg>
  );
}

function ElevenLabsLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="ElevenLabs">
      <rect x="4" y="3" width="4" height="18" rx="1" />
      <rect x="10" y="3" width="4" height="18" rx="1" />
      <rect x="16" y="3" width="4" height="18" rx="1" />
    </svg>
  );
}

function DeepgramLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Deepgram">
      <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16zm-2-5.5v-5l5 2.5-5 2.5z" />
    </svg>
  );
}

function CartesiaLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Cartesia">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TwilioLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Twilio">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 20.8c-4.853 0-8.8-3.947-8.8-8.8S7.147 3.2 12 3.2s8.8 3.947 8.8 8.8-3.947 8.8-8.8 8.8zm3.2-11.2a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm0 6.4a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm-6.4 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm0-6.4a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z" />
    </svg>
  );
}

function DeepSeekLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="DeepSeek">
      <path d="M12 3C7.03 3 3 7.03 3 12s4.03 9 9 9 9-4.03 9-9-4.03-9-9-9zm4.5 6.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm-9 0a1 1 0 1 1 0 2 1 1 0 0 1 0-2zm4.5 8c-2.5 0-4.5-1.5-4.5-3h9c0 1.5-2 3-4.5 3z" />
    </svg>
  );
}

function MistralLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Mistral">
      <rect x="2" y="2" width="6" height="6" />
      <rect x="10" y="2" width="6" height="6" />
      <rect x="2" y="10" width="6" height="6" />
      <rect x="18" y="2" width="4" height="4" />
      <rect x="10" y="10" width="6" height="6" />
      <rect x="2" y="18" width="6" height="4" />
      <rect x="10" y="18" width="6" height="4" />
    </svg>
  );
}

function CohereLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Cohere">
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="5" />
      <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function PlayHTLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="PlayHT">
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14.5v-9l6 4.5-6 4.5z" />
    </svg>
  );
}

function AssemblyAILogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="AssemblyAI">
      <path d="M3 18h4v-2H3v2zm0-5h8v-2H3v2zm0-5h8V6H3v2zm12 0v10h6V8h-6zm1 9V9h4v8h-4z" />
    </svg>
  );
}

function AzureLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Azure">
      <path d="M13.05 4.24 6.56 18.05H2L8.09 7.73l4.96-3.49zm.7 1.09 4.01 11.97H6.59l6.22-1.67 3.27-8.33L13.75 5.33z" />
    </svg>
  );
}

function DemoLogo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-label="Demo">
      <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}

// ── Brand Registry ──────────────────────────────────────────────────────────

const BRAND_REGISTRY: Record<string, ProviderBrand> = {
  openai: {
    logo: <OpenAILogo />,
    color: "#10a37f",
    bgColor: "oklch(0.95 0.04 160)",
    borderColor: "oklch(0.70 0.14 160 / 0.3)",
    description: "Industry-leading GPT models for reasoning, coding, and conversation.",
    tags: ["streaming", "function-calling", "vision", "embeddings"],
    category: "llm",
  },
  anthropic: {
    logo: <AnthropicLogo />,
    color: "#d97706",
    bgColor: "oklch(0.96 0.06 68)",
    borderColor: "oklch(0.78 0.15 55 / 0.3)",
    description: "Claude — safe, helpful, and honest long-context AI assistant.",
    tags: ["long-context", "reasoning", "safety", "vision"],
    category: "llm",
  },
  groq: {
    logo: <GroqLogo />,
    color: "#7c3aed",
    bgColor: "oklch(0.95 0.05 280)",
    borderColor: "oklch(0.65 0.20 280 / 0.3)",
    description: "World's fastest LLM inference with LPU hardware acceleration.",
    tags: ["ultra-fast", "llama", "mixtral", "low-latency"],
    category: "llm",
  },
  gemini: {
    logo: <GeminiLogo />,
    color: "#4285f4",
    bgColor: "oklch(0.95 0.04 255)",
    borderColor: "oklch(0.65 0.20 255 / 0.3)",
    description: "Google's multimodal AI with broad knowledge and code generation.",
    tags: ["multimodal", "vision", "google", "grounding"],
    category: "llm",
  },
  deepseek: {
    logo: <DeepSeekLogo />,
    color: "#0891b2",
    bgColor: "oklch(0.95 0.04 215)",
    borderColor: "oklch(0.65 0.18 215 / 0.3)",
    description: "Open-source frontier models optimized for reasoning and coding.",
    tags: ["open-source", "reasoning", "coding", "math"],
    category: "llm",
  },
  mistral: {
    logo: <MistralLogo />,
    color: "#f97316",
    bgColor: "oklch(0.96 0.06 52)",
    borderColor: "oklch(0.75 0.18 52 / 0.3)",
    description: "Efficient European frontier models with strong multilingual support.",
    tags: ["multilingual", "efficient", "european", "function-calling"],
    category: "llm",
  },
  cohere: {
    logo: <CohereLogo />,
    color: "#6366f1",
    bgColor: "oklch(0.95 0.05 265)",
    borderColor: "oklch(0.65 0.20 265 / 0.3)",
    description: "Enterprise NLP with RAG-optimized embeddings and Command models.",
    tags: ["embeddings", "rag", "enterprise", "command"],
    category: "llm",
  },
  elevenlabs: {
    logo: <ElevenLabsLogo />,
    color: "#6366f1",
    bgColor: "oklch(0.95 0.04 250)",
    borderColor: "oklch(0.68 0.22 250 / 0.3)",
    description: "Ultra-realistic voice synthesis with 1000+ cloned voices.",
    tags: ["voice-cloning", "multilingual", "streaming", "realistic"],
    category: "voice",
  },
  cartesia: {
    logo: <CartesiaLogo />,
    color: "#0ea5e9",
    bgColor: "oklch(0.95 0.05 220)",
    borderColor: "oklch(0.75 0.20 220 / 0.3)",
    description: "Low-latency streaming TTS optimized for real-time voice agents.",
    tags: ["ultra-low-latency", "streaming", "voice-agent"],
    category: "voice",
  },
  playht: {
    logo: <PlayHTLogo />,
    color: "#8b5cf6",
    bgColor: "oklch(0.95 0.05 285)",
    borderColor: "oklch(0.68 0.22 285 / 0.3)",
    description: "Expressive AI voices with emotion and style control.",
    tags: ["emotion", "style-control", "cloning", "streaming"],
    category: "voice",
  },
  "azure-speech": {
    logo: <AzureLogo />,
    color: "#0078d4",
    bgColor: "oklch(0.95 0.05 245)",
    borderColor: "oklch(0.60 0.20 245 / 0.3)",
    description: "Microsoft Azure Neural TTS with 400+ voices across 140 languages.",
    tags: ["multilingual", "neural", "enterprise", "ssml"],
    category: "voice",
  },
  deepgram: {
    logo: <DeepgramLogo />,
    color: "#13ef95",
    bgColor: "oklch(0.95 0.06 165)",
    borderColor: "oklch(0.72 0.18 165 / 0.3)",
    description: "Real-time ASR with <300ms latency and 99%+ accuracy.",
    tags: ["streaming", "low-latency", "multilingual", "diarization"],
    category: "stt",
  },
  assemblyai: {
    logo: <AssemblyAILogo />,
    color: "#5865f2",
    bgColor: "oklch(0.95 0.05 260)",
    borderColor: "oklch(0.65 0.22 260 / 0.3)",
    description: "AI-powered speech recognition with summarization and sentiment.",
    tags: ["transcription", "sentiment", "summarization", "chapters"],
    category: "stt",
  },
  twilio: {
    logo: <TwilioLogo />,
    color: "#f22f46",
    bgColor: "oklch(0.96 0.06 15)",
    borderColor: "oklch(0.62 0.22 12 / 0.3)",
    description: "Global telephony infrastructure for outbound and inbound calling.",
    tags: ["telephony", "global", "sms", "voice"],
    category: "telephony",
  },
  "demo-llm": {
    logo: <DemoLogo />,
    color: "#f59e0b",
    bgColor: "oklch(0.96 0.06 68)",
    borderColor: "oklch(0.78 0.18 68 / 0.3)",
    description: "Demo AI provider for development and testing without API keys.",
    tags: ["demo", "development", "testing"],
    category: "llm",
  },
  "demo-voice": {
    logo: <DemoLogo />,
    color: "#f59e0b",
    bgColor: "oklch(0.96 0.06 68)",
    borderColor: "oklch(0.78 0.18 68 / 0.3)",
    description: "Demo voice provider for testing voice agent flows.",
    tags: ["demo", "development", "testing"],
    category: "voice",
  },
};

const DEFAULT_BRAND: ProviderBrand = {
  logo: <DemoLogo />,
  color: "#6b7280",
  bgColor: "oklch(0.95 0.005 265)",
  borderColor: "oklch(0.70 0.01 265 / 0.3)",
  description: "AI provider integration.",
  tags: [],
  category: "llm",
};

// ── Public API ──────────────────────────────────────────────────────────────

/**
 * Get the brand metadata for a provider ID.
 * Falls back to a generic brand for unknown providers.
 */
export function getProviderBrand(providerId: string): ProviderBrand {
  const normalized = providerId.toLowerCase().replace(/[_\s]/g, "-");
  return BRAND_REGISTRY[normalized] ?? DEFAULT_BRAND;
}

/**
 * Get just the logo component for a provider.
 */
export function ProviderLogo({
  providerId,
  size = 24,
  className,
}: {
  providerId: string;
  size?: number;
  className?: string;
}) {
  const brand = getProviderBrand(providerId);
  const logoWithSize = React.isValidElement(brand.logo)
    ? React.cloneElement(brand.logo as React.ReactElement<{ size?: number }>, { size })
    : brand.logo;

  return (
    <span className={className} style={{ color: brand.color }}>
      {logoWithSize}
    </span>
  );
}

/**
 * Returns the branded color for a given provider.
 */
export function getProviderColor(providerId: string): string {
  return getProviderBrand(providerId).color;
}
