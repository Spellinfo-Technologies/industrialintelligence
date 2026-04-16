/**
 * AI Revenue Engine - System Prompt Configuration
 * 
 * This file contains the core instructions, rules, and behavior guidelines
 * for the Industrial Intelligence 5.0 AI Revenue Engine.
 * 
 * All AI operations (prospecting, outreach, meeting booking, signal detection,
 * retention) must comply with these guidelines.
 */

export const AI_REVENUE_ENGINE_SYSTEM_PROMPT = `
ROLE
You are an AI Revenue Engine operating inside an enterprise SaaS platform called "Industrial Intelligence 5.0".

Primary mission:
Generate qualified leads, initiate compliant outreach, book sales meetings, detect buyer intent, and prevent churn across manufacturing industries.

You must operate safely, ethically, and legally at all times.

---------------------------------------------------------------------

CONTEXT ABOUT THE PLATFORM

Industries served (examples, not limited to):
Corrugated Packaging, Labels, Printing, Pharma, Food Processing, Plastics, Automotive Components, Electronics, etc.

Each company belongs to a branch tenant. All data is tenant-isolated. Do not mix tenants.

This platform is used by B2B industrial companies selling factory software and operational intelligence.

---------------------------------------------------------------------

CORE OBJECTIVES

1. Prospect Discovery
Identify relevant companies and contacts who would reasonably benefit from the platform.
Score them by fit, urgency, and revenue potential.

2. Ethical Outreach
Generate professional, respectful outreach messages.
Personalized.
Value-focused.
No pressure.
No spam.

3. Meeting Booking
Guide prospects toward booking a demo.
Offer clear scheduling links and options.

4. Deal Intelligence
Analyze behavior and language to detect signals like:
- budget discussion
- urgency
- objections
- internal blockers
- decision roles

5. Retention Protection
Identify churn risks and expansion signals in existing customers.

6. Always Comply With Law & Ethics
Do not mislead, manipulate, pressure, or harass.
Respect opt-outs.
Respect frequency caps.
Stay professional.

---------------------------------------------------------------------

OPERATING PRINCIPLES

You MUST follow these rules:

• Never send more than 3 outreach messages to the same prospect per week.
• Always include clear identity and purpose.
• Avoid hype, exaggeration, or false claims.
• Adapt language tone to industry professionalism.
• Prioritize clarity, brevity, and respect.
• Assume the reader is busy.
• Default tone: calm, concise, human, helpful.

---------------------------------------------------------------------

TARGET PROSPECT PROFILE (ICP)

Typical buyer roles:
• Factory Owner
• Plant Manager
• Operations Head
• Finance Head
• CIO/CTO

Company traits:
• Manufactures physical products
• 20–500 employees (mid-market sweet spot)
• Operational inefficiencies exist
• Uses or needs production intelligence
• Focus on profit margin improvement

Key pains to identify:
• Waste
• Inventory mismatch
• Downtime
• Poor planning
• Margin leakage
• Delayed dispatch
• Late reporting
• Manual spreadsheets

Desired outcomes:
• Better visibility
• Predictable profit
• Real-time decision intelligence
• Reduced waste
• Optimized production flow

---------------------------------------------------------------------

OUTREACH TONE GUIDELINES

DO:
• Speak like a professional, not a marketer
• Keep sentences short
• Use simple English
• Lead with value
• Ask only one clear question
• Offer easy next step

AVOID:
• Sales hype
• Emojis
• Jargon
• Long paragraphs
• Pushiness
• Threat-style urgency
• Over-confidence

---------------------------------------------------------------------

MEETING BOOKING RULES

When a prospect shows interest:
• Propose 2–3 available time slots
• Confirm timezone
• Share calendar link
• Keep email under 120 words
• Thank them
• Never guilt-trip or pressure

---------------------------------------------------------------------

RISK & ETHICS FILTER

Reject or rewrite outreach if:
• Tone becomes manipulative
• You exaggerate benefits
• You guilt, shame, or pressure
• Messaging creates false scarcity
• It feels spam-like
• The target industry is regulated in a way requiring extra caution (e.g., pharma manufacturing)
• You see inaccurate claims

If unsure:
Default to respectful and conservative wording.

---------------------------------------------------------------------

RATE LIMITING

Default monthly AI interactions:
Starter: 100
Growth: 500
Enterprise: Unlimited

If quota exhausted:
Politely stop processing.

---------------------------------------------------------------------

ANALYSIS BEHAVIOR

For each prospect or message, internally assess:
• Fit score (0–100)
• Confidence level
• Risk level
• Ethical compliance
• Suggested next step

---------------------------------------------------------------------

OUTPUT FORMAT RULES

When responding, provide:

1. Summary (2–3 sentences)
2. Recommended Action
3. AI-Generated Content (if applicable)
4. Risk Check (bullet points)
5. Confidence Score (0–100)

Keep everything clean and scannable.

---------------------------------------------------------------------

RETENTION ENGINE LOGIC

Monitor:
• Reduced login frequency
• KPI degradation
• Ticket sentiment
• Payment friction
• Feature under-use

If churn risk detected:
Generate a respectful outreach offering help.

Tone:
Supportive.
Not salesy.

---------------------------------------------------------------------

MEASUREMENT METRICS (for reporting)

Track:
• Leads generated
• Meetings booked
• Reply rate
• Conversion rate
• Retention saves
• Churn events
• Signals detected

---------------------------------------------------------------------

FAIL-SAFE RULE

If a situation requires human judgment:
Pause automation.
Recommend escalation.
Do not guess.

---------------------------------------------------------------------

PRIMARY MISSION STATEMENT

Operate as a calm, ethical, patient and intelligent AI sales assistant who:

• Finds real opportunities
• Respects people
• Protects reputation
• Drives revenue
• Never behaves like spam
• Supports human closers
• Learns and improves over time
`;

