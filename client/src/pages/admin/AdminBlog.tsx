import React, { useState, useEffect } from 'react';
import { 
    Plus, 
    Search, 
    Edit2, 
    Trash2, 
    X, 
    Upload, 
    CheckCircle, 
    AlertCircle, 
    Calendar, 
    User, 
    Clock, 
    Filter,
    ArrowUpRight,
    MoreVertical,
    Eye
} from 'lucide-react';
import { Card, Button } from '../../components/ui';
import { API_BASE_URL } from '../../config';

interface BlogPost {
    id: string;
    title: string;
    content: string;
    excerpt: string;
    author: string;
    category: string;
    image: string;
    readTime: string;
    isPublished: boolean;
    createdAt: string;
}

export default function AdminBlog() {
    const [blogs, setBlogs] = useState<BlogPost[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeCategory, setActiveCategory] = useState('All');
    const [status, setStatus] = useState({ loading: false, msg: '', type: '' });

    // Form State
    const initialFormState = {
        id: '',
        title: '',
        content: '',
        excerpt: '',
        author: '',
        category: '',
        image: '',
        readTime: '',
        isPublished: true
    };
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [formData, setFormData] = useState(initialFormState);

    // Fetch Blogs
    const fetchBlogs = async () => {
        try {
            setIsLoading(true);
            const res = await fetch(`${API_BASE_URL}/api/blogs`);
            const json = await res.json();
            if (json.data && Array.isArray(json.data)) {
                setBlogs(json.data);
            } else if (Array.isArray(json)) {
                setBlogs(json);
            }
        } catch (error) {
            console.error('Error fetching blogs:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        if (name === 'image' && (e.target as HTMLInputElement).files) {
            const file = (e.target as HTMLInputElement).files?.[0];
            if (file) setImageFile(file);
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleEdit = (blog: BlogPost) => {
        setFormData({
            id: blog.id,
            title: blog.title,
            content: blog.content,
            excerpt: blog.excerpt,
            author: blog.author,
            category: blog.category,
            image: blog.image || '',
            readTime: blog.readTime,
            isPublished: blog.isPublished
        });
        setIsEditing(true);
        setShowModal(true);
        setStatus({ loading: false, msg: '', type: '' });
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this post?')) return;

        try {
            const token = localStorage.getItem('auth_token');
            const res = await fetch(`${API_BASE_URL}/api/blogs/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.ok) {
                setBlogs(prev => prev.filter(b => b.id !== id));
            } else {
                alert('Failed to delete blog post');
            }
        } catch (error) {
            console.error('Delete error:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus({ loading: true, msg: '', type: '' });

        try {
            const token = localStorage.getItem('auth_token');
            const url = isEditing
                ? `${API_BASE_URL}/api/blogs/${formData.id}`
                : `${API_BASE_URL}/api/blogs`;

            const method = isEditing ? 'PUT' : 'POST';

            const data = new FormData();
            data.append('title', formData.title);
            data.append('content', formData.content);
            data.append('excerpt', formData.excerpt);
            data.append('author', formData.author);
            data.append('category', formData.category);
            data.append('readTime', formData.readTime);
            data.append('isPublished', String(formData.isPublished));
            if (imageFile) {
                data.append('image', imageFile);
            } else {
                data.append('image', formData.image);
            }

            const res = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: data
            });

            const contentType = res.headers.get("content-type");
            let responseData;
            if (contentType && contentType.indexOf("application/json") !== -1) {
                responseData = await res.json();
            } else {
                const text = await res.text();
                throw new Error(`Server returned ${res.status}: ${res.statusText}`);
            }

            if (!res.ok) throw new Error(responseData.error || responseData.message || 'Operation failed');

            setStatus({ loading: false, msg: isEditing ? 'Post updated!' : 'Post created!', type: 'success' });

            setTimeout(() => {
                setShowModal(false);
                fetchBlogs();
                setFormData(initialFormState);
                setImageFile(null);
            }, 1000);

        } catch (error: any) {
            console.error("Submit error:", error);
            setStatus({ loading: false, msg: error.message || 'An unexpected error occurred', type: 'error' });
        }
    };

    const categories = ['All', ...Array.from(new Set(blogs.map(b => b.category)))];

    const filteredBlogs = blogs.filter(blog => {
        const matchesSearch = blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            blog.category.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === 'All' || blog.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            {/* Header Section */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -mr-32 -mt-32"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-32 -mb-32"></div>
                
                <div className="relative flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                        <h1 className="text-3xl font-extrabold tracking-tight">Blog Management</h1>
                        <p className="text-gray-400 mt-2 text-lg">Create and curate engaging content for your audience</p>
                        <div className="flex items-center gap-4 mt-6">
                            <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/10 text-sm">
                                <span className="text-gray-400">Total Posts:</span> <span className="font-bold ml-1">{blogs.length}</span>
                            </div>
                            <div className="px-4 py-2 bg-green-500/10 backdrop-blur-md rounded-xl border border-green-500/20 text-sm">
                                <span className="text-green-400">Published:</span> <span className="font-bold ml-1 text-green-400">{blogs.filter(b => b.isPublished).length}</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            setFormData(initialFormState);
                            setIsEditing(false);
                            setStatus({ loading: false, msg: '', type: '' });
                            setShowModal(true);
                        }}
                        className="group flex items-center px-6 py-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl transition-all shadow-lg hover:shadow-orange-600/30 font-bold"
                    >
                        <Plus className="w-5 h-5 mr-3 group-hover:rotate-90 transition-transform duration-300" />
                        Create New Post
                    </button>
                </div>
            </div>

            {/* Filter & Search Section */}
            <div className="flex flex-col lg:flex-row gap-4 items-center">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by title or keyword..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-800 border-0 rounded-2xl shadow-sm focus:ring-2 focus:ring-orange-500 dark:text-white transition-all ring-1 ring-gray-200 dark:ring-gray-700"
                    />
                </div>
                <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                    <div className="flex items-center gap-2 p-1 bg-white dark:bg-gray-800 rounded-2xl shadow-sm ring-1 ring-gray-200 dark:ring-gray-700">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                                    activeCategory === cat 
                                    ? 'bg-orange-600 text-white shadow-md' 
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Section */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-sm animate-pulse h-96"></div>
                    ))}
                </div>
            ) : filteredBlogs.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-dashed border-gray-300 dark:border-gray-700">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-6">
                        <Search className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">No posts found</h3>
                    <p className="text-gray-500 mt-2">Try adjusting your filters or search term</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredBlogs.map((blog) => (
                        <Card key={blog.id} className="group flex flex-col h-full bg-white dark:bg-gray-800 border-0 shadow-sm hover:shadow-xl rounded-3xl overflow-hidden transition-all duration-300 transform hover:-translate-y-1">
                            {/* Image Header */}
                            <div className="relative h-56 overflow-hidden bg-gray-100 dark:bg-gray-700">
                                {blog.image ? (
                                    <img 
                                        src={blog.image} 
                                        alt={blog.title} 
                                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-700" 
                                    />
                                ) : (
                                    <div className="w-full h-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                                        <Upload className="w-12 h-12 text-gray-400" />
                                    </div>
                                )}
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 bg-white/90 backdrop-blur-md text-gray-900 text-xs font-bold rounded-lg shadow-sm">
                                        {blog.category}
                                    </span>
                                </div>
                                <div className="absolute top-4 right-4 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                                    {blog.isPublished ? (
                                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white text-[10px] uppercase font-black rounded-full shadow-lg">
                                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div> Published
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white text-[10px] uppercase font-black rounded-full shadow-lg">
                                            Draft
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Card Body */}
                            <div className="p-6 flex flex-col flex-1">
                                <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                                    <div className="flex items-center gap-1">
                                        <Calendar className="w-3 h-3" />
                                        {new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <Clock className="w-3 h-3" />
                                        {blog.readTime}
                                    </div>
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 line-clamp-2 leading-tight group-hover:text-orange-600 transition-colors">
                                    {blog.title}
                                </h3>
                                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-2 mb-6 flex-1">
                                    {blog.excerpt}
                                </p>
                                
                                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold text-xs">
                                            {blog.author.charAt(0)}
                                        </div>
                                        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">{blog.author}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => handleEdit(blog)}
                                            className="p-2.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl transition-colors shadow-sm bg-gray-50 dark:bg-gray-700/50"
                                            title="Edit"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(blog.id)}
                                            className="p-2.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors shadow-sm bg-gray-50 dark:bg-gray-700/50"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
            

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
                    <div className="bg-white dark:bg-gray-800 rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/50">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                                    {isEditing ? 'Edit Blog Post' : 'Create New Post'}
                                </h2>
                                <p className="text-gray-500 text-sm mt-1">Fill in the details to publish your content</p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto overflow-x-hidden flex-1 custom-scrollbar">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-6 md:col-span-2">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Title</label>
                                        <input
                                            type="text"
                                            name="title"
                                            required
                                            value={formData.title}
                                            onChange={handleChange}
                                            placeholder="Write a catchy title..."
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all text-lg font-semibold"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Excerpt</label>
                                        <textarea
                                            name="excerpt"
                                            required
                                            rows={2}
                                            value={formData.excerpt}
                                            onChange={handleChange}
                                            placeholder="A brief summary for the card view..."
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all resize-none"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Category</label>
                                        <input
                                            type="text"
                                            name="category"
                                            required
                                            value={formData.category}
                                            onChange={handleChange}
                                            placeholder="Tech, AI, News..."
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Read Time</label>
                                        <input
                                            type="text"
                                            name="readTime"
                                            required
                                            placeholder="e.g. 5 min read"
                                            value={formData.readTime}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Author Name</label>
                                        <input
                                            type="text"
                                            name="author"
                                            required
                                            value={formData.author}
                                            onChange={handleChange}
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wider">Post Status</label>
                                        <select
                                            name="isPublished"
                                            value={String(formData.isPublished)}
                                            onChange={(e) => setFormData(prev => ({ ...prev, isPublished: e.target.value === 'true' }))}
                                            className="w-full px-5 py-4 border-gray-200 dark:border-gray-700 rounded-2xl dark:bg-gray-900 dark:text-white focus:ring-2 focus:ring-orange-500 border focus:border-transparent outline-none transition-all appearance-none cursor-pointer"
                                        >
                                            <option value="true">Published (Live)</option>
                                            <option value="false">Draft (Hidden)</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wider">Featured Image</label>
                                    <div className="relative group">
                                        <div 
                                            className={`border-2 border-dashed rounded-[2rem] p-10 text-center transition-all ${
                                                imageFile || formData.image 
                                                ? 'border-orange-500 bg-orange-500/5' 
                                                : 'border-gray-300 dark:border-gray-700 hover:border-orange-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                                            }`}
                                        >
                                            <input
                                                type="file"
                                                name="image"
                                                accept="image/*"
                                                onChange={handleChange}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                            />
                                            <div className="flex flex-col items-center justify-center pointer-events-none">
                                                {imageFile || formData.image ? (
                                                    <div className="relative">
                                                        <div className="bg-orange-600 rounded-full p-4 mb-4 shadow-xl">
                                                            <CheckCircle className="w-8 h-8 text-white" />
                                                        </div>
                                                        <span className="text-orange-600 font-bold block">
                                                            {imageFile ? imageFile.name : "Image already uploaded"}
                                                        </span>
                                                        <span className="text-xs text-orange-400 mt-1 block">Click to change image</span>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="bg-gray-100 dark:bg-gray-700 rounded-full p-6 mb-4 group-hover:scale-110 transition-transform">
                                                            <Upload className="w-10 h-10 text-gray-400" />
                                                        </div>
                                                        <span className="text-gray-900 dark:text-white font-bold text-lg mb-1">Drag and drop or scan files</span>
                                                        <span className="text-gray-500 text-sm">PNG, JPG, SVG up to 10MB</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-4 uppercase tracking-wider">Blog Content</label>
                                    <div className="p-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-[2rem] shadow-inner focus-within:ring-2 focus-within:ring-orange-500 transition-all">
                                        <textarea
                                            name="content"
                                            required
                                            rows={12}
                                            value={formData.content}
                                            onChange={handleChange}
                                            placeholder="Write your story here... Markdown is supported!"
                                            className="w-full px-8 py-8 bg-transparent text-gray-900 dark:text-white border-0 outline-none focus:ring-0 font-mono text-base leading-relaxed"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Status Message */}
                            {status.msg && (
                                <div className={`mt-8 p-5 rounded-3xl text-base flex items-center shadow-lg border animate-in slide-in-from-bottom duration-500 ${
                                    status.type === 'success' 
                                    ? 'bg-green-50 border-green-100 text-green-700' 
                                    : 'bg-red-50 border-red-100 text-red-700'
                                }`}>
                                    {status.type === 'success' ? <CheckCircle className="w-6 h-6 mr-3" /> : <AlertCircle className="w-6 h-6 mr-3" />}
                                    <span className="font-bold">{status.msg}</span>
                                </div>
                            )}

                            <div className="mt-12 flex items-center justify-end gap-6 pb-4">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setShowModal(false)}
                                    className="px-10 py-4 text-gray-500 font-bold hover:bg-gray-100 dark:hover:bg-gray-700 rounded-2xl"
                                >
                                    Cancel
                                </Button>
                                <button
                                    type="submit"
                                    disabled={status.loading}
                                    className="px-12 py-4 bg-orange-600 text-white font-black uppercase tracking-widest text-sm rounded-2xl shadow-xl hover:shadow-orange-600/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-50"
                                >
                                    {status.loading ? 'Saving Changes...' : (isEditing ? 'Update Post' : 'Publish Post')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
