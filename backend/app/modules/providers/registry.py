"""Enterprise Provider Architecture — Capability Mapping & Registry.

Centralized registry for all AI provider capabilities. Auto-discovers
providers via environment variables and registers demo fallbacks to ensure
the frontend always has data to render.
"""

from __future__ import annotations

import os
from enum import Enum
from typing import Any, Callable

from pydantic import BaseModel
from app.core.config import get_settings


class ProviderType(str, Enum):
    LLM = "llm"
    VOICE = "voice"
    STT = "stt"
    TELEPHONY = "telephony"


class ProviderMetadata(BaseModel):
    """Rich metadata for frontend rendering — logos, colors, descriptions."""
    logo_id: str = ""
    brand_color: str = "#6b7280"
    description: str = ""
    latency_tier: str = "standard"  # "ultra-low", "low", "standard", "high"
    supports_streaming: bool = False
    supports_realtime: bool = False
    supports_function_calling: bool = False
    pricing_tier: str = "standard"  # "free", "standard", "premium", "enterprise"
    tags: list[str] = []


class ProviderCapability(BaseModel):
    id: str
    name: str
    type: ProviderType
    models: list[str] = []
    voices: list[str] = []
    supported_languages: list[str] = []
    is_active: bool = False
    env_var_key: str | None = None
    validation_endpoint: str | None = None
    metadata: ProviderMetadata = ProviderMetadata()


