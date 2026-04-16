/**
 * Industry KPI Configuration System
 * Defines KPIs, calculation formulas, and thresholds for each supported industry
 */

export enum IndustryType {
    // Packaging
    CORRUGATION = 'corrugation',
    PLASTIC_BAGS = 'plastic_bags',

    // Process Industries
    FOOD_BEVERAGE = 'food_beverage',
    PHARMA = 'pharma',
    MEDICAL_DEVICES = 'medical_devices',
    CHEMICALS = 'chemicals',

    // Discrete Manufacturing
    TEXTILES = 'textiles',
    AUTO_COMPONENTS = 'auto_components',
    ELECTRONICS = 'electronics',
    FMCG = 'fmcg',

    // Heavy Industry
    HEAVY_INDUSTRIAL = 'heavy_industrial',
    CNC_ENGINEERING = 'cnc_engineering',
    FABRICATION = 'fabrication',

    // Services & Other
    LOGISTICS = 'logistics',
    OEM_CONTRACT = 'oem_contract',
    RECYCLING = 'recycling',
    GENERAL_MANUFACTURING = 'general_manufacturing',
}

export interface KpiDefinition {
    id: string;
    name: string;
    unit: string;
    formula: string;
    description: string;
    category: 'production' | 'quality' | 'efficiency' | 'financial' | 'safety' | 'energy';
    thresholds: {
        critical: number;
        warning: number;
        target: number;
        excellent: number;
    };
    direction: 'higher_better' | 'lower_better';
}

export interface IndustryKpiConfig {
    industryType: IndustryType;
    displayName: string;
    kpis: KpiDefinition[];
    defaultDashboardKpis: string[]; // KPI IDs for main dashboard
    alerts: AlertConfig[];
}

export interface AlertConfig {
    kpiId: string;
    condition: 'above' | 'below' | 'between';
    values: number[];
    severity: 'info' | 'warning' | 'critical';
    message: string;
}

// ===========================================
// CORRUGATION INDUSTRY KPIs
// ===========================================
export const CORRUGATION_CONFIG: IndustryKpiConfig = {
    industryType: IndustryType.CORRUGATION,
    displayName: 'Corrugated Packaging',
    kpis: [
        {
            id: 'oee',
            name: 'Overall Equipment Effectiveness',
            unit: '%',
            formula: 'availability × performance × quality',
            description: 'Comprehensive measure of production efficiency',
            category: 'efficiency',
            thresholds: { critical: 40, warning: 60, target: 75, excellent: 85 },
            direction: 'higher_better',
        },
        {
            id: 'linear_meters_per_hour',
            name: 'Linear Meters/Hour',
            unit: 'm/hr',
            formula: 'totalLinearMeters / runHours',
            description: 'Corrugator throughput rate',
            category: 'production',
            thresholds: { critical: 100, warning: 150, target: 200, excellent: 250 },
            direction: 'higher_better',
        },
        {
            id: 'board_waste_percent',
            name: 'Board Waste %',
            unit: '%',
            formula: '(wastedKg / totalPaperKg) × 100',
            description: 'Material waste during production',
            category: 'quality',
            thresholds: { critical: 10, warning: 7, target: 5, excellent: 3 },
            direction: 'lower_better',
        },
        {
            id: 'paper_gsm_variance',
            name: 'GSM Variance',
            unit: '%',
            formula: 'abs(actualGsm - targetGsm) / targetGsm × 100',
            description: 'Paper weight consistency',
            category: 'quality',
            thresholds: { critical: 5, warning: 3, target: 2, excellent: 1 },
            direction: 'lower_better',
        },
        {
            id: 'adhesive_consumption',
            name: 'Glue Consumption',
            unit: 'g/m²',
            formula: 'glueUsedGrams / totalBoardArea',
            description: 'Adhesive usage efficiency',
            category: 'efficiency',
            thresholds: { critical: 25, warning: 20, target: 15, excellent: 12 },
            direction: 'lower_better',
        },
        {
            id: 'setup_time',
            name: 'Average Setup Time',
            unit: 'min',
            formula: 'totalSetupMinutes / orderChanges',
            description: 'Time to change between orders',
            category: 'efficiency',
            thresholds: { critical: 45, warning: 30, target: 20, excellent: 15 },
            direction: 'lower_better',
        },
        {
            id: 'energy_per_1000_boxes',
            name: 'Energy per 1000 Boxes',
            unit: 'kWh',
            formula: 'totalKwh / (boxesProduced / 1000)',
            description: 'Energy efficiency metric',
            category: 'energy',
            thresholds: { critical: 50, warning: 35, target: 25, excellent: 18 },
            direction: 'lower_better',
        },
        {
            id: 'on_time_delivery',
            name: 'On-Time Delivery',
            unit: '%',
            formula: '(onTimeOrders / totalOrders) × 100',
            description: 'Delivery reliability',
            category: 'production',
            thresholds: { critical: 80, warning: 90, target: 95, excellent: 99 },
            direction: 'higher_better',
        },
    ],
    defaultDashboardKpis: ['oee', 'linear_meters_per_hour', 'board_waste_percent', 'on_time_delivery'],
    alerts: [
        { kpiId: 'oee', condition: 'below', values: [60], severity: 'warning', message: 'OEE below target' },
        { kpiId: 'board_waste_percent', condition: 'above', values: [7], severity: 'warning', message: 'High board waste detected' },
        { kpiId: 'on_time_delivery', condition: 'below', values: [90], severity: 'critical', message: 'Delivery performance critical' },
    ],
};

