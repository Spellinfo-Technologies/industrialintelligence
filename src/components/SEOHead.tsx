import React from 'react';
import { Helmet } from 'react-helmet-async';
import { getPageSEO, generateBreadcrumbSchema, generateFAQSchema, getRobotsContent, BRAND } from '@/lib/seo.config';

interface SEOHeadProps {
    path: string;
    customTitle?: string;
    customDescription?: string;
    noIndex?: boolean;
    article?: {
        publishedTime?: string;
        modifiedTime?: string;
        author?: string;
    };
}

/**
 * SEOHead Component
 * Drop-in replacement for manual Helmet configuration
 * Provides full SEO, AEO, AIO optimization with structured data
 */
const SEOHead: React.FC<SEOHeadProps> = ({
    path,
    customTitle,
    customDescription,
    noIndex = false,
    article,
}) => {
    const seo = getPageSEO(path);

    if (!seo) {
        // Fallback for pages not in config
        return (
            <Helmet>
                <title>{customTitle || `${BRAND.trademark}`}</title>
                <meta name="description" content={customDescription || BRAND.tagline} />
                <meta name="robots" content={getRobotsContent(!noIndex)} />
            </Helmet>
        );
    }

    const title = customTitle || seo.title;
    const description = customDescription || seo.description;
    const breadcrumbSchema = generateBreadcrumbSchema(seo.breadcrumbs);

    return (
        <Helmet>
            {/* Primary Meta Tags */}
            <title>{title}</title>
            <meta name="title" content={title} />
            <meta name="description" content={description} />
            <meta name="keywords" content={seo.keywords.join(', ')} />
            <link rel="canonical" href={seo.canonical} />
            <meta name="robots" content={getRobotsContent(!noIndex)} />

            {/* Language & Region */}
            <html lang="en" />
            <meta httpEquiv="content-language" content="en" />

            {/* Mobile Optimization */}
            <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5" />
            <meta name="format-detection" content="telephone=no" />

            {/* Open Graph / Facebook */}
            <meta property="og:type" content={seo.ogType} />
            <meta property="og:url" content={seo.canonical} />
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={`${BRAND.domain}${BRAND.ogImage}`} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={`${BRAND.name} - ${seo.h1}`} />
            <meta property="og:site_name" content={BRAND.name} />
            <meta property="og:locale" content="en_US" />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:site" content={BRAND.twitterHandle} />
            <meta name="twitter:creator" content={BRAND.twitterHandle} />
            <meta name="twitter:url" content={seo.canonical} />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={`${BRAND.domain}${BRAND.ogImage}`} />

            {/* Article-specific (for blog/resources) */}
            {article && (
                <>
                    <meta property="article:published_time" content={article.publishedTime} />
                    <meta property="article:modified_time" content={article.modifiedTime} />
                    <meta property="article:author" content={article.author} />
                </>
            )}

            {/* Structured Data - Organization */}
            <script type="application/ld+json">
                {JSON.stringify({
                    '@context': 'https://schema.org',
                    '@type': 'Organization',
                    name: BRAND.name,
                    url: BRAND.domain,
                    logo: `${BRAND.domain}${BRAND.logo}`,
                    sameAs: [
                        'https://linkedin.com/company/industrialintelligence',
                        'https://twitter.com/IndustryIntel',
                    ],
                })}
            </script>

            {/* Structured Data - WebSite (for sitelinks search box) */}
            <script type="application/ld+json">
                {JSON.stringify({
                    '@context': 'https://schema.org',
                    '@type': 'WebSite',
                    name: BRAND.name,
                    url: BRAND.domain,
                    potentialAction: {
                        '@type': 'SearchAction',
                        target: {
                            '@type': 'EntryPoint',
                            urlTemplate: `${BRAND.domain}/search?q={search_term_string}`,
                        },
                        'query-input': 'required name=search_term_string',
                    },
                })}
            </script>

            {/* Structured Data - Breadcrumbs */}
            <script type="application/ld+json">
                {JSON.stringify(breadcrumbSchema)}
            </script>

            {/* Structured Data - Page-specific */}
            <script type="application/ld+json">
                {JSON.stringify(seo.structuredData)}
            </script>

            {/* Structured Data - FAQ (if available) */}
            {seo.faqSchema && seo.faqSchema.length > 0 && (
                <script type="application/ld+json">
                    {JSON.stringify(generateFAQSchema(seo.faqSchema))}
                </script>
            )}

            {/* Preconnect for performance */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="dns-prefetch" href="https://www.googletagmanager.com" />

            {/* Theme Color */}
            <meta name="theme-color" content="#0a0a0a" />
            <meta name="msapplication-TileColor" content="#0a0a0a" />

            {/* Apple Meta */}
            <meta name="apple-mobile-web-app-capable" content="yes" />
            <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
            <meta name="apple-mobile-web-app-title" content={BRAND.name} />

            {/* Google Verification (replace with actual) */}
            <meta name="google-site-verification" content="YOUR_VERIFICATION_CODE" />

            {/* Bing Verification (replace with actual) */}
            <meta name="msvalidate.01" content="YOUR_BING_VERIFICATION" />
        </Helmet>
    );
};

export default SEOHead;
