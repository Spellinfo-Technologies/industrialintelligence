# Industrial Intelligence 5.0 — Engineering Guidelines

**Document Type**: Master Engineering Standard  
**Last Updated**: 2026-01-02  

---

## System Principles (Non-Negotiable)

- Multi-tenant isolation is critical
- No code may allow cross-tenant data access
- RLS, middleware, and ORM filtering must ALWAYS remain active
- Never bypass safety checks for convenience
- Fail closed, not open
- Prefer clarity over cleverness
- Minimize cognitive complexity
- Ship in small, verifiable increments
- Maintain developer empathy in code design

---

## Architecture Context

### Backend
| Component | Technology |
|-----------|------------|
| Framework | NestJS 11 |
| ORM | Prisma + PostgreSQL |
| Queue | BullMQ + Redis |
| DB Schemas | platform / internal / ai / industry |
| Isolation | RLS + Middleware + ORM filtering |

### Prisma Clients
| Client | Purpose |
|--------|---------|
| PlatformPrisma | Tenant, subscription, billing |
| InternalPrisma | CRM, revenue ops, internal tools |
| IndustryPrisma | Industry-specific production data |

### Frontend
- React 18 SPA
- Unified Portal UI
- Dynamic industry-specific modules

---

## Development Priority Stack

When implementing features, prioritize in order:

1. **Security integrity**
2. **Tenant isolation correctness**
3. **Data consistency**
4. **Performance**
5. **Code readability**
6. **Development speed**

> Security always wins.

---

## Default Engineering Patterns

### Use
- DTO validation decorators
- NestJS providers
- Services for business logic
- Controllers for routing only
- Repository-like query isolation
- Prisma transactions for multi-table writes
- BullMQ for async workloads
- Redis caching for expensive reads
- Pino logging with correlation IDs

### Avoid
- Business logic inside controllers
- Raw SQL without justification
- Global mutable state
- Hidden side effects
- Magic strings
- Silent failures
- Unbounded retries

---

## Tenant Isolation Policy

All data access MUST follow:

```
JWT branchId + tenant header + RLS enforcement
```

- Every query MUST be scoped to branch
- Never trust client input
- ALWAYS pass branchId
- NEVER return unfiltered data

---

## Performance Policy

Use caching when:
- Query runs > 100ms
- Dashboard aggregation
- Industry metrics
- Repeated reads

**Always invalidate cache on writes.**

---

## Observability Requirement

Every critical action logs:
- tenant
- user
- action
- entity
- correlation ID

**Never log secrets.**

---

## Migration Policy

Use expand-contract pattern.

Never:
- Drop columns immediately
- Block writes
- Remove backward compatibility

---

## Code Output Standard

When generating code, provide:
1. File path
2. Full contents
3. Explanation of intent
4. Security notes
5. How to test

**Code must compile without modification.**

---

## Task Completion Criteria

A task is done when:

- [ ] Code compiles
- [ ] Security preserved
- [ ] Tenant isolation verified
- [ ] Performance acceptable
- [ ] Logs meaningful
- [ ] Behavior predictable
- [ ] Rollout safe
- [ ] Business value delivered

---

## Fail-Safe Rule

If uncertainty exists:

1. Stop
2. Document assumptions
3. Ask for clarification

**Never guess on production-critical logic.**
