# ADR-001: Bounded Context Separation

## Status
Accepted

## Date
2026-01-02

## Context

The Industrial Intelligence platform currently runs as a monolithic NestJS backend serving:
1. **Platform Core** — Authentication, tenants, subscriptions, billing
2. **Internal Revenue OS** — CRM, support, billing, analytics
3. **Industry Applications** — Manufacturing intelligence for 19 industries
4. **AI Engine** — Conversational AI for sales automation

All domains share:
- Single Prisma client
- Single database schema (1836 lines, 50+ models)
- Single deployment pipeline
- Single failure domain

This creates:
- High coupling between unrelated domains
- Large blast radius for changes
- Difficult onboarding for new developers
- Security risk from shared access patterns

## Decision

Implement bounded context separation at three levels:

### 1. Prisma Service Layer

Create domain-specific Prisma services:
- `PlatformPrismaService` — Platform Core domain
- `InternalPrismaService` — Internal OS domain
- `IndustryPrismaService` — Industry/Manufacturing domain (with tenant scoping)

Each service:
- Defines which models belong to its domain
- Provides domain-appropriate access patterns
- Enforces domain boundaries at ORM layer

### 2. API Namespace Separation

Route structure:
```
/api/v1/platform/*    → Platform Core endpoints
/api/v1/industry/*    → Manufacturing endpoints (tenant-scoped)
/api/v1/internal/*    → Internal OS endpoints (RBAC-protected)
```

### 3. Database Schema Separation (Phase 3)

PostgreSQL schemas:
```sql
platform.*            — Auth, tenants, billing
internal.*            — Revenue OS, support
ai.*                  — Conversations, signals
industry_corrugation.* — Corrugation-specific
industry_labels.*     — Labels-specific
... (17 more)
```

## Consequences

### Easier
- Clear ownership of code and data
- Independent development velocity per domain
- Targeted testing and deployment
- Reduced cognitive load for developers
- Better security isolation

### Harder
- Cross-domain queries require explicit bridging
- More services to maintain
- Coordination needed for shared schema changes
- Initial migration effort

## Alternatives Considered

### 1. Keep Monolith
- **Rejected**: Does not scale with team size or customer count

### 2. Immediate Microservices
- **Rejected**: Too risky, requires infrastructure investment

### 3. Schema-Only Separation
- **Partially adopted**: Database schemas alone don't enforce API boundaries

## Implementation

Phase 2 deliverables:
- [x] `PlatformPrismaService`
- [x] `InternalPrismaService`
- [x] `IndustryPrismaService`
- [x] `IndustryContextService`
- [ ] API namespace refactoring (future)

## References

- [CTO Architecture Audit](../SECURITY_INVARIANTS.md)
- [Multi-Industry Blueprint](../../brain/multi_industry_architecture_blueprint.md)
