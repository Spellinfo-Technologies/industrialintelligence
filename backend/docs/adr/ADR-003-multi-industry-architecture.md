# ADR-003: Multi-Industry Architecture

## Status
Accepted

## Date
2026-01-02

## Context

The platform serves **19 distinct industrial domains**:
- Corrugated Packaging
- Labels & Stickers
- Commercial Printing
- Flexible Packaging
- Textiles
- Pharmaceuticals
- Food Processing
- Metal Fabrication
- Plastics Injection
- Electronics Assembly
- Automotive Components
- Paper Mills
- Glass Manufacturing
- Ceramics
- Cement
- Chemical Processing
- Steel & Foundry
- Rubber Products
- Furniture Manufacturing

Each industry has:
- Different production stage sequences
- Different quality control parameters
- Different costing models
- Different compliance requirements
- Different KPI definitions

A single codebase attempting to handle all 19 workflows creates conditional logic explosion and maintenance burden.

## Decision

Implement a **three-layer architecture** with industry-specific isolation:

### Layer 1: Platform Core (Shared)
Contains NO industry logic:
- Authentication & Identity
- Tenant Registry (Industry → Company → Branch)
- Subscription & Billing
- Licensing & Feature Flags
- Global Audit Logging
- User/Role Management
- Queue Infrastructure
- Observability

### Layer 2: Industry Application Services
Each industry runs as a conceptually separate service:
```
corrugation-service/  → Reel, Corrugator, Deckle
labels-service/       → Substrate, Impression, DieCut
pharma-service/       → BatchRecord, Deviation, Potency
food-service/         → HACCP, Temperature, Allergen
...
```

Each service:
- Owns its domain models
- Has industry-specific workflows
- Implements common interfaces (`/batches`, `/machines`, `/qc`)
- Receives tenant context from Platform Core

### Layer 3: Unified Portal UI
Single React application providing:
- Single authentication
- Organization switching
- Branch selection
- Industry-aware component loading
- Unified design system

## IndustryContextService

Created to manage industry-specific configuration:

```typescript
interface IndustryConfig {
  id: string;
  code: string;
  name: string;
  productionStages: string[];
  qcParameters: string[];
  kpiDefinitions: KpiDefinition[];
  costingModel: CostingModel;
  complianceRequirements: string[];
}
```

Currently configured industries:
- CORRUGATION
- LABELS
- PHARMA
- FOOD
- TEXTILES

## Consequences

### Easier
- Industry teams can work independently
- Compliance requirements are isolated
- Testing is scoped per industry
- New industries can be added without affecting existing

### Harder
- More services to deploy (future)
- Cross-industry features need explicit design
- Initial setup overhead

## Migration Path

Phase 2 (Current): Logical separation within monolith
Phase 4 (Future): Physical extraction to separate services

## References

- [Multi-Industry Blueprint](../../../brain/multi_industry_architecture_blueprint.md)
- [Bounded Context Separation](./ADR-001-bounded-context-separation.md)
