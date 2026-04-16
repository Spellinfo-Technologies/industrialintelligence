/**
 * ABM Industry Templates - Messaging & Content Library
 * 
 * 8 Manufacturing Verticals with:
 * - Demo scripts
 * - ROI narratives
 * - Pain points
 * - Authority positioning
 * - Email flows
 * - WhatsApp flows
 */

export interface CampaignTemplate {
    subject: string;
    body: string;
    cta: string;
    timing: string;
}

export interface IndustryTemplate {
    industry: string;
    displayName: string;
    painPoints: string[];
    roiNarrative: string;
    demoScript: string[];
    caseStudySummary: string;
    keyMetrics: string[];
    objectionHandling: Record<string, string>;
    thoughtLeadershipTopics: string[];
    emailCampaigns: CampaignTemplate[];
    whatsAppFlows: CampaignTemplate[];
}

export const ABM_TEMPLATES: Record<string, IndustryTemplate> = {
    corrugation: {
        industry: 'corrugation',
        displayName: 'Corrugated Packaging',
        painPoints: [
            'Reel waste tracking and optimization',
            'Box costing accuracy across multiple SKUs',
            'OEE visibility across corrugator and converting machines',
            'GSM optimization for cost control',
            'Production planning and scheduling',
        ],
        roiNarrative: `
Manufacturing intelligence for corrugated packaging typically delivers:

• 15-20% reduction in paper waste through precise reel tracking
• 8-12% improvement in OEE from real-time visibility
• Accurate box costing enabling better pricing decisions
• Reduced production planning time from days to hours

For a facility processing 50+ tons/day, this translates to ₹30-50 lakhs annual savings.
    `.trim(),
        demoScript: [
            'Open with reel inventory dashboard - show real-time stock visibility',
            'Navigate to box costing module - demonstrate cost calculation accuracy',
            'Show OEE dashboard for corrugator - highlight machine efficiency metrics',
            'Display production scheduling view - show slot allocation',
            'End with executive dashboard - ROI summary and KPIs',
        ],
        caseStudySummary: 'A leading corrugated packaging manufacturer with 3 facilities reduced paper waste by 18% and improved on-time delivery by 25% within 6 months of implementation.',
        keyMetrics: ['OEE', 'Waste %', 'Box Cost Accuracy', 'On-Time Delivery', 'Reel Utilization'],
        objectionHandling: {
            'too_expensive': 'The typical payback period is under 6 months based on waste reduction alone. Would you like to see an ROI calculation for your specific volumes?',
            'existing_erp': 'Industrial Intelligence complements your ERP by providing real-time production visibility that ERPs typically lack. Many of our clients use both systems together.',
            'implementation_time': 'We provide white-glove implementation with a dedicated success manager. Most facilities are operational within 4-6 weeks.',
        },
        thoughtLeadershipTopics: [
            'The hidden cost of untracked reel waste in corrugated manufacturing',
            'How real-time OEE visibility transforms packaging operations',
            'Box costing best practices for competitive advantage',
        ],
        emailCampaigns: [
            {
                subject: 'Manufacturing Efficiency Insights for {company}',
                body: `Dear {name},

I came across {company} while researching leading corrugated packaging manufacturers in {region}.

Our platform helps facilities like yours achieve 15-20% reduction in paper waste through precise reel tracking and real-time production visibility.

Would a brief conversation about operational efficiency make sense for your team?

Best regards`,
                cta: 'Request Industry Brief',
                timing: 'Day 1',
            },
            {
                subject: 'Quick benchmark data for corrugated packaging',
                body: `{name},

Following up on our operational efficiency focus - I wanted to share some benchmark data from similar corrugated operations:

• Avg. OEE improvement: 8-12%
• Paper waste reduction: 15-20%
• Production planning time: 60% reduction

If these numbers align with your improvement targets, I'd be happy to discuss how we achieved them.

Regards`,
                cta: 'Schedule Brief Call',
                timing: 'Day 5',
            },
        ],
        whatsAppFlows: [
            {
                subject: 'Introduction',
                body: `Good morning {name}. This is from Industrial Intelligence. We work with corrugated packaging manufacturers on operational efficiency. Would you be open to a brief conversation about production visibility?`,
                cta: 'Reply YES or schedule call',
                timing: 'Day 1',
            },
            {
                subject: 'Follow-up with value',
                body: `Hi {name}, just sharing - our clients typically see 15-20% reduction in reel waste. Happy to share how if interested.`,
                cta: 'Learn how',
                timing: 'Day 3',
            },
        ],
    },

    pharma: {
        industry: 'pharma',
        displayName: 'Pharmaceutical Manufacturing',
        painPoints: [
            'Batch traceability and genealogy',
            'Compliance documentation burden',
            'Quality deviation tracking',
            'Audit readiness',
            'Environmental monitoring',
        ],
        roiNarrative: `
Pharmaceutical manufacturers using Industrial Intelligence achieve:

• 100% batch traceability for regulatory compliance
• 40% reduction in documentation time
• Zero audit failures with automated record keeping
• 25% reduction in quality deviations through pattern analysis

Compliance-ready operations without the overhead of manual tracking.
    `.trim(),
        demoScript: [
            'Start with batch genealogy view - show complete traceability',
            'Navigate to quality control module - demonstrate deviation tracking',
            'Show audit log dashboard - highlight compliance readiness',
            'Display environmental monitoring (if applicable)',
            'End with compliance report generation - one-click audit reports',
        ],
        caseStudySummary: 'A mid-size pharma manufacturer achieved zero audit observations and reduced documentation effort by 35% within the first year.',
        keyMetrics: ['Batch Traceability', 'Audit Success Rate', 'Deviation Close Time', 'Documentation Hours', 'Yield'],
        objectionHandling: {
            'validation_required': 'Industrial Intelligence is designed with pharma validation in mind. We provide IQ/OQ documentation and support throughout the validation process.',
            'data_security': 'We maintain bank-grade encryption, role-based access, and complete audit trails. Your data never leaves India.',
            'change_management': 'We understand the regulatory implications of system changes. Our implementation team has pharma experience and works within your change control procedures.',
        },
        thoughtLeadershipTopics: [
            'Digital batch records: Compliance without the paperwork',
            'Predictive quality: Catching deviations before they happen',
            'Audit-ready operations: The modern pharma approach',
        ],
        emailCampaigns: [
            {
                subject: 'Compliance intelligence for {company}',
                body: `Dear {name},

In pharmaceutical manufacturing, audit readiness is non-negotiable. Our platform provides complete batch traceability and automated compliance documentation.

Would you be interested in reviewing how similar pharma operations have achieved zero audit observations?

Best regards`,
                cta: 'Request Compliance Brief',
                timing: 'Day 1',
            },
        ],
        whatsAppFlows: [
            {
                subject: 'Introduction',
                body: `Hello {name}. We help pharma manufacturers with compliance and batch traceability. Would a brief discussion make sense?`,
                cta: 'Reply to connect',
                timing: 'Day 1',
            },
        ],
    },

    fmcg: {
        industry: 'fmcg',
        displayName: 'FMCG / Food Processing',
        painPoints: [
            'Shift handover gaps and communication',
            'Production visibility across lines',
            'Quality consistency',
            'Machine downtime impact',
            'Waste tracking and reduction',
        ],
        roiNarrative: `
FMCG manufacturers using Industrial Intelligence see:

• Real-time production visibility across all lines
• 20% reduction in shift handover gaps
• Improved quality consistency through better tracking
• Faster identification and resolution of downtime events

Faster decisions = better margins.
    `.trim(),
        demoScript: [
            'Open with shift handover dashboard - show structured handover process',
            'Navigate to production overview - real-time line status',
            'Display quality trending - consistency metrics',
            'Show downtime analysis - root cause identification',
            'End with manager dashboard - cross-line summary',
        ],
        caseStudySummary: 'A snacks manufacturer reduced shift handover time by 50% and improved first-pass quality by 12%.',
        keyMetrics: ['Line OEE', 'Handover Time', 'First Pass Yield', 'Waste %', 'Downtime Hours'],
        objectionHandling: {
            'simple_operations': 'Even simple operations benefit from visibility. Our platform scales from single-line to multi-facility without complexity.',
            'seasonal_production': 'Our flexible subscription model accommodates seasonal variations. You can scale usage as needed.',
        },
        thoughtLeadershipTopics: [
            'Shift handover: The most underrated efficiency opportunity',
            'Real-time visibility in high-speed FMCG production',
        ],
        emailCampaigns: [],
        whatsAppFlows: [],
    },

    automotive: {
        industry: 'automotive',
        displayName: 'Automotive Components',
        painPoints: [
            'Supplier quality management',
            'Production line efficiency',
            'OEM audit compliance',
            'Traceability requirements',
            'Tooling and die management',
        ],
        roiNarrative: `
Automotive component manufacturers achieve:

• Complete traceability for OEM audit requirements
• 15% improvement in line efficiency
• Supplier quality visibility and control
• Reduced rejection rates through quality pattern analysis

OEM-ready quality without the complexity.
    `.trim(),
        demoScript: [
            'Start with traceability view - part-level genealogy',
            'Show supplier quality dashboard - vendor performance',
            'Navigate to production line monitoring',
            'Display OEM audit checklist status',
            'End with quality metrics - rejection analysis',
        ],
        caseStudySummary: 'A Tier 2 auto component supplier passed 5 consecutive OEM audits with zero observations after implementation.',
        keyMetrics: ['PPM', 'Line Efficiency', 'Audit Score', 'Supplier Rating', 'DPPM'],
        objectionHandling: {
            'oem_approval': 'Several of our clients supply to major OEMs. We can provide references from similar implementations.',
            'integration': 'Industrial Intelligence integrates with common automotive ERP and MES systems.',
        },
        thoughtLeadershipTopics: [
            'Zero-defect culture: Building quality into automotive operations',
            'Supplier quality visibility for just-in-time manufacturing',
        ],
        emailCampaigns: [],
        whatsAppFlows: [],
    },

    plastics: {
        industry: 'plastics',
        displayName: 'Plastics Manufacturing',
        painPoints: [
            'Material yield and waste',
            'Energy consumption per product',
            'Mold/die management',
            'Quality defect patterns',
            'Color consistency',
        ],
        roiNarrative: `
Plastics manufacturers using Industrial Intelligence achieve:

• 10-15% improvement in material yield
• Energy consumption tracking per product SKU
• Reduced quality defects through pattern analysis
• Better mold lifecycle management

Material and energy savings directly to the bottom line.
    `.trim(),
        demoScript: [
            'Open with material yield dashboard',
            'Show energy consumption by product',
            'Navigate to mold/die tracking',
            'Display quality defect trends',
            'End with cost-per-piece analysis',
        ],
        caseStudySummary: 'A rigid plastics manufacturer reduced material waste by 12% and identified energy optimization opportunities worth ₹8 lakhs annually.',
        keyMetrics: ['Material Yield', 'Energy/kg', 'Defect Rate', 'Cycle Time', 'Mold Cycles'],
        objectionHandling: {
            'small_facility': 'Our platform is designed to scale from single machines to multi-facility operations.',
        },
        thoughtLeadershipTopics: [
            'Material yield optimization in plastics manufacturing',
            'Energy efficiency: The next frontier in plastics cost control',
        ],
        emailCampaigns: [],
        whatsAppFlows: [],
    },

    textiles: {
        industry: 'textiles',
        displayName: 'Textiles Manufacturing',
        painPoints: [
            'Loom efficiency monitoring',
            'Quality grading consistency',
            'Order tracking',
            'Yarn consumption',
            'Weaving defects',
        ],
        roiNarrative: `
Textile manufacturers achieve:

• 10-15% improvement in loom efficiency
• Consistent quality grading across shifts
• Real-time order completion visibility
• Yarn consumption optimization

Efficiency gains in every meter of fabric.
    `.trim(),
        demoScript: [
            'Start with loom status dashboard',
            'Show efficiency metrics by loom',
            'Navigate to quality grading view',
            'Display order tracking',
            'End with production summary',
        ],
        caseStudySummary: 'A weaving unit improved loom efficiency from 72% to 85% and standardized quality grading across all shifts.',
        keyMetrics: ['Loom Efficiency', 'Quality Grade %', 'Order Completion', 'Yarn Consumption', 'Defect Rate'],
        objectionHandling: {},
        thoughtLeadershipTopics: [
            'Digital transformation in textile weaving operations',
            'Quality consistency: The human + technology approach',
        ],
        emailCampaigns: [],
        whatsAppFlows: [],
    },

    packaging: {
        industry: 'packaging',
        displayName: 'Flexible Packaging',
        painPoints: [
            'Material waste and trim',
            'Print quality consistency',
            'Lamination tracking',
            'Order complexity',
            'Changeover time',
        ],
        roiNarrative: `
Flexible packaging companies using Industrial Intelligence see:

• 8-12% reduction in material waste
• Print quality tracking and consistency
• Reduced changeover time through better planning
• Complete order visibility for customer service

Less waste, better margins.
    `.trim(),
        demoScript: [
            'Open with material consumption dashboard',
            'Show print quality metrics',
            'Navigate to lamination tracking',
            'Display order status view',
            'End with waste analysis',
        ],
        caseStudySummary: 'A flexible packaging manufacturer reduced trim waste by 10% and improved on-time delivery by 20%.',
        keyMetrics: ['Material Yield', 'Print Quality', 'Changeover Time', 'On-Time Delivery', 'Waste %'],
        objectionHandling: {},
        thoughtLeadershipTopics: [
            'Waste reduction strategies for flexible packaging',
            'Print quality assurance in high-volume operations',
        ],
        emailCampaigns: [],
        whatsAppFlows: [],
    },

    engineering: {
        industry: 'engineering',
        displayName: 'General Engineering / Job Shop',
        painPoints: [
            'Job costing accuracy',
            'Machine utilization visibility',
            'Tool and fixture tracking',
            'Quotation accuracy',
            'Production planning for custom orders',
        ],
        roiNarrative: `
Engineering and job shop manufacturers achieve:

• Accurate job costing for better quotations
• 20% improvement in machine utilization
• Complete tool and fixture tracking
• Reduced production planning complexity
• Real-time job progress visibility

Quote with confidence, deliver on time.
    `.trim(),
        demoScript: [
            'Start with job costing module - show accurate cost buildup',
            'Navigate to machine utilization dashboard',
            'Display tool tracking and maintenance',
            'Show production planning for custom orders',
            'End with customer order status view',
        ],
        caseStudySummary: 'A precision engineering company improved quotation accuracy by 15% and reduced job overruns by 25%.',
        keyMetrics: ['Machine Utilization', 'Job Cost Accuracy', 'On-Time Delivery', 'Quote Win Rate', 'Tool Availability'],
        objectionHandling: {
            'too_many_jobs': 'Our platform is designed for high-mix environments with hundreds of concurrent jobs.',
            'custom_work': 'We understand every job is different. The system adapts to your job structure.',
        },
        thoughtLeadershipTopics: [
            'Job costing in high-mix manufacturing environments',
            'Machine utilization: Finding hidden capacity',
        ],
        emailCampaigns: [
            {
                subject: 'Precision in job costing for {company}',
                body: `Dear {name},

Accurate job costing is the difference between profitable quotes and margin erosion at engineering companies.

Our platform helps manufacturers achieve:
• 15% improvement in quotation accuracy
• 25% reduction in job overruns
• Real-time machine utilization visibility

Would a brief conversation about operational visibility make sense?

Best regards`,
                cta: 'Request Briefing',
                timing: 'Day 1',
            },
        ],
        whatsAppFlows: [
            {
                subject: 'Introduction',
                body: `Hello {name}. We help engineering companies with job costing and machine utilization visibility. Would a brief discussion be valuable?`,
                cta: 'Reply to connect',
                timing: 'Day 1',
            },
        ],
    },
};

export const getABMTemplate = (industry: string): IndustryTemplate | null => {
    const normalized = industry.toLowerCase().replace(/[^a-z]/g, '');

    // Map variations
    const industryMap: Record<string, string> = {
        corrugated: 'corrugation',
        pharmaceutical: 'pharma',
        food: 'fmcg',
        auto: 'automotive',
        plastic: 'plastics',
        textile: 'textiles',
        flexible: 'packaging',
        jobshop: 'engineering',
        precision: 'engineering',
        general: 'engineering',
    };

    const key = industryMap[normalized] || normalized;
    return ABM_TEMPLATES[key] || null;
};

/**
 * Generate personalized campaign message
 */
export const generateCampaignMessage = (
    template: CampaignTemplate,
    variables: Record<string, string>,
): string => {
    let message = template.body;
    for (const [key, value] of Object.entries(variables)) {
        message = message.replace(new RegExp(`{${key}}`, 'g'), value);
    }
    return message;
};

