// Permission keys for Internal OS RBAC
// Format: module.action (e.g., crm.view, billing.manage)

export const PERMISSIONS = {
    // CRM Permissions
    CRM_VIEW: 'crm.view',
    CRM_CREATE: 'crm.create',
    CRM_EDIT: 'crm.edit',
    CRM_DELETE: 'crm.delete',
    CRM_ASSIGN: 'crm.assign',
    CRM_EXPORT: 'crm.export',

    // Billing Permissions
    BILLING_VIEW: 'billing.view',
    BILLING_MANAGE: 'billing.manage',
    BILLING_REFUND: 'billing.refund',
    BILLING_EXPORT: 'billing.export',

    // Support Permissions
    SUPPORT_VIEW: 'support.view',
    SUPPORT_CREATE: 'support.create',
    SUPPORT_ASSIGN: 'support.assign',
    SUPPORT_CLOSE: 'support.close',
    SUPPORT_ESCALATE: 'support.escalate',

    // Customer Success Permissions
    SUCCESS_VIEW: 'success.view',
    SUCCESS_MANAGE: 'success.manage',

    // Analytics Permissions
    ANALYTICS_VIEW: 'analytics.view',
    ANALYTICS_EXPORT: 'analytics.export',

    // Admin Permissions
    ADMIN_USERS: 'admin.users',
    ADMIN_ROLES: 'admin.roles',
    ADMIN_TENANTS: 'admin.tenants',
    ADMIN_SETTINGS: 'admin.settings',
    ADMIN_AUDIT: 'admin.audit',
    ADMIN_SUPER: 'admin.super',

    // Lead Permissions (from website)
    LEADS_VIEW: 'leads.view',
    LEADS_MANAGE: 'leads.manage',
    LEADS_ASSIGN: 'leads.assign',
    LEADS_CONVERT: 'leads.convert',
} as const;

export type Permission = typeof PERMISSIONS[keyof typeof PERMISSIONS];

// Role → Permission mapping
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
    FOUNDER: Object.values(PERMISSIONS), // All permissions

    SALES_DIRECTOR: [
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.CRM_CREATE,
        PERMISSIONS.CRM_EDIT,
        PERMISSIONS.CRM_DELETE,
        PERMISSIONS.CRM_ASSIGN,
        PERMISSIONS.CRM_EXPORT,
        PERMISSIONS.LEADS_VIEW,
        PERMISSIONS.LEADS_MANAGE,
        PERMISSIONS.LEADS_ASSIGN,
        PERMISSIONS.LEADS_CONVERT,
        PERMISSIONS.ANALYTICS_VIEW,
        PERMISSIONS.ANALYTICS_EXPORT,
        PERMISSIONS.SUCCESS_VIEW,
    ],

    SDR: [
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.CRM_CREATE,
        PERMISSIONS.CRM_EDIT,
        PERMISSIONS.LEADS_VIEW,
        PERMISSIONS.LEADS_MANAGE,
        PERMISSIONS.ANALYTICS_VIEW,
    ],

    FINANCE: [
        PERMISSIONS.BILLING_VIEW,
        PERMISSIONS.BILLING_MANAGE,
        PERMISSIONS.BILLING_REFUND,
        PERMISSIONS.BILLING_EXPORT,
        PERMISSIONS.ANALYTICS_VIEW,
        PERMISSIONS.ANALYTICS_EXPORT,
        PERMISSIONS.ADMIN_AUDIT,
    ],

    IMPLEMENTATION: [
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.SUCCESS_VIEW,
        PERMISSIONS.SUCCESS_MANAGE,
        PERMISSIONS.SUPPORT_VIEW,
        PERMISSIONS.SUPPORT_CREATE,
        PERMISSIONS.ANALYTICS_VIEW,
    ],

    SUPPORT: [
        PERMISSIONS.SUPPORT_VIEW,
        PERMISSIONS.SUPPORT_CREATE,
        PERMISSIONS.SUPPORT_ASSIGN,
        PERMISSIONS.SUPPORT_CLOSE,
        PERMISSIONS.SUPPORT_ESCALATE,
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.ANALYTICS_VIEW,
    ],

    CUSTOMER_SUCCESS: [
        PERMISSIONS.SUCCESS_VIEW,
        PERMISSIONS.SUCCESS_MANAGE,
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.SUPPORT_VIEW,
        PERMISSIONS.ANALYTICS_VIEW,
        PERMISSIONS.ANALYTICS_EXPORT,
    ],

    ANALYST: [
        PERMISSIONS.ANALYTICS_VIEW,
        PERMISSIONS.ANALYTICS_EXPORT,
        PERMISSIONS.CRM_VIEW,
        PERMISSIONS.BILLING_VIEW,
        PERMISSIONS.SUPPORT_VIEW,
        PERMISSIONS.SUCCESS_VIEW,
        PERMISSIONS.LEADS_VIEW,
        PERMISSIONS.ADMIN_AUDIT,
    ],

    DEV_ADMIN: [
        PERMISSIONS.ADMIN_USERS,
        PERMISSIONS.ADMIN_ROLES,
        PERMISSIONS.ADMIN_TENANTS,
        PERMISSIONS.ADMIN_SETTINGS,
        PERMISSIONS.ADMIN_AUDIT,
        PERMISSIONS.ANALYTICS_VIEW,
    ],
};

// Helper to check if a role has a permission
export function hasPermission(role: string, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[role];
    if (!permissions) return false;
    return permissions.includes(permission);
}

// Helper to get all permissions for a role
export function getRolePermissions(role: string): Permission[] {
    return ROLE_PERMISSIONS[role] || [];
}
