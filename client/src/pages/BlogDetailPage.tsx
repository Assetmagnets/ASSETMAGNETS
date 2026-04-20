import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, User, Clock, Loader } from 'lucide-react';
import SEO from '../components/common/SEO';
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
    if (!imagePath) return 'https://via.placeholder.com/800x400?text=No+Image';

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
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <Loader className="w-10 h-10 animate-spin text-orange-600" />
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-center p-4">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
                    {error || 'Blog post not found'}
                </h2>
                <Link
                    to="/blog"
                    className="flex items-center text-orange-600 hover:text-orange-700 font-medium transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Blog
                </Link>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen flex flex-col">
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
            <div className="flex-grow container mx-auto px-4 py-8 max-w-4xl">
                <Link
                    to="/blog"
                    className="inline-flex items-center text-gray-500 hover:text-orange-600 dark:text-gray-400 dark:hover:text-orange-500 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back to Blog
                </Link>

                <article className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-700/50">
                    <div className="bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                        <img
                            src={getImageUrl(blog.image)}
                            alt={blog.title}
                            className="w-full max-h-[500px] object-contain"
                        />
                    </div>

                    <div className="p-6 md:p-10">
                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6 font-medium">
                            <span className="bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 px-3 py-1 rounded-full text-xs uppercase tracking-wide">
                                {blog.category}
                            </span>
                            <div className="flex items-center">
                                <Calendar className="w-4 h-4 mr-2 text-orange-500" />
                                {new Date(blog.createdAt).toLocaleDateString()}
                            </div>
                            <div className="flex items-center">
                                <Clock className="w-4 h-4 mr-2 text-orange-500" />
                                {blog.readTime}
                            </div>
                            <div className="flex items-center">
                                <User className="w-4 h-4 mr-2 text-orange-500" />
                                {blog.author}
                            </div>
                        </div>

                        <h1 className="text-3xl md:text-5xl font-bold text-gray-900 dark:text-white mb-8 leading-tight">
                            {blog.title}
                        </h1>

                        <div className="prose prose-lg dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                            {blog.content}
                        </div>
                    </div>
                </article>

                <div className="mt-8 text-center">
                    <Link
                        to="/blog"
                        className="inline-flex items-center justify-center px-8 py-3 bg-orange-600 text-white rounded-full font-semibold hover:bg-orange-700 transition-all transform hover:scale-[1.02] shadow-lg hover:shadow-orange-500/25"
                    >
                        Read More Articles
                    </Link>
                </div>
            </div>
        </div>
    );
}
