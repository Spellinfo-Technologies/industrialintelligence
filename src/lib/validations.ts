import { z } from 'zod';

// ==================== PART SCHEMA ====================
export const partSchema = z.object({
    id: z.string().optional(),
    part_id: z.string().min(1, 'Part ID is required').max(50),
    part_name: z.string().min(1, 'Part name is required').max(200),
    part_type: z.enum([
        'Primary_Box', 'Primary_Box_Top', 'Primary_Box_Bottom',
        'Primary_Partition', 'Primary_Plate', 'Length_Sleeve',
        'Width_Sleeve', 'Cap', 'Secondary_Length_Partition',
        'Secondary_Width_Partition', 'Secondary_Plate', 'Angle_Board', 'Plywood_Pallet'
    ]),
    customer_code: z.string().min(1, 'Customer is required'),

    // Dimensions
    part_length: z.number().min(1, 'Length must be positive'),
    part_width: z.number().min(1, 'Width must be positive'),
    part_height: z.number().min(0),
    part_no_ply: z.number().int().min(2).max(15),
    part_no_ups: z.number().int().min(1).max(20),
    bundle_qty: z.number().int().min(1),

    // Paper specs
    top_gsm: z.number().int().min(60).max(400),
    top_bf: z.number().int().min(10).max(40),
    top_shade: z.enum(['White', 'Brown', 'Kraft', 'Golden', 'Grey']),
    flute_gsm: z.number().int().min(60).max(400),
    flute_bf: z.number().int().min(10).max(40),
    flute_shade: z.enum(['White', 'Brown', 'Kraft', 'Golden', 'Grey']),
    liner_gsm: z.number().int().min(60).max(400),
    liner_bf: z.number().int().min(10).max(40),
    liner_shade: z.enum(['White', 'Brown', 'Kraft', 'Golden', 'Grey']),

    // Jointing
    joint_type: z.enum(['No Joint', 'Glue', 'Stitch', 'Tape']),
    no_pins: z.number().int().min(0),
    pin_distance: z.number().min(0),
    die_no: z.string().max(50),

    // Production
    printing_color: z.number().int().min(0).max(8),
    lamination_type: z.enum(['None', 'Matte', 'Glossy', 'Soft Touch', 'UV']),
    margin_percent: z.number().min(0).max(100),

    status: z.enum(['active', 'inactive']).optional(),
});

export type PartInput = z.infer<typeof partSchema>;

// ==================== CUSTOMER SCHEMA ====================
export const customerSchema = z.object({
    id: z.string().optional(),
    customer_code: z.string().min(1, 'Customer code is required').max(20),
    company_name: z.string().min(2, 'Company name is required').max(200),
    contact_person: z.string().min(2, 'Contact person is required').max(100),
    email: z.string().email('Invalid email').optional().or(z.literal('')),
    phone: z.string().max(20).optional(),
    mobile: z.string().regex(/^\d{10}$/, 'Mobile must be 10 digits'),
    gst_no: z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, 'Invalid GST format').optional().or(z.literal('')),
    pan_no: z.string().regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, 'Invalid PAN format').optional().or(z.literal('')),
    address_line1: z.string().min(1, 'Address is required').max(200),
    address_line2: z.string().max(200).optional(),
    city: z.string().min(1, 'City is required').max(100),
    state: z.string().min(1, 'State is required'),
    pincode: z.string().regex(/^\d{6}$/, 'Pincode must be 6 digits'),
    country: z.string().default('India'),
    credit_limit: z.number().min(0),
    credit_days: z.number().int().min(0).max(365),
    payment_terms: z.string(),
    customer_type: z.enum(['New', 'Regular', 'Premium', 'VIP']),
    status: z.enum(['active', 'inactive', 'blocked']),
});

export type CustomerInput = z.infer<typeof customerSchema>;

// ==================== SUPPLIER SCHEMA ====================
export const supplierSchema = z.object({
    id: z.string().optional(),
    supplier_code: z.string().min(1).max(20),
    company_name: z.string().min(2).max(200),
    contact_person: z.string().min(2).max(100),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().max(20).optional(),
    mobile: z.string().regex(/^\d{10}$/),
    gst_no: z.string().optional().or(z.literal('')),
    pan_no: z.string().optional().or(z.literal('')),
    address: z.string().max(300),
    city: z.string().max(100),
    state: z.string(),
    pincode: z.string().regex(/^\d{6}$/),
    payment_terms: z.string(),
    credit_days: z.number().int().min(0),
    lead_time_days: z.number().int().min(0),
    rating: z.number().min(1).max(5),
    material_types: z.array(z.string()),
    status: z.enum(['active', 'inactive', 'blocked']),
});

export type SupplierInput = z.infer<typeof supplierSchema>;

// ==================== PURCHASE ORDER SCHEMA ====================
export const poItemSchema = z.object({
    material: z.string().min(1),
    description: z.string(),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
    unit: z.string(),
    rate: z.number().min(0, 'Rate must be positive'),
    amount: z.number(),
});

export const purchaseOrderSchema = z.object({
    id: z.string().optional(),
    po_number: z.string().min(1),
    supplier_code: z.string().min(1, 'Supplier is required'),
    po_date: z.string(),
    delivery_date: z.string().min(1, 'Delivery date is required'),
    items: z.array(poItemSchema).min(1, 'At least one item is required'),
    notes: z.string().max(500).optional(),
    status: z.enum(['draft', 'sent', 'confirmed', 'partial', 'received', 'cancelled']),
    payment_status: z.enum(['pending', 'partial', 'paid']),
});

export type PurchaseOrderInput = z.infer<typeof purchaseOrderSchema>;
export type POItemInput = z.infer<typeof poItemSchema>;

// ==================== REEL SCHEMA ====================
export const reelSchema = z.object({
    id: z.string().optional(),
    reel_number: z.string().min(1),
    supplier_code: z.string().min(1, 'Supplier is required'),
    paper_type: z.enum(['Kraft', 'Fluting', 'TestLiner', 'WhiteTop', 'Duplex']),
    gsm: z.number().int().min(60).max(400),
    bf: z.number().int().min(10).max(40),
    shade: z.enum(['White', 'Brown', 'Kraft', 'Golden', 'Grey']),
    reel_size: z.number().int().min(400).max(1500),
    gross_weight: z.number().min(1, 'Gross weight is required'),
    core_weight: z.number().min(0),
    rate_per_kg: z.number().min(1, 'Rate is required'),
    po_number: z.string().optional(),
    grn_number: z.string().optional(),
    grn_date: z.string(),
    location: z.string().max(50),
    status: z.enum(['Available', 'In Use', 'Low Stock', 'Empty']),
});

export type ReelInput = z.infer<typeof reelSchema>;

// ==================== HELPER FUNCTIONS ====================
export const formatZodErrors = (error: z.ZodError): Record<string, string> => {
    const formatted: Record<string, string> = {};
    error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!formatted[path]) {
            formatted[path] = err.message;
        }
    });
    return formatted;
};

export const validateForm = <T extends z.ZodSchema>(
    schema: T,
    data: unknown
): { success: true; data: z.infer<T> } | { success: false; errors: Record<string, string> } => {
    const result = schema.safeParse(data);
    if (result.success) {
        return { success: true, data: result.data };
    }
    return { success: false, errors: formatZodErrors(result.error) };
};
