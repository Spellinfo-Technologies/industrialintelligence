# Security Invariants & Governance

## Industrial Intelligence 5.0 Platform

**Document Type**: Security Reference  
**Last Updated**: 2026-01-02  

---

## 1. Authentication Invariants

### Internal Users (Revenue OS)
- **Model**: `InternalUser`
- **Storage**: `localStorage.internal_token`
- **JWT Claims**: `{ sub, email, internalRole }`
- **MFA**: Required for FOUNDER and ADMIN roles (pending implementation)

### Customer Users (Factory Platform)
- **Model**: `User`
- **Storage**: `localStorage.token`
- **JWT Claims**: `{ sub, email, companyId, branchId }`
- **Tenant Scoping**: Always required

### Rules
1. Internal and customer tokens are never interchangeable
2. All tokens expire in 7 days
3. Refresh tokens must be used within 30 days
4. Account lockout after 5 failed attempts (30 min)

---

## 2. Tenant Isolation Invariants

### Enforcement Layers

| Layer | Mechanism | Bypass Allowed |
|-------|-----------|----------------|
| API Gateway | JWT validation | Never |
| TenantMiddleware | Request context injection | Never |
| Prisma Extension | Automatic query filtering | Never |
| Database RLS | PostgreSQL policies | Never (planned) |

### TenantMiddleware Rules
1. Every authenticated request MUST have tenant context
2. Header `x-branch-id` MUST match JWT `branchId`
3. Internal endpoints use `branchId: 'internal'`
4. Cross-tenant attempts are logged and rejected

### Prisma Tenant Extension Rules
1. All queries on tenant-scoped models are filtered by `branchId`
2. Create operations auto-inject `branchId`
3. Cross-tenant access throws exception
4. Internal operations bypass tenant filtering

### Tenant-Scoped Models
```
ProductionBatch, ProductionOrder, Machine, Staff
QCTest, QCResult, Invoice, ProformaInvoice
Customer, Lead, Alert, AuditLog, DailyKpiSnapshot
Material, Part, Supplier, PurchaseOrder, Dispatch
ShiftLog, Reel, CostVariance, EnergyReading, Webhook
```

---

## 3. Authorization Invariants

### Role Hierarchy

```
FOUNDER           → All permissions, cannot be deleted
├── ADMIN         → All except founder operations
├── SALES         → CRM read/write
├── SDR           → CRM read, limited write
├── FINANCE       → Billing read/write
├── SUPPORT       → Tickets read/write
└── CSM           → Customer health read/write
```

### Permission Structure
```typescript
{
  module: 'crm' | 'billing' | 'support' | 'admin' | ...,
  action: 'view' | 'create' | 'edit' | 'delete' | 'manage',
}
```

### Rules
1. Permissions are additive (union of all roles)
2. FOUNDER role cannot be assigned via API
3. Role changes require ADMIN or FOUNDER
4. Permission checks happen AFTER authentication

---

## 4. Audit Invariants

### What Gets Logged

| Action | Logged | Retention |
|--------|--------|-----------|
| Login/Logout | Always | 2 years |
| Data Read | On sensitive models | 1 year |
| Data Create/Update | Always | 5 years |
| Data Delete | Always | 7 years |
| Permission Change | Always | 7 years |
| Admin Override | Always | 7 years |
| Export Operations | Always | 5 years |

### Audit Log Structure
```typescript
{
  id: string;
  timestamp: Date;
  userId: string;
  userEmail: string;        // Captured at time of action
  tenantId?: string;        // Customer tenant if applicable
  action: string;           // LOGIN, CREATE, UPDATE, DELETE, EXPORT
  resource: string;         // Entity type
  resourceId?: string;
  details?: object;         // Additional context
  changes?: object;         // Before/after for updates
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  correlationId?: string;   // Request trace ID
}
```

### Rules
1. Audit logs are immutable (no UPDATE or DELETE)
2. All mutations MUST create audit entry
3. Audit entries include correlation ID for tracing
4. Sensitive fields are redacted before logging

---

## 5. Request Tracing Invariants

### Correlation ID
- Header: `x-correlation-id`
- Generated: UUID v4
- Propagation: All downstream services and logs
- Response: Included in response headers

### Log Context
```typescript
{
  correlationId: string;
  method: string;           // GET, POST, etc.
  path: string;             // Request path
  userId?: string;
  branchId?: string;
  duration?: number;        // ms
}
```

---

## 6. Data Classification

### Sensitivity Levels

| Level | Examples | Handling |
|-------|----------|----------|
| **PUBLIC** | Industry names, feature list | No restrictions |
| **INTERNAL** | Company names, branch codes | Tenant-scoped access |
| **CONFIDENTIAL** | Production data, financials | Tenant-scoped + RBAC |
| **RESTRICTED** | Passwords, tokens, keys | Encrypted, never logged |

### PII Fields
```
User.email, User.name, User.phone
Staff.name, Staff.email, Staff.phone
Customer.email, Customer.phone
CRMContact.email, CRMContact.phone
```

### Rules
1. PII is never logged in full
2. Exports containing PII require ADMIN role
3. PII deletion requests must be honored within 30 days
4. Backups containing PII follow same retention as source

---

## 7. API Security Invariants

### Rate Limiting
- Global: 100 requests/minute per IP
- Auth endpoints: 10 requests/minute per IP
- Export endpoints: 5 requests/minute per user

### Input Validation
- All DTOs use class-validator decorators
- Unknown properties are stripped (whitelist: true)
- Requests with extra properties are rejected (forbidNonWhitelisted: true)
- HTML/script content is sanitized

### Headers
- CORS: Configured per environment
- CSP: Script-src 'self', style-src 'self' 'unsafe-inline'
- HSTS: 1 year, includeSubDomains, preload
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff

---

## 8. Secret Management

### Current Secrets
| Secret | Storage | Rotation |
|--------|---------|----------|
| DATABASE_URL | Environment variable | Manual |
| JWT_SECRET | Environment variable | Quarterly (pending) |
| REDIS_URL | Environment variable | Manual |

### Rules
1. Secrets are never committed to repository
2. Secrets are never logged
3. Secrets are injected via Railway environment
4. Rotation process must update all instances

---

## 9. Incident Response

### Security Event Categories
1. **Authentication Failure** — Failed login attempts
2. **Authorization Failure** — Permission denied
3. **Tenant Violation** — Cross-tenant access attempt
4. **Rate Limit Exceeded** — Potential abuse
5. **Validation Failure** — Malformed requests

### Response Procedures
1. Log event with full context
2. Alert on threshold (5+ failures in 5 min)
3. Auto-block IP after 20 failures (1 hour)
4. Escalate to security team for patterns

---

## 10. Compliance Requirements

### Current
- [x] Password hashing (bcrypt, 12 rounds)
- [x] Account lockout
- [x] Audit logging
- [x] Tenant isolation
- [x] Input validation
- [x] CORS configuration
- [x] Security headers

### Pending
- [ ] MFA for internal users
- [ ] Database RLS policies
- [ ] Secret rotation automation
- [ ] Penetration testing
- [ ] SOC 2 Type II

---

## Document Control

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-01-02 | System | Initial document |