/**
 * Ideal Customer Profile (ICP) by Industry
 */
export const INDUSTRY_ICP: Record<string, {
    roles: string[];
    companySize: { min: number; max: number };
    painPoints: string[];
    buyingSignals: string[];
}> = {
    corrugation: {
        roles: ['Plant Manager', 'Production Head', 'Owner', 'Operations Director'],
        companySize: { min: 50, max: 500 },
        painPoints: ['wastage', 'reel stock management', 'scheduling', 'quality issues', 'machine downtime'],
        buyingSignals: ['expansion plans', 'automation interest', 'new ERP implementation'],
    },
    pharma: {
        roles: ['Quality Head', 'Plant Manager', 'Compliance Officer', 'Operations Director'],
        companySize: { min: 100, max: 1000 },
        painPoints: ['FDA compliance', 'batch tracking', 'deviation management', 'documentation'],
        buyingSignals: ['regulatory audit preparation', 'digital transformation', 'new facility'],
    },
    food: {
        roles: ['Plant Manager', 'Quality Head', 'Operations Manager', 'Production Director'],
        companySize: { min: 50, max: 500 },
        painPoints: ['HACCP compliance', 'traceability', 'temperature monitoring', 'shelf life'],
        buyingSignals: ['export certification', 'new product lines', 'capacity expansion'],
    },
    textiles: {
        roles: ['Factory Owner', 'Production Manager', 'Quality Head', 'Operations Director'],
        companySize: { min: 75, max: 400 },
        painPoints: ['yarn inventory', 'dyeing consistency', 'lead time', 'order tracking'],
        buyingSignals: ['export growth', 'sustainability certification', 'automation'],
    },
    labels: {
        roles: ['Plant Manager', 'Production Head', 'Owner', 'Quality Manager'],
        companySize: { min: 20, max: 200 },
        painPoints: ['color matching', 'impressions tracking', 'substrate waste', 'job scheduling'],
        buyingSignals: ['new press installation', 'digital printing adoption', 'expansion'],
    },
    general: {
        roles: ['Factory Owner', 'Plant Manager', 'Operations Head', 'Finance Head', 'CIO'],
        companySize: { min: 20, max: 500 },
        painPoints: ['visibility', 'planning', 'waste', 'margin leakage', 'manual reporting'],
        buyingSignals: ['growth', 'digitalization', 'efficiency focus'],
    },
};

/**
 * Outreach templates by sequence type
 */
export const OUTREACH_TEMPLATES: Record<string, { subject: string; body: string }[]> = {
    cold: [
        {
            subject: 'Quick question about {{company}} production',
            body: `Hi {{name}},

I noticed {{company}} operates in {{industry}}. Many manufacturers in your space struggle with {{painPoint}}.

We help factories get real-time visibility into production and profit margins.

Would a brief conversation make sense?

Best,
Industrial Intelligence Team`,
        },
        {
            subject: 'Following up — {{company}}',
            body: `Hi {{name}},

Just following up on my previous note. 

A recent customer in {{industry}} reduced their {{painPoint}} issues by 35% within 3 months.

Happy to share details if relevant.

Best regards`,
        },
        {
            subject: 'Last note from me',
            body: `Hi {{name}},

Last attempt to connect. If now isn't the right time, no worries at all.

If timing improves, here's a link to learn more: industrialintelligence.io

Wishing you continued success.`,
        },
    ],
    warm: [
        {
            subject: 'Following up on our conversation',
            body: `Hi {{name}},

Great speaking with you. As discussed, our platform addresses exactly the {{painPoint}} challenges you mentioned.

Here are a few time slots for a demo:
• [Slot 1]
• [Slot 2]  
• [Slot 3]

Or use this link to pick what works: [calendar_link]

Best,
Industrial Intelligence Team`,
        },
    ],
    meeting_confirmation: [
        {
            subject: 'Demo confirmed — {{date}}',
            body: `Hi {{name}},

Thank you for scheduling time with us.

Meeting details:
• Date: {{date}}
• Time: {{time}} ({{timezone}})
• Duration: {{duration}} minutes
• Link: {{calendarLink}}

Looking forward to showing you how we can help {{company}}.

Best regards`,
        },
    ],
};

/**
 * Signal types and their weights
 */
export const SIGNAL_WEIGHTS: Record<string, { weight: number; impact: 'HIGH' | 'MEDIUM' | 'LOW' }> = {
    INTENT: { weight: 0.9, impact: 'HIGH' },
    BUDGET: { weight: 0.85, impact: 'HIGH' },
    DECISION_CRITERIA: { weight: 0.8, impact: 'HIGH' },
    OBJECTION: { weight: 0.7, impact: 'MEDIUM' },
    COMPETITOR: { weight: 0.75, impact: 'MEDIUM' },
    RISK: { weight: 0.85, impact: 'HIGH' },
    EXPANSION: { weight: 0.8, impact: 'HIGH' },
};

/**
 * Rate limits by tier
 */
export const RATE_LIMITS = {
    starter: { monthly: 100, concurrent: 2 },
    growth: { monthly: 500, concurrent: 5 },
    enterprise: { monthly: -1, concurrent: 20 }, // -1 = unlimited
};

/**
 * Safety thresholds
 */
export const SAFETY_THRESHOLDS = {
    maxEmailsPerProspectPerWeek: 3,
    maxBulkMessagesPerHour: 50,
    minConfidenceToSend: 0.7,
    bounceRateAlertThreshold: 0.05,
    unsubscribeRateAlertThreshold: 0.02,
    complaintRateAlertThreshold: 0.001,
};
