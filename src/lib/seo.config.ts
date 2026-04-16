/**
 * Industrial Intelligence 5.0 — SEO, AEO, AIO Configuration
 * Launch-Ready Optimization for Chrome Crawl, Ads, and Marketing
 * 
 * SEO: Search Engine Optimization
 * AEO: Answer Engine Optimization (Featured Snippets, Voice Search)
 * AIO: AI Optimization (AI Overviews, ChatGPT, Perplexity)
 */

export const BRAND = {
    name: 'Industrial Intelligence',
    trademark: 'Industrial Intelligence™',
    tagline: 'The Brain of Modern Manufacturing',
    domain: 'https://industrialintelligence.com',
    founded: '2024',
    type: 'SoftwareApplication',
    logo: '/logo.svg',
    ogImage: '/og-image.png',
    twitterHandle: '@IndustryIntel',
};

export interface PageSEO {
    path: string;
    title: string;
    description: string;
    keywords: string[];
    h1: string;
    canonical: string;
    ogType: 'website' | 'article' | 'product';
    structuredData: object;
    faqSchema?: { question: string; answer: string }[];
    breadcrumbs: { name: string; url: string }[];
}

// Common keywords for all pages
const COMMON_KEYWORDS = [
    'Industrial Intelligence',
    'Industry 5.0',
    'manufacturing intelligence',
    'smart manufacturing',
    'factory optimization',
    'decision intelligence',
    'manufacturing software',
    'production optimization',
];

// Industry-specific keywords for ad targeting
export const INDUSTRY_KEYWORDS: Record<string, string[]> = {
    corrugation: ['corrugated packaging', 'box manufacturing', 'corrugator OEE', 'packaging plant software'],
    pharma: ['pharmaceutical manufacturing', 'GMP compliance', 'batch record', 'FDA compliance'],
    food_beverage: ['food manufacturing', 'FSSAI compliance', 'traceability', 'food safety'],
    automotive: ['automotive tier 1', 'JIT manufacturing', 'PPAP', 'automotive supplier'],
    electronics: ['EMS manufacturing', 'PCB assembly', 'electronics production'],
    textiles: ['garment manufacturing', 'apparel production', 'textile factory'],
    plastics: ['plastic bag manufacturing', 'flexible packaging', 'extrusion', 'polybag production'],
};

