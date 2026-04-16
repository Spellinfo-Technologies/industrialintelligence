// Type definitions for API responses
// These match the NestJS backend DTOs

// ============ AUTH ============
export interface User {
    id: string;
    email: string;
    name: string;
    role: string;
    tenantId: string;
}

export interface AuthResponse {
    accessToken: string;
    user: User;
}

// ============ STAFF ============
export interface Staff {
    id: string;
    empId: string;
    name: string;
    email?: string;
    phone: string;
    department: string;
    designation: string;
    branch: string;
    salary: number;
    advanceBalance: number;
    status: 'active' | 'on_leave' | 'resigned' | 'suspended';
    joinDate: string;
    createdAt: string;
}

export interface StaffStats {
    total: number;
    active: number;
    onLeave: number;
    resigned: number;
    totalSalary: number;
    totalAdvance: number;
}

// ============ QC ============
export interface QCTest {
    id: string;
    testCode: string;
    name: string;
    category: 'dimensional' | 'visual' | 'physical' | 'functional';
    measurementType: 'numeric' | 'pass_fail' | 'range';
    unit?: string;
    minValue?: number;
    maxValue?: number;
    tolerance?: number;
    isMandatory: boolean;
    isActive: boolean;
}

export interface QCResult {
    id: string;
    resultCode: string;
    batchId: string;
    testId: string;
    test: { testCode: string; name: string; category: string };
    stage: 'incoming' | 'in_process' | 'final';
    measuredValue?: number;
    sampleSize: number;
    defectsFound: number;
    status: 'passed' | 'failed' | 'pending' | 'conditional';
    inspector: string;
    remarks?: string;
    testedAt: string;
}

export interface QCStats {
    testsToday: number;
    passed: number;
    failed: number;
    pending: number;
    passRate: string;
}

// ============ CRM ============
export interface Lead {
    id: string;
    companyName: string;
    contactName: string;
    email?: string;
    phone: string;
    source: 'website' | 'referral' | 'trade_show' | 'cold_call' | 'linkedin';
    stage: 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
    value?: number;
    probability?: number;
    assignedTo?: string;
    nextFollowup?: string;
    notes?: string;
    createdAt: string;
}

export interface PipelineStats {
    pipeline: Record<string, { count: number; value: number }>;
    totalLeads: number;
    totalValue: number;
    conversionRate: string;
}

// ============ FINANCE ============
export interface Customer {
    id: string;
    code: string;
    name: string;
    email?: string;
    phone?: string;
    address?: string;
    gstin?: string;
    creditLimit: number;
    creditDays: number;
    isActive: boolean;
}

export interface Invoice {
    id: string;
    invoiceNo: string;
    customerId: string;
    customer: { code: string; name: string };
    invoiceDate: string;
    dueDate: string;
    subtotal: number;
    taxAmount: number;
    amount: number;
    paidAmount: number;
    balance: number;
    status: 'pending' | 'partial' | 'paid' | 'overdue';
}

export interface Payment {
    id: string;
    paymentNo: string;
    invoiceId: string;
    invoice: { invoiceNo: string; customer: { name: string } };
    amount: number;
    paymentMode: 'cash' | 'cheque' | 'neft' | 'upi' | 'credit_note';
    paymentDate: string;
    reference?: string;
    remarks?: string;
}

export interface FinanceStats {
    totalInvoiced: number;
    totalReceived: number;
    totalOutstanding: number;
    overdueCount: number;
    collectionRate: string;
}

// ============ PROFORMA ============
export interface ProformaItem {
    id: string;
    partName: string;
    description?: string;
    quantity: number;
    rate: number;
    amount: number;
}

export interface ProformaInvoice {
    id: string;
    piNo: string;
    customerId: string;
    customer: { code: string; name: string };
    piDate: string;
    validUntil: string;
    subtotal: number;
    taxAmount: number;
    grandTotal: number;
    status: 'draft' | 'sent' | 'accepted' | 'rejected' | 'expired' | 'converted';
    notes?: string;
    items: ProformaItem[];
}

export interface ProformaStats {
    byStatus: Record<string, number>;
    total: number;
    acceptedValue: number;
}
