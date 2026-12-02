import articleArtwork from '../assets/brand/team-analytics.avif';
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Clock, Loader } from 'lucide-react';
import SEO from '../components/common/SEO';
import PageHero from '../components/layout/PageHero';
import { API_BASE_URL } from '../config';

interface BlogPost {
    id: string;
    title: string;
    content: string;
    excerpt: string;
    author: string;
    category: string;
    image: string;
    readTime: string;
    createdAt: string;
}

// Helper function to get full image URL
const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return articleArtwork;

    // If it's already an absolute URL, return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
        return imagePath;
    }

    // If it's a relative path, prepend API_BASE_URL
    const baseUrl = API_BASE_URL || '';
    return `${baseUrl}${imagePath}`;
};

export default function BlogDetailPage() {
    const { slug } = useParams<{ slug: string }>();
    const [blog, setBlog] = useState<BlogPost | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchBlog = async () => {
            try {
                // Determine if we have a slug or ID (from legacy links)
                // The router param is named 'slug' but might receive an ID if someone visits /blog/UUID directly
                const identifier = slug;

                const res = await fetch(`${API_BASE_URL}/api/blogs/${identifier}`);
                const json = await res.json();
                if (res.ok && json.data) {
                    setBlog(json.data);
                } else {
                    setError('Blog post not found.');
                }
            } catch (err) {
                console.error(err);
                setError('Failed to load blog post.');
            } finally {
                setLoading(false);
            }
        };

        if (slug) fetchBlog();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-warm-bg">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-brand border-t-transparent"></div>
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-warm-bg text-center p-4">
                <h1 className="text-2xl font-heading font-bold text-charcoal mb-4">
                    {error || 'Blog post not found'}
                </h1>
                <Link
                    to="/blog"
                    className="inline-flex items-center text-brand hover:text-brand-600 font-semibold text-sm transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Blog
                </Link>
            </div>
        );
    }

    return (
        <div className="reading-page min-h-screen flex flex-col text-charcoal">
            <SEO
                title={blog.title}
                description={blog.excerpt}
                image={getImageUrl(blog.image)}
                type="article"
                jsonLd={[
                    {
                        "@context": "https://schema.org",
                        "@type": "BlogPosting",
                        "headline": blog.title,
                        "image": getImageUrl(blog.image),
                        "author": {
                            "@type": "Person",
                            "name": blog.author
                        },
                        "publisher": {
                            "@type": "Organization",
                            "name": "ASSETMAGNETS",
                            "logo": {
                                "@type": "ImageObject",
                                "url": "https://assetmagnets.com/logo.png"
                            }
                        },
                        "datePublished": blog.createdAt,
                        "description": blog.excerpt,
                        "articleBody": blog.content
                    }
                ]}
            />
            <PageHero
                label={blog.category || 'Insights'}
                title={blog.title}
                description={blog.excerpt}
                scene="editorial"
                size="compact"
                actions={<Link to="/blog" className="btn-outline"><ArrowLeft size={17} /> All insights</Link>}
            />
            <div className="flex-grow container mx-auto px-4 sm:px-6 py-12 max-w-4xl">
                <article className="site-card bg-white overflow-hidden border">
                    <header className="p-6 sm:p-10 md:px-12">
                        <div className="flex flex-wrap items-center gap-4 text-xs text-slateText mb-6 font-medium">
                            <span className="bg-brand-50 text-brand-700 font-semibold px-3 py-1 rounded-full uppercase tracking-wider text-[11px] border border-brand-200/60">
                                {blog.category}
                            </span>
                            <div className="flex items-center">
                                <Calendar className="w-3.5 h-3.5 mr-1.5 text-brand" />
                                {new Date(blog.createdAt).toLocaleDateString(undefined, {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </div>
                            <div className="flex items-center">
                                <Clock className="w-3.5 h-3.5 mr-1.5 text-slateText" />
                                {blog.readTime || '5 min read'}
                            </div>
                            <div className="flex items-center">
                                <User className="w-3.5 h-3.5 mr-1.5 text-brand" />
                                {blog.author}
                            </div>
                        </div>

                    </header>
                    {blog.image && (
                        <img
                            src={getImageUrl(blog.image)}
                            alt={blog.title}
                            className="site-article-cover"
                            loading="lazy"
                            onError={event => { event.currentTarget.hidden = true; }}
                        />
                    )}
                    <div className="p-6 sm:p-10 md:p-12">
                        <div className="max-w-[68ch] mx-auto break-words text-charcoal leading-relaxed whitespace-pre-line text-base sm:text-lg">
                            {blog.content}
                        </div>
                    </div>
                </article>

                <div className="mt-12 text-center">
                    <Link
                        to="/blog"
                        className="btn-outline px-8 py-3 rounded-full text-xs font-bold tracking-wider uppercase inline-flex items-center"
                    >
                        Explore More Insights
                    </Link>
                </div>
            </div>
        </div>
    );
}