// ===========================================
// PHARMA INDUSTRY KPIs
// ===========================================
export const PHARMA_CONFIG: IndustryKpiConfig = {
    industryType: IndustryType.PHARMA,
    displayName: 'Pharmaceutical Manufacturing',
    kpis: [
        {
            id: 'oee',
            name: 'Overall Equipment Effectiveness',
            unit: '%',
            formula: 'availability × performance × quality',
            description: 'Comprehensive measure of production efficiency',
            category: 'efficiency',
            thresholds: { critical: 50, warning: 65, target: 80, excellent: 90 },
            direction: 'higher_better',
        },
        {
            id: 'batch_yield',
            name: 'Batch Yield',
            unit: '%',
            formula: '(acceptedUnits / theoreticalYield) × 100',
            description: 'Percentage of theoretical yield achieved',
            category: 'production',
            thresholds: { critical: 90, warning: 95, target: 98, excellent: 99.5 },
            direction: 'higher_better',
        },
        {
            id: 'right_first_time',
            name: 'Right First Time',
            unit: '%',
            formula: '(batchesPassedFirstTime / totalBatches) × 100',
            description: 'Batches passing QC on first attempt',
            category: 'quality',
            thresholds: { critical: 85, warning: 92, target: 97, excellent: 99 },
            direction: 'higher_better',
        },
        {
            id: 'deviation_rate',
            name: 'Deviation Rate',
            unit: 'per batch',
            formula: 'totalDeviations / totalBatches',
            description: 'Average deviations per batch',
            category: 'quality',
            thresholds: { critical: 1.0, warning: 0.5, target: 0.2, excellent: 0.1 },
            direction: 'lower_better',
        },
        {
            id: 'cycle_time',
            name: 'Average Cycle Time',
            unit: 'hours',
            formula: 'totalProductionHours / batchesCompleted',
            description: 'Average time per batch',
            category: 'efficiency',
            thresholds: { critical: 12, warning: 10, target: 8, excellent: 6 },
            direction: 'lower_better',
        },
        {
            id: 'clean_room_compliance',
            name: 'Clean Room Compliance',
            unit: '%',
            formula: '(compliantReadings / totalReadings) × 100',
            description: 'Environmental monitoring compliance',
            category: 'quality',
            thresholds: { critical: 95, warning: 98, target: 99.5, excellent: 100 },
            direction: 'higher_better',
        },
    ],
    defaultDashboardKpis: ['oee', 'batch_yield', 'right_first_time', 'deviation_rate'],
    alerts: [
        { kpiId: 'batch_yield', condition: 'below', values: [95], severity: 'warning', message: 'Batch yield below standard' },
        { kpiId: 'deviation_rate', condition: 'above', values: [0.5], severity: 'critical', message: 'High deviation rate - investigate' },
        { kpiId: 'clean_room_compliance', condition: 'below', values: [99], severity: 'critical', message: 'Clean room compliance failure' },
    ],
};

