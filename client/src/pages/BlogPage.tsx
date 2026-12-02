import PageHero from '../components/layout/PageHero';
import blogHero from '../assets/brand/innovation-lab.avif';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Tag, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import SEO from '../components/common/SEO';
import { API_BASE_URL } from '../config';

interface BlogPost {
    id: string;
    title: string;
    slug?: string;
    content: string;
    excerpt: string;
    author: string;
    category: string;
    image: string;
    readTime: string;
    isPublished: boolean;
    createdAt: string;
}

// Helper function to get full image URL
const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return blogHero;

    // If it's already an absolute URL (http, https, or data), return as-is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://') || imagePath.startsWith('data:')) {
        return imagePath;
    }

    // If it's a relative path, prepend API_BASE_URL
    // For local development, API_BASE_URL might be empty, so use the server URL
    const baseUrl = API_BASE_URL || '';
    return `${baseUrl}${imagePath}`;
};

export default function BlogPage() {
    const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const POSTS_PER_PAGE = 9;

    useEffect(() => {
        const fetchBlogs = async () => {
            try {
                setIsLoading(true);
                const res = await fetch(`${API_BASE_URL}/api/blogs`);
                const json = await res.json();

                let data: BlogPost[] = [];
                if (json.data && Array.isArray(json.data)) {
                    data = json.data;
                } else if (Array.isArray(json)) {
                    data = json;
                }

                // Filter for published posts only
                setBlogPosts(data.filter(post => post.isPublished));
            } catch (error) {
                console.error('Error fetching blogs:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchBlogs();
    }, []);

    // Pagination logic
    const totalPages = Math.ceil(blogPosts.length / POSTS_PER_PAGE);
    const paginatedPosts = blogPosts.slice(
        (currentPage - 1) * POSTS_PER_PAGE,
        currentPage * POSTS_PER_PAGE
    );

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
        document.getElementById('articles')?.scrollIntoView({ block: 'start' });
    };

    return (
        <div className="min-h-screen bg-white text-charcoal">
            <SEO
                title="Blog & Insights"
                description="Read the latest insights on AI, Machine Learning, and Enterprise Technology from ASSETMAGNETS."
            />
            <PageHero
              label="Insights"
              title="Ideas from the people building with AI."
              description="Read engineering tutorials, analysis, and perspectives from the AssetMagnets engineering and advisory teams."
              scene="editorial"
              actions={
                <>
                  <a href="#articles" className="btn-primary">Browse articles <ArrowRight size={17} /></a>
                </>
              }
            />

            {/* Blog Grid */}
            <section data-reveal id="articles" className="site-section" data-surface="paper">
                <div className="site-wrap">
                    <div className="site-intro"><h2>Latest insights</h2></div>
                    {isLoading ? (
                        <div className="text-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-2 border-brand border-t-transparent mx-auto"></div>
                            <p className="mt-4 text-slateText text-sm font-medium">Loading articles...</p>
                        </div>
                    ) : blogPosts.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-2xl border border-warm-border p-12 max-w-xl mx-auto">
                            <div className="w-12 h-12 rounded-full bg-brand-50 text-brand flex items-center justify-center mx-auto mb-4">
                                <Tag className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-heading font-bold text-charcoal mb-2">No Articles Published Yet</h3>
                            <p className="text-slateText text-sm">Check back shortly for new deep-dives into modern AI and development best practices.</p>
                        </div>
                    ) : (
                        <div className="site-article-grid">
                            {paginatedPosts.map((post, index) => (
                                <article
                                    key={post.id}
                                    className={`site-card site-article group overflow-hidden bg-white border ${currentPage === 1 && index === 0 ? 'site-article--lead' : ''}`}
                                >
                                    <div className="site-article__media">
                                        <img src={getImageUrl(post.image)} alt="" loading="lazy" decoding="async"
                                            onError={event => {
                                                if (event.currentTarget.getAttribute('src') !== blogHero) event.currentTarget.src = blogHero;
                                            }} />
                                    </div>
                                    <div className="site-article__copy p-6 flex flex-col flex-1">
                                        <p className="text-sm font-semibold text-brand-700 mb-3">{post.category}</p>
                                        <div className="flex items-center justify-between text-xs text-slateText mb-3">
                                            <div className="flex items-center">
                                                <Calendar className="w-3.5 h-3.5 mr-1.5 text-brand" />
                                                {new Date(post.createdAt).toLocaleDateString(undefined, {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric'
                                                })}
                                            </div>
                                            <span className="flex items-center">
                                                <Clock className="w-3.5 h-3.5 mr-1 text-slateText" />
                                                {post.readTime || '5 min read'}
                                            </span>
                                        </div>

                                        <h3 className="text-lg font-heading font-bold text-charcoal mb-2.5 group-hover:text-brand transition-colors line-clamp-2 leading-snug">
                                            {post.title}
                                        </h3>

                                        <p className="text-slateText text-sm mb-6 line-clamp-3 leading-relaxed flex-1">
                                            {post.excerpt}
                                        </p>

                                        <div className="flex items-center justify-between pt-4 border-t border-warm-border mt-auto">
                                            <div className="flex items-center">
                                                <div className="w-8 h-8 rounded-full bg-brand-50 border border-brand-200/50 flex items-center justify-center text-brand text-xs font-bold">
                                                    {post.author ? post.author.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                                                </div>
                                                <span className="ml-2.5 text-xs font-medium text-charcoal">
                                                    {post.author}
                                                </span>
                                            </div>

                                            <Link
                                                to={`/blog/${post.slug || post.id}`}
                                                className="text-xs font-bold text-brand hover:text-brand-600 transition-colors flex items-center group/btn"
                                            >
                                                Read Article <ArrowRight className="w-3.5 h-3.5 ml-1 transform group-hover/btn:translate-x-1 transition-transform" />
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="mt-16 flex items-center justify-center gap-2">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-2.5 rounded-xl border border-warm-border bg-white text-charcoal hover:bg-brand-50 hover:text-brand hover:border-brand-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                aria-label="Previous page"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`w-10 h-10 rounded-xl font-heading font-bold text-xs transition-all ${
                                        currentPage === page
                                            ? 'bg-brand text-white shadow-sm'
                                            : 'border border-warm-border bg-white text-charcoal hover:bg-brand-50 hover:text-brand hover:border-brand-200'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-2.5 rounded-xl border border-warm-border bg-white text-charcoal hover:bg-brand-50 hover:text-brand hover:border-brand-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                                aria-label="Next page"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
