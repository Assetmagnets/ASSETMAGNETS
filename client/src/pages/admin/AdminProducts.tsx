import { useState, useEffect } from 'react';
import {
    Package,
    Plus,
    Search,
    Edit,
    Trash2,
    Eye,
    CheckCircle,
    XCircle,
    Clock,
    Save,
    X,
    ExternalLink,
    Sparkles
} from 'lucide-react';
import { Card, Button, Modal, Input, Textarea } from '../../components/ui';
import { httpClient } from '../../services/httpClient';

interface Product {
    id: string;
    name: string;
    tagline: string;
    description: string;
    icon: string;
    image?: string;
    features: string[];
    category?: string;
    price?: number;
    priceLabel?: string;
    demoUrl?: string;
    learnMoreUrl?: string;
    status: 'ACTIVE' | 'COMING_SOON' | 'INACTIVE';
    displayOrder: number;
    createdAt: string;
    updatedAt: string;
}


export default function AdminProducts() {
    const [products, setProducts] = useState<Product[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        tagline: '',
        description: '',
        icon: '📦',
        image: '',
        features: [''],
        category: '',
        price: '',
        priceLabel: '',
        demoUrl: '',
        learnMoreUrl: '',
        status: 'ACTIVE' as 'ACTIVE' | 'COMING_SOON' | 'INACTIVE',
        displayOrder: 0
    });

    useEffect(() => {
        fetchProducts();
    }, []);

    useEffect(() => {
        let filtered = products;

        if (searchTerm) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.tagline.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (selectedStatus !== 'all') {
            filtered = filtered.filter(product => product.status === selectedStatus);
        }

        setFilteredProducts(filtered);
    }, [products, searchTerm, selectedStatus]);

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const response = await httpClient.getAdminProducts();
            // Handle both wrapped and unwrapped responses
            const productsData = Array.isArray(response) ? response : (response as any)?.data || [];
            setProducts(productsData);
            setFilteredProducts(productsData);
        } catch (error) {
            console.error('Error fetching products:', error);
            setProducts([]);
            setFilteredProducts([]);
        } finally {
            setIsLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
            case 'COMING_SOON':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
            case 'INACTIVE':
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
            default:
                return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return CheckCircle;
            case 'COMING_SOON':
                return Clock;
            case 'INACTIVE':
                return XCircle;
            default:
                return XCircle;
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            tagline: '',
            description: '',
            icon: '📦',
            image: '',
            features: [''],
            category: '',
            price: '',
            priceLabel: '',
            demoUrl: '',
            learnMoreUrl: '',
            status: 'ACTIVE',
            displayOrder: 0
        });
        setImageFile(null);
        setSelectedProduct(null);
        setIsEditing(false);
    };

    const openAddModal = () => {
        resetForm();
        setShowModal(true);
    };

    const openEditModal = (product: Product) => {
        setSelectedProduct(product);
        setIsEditing(true);
        setFormData({
            name: product.name,
            tagline: product.tagline,
            description: product.description,
            icon: product.icon || '📦',
            image: product.image || '',
            features: product.features.length > 0 ? product.features : [''],
            category: product.category || '',
            price: product.price?.toString() || '',
            priceLabel: product.priceLabel || '',
            demoUrl: product.demoUrl || '',
            learnMoreUrl: product.learnMoreUrl || '',
            status: product.status as any,
            displayOrder: product.displayOrder
        });
        setImageFile(null);
        setShowModal(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('name', formData.name);
            formDataToSend.append('tagline', formData.tagline);
            formDataToSend.append('description', formData.description);
            formDataToSend.append('icon', formData.icon);
            formDataToSend.append('category', formData.category || '');
            formDataToSend.append('price', formData.price || '');
            formDataToSend.append('priceLabel', formData.priceLabel || '');
            formDataToSend.append('demoUrl', formData.demoUrl || '');
            formDataToSend.append('learnMoreUrl', formData.learnMoreUrl || '');
            formDataToSend.append('status', formData.status);
            formDataToSend.append('displayOrder', formData.displayOrder.toString());

            // Handle features array
            const validFeatures = formData.features.filter(f => f.trim() !== '');
            formDataToSend.append('features', JSON.stringify(validFeatures));

            // Handle image
            if (imageFile) {
                formDataToSend.append('image', imageFile);
            } else if (formData.image) {
                formDataToSend.append('image', formData.image);
            }

            const token = localStorage.getItem('auth_token');
            const url = isEditing && selectedProduct
                ? `/api/products/${selectedProduct.id}`
                : '/api/products';

            const method = isEditing ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formDataToSend
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || 'Failed to save product');
            }

            alert(isEditing ? 'Product updated successfully!' : 'Product created successfully!');

            setShowModal(false);
            resetForm();
            fetchProducts();
        } catch (error: any) {
            console.error('Error saving product:', error);
            alert(error.message || 'Failed to save product. Please try again.');
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await httpClient.deleteProduct(id);
                alert('Product deleted successfully!');
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
                alert('Failed to delete product. Please try again.');
            }
        }
    };

    const addFeature = () => {
        setFormData({
            ...formData,
            features: [...formData.features, '']
        });
    };

    const updateFeature = (index: number, value: string) => {
        const newFeatures = [...formData.features];
        newFeatures[index] = value;
        setFormData({ ...formData, features: newFeatures });
    };

    const removeFeature = (index: number) => {
        if (formData.features.length > 1) {
            setFormData({
                ...formData,
                features: formData.features.filter((_, i) => i !== index)
            });
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Products Management
                    </h1>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Manage your company products and offerings
                    </p>
                </div>
                <div className="mt-4 sm:mt-0">
                    <Button
                        className="bg-gradient-to-r from-orange-600 to-orange-800 text-white"
                        onClick={openAddModal}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Product
                    </Button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Products</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">{products.length}</p>
                        </div>
                        <Package className="w-8 h-8 text-blue-500" />
                    </div>
                </Card>

                <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Products</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {products.filter(p => p.status === 'ACTIVE').length}
                            </p>
                        </div>
                        <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                </Card>

                <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Coming Soon</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {products.filter(p => p.status === 'COMING_SOON').length}
                            </p>
                        </div>
                        <Clock className="w-8 h-8 text-blue-500" />
                    </div>
                </Card>
            </div>

            {/* Filters */}
            <Card className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 sm:space-x-4">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                    </div>

                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="ACTIVE">Active</option>
                        <option value="COMING_SOON">Coming Soon</option>
                        <option value="INACTIVE">Inactive</option>
                    </select>
                </div>
            </Card>

            {/* Products Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {isLoading ? (
                    Array.from({ length: 2 }).map((_, index) => (
                        <Card key={index} className="p-6 bg-white dark:bg-gray-800 shadow-lg border-0">
                            <div className="space-y-4 animate-pulse">
                                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
                            </div>
                        </Card>
                    ))
                ) : filteredProducts.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500 dark:text-gray-400">No products found</p>
                        <Button onClick={openAddModal} className="mt-4 bg-orange-600 text-white">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Your First Product
                        </Button>
                    </div>
                ) : (
                    filteredProducts.map((product) => {
                        const StatusIcon = getStatusIcon(product.status);

                        // Use uploaded image or fallback to icon logic
                        const displayImage = product.image ? product.image : null;

                        return (
                            <Card key={product.id} className="p-6 bg-white dark:bg-gray-800 shadow-lg hover:shadow-xl transition-all duration-300 border-0 group">
                                {/* Product Header */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex items-center space-x-3">
                                        <div className="flex-shrink-0">
                                            {displayImage ? (
                                                <img
                                                    src={displayImage}
                                                    alt={product.name}
                                                    className="w-12 h-12 rounded object-cover"
                                                />
                                            ) : (
                                                <div className="text-3xl">
                                                    {product.icon || '📦'}
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 transition-colors">
                                                {product.name}
                                            </h3>
                                            <p className="text-sm text-orange-600 dark:text-orange-400">{product.tagline}</p>
                                        </div>
                                    </div>
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(product.status)}`}>
                                        <StatusIcon className="w-3 h-3 mr-1" />
                                        {product.status.replace('_', ' ')}
                                    </span>
                                </div>

                                {/* Description */}
                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                    {product.description}
                                </p>

                                {/* Features */}
                                {product.features && product.features.length > 0 && (
                                    <div className="mb-4">
                                        <h4 className="text-xs font-medium text-gray-900 dark:text-white mb-2">Features:</h4>
                                        <div className="flex flex-wrap gap-1">
                                            {product.features.map((feature, index) => (
                                                <span key={index} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                                                    {feature}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Price */}
                                {product.priceLabel && (
                                    <div className="mb-4 text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">Price: </span>
                                        <span className="font-medium text-gray-900 dark:text-white">{product.priceLabel}</span>
                                    </div>
                                )}

                                {/* Links */}
                                <div className="flex items-center space-x-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
                                    {product.demoUrl && (
                                        <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-orange-600">
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            Demo
                                        </a>
                                    )}
                                    {product.learnMoreUrl && (
                                        <a href={product.learnMoreUrl} target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-orange-600">
                                            <ExternalLink className="w-3 h-3 mr-1" />
                                            Learn More
                                        </a>
                                    )}
                                </div>

                                {/* Actions */}
                                <div className="flex space-x-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="flex-1"
                                        onClick={() => openEditModal(product)}
                                    >
                                        <Edit className="w-4 h-4 mr-2" />
                                        Edit
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                                        onClick={() => handleDelete(product.id)}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>

            {/* Add/Edit Modal */}
            <Modal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    resetForm();
                }}
                title={isEditing ? 'Edit Product' : 'Add New Product'}
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Product Name *
                            </label>
                            <Input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter product name"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Category
                            </label>
                            <Input
                                type="text"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                placeholder="e.g., Software, SaaS, Tool"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Tagline *
                        </label>
                        <Input
                            type="text"
                            value={formData.tagline}
                            onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                            placeholder="Short catchy description"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Description *
                        </label>
                        <Textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Full product description"
                            rows={4}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Icon (Emoji) or...
                            </label>
                            <Input
                                type="text"
                                value={formData.icon}
                                onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                placeholder="📦"
                                maxLength={4}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Status *
                            </label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                                required
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="COMING_SOON">Coming Soon</option>
                                <option value="INACTIVE">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Product Image
                        </label>
                        <div className="flex flex-col gap-2">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                className="block w-full text-sm text-gray-500
                                    file:mr-4 file:py-2 file:px-4
                                    file:rounded-full file:border-0
                                    file:text-sm file:font-semibold
                                    file:bg-orange-50 file:text-orange-700
                                    hover:file:bg-orange-100"
                            />
                            {formData.image && !imageFile && (
                                <p className="text-xs text-gray-500">Current image: <a href={formData.image} target="_blank" rel="noreferrer" className="text-blue-500 underline">View</a></p>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Features
                        </label>
                        <div className="space-y-2">
                            {formData.features.map((feature, index) => (
                                <div key={index} className="flex gap-2">
                                    <Input
                                        type="text"
                                        value={feature}
                                        onChange={(e) => updateFeature(index, e.target.value)}
                                        placeholder={`Feature ${index + 1}`}
                                        className="flex-1"
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => removeFeature(index)}
                                        disabled={formData.features.length <= 1}
                                    >
                                        <X className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button type="button" variant="outline" size="sm" onClick={addFeature} className="w-full">
                                <Plus className="w-4 h-4 mr-2" />
                                Add Feature
                            </Button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Price Label
                            </label>
                            <Input
                                type="text"
                                value={formData.priceLabel}
                                onChange={(e) => setFormData({ ...formData, priceLabel: e.target.value })}
                                placeholder="e.g., Free, ₹999/month, Contact Us"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Price (Optional)
                            </label>
                            <Input
                                type="number"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                placeholder="99"
                                step="0.01"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Demo URL
                            </label>
                            <Input
                                type="url"
                                value={formData.demoUrl}
                                onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                                placeholder="https://demo.example.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Learn More URL
                            </label>
                            <Input
                                type="url"
                                value={formData.learnMoreUrl}
                                onChange={(e) => setFormData({ ...formData, learnMoreUrl: e.target.value })}
                                placeholder="https://example.com/product"
                            />
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                        <Button type="button" variant="outline" onClick={() => { setShowModal(false); resetForm(); }}>
                            Cancel
                        </Button>
                        <Button type="submit" className="bg-gradient-to-r from-orange-600 to-orange-800 text-white">
                            <Save className="w-4 h-4 mr-2" />
                            {isEditing ? 'Update Product' : 'Create Product'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
