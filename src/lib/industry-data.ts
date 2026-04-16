// Industry categories and types for signup wizard
// Covers 16 industries across 3 main groups

import {
    Package, Printer, UtensilsCrossed, Pill, HeartPulse,
    FlaskConical, Shirt, Car, Cpu, Factory, Cog, Wrench,
    Truck, Building2, Recycle, Leaf
} from 'lucide-react';

export type IndustryCategory = 'manufacturing' | 'logistics' | 'sustainability';

export interface Industry {
    code: string;
    name: string;
    category: IndustryCategory;
    icon: string;
    color: string;
    description: string;
}

export interface IndustryGroup {
    category: IndustryCategory;
    label: string;
    description: string;
    industries: Industry[];
}

// All industry definitions
export const INDUSTRIES: Industry[] = [
    // Manufacturing & Industrial
    { code: 'CORRUGATION', name: 'Corrugated Packaging', category: 'manufacturing', icon: 'Package', color: '#F97316', description: 'Box manufacturing, corrugators, sheet plants' },
    { code: 'PLASTICS', name: 'Plastic Bags & Woven Sacks', category: 'manufacturing', icon: 'Package', color: '#8B5CF6', description: 'Poly bags, woven sacks, HDPE/LDPE bags, laminated pouches' },
    { code: 'FOOD_BEV', name: 'Food & Beverage', category: 'manufacturing', icon: 'UtensilsCrossed', color: '#22C55E', description: 'Food processing, beverages, FMCG' },
    { code: 'PHARMA', name: 'Pharmaceuticals', category: 'manufacturing', icon: 'Pill', color: '#3B82F6', description: 'Drug manufacturing, formulations' },
    { code: 'MED_DEVICES', name: 'Medical Devices', category: 'manufacturing', icon: 'HeartPulse', color: '#EC4899', description: 'Medical equipment, disposables' },
    { code: 'CHEMICALS', name: 'Chemicals & Coatings', category: 'manufacturing', icon: 'FlaskConical', color: '#F59E0B', description: 'Chemical processing, paints, coatings' },
    { code: 'TEXTILES', name: 'Textiles & Garments', category: 'manufacturing', icon: 'Shirt', color: '#06B6D4', description: 'Fabric, apparel manufacturing' },
    { code: 'AUTOMOTIVE', name: 'Automotive & Auto Components', category: 'manufacturing', icon: 'Car', color: '#64748B', description: 'Vehicle parts, OEM suppliers' },
    { code: 'ELECTRONICS', name: 'Electronics & Electrical', category: 'manufacturing', icon: 'Cpu', color: '#10B981', description: 'PCB, components, assemblies' },
    { code: 'HEAVY_IND', name: 'Heavy Industrial & Fabrication', category: 'manufacturing', icon: 'Factory', color: '#78716C', description: 'Steel fabrication, heavy machinery' },
    { code: 'CNC_TOOLING', name: 'CNC / Tooling / Engineering', category: 'manufacturing', icon: 'Cog', color: '#6366F1', description: 'Precision machining, tool & die' },
    { code: 'GEN_MFG', name: 'General Manufacturing', category: 'manufacturing', icon: 'Wrench', color: '#A855F7', description: 'Multi-product manufacturing' },

    // Logistics & Services
    { code: 'LOGISTICS', name: 'Logistics & Warehousing', category: 'logistics', icon: 'Truck', color: '#0EA5E9', description: '3PL, warehousing, distribution' },
    { code: 'OEM', name: 'Contract / OEM Manufacturing', category: 'logistics', icon: 'Building2', color: '#14B8A6', description: 'Contract manufacturing, OEM services' },

    // Sustainability
    { code: 'RECYCLING', name: 'Recycling & Waste Processing', category: 'sustainability', icon: 'Recycle', color: '#84CC16', description: 'Waste processing, recycling plants' },
    { code: 'GREEN_MFG', name: 'Renewable & Green Manufacturing', category: 'sustainability', icon: 'Leaf', color: '#22C55E', description: 'Sustainable manufacturing, clean energy' },
];

// Grouped by category
export const INDUSTRY_GROUPS: IndustryGroup[] = [
    {
        category: 'manufacturing',
        label: 'Manufacturing & Industrial',
        description: 'Core manufacturing industries',
        industries: INDUSTRIES.filter(i => i.category === 'manufacturing'),
    },
    {
        category: 'logistics',
        label: 'Logistics & Services',
        description: 'Supply chain and contract manufacturing',
        industries: INDUSTRIES.filter(i => i.category === 'logistics'),
    },
    {
        category: 'sustainability',
        label: 'Sustainability',
        description: 'Green and recycling industries',
        industries: INDUSTRIES.filter(i => i.category === 'sustainability'),
    },
];

// Get industry by code
export const getIndustryByCode = (code: string): Industry | undefined => {
    return INDUSTRIES.find(i => i.code === code);
};

// Icon component map (for dynamic rendering)
export const INDUSTRY_ICONS: Record<string, any> = {
    Package, Printer, UtensilsCrossed, Pill, HeartPulse,
    FlaskConical, Shirt, Car, Cpu, Factory, Cog, Wrench,
    Truck, Building2, Recycle, Leaf,
};

// Get icon component by name
export const getIndustryIcon = (iconName: string) => {
    return INDUSTRY_ICONS[iconName] || Factory;
};
