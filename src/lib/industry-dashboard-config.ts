// Industry-specific dashboard configurations
// Each industry has its own KPIs, machines, units, and colors

import { Package, Printer, Pill, Car, Cpu, Factory } from 'lucide-react';

export interface IndustryDashboardConfig {
    code: string;
    name: string;
    color: string;
    kpis: {
        id: string;
        label: string;
        unit: string;
        target: number;
        icon: string;
    }[];
    machines: {
        type: string;
        speedUnit: string;
    }[];
    productionUnit: string;
    quickActions: {
        label: string;
        link: string;
        icon: string;
    }[];
    terminology: {
        order: string;      // "Order" / "Batch" / "Job"
        product: string;    // "Box" / "Carton" / "Unit"
        material: string;   // "Paper" / "Raw Material" / "Component"
    };
}

// Corrugation Industry Configuration
export const CORRUGATION_CONFIG: IndustryDashboardConfig = {
    code: 'CORRUGATION',
    name: 'Corrugated Packaging',
    color: '#F97316', // Orange
    kpis: [
        { id: 'oee', label: 'OEE', unit: '%', target: 85, icon: 'Gauge' },
        { id: 'production', label: 'Production', unit: 'boxes', target: 15000, icon: 'Package' },
        { id: 'quality', label: 'Quality', unit: '%', target: 99, icon: 'CheckCircle' },
        { id: 'machines', label: 'Machines', unit: 'running', target: 8, icon: 'Cog' },
    ],
    machines: [
        { type: 'Corrugator', speedUnit: 'm/min' },
        { type: 'Flexo Printer', speedUnit: 'sph' },
        { type: 'Die Cutter', speedUnit: 'sph' },
        { type: 'Folder Gluer', speedUnit: 'sph' },
        { type: 'Stitcher', speedUnit: 'sph' },
        { type: 'Laminator', speedUnit: 'm/min' },
    ],
    productionUnit: 'boxes',
    quickActions: [
        { label: 'New Batch', link: '/dashboard/batch-processing', icon: 'Plus' },
        { label: 'View Orders', link: '/dashboard/orders', icon: 'ClipboardList' },
        { label: 'Material Stock', link: '/dashboard/materials', icon: 'Layers' },
        { label: 'Machine OEE', link: '/dashboard/machines', icon: 'Activity' },
    ],
    terminology: {
        order: 'Order',
        product: 'Box',
        material: 'Paper',
    },
};

// Pharma Industry Configuration (for future)
export const PHARMA_CONFIG: IndustryDashboardConfig = {
    code: 'PHARMA',
    name: 'Pharmaceuticals',
    color: '#3B82F6', // Blue
    kpis: [
        { id: 'yield', label: 'Batch Yield', unit: '%', target: 98, icon: 'Beaker' },
        { id: 'compliance', label: 'Compliance', unit: '%', target: 100, icon: 'Shield' },
        { id: 'sterility', label: 'Sterility', unit: 'pass', target: 100, icon: 'Sparkles' },
        { id: 'docs', label: 'Docs Complete', unit: '%', target: 100, icon: 'FileCheck' },
    ],
    machines: [
        { type: 'Filling Line', speedUnit: 'units/hr' },
        { type: 'Blister Packer', speedUnit: 'blisters/hr' },
        { type: 'Labeling', speedUnit: 'units/hr' },
        { type: 'Cartoner', speedUnit: 'cartons/hr' },
    ],
    productionUnit: 'batches',
    quickActions: [
        { label: 'New Batch', link: '/dashboard/batch-processing', icon: 'Plus' },
        { label: 'QC Results', link: '/dashboard/quality-control', icon: 'TestTube' },
        { label: 'Batch Records', link: '/dashboard/batches', icon: 'FileText' },
        { label: 'Compliance', link: '/dashboard/compliance', icon: 'Shield' },
    ],
    terminology: {
        order: 'Batch',
        product: 'Unit',
        material: 'API/Excipient',
    },
};

// Plastics / Poly Bags / Woven Sacks Industry Configuration
export const PLASTICS_CONFIG: IndustryDashboardConfig = {
    code: 'PLASTICS',
    name: 'Plastic Bags & Woven Sacks',
    color: '#8B5CF6', // Purple
    kpis: [
        { id: 'oee', label: 'OEE', unit: '%', target: 82, icon: 'Gauge' },
        { id: 'production', label: 'Production', unit: 'bags', target: 50000, icon: 'Package' },
        { id: 'quality', label: 'Quality', unit: '%', target: 98, icon: 'CheckCircle' },
        { id: 'waste', label: 'Scrap Rate', unit: '%', target: 3, icon: 'Trash2' },
    ],
    machines: [
        { type: 'Blown Film Extruder', speedUnit: 'kg/hr' },
        { type: 'Circular Loom', speedUnit: 'bags/hr' },
        { type: 'Flexo Printing', speedUnit: 'mpm' },
        { type: 'Lamination Machine', speedUnit: 'm/min' },
        { type: 'Cutting & Sealing', speedUnit: 'bags/min' },
        { type: 'Stitching Machine', speedUnit: 'bags/hr' },
        { type: 'Handle Attach', speedUnit: 'bags/hr' },
    ],
    productionUnit: 'bags',
    quickActions: [
        { label: 'New Batch', link: '/dashboard/batch-processing', icon: 'Plus' },
        { label: 'View Orders', link: '/dashboard/orders', icon: 'ClipboardList' },
        { label: 'Resin Stock', link: '/dashboard/materials', icon: 'Layers' },
        { label: 'Machine OEE', link: '/dashboard/machines', icon: 'Activity' },
    ],
    terminology: {
        order: 'Order',
        product: 'Bag',
        material: 'Resin/PP/HDPE',
    },
};

// Get config by industry code
export const getIndustryDashboardConfig = (code: string): IndustryDashboardConfig => {
    switch (code) {
        case 'CORRUGATION':
            return CORRUGATION_CONFIG;
        case 'PHARMA':
            return PHARMA_CONFIG;
        case 'PLASTICS':
            return PLASTICS_CONFIG;
        default:
            return CORRUGATION_CONFIG; // Default to Corrugation for now
    }
};

// Get industry color by code
export const getIndustryColor = (code: string): string => {
    const config = getIndustryDashboardConfig(code);
    return config.color;
};