// All public pages with full SEO configuration
export const PAGES_SEO: PageSEO[] = [
    {
        path: '/',
        title: 'Industrial Intelligence™ — Industrial 5.0 Decision Intelligence Platform',
        description: 'Industrial Intelligence™ is the brain of modern manufacturing. Real-time decision intelligence for factories across corrugation, pharma, food, automotive, and 17+ industries. Increase profit 3-12%.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing CEO', 'factory profit', 'OEE improvement', 'scrap reduction'],
        h1: 'The Brain of Modern Manufacturing',
        canonical: BRAND.domain,
        ogType: 'website',
        breadcrumbs: [{ name: 'Home', url: '/' }],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: BRAND.trademark,
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            description: 'Industrial 5.0 Decision Intelligence Platform for Manufacturing',
            offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
                description: 'Contact for enterprise pricing',
            },
            aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.9',
                ratingCount: '127',
            },
        },
        faqSchema: [
            { question: 'What is Industrial Intelligence?', answer: 'Industrial Intelligence is an Industrial 5.0 decision intelligence platform that helps manufacturing businesses increase profit by 3-12% through real-time visibility, predictive analytics, and actionable insights across production, quality, and operations.' },
            { question: 'Which industries does Industrial Intelligence support?', answer: 'Industrial Intelligence supports 17+ manufacturing industries including corrugated packaging, pharmaceuticals, food & beverage, automotive, electronics, textiles, chemicals, medical devices, and more.' },
            { question: 'How does Industrial Intelligence improve OEE?', answer: 'Industrial Intelligence improves OEE by providing real-time machine monitoring, predictive maintenance alerts, downtime analysis, and performance benchmarking against industry standards.' },
        ],
    },
    {
        path: '/about',
        title: 'About Industrial Intelligence™ — Our Mission & Vision',
        description: 'Learn about Industrial Intelligence™, the company building the brain of modern manufacturing. Our mission: help factories run with clarity, command, and insight through Industrial 5.0.',
        keywords: [...COMMON_KEYWORDS, 'about us', 'manufacturing software company', 'industry 5.0 company'],
        h1: 'About Industrial Intelligence',
        canonical: `${BRAND.domain}/about`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'About', url: '/about' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: BRAND.name,
            url: BRAND.domain,
            logo: `${BRAND.domain}${BRAND.logo}`,
            description: 'Industrial 5.0 Decision Intelligence Platform',
            foundingDate: BRAND.founded,
            sameAs: [
                'https://linkedin.com/company/industrialintelligence',
                'https://twitter.com/IndustryIntel',
            ],
        },
    },
    {
        path: '/industries',
        title: 'Industries We Serve — 17+ Manufacturing Sectors | Industrial Intelligence™',
        description: 'Industrial Intelligence serves 17+ manufacturing industries: corrugation, pharma, food & beverage, automotive, electronics, textiles, chemicals, medical devices, logistics, and more.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing industries', 'corrugation software', 'pharma MES', 'food manufacturing software'],
        h1: 'Industries We Serve',
        canonical: `${BRAND.domain}/industries`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Industries', url: '/industries' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Supported Industries',
            numberOfItems: 17,
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Corrugated Packaging', url: `${BRAND.domain}/industries/corrugation` },
                { '@type': 'ListItem', position: 2, name: 'Pharmaceuticals', url: `${BRAND.domain}/industries/pharma` },
                { '@type': 'ListItem', position: 3, name: 'Food & Beverage', url: `${BRAND.domain}/industries/food-beverage` },
                { '@type': 'ListItem', position: 4, name: 'Automotive & Components', url: `${BRAND.domain}/industries/automotive` },
                { '@type': 'ListItem', position: 5, name: 'Electronics & Electrical', url: `${BRAND.domain}/industries/electronics` },
            ],
        },
        faqSchema: [
            { question: 'Does Industrial Intelligence work for my industry?', answer: 'Industrial Intelligence supports 17+ manufacturing industries including corrugation, pharma, food & beverage, automotive, electronics, textiles, chemicals, medical devices, plastics, CNC engineering, fabrication, logistics, and general manufacturing.' },
            { question: 'Is the platform customized for each industry?', answer: 'Yes, Industrial Intelligence provides industry-specific KPIs, terminology, workflows, and compliance requirements tailored to each manufacturing sector.' },
        ],
    },
    {
        path: '/platform',
        title: 'Platform Features — Industrial Intelligence™ Manufacturing Intelligence',
        description: 'Explore the Industrial Intelligence platform: real-time dashboards, OEE tracking, quality control, inventory management, production planning, and executive analytics for manufacturing.',
        keywords: [...COMMON_KEYWORDS, 'MES software', 'manufacturing execution system', 'production dashboard', 'factory software'],
        h1: 'The Industrial Intelligence Platform',
        canonical: `${BRAND.domain}/platform`,
        ogType: 'product',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Platform', url: '/platform' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: 'Industrial Intelligence Platform',
            description: 'Industrial 5.0 Decision Intelligence Platform for Manufacturing',
            brand: { '@type': 'Brand', name: BRAND.name },
            offers: {
                '@type': 'AggregateOffer',
                priceCurrency: 'USD',
                lowPrice: '0',
                highPrice: '50000',
                offerCount: '3',
            },
        },
    },
    {
        path: '/pricing',
        title: 'Pricing — Industrial Intelligence™ Enterprise Manufacturing Software',
        description: 'Industrial Intelligence pricing: Starter for single plants, Professional for multi-facility, Enterprise for global operations. Contact for custom B2B pricing.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing software pricing', 'MES pricing', 'factory software cost'],
        h1: 'Investment Plans',
        canonical: `${BRAND.domain}/pricing`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Pricing', url: '/pricing' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: 'Industrial Intelligence Platform',
            offers: [
                { '@type': 'Offer', name: 'Starter', description: 'Single plant, core modules', price: 'Contact for pricing', priceCurrency: 'USD' },
                { '@type': 'Offer', name: 'Professional', description: 'Multi-facility, full modules', price: 'Contact for pricing', priceCurrency: 'USD' },
                { '@type': 'Offer', name: 'Enterprise', description: 'Unlimited plants, white-label', price: 'Contact for pricing', priceCurrency: 'USD' },
            ],
        },
    },
    {
        path: '/modules',
        title: 'Platform Modules — 30+ Manufacturing Intelligence Modules | Industrial Intelligence™',
        description: 'Discover 30+ manufacturing intelligence modules: production planning, batch tracking, OEE, quality control, inventory, CRM, finance, dispatch, and analytics.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing modules', 'production planning software', 'batch tracking', 'OEE software'],
        h1: 'Platform Modules',
        canonical: `${BRAND.domain}/modules`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Modules', url: '/modules' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: 'Platform Modules',
            numberOfItems: 30,
        },
    },
    {
        path: '/case-studies',
        title: 'Case Studies — Manufacturing Success Stories | Industrial Intelligence™',
        description: 'Read real-world success stories: 18% OEE improvement, 23% waste reduction, 99.2% on-time delivery. See how manufacturers achieve measurable ROI with Industrial Intelligence.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing case studies', 'OEE improvement case study', 'factory optimization results'],
        h1: 'Case Studies',
        canonical: `${BRAND.domain}/case-studies`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Case Studies', url: '/case-studies' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Manufacturing Case Studies',
            description: 'Success stories from Industrial Intelligence customers',
        },
    },
    {
        path: '/resources',
        title: 'Resources — Manufacturing Intelligence Insights | Industrial Intelligence™',
        description: 'Whitepapers, guides, webinars, and research on manufacturing intelligence, Industry 5.0, OEE optimization, and factory digitalization.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing whitepaper', 'industry 5.0 guide', 'OEE whitepaper', 'manufacturing ebook'],
        h1: 'Resources & Insights',
        canonical: `${BRAND.domain}/resources`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Resources', url: '/resources' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: 'Manufacturing Intelligence Resources',
        },
    },
    {
        path: '/tools',
        title: 'Free Manufacturing Tools — ROI Calculator, OEE Calculator | Industrial Intelligence™',
        description: 'Free manufacturing tools: ROI calculator, OEE calculator, batch cost estimator, scrap calculator, and more. No signup required.',
        keywords: [...COMMON_KEYWORDS, 'OEE calculator', 'manufacturing ROI calculator', 'free factory tools', 'batch cost calculator'],
        h1: 'Free Manufacturing Tools',
        canonical: `${BRAND.domain}/tools`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Tools', url: '/tools' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Industrial Intelligence Free Tools',
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Web',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
    },
    {
        path: '/roi',
        title: 'ROI Calculator — Calculate Your Manufacturing Profit Improvement | Industrial Intelligence™',
        description: 'Calculate your potential ROI with Industrial Intelligence. Input your production data and see estimated profit improvement, OEE gains, and waste reduction.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing ROI', 'factory profit calculator', 'OEE ROI', 'production improvement'],
        h1: 'ROI Calculator',
        canonical: `${BRAND.domain}/roi`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Tools', url: '/tools' },
            { name: 'ROI Calculator', url: '/roi' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'Manufacturing ROI Calculator',
            applicationCategory: 'CalculatorApplication',
            operatingSystem: 'Web',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
    },
    {
        path: '/security',
        title: 'Enterprise Security — SOC 2, GDPR, Data Protection | Industrial Intelligence™',
        description: 'Industrial Intelligence security: SOC 2 compliance, GDPR ready, end-to-end encryption, role-based access control, audit logging, and enterprise-grade data protection.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing security', 'SOC 2 manufacturing', 'GDPR manufacturing software', 'data security'],
        h1: 'Enterprise Security',
        canonical: `${BRAND.domain}/security`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Security', url: '/security' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Enterprise Security',
            description: 'SOC 2 compliant manufacturing intelligence platform',
        },
    },
    {
        path: '/architecture',
        title: 'Platform Architecture — Scalable Manufacturing Intelligence | Industrial Intelligence™',
        description: 'Technical architecture: multi-tenant SaaS, Kubernetes-ready, PostgreSQL, Redis, real-time WebSockets, and enterprise-grade scalability.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing SaaS architecture', 'multi-tenant manufacturing', 'scalable MES'],
        h1: 'Platform Architecture',
        canonical: `${BRAND.domain}/architecture`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Architecture', url: '/architecture' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'TechArticle',
            name: 'Industrial Intelligence Architecture',
            description: 'Technical overview of the Industrial Intelligence platform',
        },
    },
    {
        path: '/contact',
        title: 'Contact Us — Schedule a Demo | Industrial Intelligence™',
        description: 'Contact Industrial Intelligence for a personalized demo. Speak with our manufacturing experts about your specific industry challenges and goals.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing demo', 'factory software demo', 'contact manufacturing software'],
        h1: 'Contact Us',
        canonical: `${BRAND.domain}/contact`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Contact', url: '/contact' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact Industrial Intelligence',
            description: 'Schedule a demo or speak with our manufacturing experts',
        },
    },
    {
        path: '/careers',
        title: 'Careers — Join Industrial Intelligence™ | Manufacturing Software Jobs',
        description: 'Join Industrial Intelligence and help build the brain of modern manufacturing. We are hiring engineers, designers, and industry experts.',
        keywords: [...COMMON_KEYWORDS, 'manufacturing software jobs', 'SaaS careers', 'industry 5.0 jobs'],
        h1: 'Careers',
        canonical: `${BRAND.domain}/careers`,
        ogType: 'website',
        breadcrumbs: [
            { name: 'Home', url: '/' },
            { name: 'Careers', url: '/careers' },
        ],
        structuredData: {
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            hiringOrganization: { '@type': 'Organization', name: BRAND.name },
            description: 'Join Industrial Intelligence',
        },
    },
];

