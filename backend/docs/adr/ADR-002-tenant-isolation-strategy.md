# ADR-002: Tenant Isolation Strategy

## Status
Accepted

## Date
2026-01-02

## Context

The platform is multi-tenant with hierarchy:
```
Industry → Company → Branch → [All Factory Data]
```

Current state:
- Branch ID passed in API calls manually
- No database-level Row-Level Security (RLS)
- No middleware enforcing automatic filtering
- Developer must remember to add `WHERE branchId = ?`

Risk: A bug in any controller could leak cross-tenant data.

## Decision

Implement defense-in-depth tenant isolation with four layers:

### Layer 1: API Gateway (Future)
- Validate JWT signature
- Extract tenant context from token
- Route to correct industry service
- Reject requests with missing context

### Layer 2: TenantMiddleware (Implemented)
```typescript
@Injectable()
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Validate JWT claims
    // Check header spoofing
    // Inject tenant context
    // Set Prisma tenant context
  }
}
```

Features:
- Validates every authenticated request
- Blocks header-based tenant spoofing
- Logs security warnings for violations
- Sets Prisma context for automatic filtering

### Layer 3: Prisma Tenant Extension (Implemented)
```typescript
export function createTenantPrismaClient(basePrisma: PrismaClient) {
  return basePrisma.$extends({
    query: {
      $allModels: {
        async findMany({ args, query }) {
          args.where = addTenantFilter(args.where);
          return query(args);
        },
        // ... all query methods
      }
    }
  });
}
```

Features:
- Automatically adds `branchId` filter to all queries
- Auto-injects `branchId` on create
- Validates access on findUnique
- Uses AsyncLocalStorage for request isolation

### Layer 4: Database RLS (Phase 3)
```sql
CREATE POLICY tenant_isolation ON "ProductionBatch"
  USING ("branchId" = current_setting('app.tenant_id'));
```

Features:
- Database-enforced isolation
- Even raw SQL cannot bypass
- Audit-safe compliance

## Consequences

### Easier
- Developers cannot accidentally leak data
- Security doesn't depend on discipline
- Audit compliance is demonstrable
- New endpoints are automatically protected

### Harder
- Cross-tenant admin queries require explicit bypass
- Performance overhead from context checking
- RLS requires careful testing

## Alternatives Considered

### 1. Manual Filtering Only
- **Rejected**: Relies on developer discipline

### 2. RLS Only
- **Rejected**: Doesn't protect application layer

### 3. Separate Databases Per Tenant
- **Rejected**: Connection pool explosion, management overhead

## Tenant-Scoped Models

```
ProductionBatch, ProductionOrder, Machine, Staff
QCTest, QCResult, Invoice, ProformaInvoice
Customer, Lead, Alert, AuditLog, DailyKpiSnapshot
Material, Part, Supplier, PurchaseOrder, Dispatch
ShiftLog, Reel, CostVariance, EnergyReading, Webhook
```

## Implementation

- [x] TenantMiddleware
- [x] Prisma Tenant Extension
- [x] AsyncLocalStorage context
- [ ] Database RLS policies (Phase 3)

## References

- [Security Invariants](../SECURITY_INVARIANTS.md)