// ===========================================
// ALL INDUSTRY CONFIGS
// ===========================================
export const INDUSTRY_CONFIGS: Record<IndustryType, IndustryKpiConfig> = {
    // Packaging
    [IndustryType.CORRUGATION]: CORRUGATION_CONFIG,
    [IndustryType.PLASTIC_BAGS]: { ...CORRUGATION_CONFIG, industryType: IndustryType.PLASTIC_BAGS, displayName: 'Plastic Bags & Woven Sacks' },

    // Process Industries
    [IndustryType.FOOD_BEVERAGE]: { ...CORRUGATION_CONFIG, industryType: IndustryType.FOOD_BEVERAGE, displayName: 'Food & Beverage' },
    [IndustryType.PHARMA]: PHARMA_CONFIG,
    [IndustryType.MEDICAL_DEVICES]: { ...PHARMA_CONFIG, industryType: IndustryType.MEDICAL_DEVICES, displayName: 'Medical Devices' },
    [IndustryType.CHEMICALS]: { ...PHARMA_CONFIG, industryType: IndustryType.CHEMICALS, displayName: 'Chemicals & Coatings' },

    // Discrete Manufacturing
    [IndustryType.TEXTILES]: { ...CORRUGATION_CONFIG, industryType: IndustryType.TEXTILES, displayName: 'Textiles & Garments' },
    [IndustryType.AUTO_COMPONENTS]: { ...CORRUGATION_CONFIG, industryType: IndustryType.AUTO_COMPONENTS, displayName: 'Automotive & Components' },
    [IndustryType.ELECTRONICS]: { ...CORRUGATION_CONFIG, industryType: IndustryType.ELECTRONICS, displayName: 'Electronics & Electrical' },
    [IndustryType.FMCG]: { ...CORRUGATION_CONFIG, industryType: IndustryType.FMCG, displayName: 'FMCG Manufacturing' },

    // Heavy Industry
    [IndustryType.HEAVY_INDUSTRIAL]: { ...CORRUGATION_CONFIG, industryType: IndustryType.HEAVY_INDUSTRIAL, displayName: 'Heavy Industrial & Fabrication' },
    [IndustryType.CNC_ENGINEERING]: { ...CORRUGATION_CONFIG, industryType: IndustryType.CNC_ENGINEERING, displayName: 'CNC / Engineering' },
    [IndustryType.FABRICATION]: { ...CORRUGATION_CONFIG, industryType: IndustryType.FABRICATION, displayName: 'Metal Fabrication' },

    // Services & Other
    [IndustryType.LOGISTICS]: { ...CORRUGATION_CONFIG, industryType: IndustryType.LOGISTICS, displayName: 'Logistics & Warehousing' },
    [IndustryType.OEM_CONTRACT]: { ...CORRUGATION_CONFIG, industryType: IndustryType.OEM_CONTRACT, displayName: 'OEM / Contract Manufacturing' },
    [IndustryType.RECYCLING]: { ...CORRUGATION_CONFIG, industryType: IndustryType.RECYCLING, displayName: 'Recycling & Green Manufacturing' },
    [IndustryType.GENERAL_MANUFACTURING]: { ...CORRUGATION_CONFIG, industryType: IndustryType.GENERAL_MANUFACTURING, displayName: 'General Manufacturing' },
};

/**
 * Get KPI configuration for an industry
 */
export function getIndustryConfig(industryType: IndustryType): IndustryKpiConfig {
    return INDUSTRY_CONFIGS[industryType] || CORRUGATION_CONFIG;
}

/**
 * Get a specific KPI definition
 */
export function getKpiDefinition(industryType: IndustryType, kpiId: string): KpiDefinition | undefined {
    const config = getIndustryConfig(industryType);
    return config.kpis.find(kpi => kpi.id === kpiId);
}

/**
 * Evaluate KPI value against thresholds
 */
export function evaluateKpiStatus(
    kpiDef: KpiDefinition,
    value: number,
): 'critical' | 'warning' | 'on_target' | 'excellent' {
    const { thresholds, direction } = kpiDef;

    if (direction === 'higher_better') {
        if (value >= thresholds.excellent) return 'excellent';
        if (value >= thresholds.target) return 'on_target';
        if (value >= thresholds.warning) return 'warning';
        return 'critical';
    } else {
        if (value <= thresholds.excellent) return 'excellent';
        if (value <= thresholds.target) return 'on_target';
        if (value <= thresholds.warning) return 'warning';
        return 'critical';
    }
}
