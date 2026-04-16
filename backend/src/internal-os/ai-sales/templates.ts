/**
 * AI Sales Templates - Multi-Language Executive Messaging
 * 
 * Rules:
 * - NEVER share pricing
 * - NEVER sound desperate
 * - ROI-first messaging
 * - Authority positioning
 * - Calm senior consultant tone
 */

export const AI_SALES_CONFIG = {
    tone: 'calm, senior, corporate, trusted',
    persona: 'Senior Management Consultant',
    forbidden: ['price', 'cost', 'discount', 'free', 'trial', 'cheap', 'offer'],
    languages: ['en', 'hi', 'ta'],
} as const;

// =========================================
// EMAIL TEMPLATES
// =========================================

export const EMAIL_TEMPLATES = {
    // Initial outreach after lead qualification
    INITIAL_OUTREACH: {
        en: {
            subject: 'Decision Intelligence for {{companyName}} - Manufacturing Excellence',
            body: `Dear {{contactName}},

I hope this message finds you well.

I am reaching out from Industrial Intelligence regarding decision support systems for manufacturing operations.

Our platform helps {{industry}} companies achieve:
• 15-30% improvement in Overall Equipment Effectiveness
• Real-time production visibility across facilities
• Compliance-grade audit trails and governance

Given {{companyName}}'s scale and operations, I believe there may be meaningful alignment.

Would you be open to a brief exploratory conversation to understand your current operational priorities?

I would be happy to share relevant case studies from similar {{industry}} organizations.

Warm regards,
{{senderName}}
Industrial Intelligence`,
        },
        hi: {
            subject: '{{companyName}} के लिए निर्णय इंटेलिजेंस - मैन्युफैक्चरिंग एक्सीलेंस',
            body: `प्रिय {{contactName}} जी,

आशा है आप कुशल हैं।

मैं Industrial Intelligence की ओर से मैन्युफैक्चरिंग ऑपरेशंस के लिए डिसीजन सपोर्ट सिस्टम्स के संबंध में संपर्क कर रहा हूं।

हमारा प्लेटफॉर्म {{industry}} कंपनियों को इसमें मदद करता है:
• Overall Equipment Effectiveness में 15-30% सुधार
• सभी सुविधाओं में रियल-टाइम प्रोडक्शन विजिबिलिटी
• कम्प्लायंस-ग्रेड ऑडिट ट्रेल्स

{{companyName}} के स्केल और ऑपरेशंस को देखते हुए, मुझे लगता है कि यहां सार्थक तालमेल हो सकता है।

क्या आप अपनी वर्तमान परिचालन प्राथमिकताओं को समझने के लिए एक संक्षिप्त चर्चा के लिए उपलब्ध होंगे?

सादर,
{{senderName}}
Industrial Intelligence`,
        },
        ta: {
            subject: '{{companyName}} க்கான முடிவு நுண்ணறிவு - உற்பத்தி சிறப்பு',
            body: `அன்புள்ள {{contactName}},

நீங்கள் நலமாக இருப்பீர்கள் என்று நம்புகிறேன்.

உற்பத்தி செயல்பாடுகளுக்கான முடிவு ஆதரவு அமைப்புகள் குறித்து Industrial Intelligence இலிருந்து தொடர்பு கொள்கிறேன்.

எங்கள் தளம் {{industry}} நிறுவனங்களுக்கு உதவுகிறது:
• ஒட்டுமொத்த உபகரண செயல்திறனில் 15-30% முன்னேற்றம்
• நிகழ்நேர உற்பத்தி தெரிவுநிலை
• இணக்க-தர தணிக்கை தடங்கள்

ஒரு சுருக்கமான உரையாடலுக்கு நீங்கள் தயாராக இருப்பீர்களா?

அன்புடன்,
{{senderName}}
Industrial Intelligence`,
        },
    },

    // Demo follow-up
    DEMO_FOLLOWUP: {
        en: {
            subject: 'Following up: {{companyName}} Strategy Discussion',
            body: `Dear {{contactName}},

Thank you for your time during our recent discussion.

As mentioned, I have prepared a customized operational assessment for {{companyName}} based on:
• Your current production metrics
• Industry benchmarks for {{industry}}
• Potential efficiency improvements

This is not a sales presentation — it is a strategic review that many of our enterprise clients have found valuable regardless of platform decisions.

Would {{proposedDate}} work for a 30-minute review session?

I am also happy to include any other stakeholders who might benefit from this analysis.

Best regards,
{{senderName}}
Industrial Intelligence`,
        },
        hi: {
            subject: 'फॉलो-अप: {{companyName}} स्ट्रैटेजी चर्चा',
            body: `प्रिय {{contactName}} जी,

हमारी हाल की चर्चा में आपके समय के लिए धन्यवाद।

जैसा कि बताया गया था, मैंने {{companyName}} के लिए एक कस्टमाइज्ड ऑपरेशनल असेसमेंट तैयार की है:
• आपके वर्तमान प्रोडक्शन मेट्रिक्स
• {{industry}} के लिए इंडस्ट्री बेंचमार्क्स
• संभावित एफिशिएंसी इम्प्रूवमेंट्स

क्या {{proposedDate}} 30 मिनट की रिव्यू सेशन के लिए काम करेगा?

सादर,
{{senderName}}
Industrial Intelligence`,
        },
    },

    // NDA request
    NDA_REQUEST: {
        en: {
            subject: 'Confidentiality Agreement - {{companyName}} & Industrial Intelligence',
            body: `Dear {{contactName}},

Thank you for your interest in exploring Industrial Intelligence further.

Before we proceed with the detailed platform demonstration, we require a standard Non-Disclosure Agreement. This protects both parties and ensures confidential treatment of:
• Your operational data and metrics
• Our proprietary methodologies and pricing
• Strategic discussions

Please find the NDA attached. Once signed, we will schedule your personalized demonstration.

This is standard practice for all our enterprise engagements.

Best regards,
{{senderName}}
Industrial Intelligence`,
        },
    },

    // Proposal sent
    PROPOSAL_SENT: {
        en: {
            subject: 'Investment Proposal - {{companyName}} Decision Intelligence Platform',
            body: `Dear {{contactName}},

Following our productive discussions and platform demonstration, please find attached the investment proposal for {{companyName}}.

This proposal is based on:
• Your specific operational requirements
• The scope discussed during our sessions
• Implementation timeline aligned with your priorities

Key highlights:
• ROI payback period: Typically under 6 months
• Implementation: White-glove onboarding included
• Support: Dedicated success manager assigned

This proposal is valid for {{validDays}} days.

I am available to discuss any aspects in detail or include additional stakeholders in the review.

Best regards,
{{senderName}}
Industrial Intelligence`,
        },
    },

    // Renewal reminder
    RENEWAL_REMINDER: {
        en: {
            subject: 'Partnership Renewal - {{companyName}} & Industrial Intelligence',
            body: `Dear {{contactName}},

I hope this message finds you well.

Your Industrial Intelligence partnership renewal is approaching on {{renewalDate}}.

Over the past {{months}} months, {{companyName}} has achieved:
• {{metric1}}
• {{metric2}}
• {{metric3}}

I would like to schedule a Quarterly Business Review to:
• Review ROI achieved
• Discuss expansion opportunities
• Plan for the coming year

Please let me know your availability for a 45-minute session.

Best regards,
{{senderName}}
Industrial Intelligence`,
        },
    },
};

