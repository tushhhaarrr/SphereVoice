"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api-client";

export interface ProviderCapability {
  id: string;
  name: string;
  type: "llm" | "voice" | "stt" | "telephony";
  models: string[];
  voices: string[];
  supported_languages: string[];
  is_active: boolean;
  env_var_key: string | null;
}

// ── Demo/fallback capability list shown when the backend is unreachable ───────

const DEMO_CAPABILITIES: ProviderCapability[] = [
  {
    id: "openai",
    name: "OpenAI",
    type: "llm",
    models: ["gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de", "ja", "zh"],
    is_active: false,
    env_var_key: "OPENAI_API_KEY",
  },
  {
    id: "anthropic",
    name: "Claude",
    type: "llm",
    models: ["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de"],
    is_active: false,
    env_var_key: "ANTHROPIC_API_KEY",
  },
  {
    id: "groq",
    name: "Groq",
    type: "llm",
    models: ["llama-3.1-70b-versatile", "mixtral-8x7b-32768", "gemma2-9b-it"],
    voices: [],
    supported_languages: ["en"],
    is_active: false,
    env_var_key: "GROQ_API_KEY",
  },
  {
    id: "gemini",
    name: "Gemini",
    type: "llm",
    models: ["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de", "hi", "ja"],
    is_active: false,
    env_var_key: "GEMINI_API_KEY",
  },
  {
    id: "deepseek",
    name: "DeepSeek",
    type: "llm",
    models: ["deepseek-chat", "deepseek-coder", "deepseek-reasoner"],
    voices: [],
    supported_languages: ["en", "zh"],
    is_active: false,
    env_var_key: "DEEPSEEK_API_KEY",
  },
  {
    id: "mistral",
    name: "Mistral",
    type: "llm",
    models: ["mistral-large-latest", "mistral-small-latest", "open-mixtral-8x7b"],
    voices: [],
    supported_languages: ["en", "fr", "de", "es", "it"],
    is_active: false,
    env_var_key: "MISTRAL_API_KEY",
  },
  {
    id: "cohere",
    name: "Cohere",
    type: "llm",
    models: ["command-r-plus", "command-r", "command"],
    voices: [],
    supported_languages: ["en"],
    is_active: false,
    env_var_key: "COHERE_API_KEY",
  },
  {
    id: "elevenlabs",
    name: "ElevenLabs",
    type: "voice",
    models: [],
    voices: ["Rachel", "Domi", "Bella", "Antoni", "Elli"],
    supported_languages: ["en", "es", "fr", "de", "it", "pl", "pt"],
    is_active: false,
    env_var_key: "ELEVENLABS_API_KEY",
  },
  {
    id: "cartesia",
    name: "Cartesia",
    type: "voice",
    models: ["sonic-english", "sonic-multilingual"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de"],
    is_active: false,
    env_var_key: "CARTESIA_API_KEY",
  },
  {
    id: "deepgram",
    name: "Deepgram",
    type: "stt",
    models: ["nova-2", "nova-2-general", "nova-2-phone"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de", "hi", "ja", "ko", "pt"],
    is_active: false,
    env_var_key: "DEEPGRAM_API_KEY",
  },
  {
    id: "assemblyai",
    name: "AssemblyAI",
    type: "stt",
    models: ["assemblyai-default", "assemblyai-best"],
    voices: [],
    supported_languages: ["en", "es", "fr", "de"],
    is_active: false,
    env_var_key: "ASSEMBLYAI_API_KEY",
  },
  {
    id: "twilio",
    name: "Twilio",
    type: "telephony",
    models: [],
    voices: [],
    supported_languages: ["en"],
    is_active: false,
    env_var_key: "TWILIO_ACCOUNT_SID",
  },
  {
    id: "demo-llm",
    name: "Demo AI",
    type: "llm",
    models: ["demo-model-v1"],
    voices: [],
    supported_languages: ["en"],
    is_active: true,
    env_var_key: null,
  },
  {
    id: "demo-voice",
    name: "Demo Voice",
    type: "voice",
    models: [],
    voices: ["demo-voice-mark", "demo-voice-sarah"],
    supported_languages: ["en"],
    is_active: true,
    env_var_key: null,
  },
];

// ── Hook ──────────────────────────────────────────────────────────────────────

export function useProviderCapabilities() {
  return useQuery<ProviderCapability[]>({
    queryKey: ["provider_capabilities"],
    queryFn: async () => {
      try {
        const res = await fetchWithAuth("/api/v1/providers/capabilities");

        if (res.status === 401 || res.status === 403) {
          // Auth errors bubble up — let them propagate
          throw new Error("Unauthorized");
        }

        if (!res.ok) {
          // Non-auth backend error → return demo list so UI doesn't crash
          console.warn(
            "[ProviderCapabilities] Backend returned non-OK status, using demo fallback",
            res.status,
          );
          return DEMO_CAPABILITIES;
        }

        const data = await res.json();

        // Validate we got an array
        if (!Array.isArray(data)) {
          console.warn("[ProviderCapabilities] Unexpected response shape, using demo fallback");
          return DEMO_CAPABILITIES;
        }

        // If backend returned empty (no providers configured), merge with demo
        if (data.length === 0) {
          return DEMO_CAPABILITIES;
        }

        return data as ProviderCapability[];
      } catch (err) {
        const msg = (err as Error).message;
        if (msg === "Unauthorized") throw err;

        // Network error / backend down → return demo data
        console.warn("[ProviderCapabilities] Network error, using demo fallback:", msg);
        return DEMO_CAPABILITIES;
      }
    },
    // Cache for 5 minutes — provider capabilities rarely change
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    // Retry only once before falling back to demo
    retry: 1,
    retryDelay: 1000,
  });
}
