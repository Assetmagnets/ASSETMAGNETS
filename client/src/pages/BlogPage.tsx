import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User, ArrowRight, Tag, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, Button } from '../components/ui';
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
    if (!imagePath) return 'https://via.placeholder.com/800x400?text=No+Image';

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
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <SEO
                title="Blog"
                description="Read the latest insights on AI, Machine Learning, and Technology from ASSETMAGNETS."
            />
            {/* Hero Section */}
            <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 py-24">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
                    {/* Animated floating elements */}
                    <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
                    <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
                    <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
                    <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center">
                    <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-100 text-orange-800 text-sm font-medium mb-8 shadow-sm">
                        <span className="flex h-2 w-2 rounded-full bg-orange-600 mr-2"></span>
                        Latest Insights & News
                    </div>

                    <div className="flex justify-center w-full mb-8">
                        <div className="w-24 h-24 bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl flex items-center justify-center shadow-2xl animate-glow">
                            <span className="text-white font-bold text-4xl">AM</span>
                        </div>
                    </div>

                    <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                        Explore the Frontiers of <br />
                        <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">
                            Artificial Intelligence
                        </span>
                    </h1>

                    <p className="text-xl text-gray-600 max-w-4xl mx-auto mb-12">
                        Stay updated with the latest trends, research, and breakthroughs in AI.
                        Expert analysis, tutorials, and thought leadership from the AssetMagnets team.
                    </p>
                </div>
            </section>

            {/* Blog Grid */}
            <section className="py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {isLoading ? (
                        <div className="text-center py-20">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
                            <p className="mt-4 text-gray-500">Loading articles...</p>
                        </div>
                    ) : blogPosts.length === 0 ? (
                        <div className="text-center py-20">
                            <p className="text-xl text-gray-500">No blog posts found.</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {paginatedPosts.map((post, index) => (
                                <div key={post.id} className="group animate-fade-in-up" style={{ animationDelay: `${index * 80}ms` }}>
                                    <Card className="h-full bg-white dark:bg-gray-700 shadow-lg hover:shadow-2xl transform hover:scale-[1.02] transition-all duration-500 border-0 flex flex-col relative overflow-hidden">

                                        {/* Subtle Gradient Overlay on Hover (like CoursesPage) */}
                                        <div className={`absolute inset-0 bg-gradient-to-br from-orange-600 to-orange-400 opacity-0 group-hover:opacity-5 transition-opacity duration-500`}></div>

                                        {/* Image */}
                                        <div className="relative h-52 overflow-hidden rounded-t-xl bg-gray-100 dark:bg-gray-800">
                                            <img
                                                src={getImageUrl(post.image)}
                                                alt={post.title}
                                                className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-500"
                                            />
                                            <div className="absolute top-4 left-4">
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-orange-800 shadow-md backdrop-blur-sm">
                                                    <Tag className="w-3 h-3 mr-1" />
                                                    {post.category}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="p-6 flex flex-col h-full relative z-10">
                                            <div className="flex items-center justify-between text-xs font-medium text-gray-500 dark:text-gray-400 mb-4">
                                                <div className="flex items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
                                                    <Calendar className="w-3 h-3 mr-2 text-orange-500" />
                                                    {new Date(post.createdAt).toLocaleDateString()}
                                                </div>
                                                <span className="flex items-center">
                                                    <Clock className="w-3 h-3 mr-1 text-orange-500" />
                                                    {post.readTime}
                                                </span>
                                            </div>

                                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-orange-600 transition-colors line-clamp-2">
                                                {post.title}
                                            </h3>

                                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-6 line-clamp-3 flex-grow leading-relaxed">
                                                {post.excerpt}
                                            </p>

                                            <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-600 mt-auto">
                                                <div className="flex items-center">
                                                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center text-orange-600 shadow-sm">
                                                        <User className="w-4 h-4" />
                                                    </div>
                                                    <span className="ml-3 text-sm font-bold text-gray-700 dark:text-gray-200">
                                                        {post.author}
                                                    </span>
                                                </div>

                                                <Link to={`/blog/${post.slug || post.id}`} className="text-sm font-bold text-orange-600 hover:text-orange-800 transition-colors flex items-center group/btn">
                                                    Read More <ArrowRight className="w-4 h-4 ml-1 transform group-hover/btn:translate-x-1 transition-transform" />
                                                </Link>
                                            </div>
                                        </div>
                                    </Card>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Pagination Controls */}
                    {totalPages > 1 && (
                        <div className="mt-16 flex items-center justify-center gap-2">
                            <button
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <button
                                    key={page}
                                    onClick={() => handlePageChange(page)}
                                    className={`w-11 h-11 rounded-xl font-bold text-sm transition-all ${
                                        currentPage === page
                                            ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30'
                                            : 'border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200'
                                    }`}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-500 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight className="w-5 h-5" />
                            </button>

                            <span className="ml-4 text-sm text-gray-400 font-medium">
                                Page {currentPage} of {totalPages}
                            </span>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
