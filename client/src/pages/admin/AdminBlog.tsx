import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Upload, CheckCircle, AlertCircle } from 'lucide-react';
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

    // Form State already declared above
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

    // Handle Input Change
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
                data.append('image', formData.image); // Keep existing URL if no new file
            }

            const res = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: data
            });

            // Check if response is JSON
            const contentType = res.headers.get("content-type");
            let responseData;
            if (contentType && contentType.indexOf("application/json") !== -1) {
                responseData = await res.json();
            } else {
                const text = await res.text();
                console.error("Non-JSON response:", text);
                throw new Error(`Server returned ${res.status}: ${res.statusText}`);
            }

            if (!res.ok) throw new Error(responseData.error || responseData.message || 'Operation failed');

            setStatus({ loading: false, msg: isEditing ? 'Post updated!' : 'Post created!', type: 'success' });

            setTimeout(() => {
                setShowModal(false);
                fetchBlogs();
                setFormData(initialFormState);
                setImageFile(null);
            }, 1500);

        } catch (error: any) {
            console.error("Submit error:", error);
            setStatus({ loading: false, msg: error.message || 'An unexpected error occurred', type: 'error' });
        }
    };

    const filteredBlogs = blogs.filter(blog =>
        blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        blog.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Blog Management</h1>
                    <p className="text-gray-500 dark:text-gray-400">Create, edit, and manage blog posts.</p>
                </div>
                <button
                    onClick={() => {
                        setFormData(initialFormState);
                        setIsEditing(false);
                        setStatus({ loading: false, msg: '', type: '' });
                        setShowModal(true);
                    }}
                    className="flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Post
                </button>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                    type="text"
                    placeholder="Search posts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-orange-500 dark:bg-gray-800 dark:text-white"
                />
            </div>

            {/* Blog List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 dark:bg-gray-700/50">
                            <tr>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Title</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Author</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Loading...</td>
                                </tr>
                            ) : filteredBlogs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No blog posts found.</td>
                                </tr>
                            ) : (
                                filteredBlogs.map((blog) => (
                                    <tr key={blog.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-gray-900 dark:text-white line-clamp-1">{blog.title}</div>
                                            <div className="text-xs text-gray-500 line-clamp-1">{blog.excerpt}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">{blog.category}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{blog.author}</td>
                                        <td className="px-6 py-4">
                                            {blog.isPublished ? (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    Published
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                    Draft
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-right space-x-2">
                                            <button
                                                onClick={() => handleEdit(blog)}
                                                className="text-blue-600 hover:text-blue-900 dark:hover:text-blue-400 p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(blog.id)}
                                                className="text-red-600 hover:text-red-900 dark:hover:text-red-400 p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center sticky top-0 bg-white dark:bg-gray-800 z-10">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                {isEditing ? 'Edit Blog Post' : 'Create New Post'}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                                    <input
                                        type="text"
                                        name="title"
                                        required
                                        value={formData.title}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Excerpt</label>
                                    <textarea
                                        name="excerpt"
                                        required
                                        rows={2}
                                        value={formData.excerpt}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                                    <input
                                        type="text"
                                        name="category"
                                        required
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Read Time</label>
                                    <input
                                        type="text"
                                        name="readTime"
                                        required
                                        placeholder="e.g. 5 min read"
                                        value={formData.readTime}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Author</label>
                                    <input
                                        type="text"
                                        name="author"
                                        required
                                        value={formData.author}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Post Image {formData.image && !imageFile && '(Current: ' + formData.image.split('/').pop() + ')'}
                                    </label>
                                    <div className="flex flex-col gap-2">
                                        <div className="relative border border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <input
                                                type="file"
                                                name="image"
                                                accept="image/*"
                                                onChange={handleChange}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                            />
                                            <div className="flex flex-col items-center justify-center text-gray-500">
                                                <Upload className="w-8 h-8 mb-2" />
                                                <span className="text-sm">
                                                    {imageFile ? imageFile.name : "Click to upload image"}
                                                </span>
                                            </div>
                                        </div>
                                        {formData.image && !imageFile && (
                                            <div className="text-xs text-gray-500">
                                                Leave empty to keep existing image.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
                                    <textarea
                                        name="content"
                                        required
                                        rows={6}
                                        value={formData.content}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-orange-500 outline-none font-mono text-sm"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Markdown is supported.</p>
                                </div>
                            </div>

                            {/* Status Message */}
                            {status.msg && (
                                <div className={`p-3 rounded-lg text-sm flex items-center ${status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {status.type === 'success' ? <CheckCircle className="w-4 h-4 mr-2" /> : <AlertCircle className="w-4 h-4 mr-2" />}
                                    {status.msg}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={status.loading}
                                    className="px-4 py-2 text-white bg-orange-600 rounded-lg hover:bg-orange-700 disabled:opacity-70"
                                >
                                    {status.loading ? 'Saving...' : 'Save Post'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