// =========================================
// WHATSAPP TEMPLATES (Pre-approved format)
// =========================================

export const WHATSAPP_TEMPLATES = {
    INITIAL_CONTACT: {
        en: 'Good morning {{contactName}}. I am reaching out from Industrial Intelligence regarding manufacturing decision systems. Our platform helps {{industry}} factories improve OEE by 15-30%. Would you be open to a brief discussion about {{companyName}}\'s operational priorities?',
        hi: 'सुप्रभात {{contactName}} जी। मैं Industrial Intelligence से मैन्युफैक्चरिंग डिसीजन सिस्टम्स के बारे में संपर्क कर रहा हूं। क्या आप {{companyName}} की ऑपरेशनल प्राथमिकताओं पर चर्चा के लिए उपलब्ध होंगे?',
        ta: 'காலை வணக்கம் {{contactName}}. Industrial Intelligence இலிருந்து உற்பத்தி முடிவு அமைப்புகள் குறித்து தொடர்பு கொள்கிறேன். சுருக்கமான உரையாடலுக்கு நீங்கள் தயாராக இருப்பீர்களா?',
    },

    DEMO_CONFIRMATION: {
        en: 'Confirmed: Your Industrial Intelligence demonstration is scheduled for {{dateTime}}. Meeting link: {{meetingUrl}}. Please ensure key stakeholders can attend. Looking forward to our discussion.',
        hi: 'पुष्टि: आपका Industrial Intelligence डेमो {{dateTime}} को शेड्यूल है। मीटिंग लिंक: {{meetingUrl}}। कृपया सुनिश्चित करें कि प्रमुख हितधारक उपस्थित हो सकें।',
    },

    NDA_REMINDER: {
        en: 'Hello {{contactName}}. This is a gentle reminder regarding the NDA for Industrial Intelligence. Once signed, we can proceed with your platform demonstration. Please let me know if you have any questions.',
        hi: 'नमस्ते {{contactName}} जी। यह Industrial Intelligence के NDA के संबंध में एक अनुस्मारक है। हस्ताक्षर के बाद, हम आपके प्लेटफॉर्म डेमो के साथ आगे बढ़ सकते हैं।',
    },

    POST_DEMO: {
        en: 'Thank you {{contactName}} for attending the Industrial Intelligence demonstration. I will send over the customized ROI assessment within 24 hours. Please feel free to share any additional questions.',
        hi: 'Industrial Intelligence डेमो में भाग लेने के लिए धन्यवाद {{contactName}} जी। मैं 24 घंटे के भीतर कस्टमाइज्ड ROI असेसमेंट भेजूंगा।',
    },

    PROPOSAL_FOLLOWUP: {
        en: 'Hello {{contactName}}. Following up on the investment proposal sent on {{sentDate}}. I am available to address any questions or discuss with additional stakeholders. The proposal is valid until {{validUntil}}.',
        hi: 'नमस्ते {{contactName}} जी। {{sentDate}} को भेजे गए इन्वेस्टमेंट प्रपोजल के संबंध में फॉलो-अप। प्रस्ताव {{validUntil}} तक वैध है।',
    },

    QBR_INVITE: {
        en: 'Hello {{contactName}}. It is time for your Quarterly Business Review with Industrial Intelligence. We have prepared a comprehensive ROI analysis for {{companyName}}. Please confirm your availability for {{proposedDate}}.',
        hi: 'नमस्ते {{contactName}} जी। Industrial Intelligence के साथ आपकी तिमाही बिजनेस रिव्यू का समय है। कृपया {{proposedDate}} के लिए अपनी उपलब्धता की पुष्टि करें।',
    },
};

// =========================================
// ROI TALKING POINTS
// =========================================

export const ROI_TALKING_POINTS = {
    corrugation: [
        '15-20% reduction in paper waste through reel tracking',
        'Real-time box costing accuracy improving margins',
        'OEE visibility increasing machine utilization by 12%',
    ],
    pharma: [
        '100% batch traceability for compliance',
        'Zero audit failures with automated documentation',
        'Quality deviation tracking reducing rework by 25%',
    ],
    fmcg: [
        'Shift handover automation reducing production gaps',
        'Real-time visibility across multiple facilities',
        'Quality consistency improving customer satisfaction',
    ],
    packaging: [
        'Material consumption tracking reducing waste',
        'Production scheduling optimization',
        'Customer order visibility and on-time delivery',
    ],
    automotive: [
        'Supplier quality tracking and management',
        'Production line efficiency monitoring',
        'Compliance documentation for OEM audits',
    ],
    plastics: [
        'Material yield optimization reducing raw material costs',
        'Energy consumption tracking per product',
        'Quality defect pattern analysis',
    ],
    textiles: [
        'Loom efficiency monitoring and optimization',
        'Quality grading consistency',
        'Order tracking and delivery performance',
    ],
};
