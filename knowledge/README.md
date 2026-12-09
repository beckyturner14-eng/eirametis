# Eirametis Knowledge Engine V1

Architecture: public source content → versioned catalogue → deterministic retrieval → Metis answer and source link. Future backend may replace retrieval or add an interchangeable model adapter, but must enforce publication status and cite records. No model or external API is currently used.

Taxonomy: overview, km, ai, lifecycle. Stable IDs identify records; category and source anchor connect them to website sections. Record fields include language, owner role, version, visibility, status, reviewer and review date.

## Review workflow
Draft → in-review → approved → retired. Only public approved records with named reviewer and review date may be used in production. Existing website-derived records are published-preview, not formally approved; development mode allows them with a visible preview label. Drafts never enter retrieval. Content owner checks accuracy, source, service scope, confidentiality and wording; reviewer records name/date and increments version; publish via reviewed commit. Re-review on source changes or at least every six months (proposed cadence). Retire outdated records. Do not store confidential drafts, client data or credentials in this public repository.

## Proposed frameworks (not validated)
- Knowledge lifecycle: Discover (baseline), Strategise (roadmap), Architect (blueprint), Develop (content and systems), Activate (adoption), Govern (ownership and controls), Optimise (measurement and improvement). AI opportunity and risk review at each stage.
- KM maturity: six dimensions from the website; proposed scale 1 ad hoc, 2 emerging, 3 defined, 4 managed, 5 optimising. Equal weighting is illustrative; validate against evidence before client use.
- Intelligent knowledge architecture: sources → capture/structure/govern → retrieval/graphs/models → assistants/search/agents → business outcomes. Security, human oversight and evaluation across layers.
- AI readiness: assess use case value, source quality, permissions, retrieval evaluation, operational ownership and adoption. Proposed outputs: gap register and prioritised roadmap.
- Governance: accountable owner, source provenance, review cadence, access control, retirement and feedback.

## Acceptance checks
Ask about KM services, AI solutions, knowledge lifecycle and maturity assessment; verify exact catalogue answers and source anchors. Ask an unrelated question; expect abstention. Remove catalogue access; expect unavailable message. Draft or retired records must not be returned. No confidential information should be entered. Browser and production acceptance testing remain required.
