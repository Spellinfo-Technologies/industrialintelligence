/**
 * Industrial Intelligence 5.0 — Complete Industry Configuration
 * 17 Supported Industries with full details for /industries, /case-studies, /resources
 */

import {
    Box, Package, UtensilsCrossed, Pill, Heart, Beaker,
    Shirt, Car, Cpu, ShoppingBag, Factory, Settings, Wrench,
    Truck, Building, Recycle, Cog, LucideIcon
} from 'lucide-react';

export interface IndustryDetails {
    id: string;
    name: string;
    displayName: string;
    category: 'packaging' | 'process' | 'discrete' | 'heavy' | 'services';
    icon: LucideIcon;
    color: string;
    description: string;
    challenges: string[];
    outcomes: string[];
    kpis: string[];
    machines?: string[];
    caseStudy?: {
        company: string;
        region: string;
        challenge: string;
        solution: string;
        results: Array<{ metric: string; label: string }>;
        quote: string;
        quoteAuthor: string;
    };
    resources?: Array<{
        type: 'whitepaper' | 'guide' | 'research' | 'webinar';
        title: string;
        description: string;
        readTime: string;
    }>;
}

export const INDUSTRIES: IndustryDetails[] = [
    // =====================
    // PACKAGING
    // =====================
    {
        id: 'corrugation',
        name: 'Corrugation',
        displayName: 'Corrugated Packaging',
        category: 'packaging',
        icon: Box,
        color: '#F97316',
        description: 'Purpose-built intelligence for corrugated packaging operations. From corrugator scheduling to converting optimization, we understand the unique demands of this industry.',
        challenges: [
            'Corrugator efficiency optimization',
            'Converting schedule coordination',
            'Waste reduction and trim optimization',
            'Order fulfillment accuracy',
            'Quality consistency across runs',
        ],
        outcomes: [
            '15-25% reduction in changeover time',
            '10-20% improvement in OEE',
            'Significant waste reduction',
            'Improved on-time delivery',
        ],
        kpis: ['OEE', 'Linear Meters/Hour', 'Board Waste %', 'Setup Time', 'On-Time Delivery'],
        machines: ['Corrugator', 'Flexo Printer', 'Die Cutter', 'Folder Gluer', 'Stitcher'],
        caseStudy: {
            company: 'Leading Corrugated Packaging Manufacturer',
            region: 'South Asia',
            challenge: 'Multiple facilities faced challenges in coordinating production, leading to inconsistent quality and missed delivery commitments.',
            solution: 'Industrial Intelligence™ provided unified visibility across all facilities, enabling data-driven production scheduling and quality monitoring.',
            results: [
                { metric: '18%', label: 'OEE Improvement' },
                { metric: '23%', label: 'Waste Reduction' },
                { metric: '35%', label: 'Faster Decisions' },
                { metric: '12%', label: 'Cost Reduction' },
            ],
            quote: 'Industrial Intelligence transformed how we operate. We now make decisions with confidence, backed by real-time data.',
            quoteAuthor: 'Operations Director',
        },
        resources: [
            { type: 'whitepaper', title: 'Corrugator OEE Excellence Guide', description: 'Maximizing equipment effectiveness in corrugation.', readTime: '15 min' },
            { type: 'guide', title: 'Waste Reduction Playbook', description: 'Systematic approach to trim and scrap reduction.', readTime: '20 min' },
        ],
    },
    {
        id: 'plastic_bags',
        name: 'Plastic Bags & Woven Sacks',
        displayName: 'Plastic Bags & Woven Sacks',
        category: 'packaging',
        icon: Package,
        color: '#8B5CF6',
        description: 'End-to-end visibility for flexible packaging operations. Extrusion, printing, lamination, and conversion — unified intelligence across your entire production chain.',
        challenges: [
            'Multi-stage process coordination',
            'Material specification management',
            'Color consistency and quality',
            'Inventory optimization',
            'Customer specification compliance',
        ],
        outcomes: [
            'Unified cross-process visibility',
            'Reduced material waste',
            'Improved specification adherence',
            'Faster customer response times',
        ],
        kpis: ['OEE', 'Scrap Rate', 'Color Match %', 'Bag Output/Hour', 'Inventory Turns'],
        machines: ['Blown Film Extruder', 'Circular Loom', 'Flexo Printing', 'Lamination', 'Cutting & Sealing'],
        caseStudy: {
            company: 'Premium Polybag Manufacturer',
            region: 'Middle East',
            challenge: 'Struggled with coordination across extrusion, printing, and conversion processes, resulting in quality inconsistencies.',
            solution: 'Industrial Intelligence™ integrated all production stages, providing end-to-end visibility and predictive quality management.',
            results: [
                { metric: '28%', label: 'Lead Time Reduction' },
                { metric: '15%', label: 'Quality Improvement' },
                { metric: '20%', label: 'Inventory Reduction' },
                { metric: '18%', label: 'Margin Improvement' },
            ],
            quote: 'The clarity we now have across our production chain is remarkable.',
            quoteAuthor: 'Plant Director',
        },
    },

    // =====================
    // PROCESS INDUSTRIES
    // =====================
    {
        id: 'food_beverage',
        name: 'Food & Beverage',
        displayName: 'Food & Beverage',
        category: 'process',
        icon: UtensilsCrossed,
        color: '#22C55E',
        description: 'Compliance-first intelligence for food manufacturing. Traceability, batch management, and quality control tailored for FSSAI, FDA, and HACCP requirements.',
        challenges: [
            'End-to-end traceability requirements',
            'Batch tracking and recall readiness',
            'Temperature and quality monitoring',
            'Shelf life management',
            'Regulatory compliance documentation',
        ],
        outcomes: [
            '100% batch traceability',
            'Reduced quality incidents',
            'Faster audit response',
            'Improved compliance scores',
        ],
        kpis: ['Batch Yield', 'Quality Hold Rate', 'Traceability Score', 'Compliance Rate', 'Waste %'],
        caseStudy: {
            company: 'Regional Food Processing Company',
            region: 'Southeast Asia',
            challenge: 'Manual traceability systems led to audit delays and compliance gaps.',
            solution: 'Industrial Intelligence™ automated batch tracking with full traceability from raw material to finished goods.',
            results: [
                { metric: '100%', label: 'Traceability' },
                { metric: '40%', label: 'Audit Time Reduction' },
                { metric: '25%', label: 'Quality Improvement' },
                { metric: '15%', label: 'Waste Reduction' },
            ],
            quote: 'We passed our FDA audit with flying colors thanks to complete traceability.',
            quoteAuthor: 'Quality Director',
        },
    },
    {
        id: 'pharma',
        name: 'Pharmaceuticals',
        displayName: 'Pharmaceuticals',
        category: 'process',
        icon: Pill,
        color: '#3B82F6',
        description: 'GMP-compliant manufacturing intelligence. Batch record automation, deviation tracking, and compliance monitoring designed for pharmaceutical rigor.',
        challenges: [
            'GMP and FDA compliance',
            'Batch record integrity',
            'Deviation and CAPA management',
            'Environmental monitoring',
            'Validation and qualification',
        ],
        outcomes: [
            'Right-first-time improvement',
            'Reduced deviation rates',
            'Faster batch release',
            'Audit-ready documentation',
        ],
        kpis: ['Batch Yield', 'Right First Time', 'Deviation Rate', 'Cycle Time', 'Clean Room Compliance'],
        caseStudy: {
            company: 'Generic Pharmaceutical Manufacturer',
            region: 'India',
            challenge: 'High deviation rates and manual batch records slowing production.',
            solution: 'Digital batch records and automated deviation tracking with Industrial Intelligence™.',
            results: [
                { metric: '45%', label: 'Deviation Reduction' },
                { metric: '30%', label: 'Faster Batch Release' },
                { metric: '99.2%', label: 'Right First Time' },
                { metric: '25%', label: 'Cycle Time Reduction' },
            ],
            quote: 'Our audit findings dropped by 60% after implementation.',
            quoteAuthor: 'Head of Quality',
        },
    },
    {
        id: 'medical_devices',
        name: 'Medical Devices',
        displayName: 'Medical Devices',
        category: 'process',
        icon: Heart,
        color: '#EC4899',
        description: 'Precision manufacturing intelligence for medical device production. ISO 13485 compliance, DHR management, and lot traceability built-in.',
        challenges: [
            'ISO 13485 compliance',
            'Device History Record (DHR) management',
            'Lot and serial traceability',
            'Supplier qualification',
            'Sterilization tracking',
        ],
        outcomes: [
            'Complete DHR automation',
            'Full lot traceability',
            'Audit-ready always',
            'Reduced compliance overhead',
        ],
        kpis: ['First Pass Yield', 'DHR Accuracy', 'Traceability Coverage', 'Complaint Rate', 'On-Time Delivery'],
    },
    {
        id: 'chemicals',
        name: 'Chemicals & Coatings',
        displayName: 'Chemicals & Coatings',
        category: 'process',
        icon: Beaker,
        color: '#F59E0B',
        description: 'Batch process intelligence for chemical manufacturing. Recipe management, reaction monitoring, and safety compliance integrated.',
        challenges: [
            'Recipe and formulation management',
            'Reaction monitoring and control',
            'Safety and environmental compliance',
            'Batch consistency',
            'Material handling optimization',
        ],
        outcomes: [
            'Improved batch consistency',
            'Reduced safety incidents',
            'Lower material waste',
            'Faster formulation changes',
        ],
        kpis: ['Batch Consistency', 'Reaction Yield', 'Safety Incidents', 'Energy per Batch', 'Cycle Time'],
    },

    // =====================
    // DISCRETE MANUFACTURING
    // =====================
    {
        id: 'textiles',
        name: 'Textiles & Garments',
        displayName: 'Textiles & Garments',
        category: 'discrete',
        icon: Shirt,
        color: '#A855F7',
        description: 'Order-to-delivery intelligence for textile and apparel manufacturing. Style management, cut-plan optimization, and production tracking.',
        challenges: [
            'Style and order complexity',
            'Cut-plan optimization',
            'Multi-operation tracking',
            'Fabric utilization',
            'Seasonal demand variability',
        ],
        outcomes: [
            'Higher fabric utilization',
            'Reduced style changeover time',
            'Improved delivery reliability',
            'Better capacity planning',
        ],
        kpis: ['Fabric Utilization', 'SAM Efficiency', 'Quality DHU', 'On-Time Delivery', 'WIP Days'],
        caseStudy: {
            company: 'Export Garment Manufacturer',
            region: 'South Asia',
            challenge: 'Multiple styles with varying complexity led to capacity planning challenges.',
            solution: 'Industrial Intelligence™ provided style-based capacity planning and real-time production tracking.',
            results: [
                { metric: '12%', label: 'Fabric Savings' },
                { metric: '20%', label: 'Efficiency Improvement' },
                { metric: '35%', label: 'WIP Reduction' },
                { metric: '95%', label: 'On-Time Delivery' },
            ],
            quote: 'We now handle 3x the style complexity with the same team.',
            quoteAuthor: 'Production Manager',
        },
    },
    {
        id: 'auto_components',
        name: 'Automotive & Components',
        displayName: 'Automotive & Components',
        category: 'discrete',
        icon: Car,
        color: '#0EA5E9',
        description: 'Meet the exacting demands of automotive OEMs. Precision scheduling, quality tracking, and supply chain orchestration for Tier-1 and Tier-2 suppliers.',
        challenges: [
            'JIT/JIS delivery requirements',
            'PPAP and quality documentation',
            'Supply chain visibility',
            'Capacity planning accuracy',
            'Multi-tier coordination',
        ],
        outcomes: [
            'Improved delivery reliability',
            'Reduced quality incidents',
            'Enhanced supply chain visibility',
            'Better capacity utilization',
        ],
        kpis: ['OEE', 'PPM Defects', 'On-Time Delivery', 'PPAP Compliance', 'Capacity Utilization'],
        caseStudy: {
            company: 'Tier-2 Automotive Supplier',
            region: 'North America',
            challenge: 'Increasing pressure to meet JIT delivery requirements while maintaining quality standards.',
            solution: 'Industrial Intelligence™ provided predictive scheduling and quality tracking aligned with automotive requirements.',
            results: [
                { metric: '99.2%', label: 'On-Time Delivery' },
                { metric: '45%', label: 'Quality Issue Reduction' },
                { metric: '30%', label: 'Planning Efficiency' },
                { metric: '25%', label: 'Capacity Utilization' },
            ],
            quote: 'Meeting OEM expectations has never been easier.',
            quoteAuthor: 'CEO',
        },
    },
    {
        id: 'electronics',
        name: 'Electronics & Electrical',
        displayName: 'Electronics & Electrical',
        category: 'discrete',
        icon: Cpu,
        color: '#06B6D4',
        description: 'High-mix, high-complexity manufacturing intelligence. PCB assembly, component tracking, and test management integrated.',
        challenges: [
            'Component lifecycle management',
            'High-mix production scheduling',
            'Test and inspection data',
            'Counterfeit component prevention',
            'Rapid product introduction',
        ],
        outcomes: [
            'Faster NPI cycles',
            'Reduced component waste',
            'Improved test yield',
            'Complete component traceability',
        ],
        kpis: ['First Pass Yield', 'Component Scrap', 'Test Cycle Time', 'NPI Lead Time', 'Traceability %'],
    },
    {
        id: 'fmcg',
        name: 'FMCG Manufacturing',
        displayName: 'FMCG Manufacturing',
        category: 'discrete',
        icon: ShoppingBag,
        color: '#84CC16',
        description: 'High-volume, fast-moving consumer goods intelligence. Line efficiency, SKU management, and demand responsiveness.',
        challenges: [
            'High-volume, low-margin operations',
            'SKU proliferation',
            'Demand variability',
            'Line changeover efficiency',
            'Shelf life management',
        ],
        outcomes: [
            'Reduced changeover time',
            'Improved line OEE',
            'Better demand response',
            'Lower inventory carrying costs',
        ],
        kpis: ['Line OEE', 'Changeover Time', 'Fill Rate', 'Inventory Days', 'Waste %'],
    },

    // =====================
    // HEAVY INDUSTRY
    // =====================
    {
        id: 'heavy_industrial',
        name: 'Heavy Industrial & Fabrication',
        displayName: 'Heavy Industrial & Fabrication',
        category: 'heavy',
        icon: Factory,
        color: '#6366F1',
        description: 'Project-based manufacturing intelligence for heavy equipment and structural fabrication. Job tracking, resource allocation, and progress monitoring.',
        challenges: [
            'Long project cycles',
            'Resource allocation complexity',
            'Progress tracking across operations',
            'Material wastage control',
            'Subcontractor coordination',
        ],
        outcomes: [
            'Better resource utilization',
            'Improved project visibility',
            'Reduced material waste',
            'On-time project delivery',
        ],
        kpis: ['Project OTD', 'Resource Utilization', 'Material Waste', 'WIP Value', 'Capacity Loading'],
    },
    {
        id: 'cnc_engineering',
        name: 'CNC / Engineering',
        displayName: 'CNC / Engineering',
        category: 'heavy',
        icon: Settings,
        color: '#14B8A6',
        description: 'Precision engineering intelligence for CNC job shops and engineering works. Machine utilization, tool management, and quality tracking.',
        challenges: [
            'Machine utilization optimization',
            'Tool life management',
            'High-precision quality control',
            'Job scheduling complexity',
            'Setup time reduction',
        ],
        outcomes: [
            'Higher spindle utilization',
            'Reduced tool costs',
            'Improved first-piece quality',
            'Faster job turnaround',
        ],
        kpis: ['Spindle Utilization', 'Tool Cost/Part', 'First-Piece Pass Rate', 'Setup Time', 'Job OTD'],
    },
    {
        id: 'fabrication',
        name: 'Metal Fabrication',
        displayName: 'Metal Fabrication',
        category: 'heavy',
        icon: Wrench,
        color: '#64748B',
        description: 'Sheet metal, welding, and fabrication intelligence. Nest optimization, cutting efficiency, and assembly tracking.',
        challenges: [
            'Nested cutting optimization',
            'Welding quality tracking',
            'Material utilization',
            'Multi-operation routing',
            'Job costing accuracy',
        ],
        outcomes: [
            'Higher material utilization',
            'Improved welding quality',
            'Accurate job costing',
            'Faster quoting response',
        ],
        kpis: ['Nesting Efficiency', 'Material Utilization', 'Welding Quality', 'Job Margin', 'Quote Win Rate'],
    },

    // =====================
    // SERVICES & OTHER
    // =====================
    {
        id: 'logistics',
        name: 'Logistics & Warehousing',
        displayName: 'Logistics & Warehousing',
        category: 'services',
        icon: Truck,
        color: '#F472B6',
        description: 'Warehouse and logistics operations intelligence. Inventory accuracy, picking efficiency, and fulfillment optimization.',
        challenges: [
            'Inventory accuracy',
            'Picking and packing efficiency',
            'Space utilization',
            'Order fulfillment speed',
            'Returns management',
        ],
        outcomes: [
            'Improved inventory accuracy',
            'Faster order fulfillment',
            'Better space utilization',
            'Reduced shipping errors',
        ],
        kpis: ['Inventory Accuracy', 'Pick Rate', 'Fulfillment Speed', 'Space Utilization', 'Error Rate'],
    },
    {
        id: 'oem_contract',
        name: 'OEM / Contract Manufacturing',
        displayName: 'OEM / Contract Manufacturing',
        category: 'services',
        icon: Building,
        color: '#7C3AED',
        description: 'Multi-customer, multi-product manufacturing intelligence. Customer-specific tracking, costing, and quality management.',
        challenges: [
            'Multi-customer complexity',
            'Customer-specific specifications',
            'Accurate job costing',
            'Capacity allocation',
            'IP and data segregation',
        ],
        outcomes: [
            'Better customer visibility',
            'Accurate cost tracking',
            'Improved capacity planning',
            'Customer satisfaction improvement',
        ],
        kpis: ['Customer OTD', 'Job Profitability', 'Capacity Utilization', 'Quality PPM', 'Quote Accuracy'],
    },
    {
        id: 'recycling',
        name: 'Recycling & Green Manufacturing',
        displayName: 'Recycling & Green Manufacturing',
        category: 'services',
        icon: Recycle,
        color: '#10B981',
        description: 'Sustainable manufacturing intelligence. Material recovery tracking, environmental compliance, and circular economy metrics.',
        challenges: [
            'Material recovery rates',
            'Contamination management',
            'Environmental compliance',
            'Yield variability',
            'Sustainability reporting',
        ],
        outcomes: [
            'Higher recovery rates',
            'Reduced contamination',
            'Better compliance',
            'ESG reporting ready',
        ],
        kpis: ['Recovery Rate', 'Contamination %', 'Energy Efficiency', 'Carbon Footprint', 'Compliance Score'],
    },
    {
        id: 'general_manufacturing',
        name: 'General Manufacturing',
        displayName: 'General Manufacturing',
        category: 'services',
        icon: Cog,
        color: '#78716C',
        description: 'Universal intelligence platform adaptable to diverse manufacturing environments. Scalable solutions that flex to match your operational complexity.',
        challenges: [
            'Multi-product complexity',
            'Resource allocation efficiency',
            'Production scheduling',
            'Quality management',
            'Operational visibility',
        ],
        outcomes: [
            'Improved operational clarity',
            'Enhanced decision quality',
            'Reduced operational variance',
            'Scalable growth foundation',
        ],
        kpis: ['OEE', 'Quality Rate', 'On-Time Delivery', 'Inventory Turns', 'Cost per Unit'],
    },
];

export const INDUSTRY_CATEGORIES = [
    { id: 'all', name: 'All Industries', count: INDUSTRIES.length },
    { id: 'packaging', name: 'Packaging', count: INDUSTRIES.filter(i => i.category === 'packaging').length },
    { id: 'process', name: 'Process Industries', count: INDUSTRIES.filter(i => i.category === 'process').length },
    { id: 'discrete', name: 'Discrete Manufacturing', count: INDUSTRIES.filter(i => i.category === 'discrete').length },
    { id: 'heavy', name: 'Heavy Industry', count: INDUSTRIES.filter(i => i.category === 'heavy').length },
    { id: 'services', name: 'Services & Other', count: INDUSTRIES.filter(i => i.category === 'services').length },
];

export function getIndustryById(id: string): IndustryDetails | undefined {
    return INDUSTRIES.find(i => i.id === id);
}

export function getIndustriesByCategory(category: string): IndustryDetails[] {
    if (category === 'all') return INDUSTRIES;
    return INDUSTRIES.filter(i => i.category === category);
}

export function getIndustriesWithCaseStudies(): IndustryDetails[] {
    return INDUSTRIES.filter(i => i.caseStudy);
}
