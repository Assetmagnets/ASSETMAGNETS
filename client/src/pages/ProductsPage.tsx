import { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Zap, CheckCircle, Star, Rocket, ArrowUpRight, Globe, Shield, Cpu, Clock } from 'lucide-react';
import { Button, Card } from '../components/ui';
import { httpClient } from '../services/httpClient';
import SEO from '../components/common/SEO';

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
    status: string;
}

// Productpage
export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await httpClient.getProducts() as Product[] | { data: Product[] };
                if (Array.isArray(response)) {
                    setProducts(response);
                } else if (response && response.data) {
                    setProducts(response.data);
                }
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-900 to-black">
            <SEO
                title="Products"
                description="Enterprise Solutions by ASSETMAGNETS. Powerful AI products built for success."
            />
            {/* Animated Background Elements */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-orange-600/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
            </div>

            {/* Hero Section */}
            <section className="relative pt-20 pb-32 overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
                <div className="absolute inset-0">
                    <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 to-amber-600/10"></div>
                    {/* Animated floating elements */}
                    <div className="absolute top-20 left-10 w-20 h-20 bg-orange-200 rounded-full opacity-20 animate-float"></div>
                    <div className="absolute top-40 right-20 w-16 h-16 bg-amber-200 rounded-full opacity-30 animate-float animation-delay-200"></div>
                    <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-yellow-200 rounded-full opacity-25 animate-float animation-delay-400"></div>
                    <div className="absolute bottom-40 right-1/3 w-18 h-18 bg-orange-300 rounded-full opacity-20 animate-float animation-delay-600"></div>
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-4xl mx-auto">
                        {/* Premium Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-800 border border-orange-200 shadow-sm mb-8">
                            <Sparkles className="w-4 h-4 text-orange-600" />
                            <span className="text-sm font-medium text-orange-800">Enterprise Solutions by ASSETMAGNETS</span>
                        </div>

                        {/* Main Heading */}
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
                            <span className="text-gray-900">Powerful </span>
                            <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">Products</span>
                            <br />
                            <span className="text-gray-900">Built for </span>
                            <span className="bg-gradient-to-r from-orange-600 to-orange-800 bg-clip-text text-transparent">Success</span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
                            Discover our cutting-edge enterprise solutions that drive innovation,
                            accelerate growth, and transform businesses across industries.
                        </p>

                        {/* Stats Row */}
                        <div className="flex flex-wrap justify-center gap-8 sm:gap-16">
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">50+</div>
                                <div className="text-sm text-gray-500">Happy Clients</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">99.9%</div>
                                <div className="text-sm text-gray-500">Uptime</div>
                            </div>
                            <div className="text-center">
                                <div className="text-3xl sm:text-4xl font-bold text-gray-900 mb-1">24/7</div>
                                <div className="text-sm text-gray-500">Support</div>
                            </div>
                        </div>
                    </div>
                </div>

            </section>

            {/* Products Section */}
            <section className="relative py-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Section Header */}
                    <div className="text-center mb-16">
                        <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Our Solutions</h2>
                        <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-amber-500 mx-auto rounded-full"></div>
                    </div>

                    {isLoading ? (
                        <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
                            {[1, 2].map((i) => (
                                <div key={i} className="bg-gray-800/50 rounded-3xl p-8 border border-gray-700/50 animate-pulse">
                                    <div className="h-20 w-20 bg-gray-700 rounded-2xl mb-6"></div>
                                    <div className="h-8 bg-gray-700 rounded w-3/4 mb-4"></div>
                                    <div className="h-4 bg-gray-700 rounded w-full mb-2"></div>
                                    <div className="h-4 bg-gray-700 rounded w-2/3"></div>
                                </div>
                            ))}
                        </div>
                    ) : products.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-32 h-32 bg-gradient-to-br from-orange-500/20 to-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-8 border border-orange-500/20">
                                <Rocket className="w-16 h-16 text-orange-400" />
                            </div>
                            <h3 className="text-3xl font-bold text-white mb-4">
                                Exciting Products Coming Soon
                            </h3>
                            <p className="text-gray-400 max-w-md mx-auto text-lg">
                                We're crafting innovative solutions to help transform your business. Stay tuned!
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-12">
                            {products.map((product, index) => {
                                const isComingSoon = product.status === 'COMING_SOON';
                                return (
                                    <div
                                        key={product.id}
                                        className={`flex flex-col ${index % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'} gap-8 lg:gap-16 items-center`}
                                    >
                                        {/* Product Icon/Visual */}
                                        <div className="w-full lg:w-2/5">
                                            <div className="relative group">
                                                {/* Glow Effect */}
                                                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/30 to-amber-500/30 rounded-3xl blur-2xl opacity-50 group-hover:opacity-75 transition-opacity duration-500"></div>

                                                {/* Main Card */}
                                                <div className="relative h-72 sm:h-80 rounded-3xl bg-gradient-to-br from-gray-800/80 to-gray-900/80 border border-gray-700/50 backdrop-blur-xl flex items-center justify-center overflow-hidden">
                                                    {/* Pattern Background */}
                                                    <div className="absolute inset-0 opacity-10">
                                                        <div className="absolute inset-0" style={{
                                                            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(251,146,60,0.4) 1px, transparent 0)',
                                                            backgroundSize: '24px 24px'
                                                        }}></div>
                                                    </div>

                                                    {/* Floating Icon or Image */}
                                                    {product.image ? (
                                                        <div className="absolute inset-0 bg-white rounded-3xl overflow-hidden flex items-center justify-center p-6">
                                                            <img
                                                                src={(product.image.startsWith('http') || product.image.startsWith('data:'))
                                                                    ? product.image
                                                                    : `${import.meta.env.VITE_API_URL || ''}${product.image}`}
                                                                alt={product.name}
                                                                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                                                                onError={(e) => {
                                                                    e.currentTarget.style.display = 'none';
                                                                    // Find the parent div and hide it or show fallback? 
                                                                    // Simpler: just hide image and let the fallback show if we toggled state, but we can't easily toggle state for mapped item without new component.
                                                                    // Alternative: Set src to a placeholder or simple icon.
                                                                    e.currentTarget.onerror = null; // prevent loop
                                                                    // Fallback to showing nothing (since we can't easily switch to the icon view without state)
                                                                    // But we can try to switch the parent's content via DOM manipulation purely for visual fallback, 
                                                                    // or better: refactor this into a separate component <ProductCard> to handle state. 
                                                                    // For now, let's just keep the broken link hidden.
                                                                }}
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="relative w-full h-full flex items-center justify-center p-8">
                                                            <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-3xl scale-150"></div>
                                                            <span className="relative text-8xl sm:text-9xl transform group-hover:scale-110 transition-transform duration-500 filter drop-shadow-2xl">
                                                                {product.icon || '📦'}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {/* Category Badge */}
                                                    {product.category && (
                                                        <div className="absolute top-6 left-6">
                                                            <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-orange-500/20 text-orange-300 border border-orange-500/30">
                                                                {product.category}
                                                            </span>
                                                        </div>
                                                    )}

                                                    {/* Coming Soon Badge */}
                                                    {isComingSoon && (
                                                        <div className="absolute top-6 right-6">
                                                            <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30 animate-pulse">
                                                                Coming Soon
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Product Info */}
                                        <div className="w-full lg:w-3/5 space-y-6">
                                            <div>
                                                <h3 className="text-3xl sm:text-4xl font-bold text-white mb-3 group-hover:text-orange-400 transition-colors">
                                                    {product.name}
                                                </h3>
                                                <p className="text-xl text-orange-400 font-medium mb-4">
                                                    {product.tagline}
                                                </p>
                                                <p className="text-gray-400 text-lg leading-relaxed">
                                                    {product.description}
                                                </p>
                                            </div>

                                            {/* Features Grid */}
                                            {product.features && product.features.length > 0 && (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {product.features.map((feature, idx) => (
                                                        <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-gray-800/50 border border-gray-700/50">
                                                            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center">
                                                                <CheckCircle className="w-4 h-4 text-orange-400" />
                                                            </div>
                                                            <span className="text-gray-300 text-sm">{feature}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Price & CTA */}
                                            <div className="flex flex-wrap items-center gap-4 pt-4">
                                                {product.priceLabel && !isComingSoon && (
                                                    <div className="px-5 py-2 rounded-xl bg-gray-800/80 border border-gray-700/50">
                                                        <span className="text-2xl font-bold text-white">{product.priceLabel}</span>
                                                        {product.price && product.price > 0 && (
                                                            <span className="text-sm text-gray-400 ml-2">starting at ₹{product.price}</span>
                                                        )}
                                                    </div>
                                                )}

                                                <div className="flex gap-3">
                                                    {isComingSoon ? (
                                                        <Button disabled className="bg-gray-700 text-gray-400 cursor-not-allowed border border-gray-600">
                                                            <Clock className="w-4 h-4 mr-2" />
                                                            Coming Soon
                                                        </Button>
                                                    ) : (
                                                        <>
                                                            {product.demoUrl && (
                                                                <a href={product.demoUrl} target="_blank" rel="noopener noreferrer">
                                                                    <Button
                                                                        variant="outline"
                                                                        className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10 hover:border-orange-400"
                                                                    >
                                                                        <Zap className="w-4 h-4 mr-2" />
                                                                        Try Demo
                                                                    </Button>
                                                                </a>
                                                            )}
                                                            {product.learnMoreUrl && (
                                                                <a href={product.learnMoreUrl} target="_blank" rel="noopener noreferrer">
                                                                    <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/25">
                                                                        Learn More
                                                                        <ArrowUpRight className="w-4 h-4 ml-2" />
                                                                    </Button>
                                                                </a>
                                                            )}
                                                            {!product.demoUrl && !product.learnMoreUrl && (
                                                                <a href="/contact">
                                                                    <Button className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-lg shadow-orange-500/25">
                                                                        Get Started
                                                                        <ArrowRight className="w-4 h-4 ml-2" />
                                                                    </Button>
                                                                </a>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {/* Trust Indicators */}
            <section className="relative py-20 border-t border-gray-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="text-center group">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-orange-500/20">
                                <Shield className="w-8 h-8 text-orange-400" />
                            </div>
                            <h4 className="text-white font-semibold mb-1">Enterprise Grade</h4>
                            <p className="text-gray-500 text-sm">Secure & Reliable</p>
                        </div>
                        <div className="text-center group">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-orange-500/20">
                                <Cpu className="w-8 h-8 text-orange-400" />
                            </div>
                            <h4 className="text-white font-semibold mb-1">AI Powered</h4>
                            <p className="text-gray-500 text-sm">Smart Solutions</p>
                        </div>
                        <div className="text-center group">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-orange-500/20">
                                <Globe className="w-8 h-8 text-orange-400" />
                            </div>
                            <h4 className="text-white font-semibold mb-1">Global Reach</h4>
                            <p className="text-gray-500 text-sm">Worldwide Access</p>
                        </div>
                        <div className="text-center group">
                            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 border border-orange-500/20">
                                <Star className="w-8 h-8 text-orange-400" />
                            </div>
                            <h4 className="text-white font-semibold mb-1">Top Rated</h4>
                            <p className="text-gray-500 text-sm">5-Star Reviews</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="relative py-24 overflow-hidden">
                {/* Background Effects */}
                <div className="absolute inset-0 bg-gradient-to-r from-orange-600/10 via-amber-600/10 to-orange-600/10"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-gray-900"></div>

                <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 mb-8">
                        <Rocket className="w-4 h-4 text-orange-400" />
                        <span className="text-sm text-orange-300">Ready to get started?</span>
                    </div>

                    <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
                        Transform Your Business Today
                    </h2>
                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                        Partner with us to leverage our innovative products and take your business to the next level.
                    </p>

                    <div className="flex flex-wrap justify-center gap-4">
                        <a href="/contact">
                            <Button className="px-8 py-4 text-lg bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-2xl shadow-orange-500/30 transform hover:scale-105 transition-all duration-300">
                                Schedule a Demo
                                <ArrowRight className="w-5 h-5 ml-2" />
                            </Button>
                        </a>
                        <a href="/contact">
                            <Button variant="outline" className="px-8 py-4 text-lg border-gray-600 text-gray-300 hover:bg-white/5 hover:border-gray-500">
                                Contact Sales
                            </Button>
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
}
