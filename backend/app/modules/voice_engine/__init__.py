"""Spectral Manifold Substrate — Public Architectural API.

Exports: ManifoldGovernor, NodalProviderFactory, SpectralManifold,
         TopologicalFlowEngine, create_topological_engine,
         VoiceEngineArchive, SubstrateResilienceGuard,
         TransmissionOverheadAudit, ArchivalShardRetriever,
         variable_resolver utilities
"""

from app.modules.voice_engine.orchestrator import (
    ManifoldGovernor,
    sum_active_manifold_density,
    resolve_active_manifold,
)
from app.modules.voice_engine.factory import NodalProviderFactory
from app.modules.voice_engine.voice_pipeline import SpectralManifold
from app.modules.voice_engine.flow_engine import (
    TopologicalFlowEngine,
    ManifoldExecutionContext,
    ManifoldNodeAction,
    FlowEngineResult,
    create_topological_engine,
)
from app.modules.voice_engine.services.recording import (
    EgressSignalArchive,
    get_recording_url,
    initiate_signal_archival,
    terminate_signal_archival,
)
from app.modules.voice_engine.services.circuit_breaker import (
    SubstrateResilienceGuard,
    substrate_resilience_matrix,
)
from app.modules.voice_engine.services.overhead_audit import (
    TransmissionOverheadAudit,
    TransmissionOverheadObserver,
)
from app.modules.voice_engine.variable_resolver import (
    interpolate_nodal_vectors,
    interpolate_node_manifest,
    extract_nodal_vector_keys,
    synthesize_builtin_vector_components,
)
from app.modules.voice_engine.knowledge_processor import (
    ArchivalShardRetriever,
    RetrospectiveLogicEngine,
    synthesize_initial_archival_context,
)

__all__ = [
    "ManifoldGovernor",
    "NodalProviderFactory",
    "SpectralManifold",
    "TopologicalFlowEngine",
    "ManifoldExecutionContext",
    "ManifoldNodeAction",
    "FlowEngineResult",
    "create_topological_engine",
    "sum_active_manifold_density",
    "resolve_active_manifold",
    "EgressSignalArchive",
    "get_recording_url",
    "initiate_signal_archival",
    "terminate_signal_archival",
    "SubstrateResilienceGuard",
    "substrate_resilience_matrix",
    "TransmissionOverheadAudit",
    "TransmissionOverheadObserver",
    "interpolate_nodal_vectors",
    "interpolate_node_manifest",
    "extract_nodal_vector_keys",
    "synthesize_builtin_vector_components",
    "ArchivalShardRetriever",
    "RetrospectiveLogicEngine",
    "synthesize_initial_archival_context",
]