class ProviderRegistry:
    """Centralized Enterprise Provider Registry.

    Maintains a catalog of all known AI providers, auto-discovers
    which ones have API keys configured, and provides demo fallbacks
    for development/preview scenarios.
    """

    _providers: dict[str, ProviderCapability] = {}

    @classmethod
    def register(cls, capability: ProviderCapability):
        cls._providers[capability.id] = capability

    @classmethod
    def get_provider(cls, provider_id: str) -> ProviderCapability | None:
        return cls._providers.get(provider_id)

    @classmethod
    def list_providers(cls, provider_type: ProviderType | None = None) -> list[ProviderCapability]:
        providers = list(cls._providers.values())
        if provider_type:
            return [p for p in providers if p.type == provider_type]
        return providers

    @classmethod
    def get_models(cls, provider_type: ProviderType | None = None) -> list[dict[str, Any]]:
        """Return all models across providers, optionally filtered by type."""
        result = []
        for p in cls.list_providers(provider_type):
            for model_id in p.models:
                result.append({
                    "id": model_id,
                    "provider_id": p.id,
                    "provider_name": p.name,
                    "type": p.type.value,
                    "is_active": p.is_active,
                })
        return result

    @classmethod
    def get_voices(cls) -> list[dict[str, Any]]:
        """Return all voices across voice/TTS providers."""
        result = []
        for p in cls.list_providers():
            if p.type in (ProviderType.VOICE, ProviderType.STT):
                for voice_id in p.voices:
                    result.append({
                        "id": voice_id,
                        "provider_id": p.id,
                        "provider_name": p.name,
                        "is_active": p.is_active,
                    })
        return result

    @classmethod
    def get_status(cls) -> dict[str, Any]:
        """Return overall registry health summary."""
        providers = cls.list_providers()
        active = [p for p in providers if p.is_active]
        by_type: dict[str, dict[str, int]] = {}
        for p in providers:
            t = p.type.value
            if t not in by_type:
                by_type[t] = {"total": 0, "active": 0}
            by_type[t]["total"] += 1
            if p.is_active:
                by_type[t]["active"] += 1
        return {
            "status": "operational" if len(active) > 0 else "degraded",
            "total_providers": len(providers),
            "active_providers": len(active),
            "by_type": by_type,
            "demo_mode": all(
                p.id.startswith("demo-") for p in active
            ) if active else True,
        }

    @classmethod
    def auto_discover(cls):
        """Auto-discovers and registers providers based on environment variables."""
        settings = get_settings()

        # ── LLMs ──────────────────────────────────────────────────
        cls._register_if_env(
            "openai", "OpenAI", ProviderType.LLM,
            models=["gpt-4o", "gpt-4o-mini", "gpt-4-turbo", "gpt-3.5-turbo"],
            env_key="OPENAI_API_KEY",
            env_val=settings.OPENAI_API_KEY,
            languages=["en", "es", "fr", "de", "ja", "zh", "ko", "pt", "hi"],
            metadata=ProviderMetadata(
                logo_id="openai", brand_color="#10a37f",
                description="Industry-leading GPT models for reasoning, coding, and conversation.",
                latency_tier="low", supports_streaming=True, supports_realtime=True,
                supports_function_calling=True, pricing_tier="standard",
                tags=["streaming", "function-calling", "vision", "embeddings"],
            ),
        )
        cls._register_if_env(
            "anthropic", "Claude", ProviderType.LLM,
            models=["claude-3-5-sonnet-20241022", "claude-3-opus-20240229", "claude-3-haiku-20240307"],
            env_key="ANTHROPIC_API_KEY",
            env_val=settings.ANTHROPIC_API_KEY,
            languages=["en", "es", "fr", "de", "ja"],
            metadata=ProviderMetadata(
                logo_id="anthropic", brand_color="#d97706",
                description="Claude — safe, helpful, and honest long-context AI assistant.",
                latency_tier="standard", supports_streaming=True, supports_realtime=False,
                supports_function_calling=True, pricing_tier="premium",
                tags=["long-context", "reasoning", "safety", "vision"],
            ),
        )
        cls._register_if_env(
            "groq", "Groq", ProviderType.LLM,
            models=["llama-3.3-70b-versatile", "mixtral-8x7b-32768", "llama-3.1-8b-instant", "gemma2-9b-it"],
            env_key="GROQ_API_KEY",
            env_val=settings.GROQ_API_KEY,
            languages=["en"],
            metadata=ProviderMetadata(
                logo_id="groq", brand_color="#7c3aed",
                description="World's fastest LLM inference with LPU hardware acceleration.",
                latency_tier="ultra-low", supports_streaming=True, supports_realtime=True,
                supports_function_calling=True, pricing_tier="standard",
                tags=["ultra-fast", "llama", "mixtral", "low-latency"],
            ),
        )
        cls._register_if_env(
            "gemini", "Gemini", ProviderType.LLM,
            models=["gemini-1.5-pro", "gemini-1.5-flash", "gemini-2.0-flash"],
            env_key="GEMINI_API_KEY",
            env_val=getattr(settings, "GEMINI_API_KEY", None),
            languages=["en", "es", "fr", "de", "hi", "ja", "ko"],
            metadata=ProviderMetadata(
                logo_id="gemini", brand_color="#4285f4",
                description="Google's multimodal AI with broad knowledge and code generation.",
                latency_tier="low", supports_streaming=True, supports_realtime=True,
                supports_function_calling=True, pricing_tier="standard",
                tags=["multimodal", "vision", "google", "grounding"],
            ),
        )
        cls._register_if_env(
            "deepseek", "DeepSeek", ProviderType.LLM,
            models=["deepseek-chat", "deepseek-coder", "deepseek-reasoner"],
            env_key="DEEPSEEK_API_KEY",
            env_val=getattr(settings, "DEEPSEEK_API_KEY", None),
            languages=["en", "zh"],
            metadata=ProviderMetadata(
                logo_id="deepseek", brand_color="#0891b2",
                description="Open-source frontier models optimized for reasoning and coding.",
                latency_tier="standard", supports_streaming=True, supports_realtime=False,
                supports_function_calling=True, pricing_tier="standard",
                tags=["open-source", "reasoning", "coding", "math"],
            ),
        )
        cls._register_if_env(
            "cohere", "Cohere", ProviderType.LLM,
            models=["command-r-plus", "command-r", "command"],
            env_key="COHERE_API_KEY",
            env_val=getattr(settings, "COHERE_API_KEY", None),
            languages=["en"],
            metadata=ProviderMetadata(
                logo_id="cohere", brand_color="#6366f1",
                description="Enterprise NLP with RAG-optimized embeddings and Command models.",
                latency_tier="standard", supports_streaming=True, supports_realtime=False,
                supports_function_calling=True, pricing_tier="enterprise",
                tags=["embeddings", "rag", "enterprise", "command"],
            ),
        )
        cls._register_if_env(
            "mistral", "Mistral", ProviderType.LLM,
            models=["mistral-large-latest", "mistral-small-latest", "open-mixtral-8x7b"],
            env_key="MISTRAL_API_KEY",
            env_val=getattr(settings, "MISTRAL_API_KEY", None),
            languages=["en", "fr", "de", "es", "it"],
            metadata=ProviderMetadata(
                logo_id="mistral", brand_color="#f97316",
                description="Efficient European frontier models with strong multilingual support.",
                latency_tier="low", supports_streaming=True, supports_realtime=False,
                supports_function_calling=True, pricing_tier="standard",
                tags=["multilingual", "efficient", "european", "function-calling"],
            ),
        )

        # ── Voice / TTS ───────────────────────────────────────────
        cls._register_if_env(
            "elevenlabs", "ElevenLabs", ProviderType.VOICE,
            models=["eleven_multilingual_v2", "eleven_turbo_v2_5", "eleven_flash_v2_5"],
            voices=["Rachel", "Domi", "Bella", "Antoni", "Elli"],
            env_key="ELEVENLABS_API_KEY",
            env_val=settings.ELEVENLABS_API_KEY,
            languages=["en", "es", "fr", "de", "it", "pl", "pt", "hi"],
            metadata=ProviderMetadata(
                logo_id="elevenlabs", brand_color="#6366f1",
                description="Ultra-realistic voice synthesis with 1000+ cloned voices.",
                latency_tier="low", supports_streaming=True, supports_realtime=True,
                pricing_tier="premium",
                tags=["voice-cloning", "multilingual", "streaming", "realistic"],
            ),
        )
        cls._register_if_env(
            "cartesia", "Cartesia", ProviderType.VOICE,
            models=["sonic-3", "sonic-english", "sonic-multilingual"],
            voices=["Sonic Male", "Sonic Female"],
            env_key="CARTESIA_API_KEY",
            env_val=settings.CARTESIA_API_KEY,
            languages=["en", "es", "fr", "de"],
            metadata=ProviderMetadata(
                logo_id="cartesia", brand_color="#0ea5e9",
                description="Low-latency streaming TTS optimized for real-time voice agents.",
                latency_tier="ultra-low", supports_streaming=True, supports_realtime=True,
                pricing_tier="standard",
                tags=["ultra-low-latency", "streaming", "voice-agent"],
            ),
        )
        cls._register_if_env(
            "playht", "PlayHT", ProviderType.VOICE,
            models=["playht-hybrid-v2"],
            voices=["Susan", "Jack"],
            env_key="PLAYHT_API_KEY",
            env_val=getattr(settings, "PLAYHT_API_KEY", None),
            languages=["en"],
            metadata=ProviderMetadata(
                logo_id="playht", brand_color="#8b5cf6",
                description="Expressive AI voices with emotion and style control.",
                latency_tier="standard", supports_streaming=True, supports_realtime=False,
                pricing_tier="standard",
                tags=["emotion", "style-control", "cloning", "streaming"],
            ),
        )
        cls._register_if_env(
            "azure-speech", "Azure Speech", ProviderType.VOICE,
            models=["azure-neural-v2"],
            voices=["Jenny", "Guy", "Neerja"],
            env_key="AZURE_SPEECH_API_KEY",
            env_val=settings.AZURE_SPEECH_API_KEY,
            languages=["en", "es", "fr", "de", "hi", "ja", "ko", "zh"],
            metadata=ProviderMetadata(
                logo_id="azure-speech", brand_color="#0078d4",
                description="Microsoft Azure Neural TTS with 400+ voices across 140 languages.",
                latency_tier="low", supports_streaming=True, supports_realtime=True,
                pricing_tier="enterprise",
                tags=["multilingual", "neural", "enterprise", "ssml"],
            ),
        )

        # ── STT ───────────────────────────────────────────────────
        cls._register_if_env(
            "deepgram", "Deepgram", ProviderType.STT,
            models=["nova-2", "nova-2-general", "nova-2-phone"],
            env_key="DEEPGRAM_API_KEY",
            env_val=settings.DEEPGRAM_API_KEY,
            languages=["en", "es", "fr", "de", "hi", "ja", "ko", "pt"],
            metadata=ProviderMetadata(
                logo_id="deepgram", brand_color="#13ef95",
                description="Real-time ASR with <300ms latency and 99%+ accuracy.",
                latency_tier="ultra-low", supports_streaming=True, supports_realtime=True,
                pricing_tier="standard",
                tags=["streaming", "low-latency", "multilingual", "diarization"],
            ),
        )
        cls._register_if_env(
            "assemblyai", "AssemblyAI", ProviderType.STT,
            models=["assemblyai-default", "assemblyai-best"],
            env_key="ASSEMBLYAI_API_KEY",
            env_val=getattr(settings, "ASSEMBLYAI_API_KEY", None),
            languages=["en", "es", "fr", "de"],
            metadata=ProviderMetadata(
                logo_id="assemblyai", brand_color="#5865f2",
                description="AI-powered speech recognition with summarization and sentiment.",
                latency_tier="standard", supports_streaming=True, supports_realtime=False,
                pricing_tier="standard",
                tags=["transcription", "sentiment", "summarization", "chapters"],
            ),
        )

        # ── Telephony ─────────────────────────────────────────────
        cls._register_if_env(
            "twilio", "Twilio", ProviderType.TELEPHONY,
            models=[],
            env_key="TWILIO_ACCOUNT_SID",
            env_val=settings.TWILIO_ACCOUNT_SID,
            languages=["en"],
            metadata=ProviderMetadata(
                logo_id="twilio", brand_color="#f22f46",
                description="Global telephony infrastructure for outbound and inbound calling.",
                latency_tier="low", supports_streaming=False, supports_realtime=True,
                pricing_tier="standard",
                tags=["telephony", "global", "sms", "voice"],
            ),
        )

        # ── Demo Fallbacks ────────────────────────────────────────
        cls._register_demo_fallbacks()

    @classmethod
    def _register_if_env(
        cls,
        p_id: str,
        name: str,
        p_type: ProviderType,
        models: list[str],
        env_key: str,
        env_val: str | None,
        voices: list[str] | None = None,
        languages: list[str] | None = None,
        metadata: ProviderMetadata | None = None,
    ):
        is_active = bool(env_val and len(str(env_val).strip()) > 0)
        cls.register(ProviderCapability(
            id=p_id,
            name=name,
            type=p_type,
            models=models,
            voices=voices or [],
            supported_languages=languages or ["en"],
            is_active=is_active,
            env_var_key=env_key,
            metadata=metadata or ProviderMetadata(logo_id=p_id),
        ))

    @classmethod
    def _register_demo_fallbacks(cls):
        """Ensure the app works even without keys. Add demo providers."""
        if not cls.get_provider("demo-llm"):
            cls.register(ProviderCapability(
                id="demo-llm",
                name="Demo AI (Local Fallback)",
                type=ProviderType.LLM,
                models=["demo-model-v1"],
                supported_languages=["en"],
                is_active=True,
                env_var_key=None,
                metadata=ProviderMetadata(
                    logo_id="demo-llm", brand_color="#f59e0b",
                    description="Demo AI provider for development and testing without API keys.",
                    tags=["demo", "development", "testing"],
                ),
            ))
        if not cls.get_provider("demo-voice"):
            cls.register(ProviderCapability(
                id="demo-voice",
                name="Demo Voice (Local Fallback)",
                type=ProviderType.VOICE,
                models=[],
                voices=["demo-voice-mark", "demo-voice-sarah"],
                supported_languages=["en"],
                is_active=True,
                env_var_key=None,
                metadata=ProviderMetadata(
                    logo_id="demo-voice", brand_color="#f59e0b",
                    description="Demo voice provider for testing voice agent flows.",
                    tags=["demo", "development", "testing"],
                ),
            ))
        if not cls.get_provider("demo-stt"):
            cls.register(ProviderCapability(
                id="demo-stt",
                name="Demo STT (Local Fallback)",
                type=ProviderType.STT,
                models=["demo-stt-v1"],
                supported_languages=["en"],
                is_active=True,
                env_var_key=None,
                metadata=ProviderMetadata(
                    logo_id="demo-stt", brand_color="#f59e0b",
                    description="Demo speech-to-text for testing transcription flows.",
                    tags=["demo", "development", "testing"],
                ),
            ))


# Auto-discover on module load
ProviderRegistry.auto_discover()