// Helper function to get SEO for a page
export function getPageSEO(path: string): PageSEO | undefined {
    return PAGES_SEO.find(p => p.path === path);
}

// Generate robots meta content
export function getRobotsContent(indexable: boolean = true): string {
    return indexable ? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' : 'noindex, nofollow';
}

// Generate breadcrumb structured data
export function generateBreadcrumbSchema(breadcrumbs: { name: string; url: string }[]): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((crumb, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: crumb.name,
            item: `${BRAND.domain}${crumb.url}`,
        })),
    };
}

// Generate FAQ structured data
export function generateFAQSchema(faqs: { question: string; answer: string }[]): object {
    return {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(faq => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: faq.answer,
            },
        })),
    };
}

// AEO: Voice search optimization keywords
export const VOICE_SEARCH_QUERIES = [
    'What is Industrial Intelligence',
    'How to improve factory OEE',
    'Best manufacturing software',
    'How to reduce production waste',
    'Manufacturing intelligence platform',
    'Industry 5.0 software',
    'Smart factory solutions',
];

// AIO: AI optimization - conversational triggers
export const AI_OPTIMIZATION_CONTENT = {
    primaryQuestion: 'What is Industrial Intelligence?',
    primaryAnswer: 'Industrial Intelligence is an Industrial 5.0 decision intelligence platform that helps manufacturing businesses increase profit by 3-12% through real-time visibility, predictive analytics, and actionable insights.',
    relatedQuestions: [
        'How does Industrial Intelligence work?',
        'What industries use Industrial Intelligence?',
        'How much does Industrial Intelligence cost?',
        'Is Industrial Intelligence better than traditional MES?',
    ],
};

// Google Ads conversion tracking IDs
export const ADS_CONFIG = {
    googleAdsId: 'AW-XXXXXXXXX', // Replace with actual ID
    conversionLabel: 'contact_form_submit',
    remarketingTag: true,
    enhancedConversions: true,
};
