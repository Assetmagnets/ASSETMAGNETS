import { Helmet } from 'react-helmet-async';

interface SEOProps {
    title: string;
    description?: string;
    canonical?: string;
    type?: 'website' | 'article' | 'profile' | 'book';
    image?: string;
    jsonLd?: Record<string, any>;
    keywords?: string;
}

const SEO = ({
    title,
    description = "ASSETMAGNETS - Expert Web Development, Courses & Tech Services",
    canonical,
    type = 'website',
    image = "/og-image.jpg", // Make sure to add a default OG image in public folder
    jsonLd,
    keywords
}: SEOProps) => {
    const siteUrl = window.location.origin;
    const canonicalUrl = canonical || window.location.href;
    const fullImageUrl = image.startsWith('http') ? image : `${siteUrl}${image}`;

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{title} | ASSETMAGNETS</title>
            <meta name="description" content={description} />
            {keywords && <meta name="keywords" content={keywords} />}
            <link rel="canonical" href={canonicalUrl} />

            {/* OpenGraph */}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:type" content={type} />
            <meta property="og:url" content={canonicalUrl} />
            <meta property="og:image" content={fullImageUrl} />
            <meta property="og:site_name" content="ASSETMAGNETS" />

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImageUrl} />

            {/* Structured Data */}
            {jsonLd && (
                <script type="application/ld+json">
                    {JSON.stringify(jsonLd)}
                </script>
            )}
        </Helmet>
    );
};

export default SEO;
