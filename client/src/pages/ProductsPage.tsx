import PageHero from '../components/layout/PageHero';
import SiteCallout from '../components/layout/SiteCallout';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { ArrowRight, Zap, CheckCircle, Star, ArrowUpRight, Globe, Shield, Cpu, Clock, Package } from 'lucide-react';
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
    <div className="min-h-screen bg-white transition-colors duration-200">
      <SEO
        title="Products"
        description="Enterprise Solutions by ASSETMAGNETS. Powerful AI products and software architectures built for success."
      />

      {/* Hero Section */}
      <PageHero
        label="Products"
        title="Software for the work your team does every day."
        description="Explore our software for automating workflows, supporting customers, and managing business operations."
        scene="products"
        actions={
          <>
            <a href="#products-catalog" className="btn-primary">Browse products <ArrowRight size={17} /></a>
            <Link to="/contact#inquiry-form-section" className="btn-outline">Ask about a product</Link>
          </>
        }
      />

      {/* Products Catalog Section */}
      <section data-reveal className="site-section" data-surface="paper" id="products-catalog">
        <div className="site-wrap">
          
          <div className="site-intro">
            <h2>Product catalog</h2>
            <p>Compare features, see what’s available, and try a demo where offered.</p>
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-8">
              {[1, 2].map((i) => (
                <div key={i} className="bg-white rounded-3xl p-8 border border-warm-border animate-pulse shadow-card">
                  <div className="h-14 w-14 bg-warm-sand/50 rounded-2xl mb-6"></div>
                  <div className="h-6 bg-warm-sand/50 rounded w-1/2 mb-4"></div>
                  <div className="h-4 bg-warm-sand/50 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-warm-sand/50 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <Card className="scene-panel p-10 md:p-14 border border-warm-border rounded-3xl shadow-card text-center max-w-2xl mx-auto">
              <h3 className="font-heading text-2xl font-bold text-charcoal mb-2">
                New products are in development
              </h3>
              <p className="text-xs md:text-sm text-slateText max-w-md mx-auto mb-6">
                Our product lab is finalizing proprietary intelligence tools and billing frameworks. Contact our team to participate in early enterprise preview access.
              </p>
              <a href="/contact">
                <Button className="btn-primary text-xs">
                  Ask about early access
                  <ArrowRight className="w-3.5 h-3.5 ml-2" />
                </Button>
              </a>
            </Card>
          ) : (
            <div className="space-y-10">
              {products.map((product, index) => {
                const isComingSoon = product.status === 'COMING_SOON';
                return (
                  <Card
                    key={product.id}
                    className={`site-card p-6 md:p-10 bg-white border flex flex-col ${
                      index % 2 === 1 ? 'lg:flex-row-reverse' : 'lg:flex-row'
                    } gap-8 lg:gap-12 items-center`}
                  >
                    {product.image && (
                      <div className="product-media w-full lg:w-5/12">
                        <img
                            loading="lazy"
                            decoding="async"
                            src={(product.image.startsWith('http') || product.image.startsWith('data:'))
                              ? product.image
                              : `${import.meta.env.VITE_API_URL || ''}${product.image}`}
                            alt={product.name}
                            className="w-full max-h-72 object-contain"
                          />
                      </div>
                    )}

                    <div className="w-full min-w-0 flex-1 space-y-4">
                      <div>
                        {(product.category || isComingSoon) && (
                          <p className="mb-2 flex flex-wrap gap-x-3 text-sm text-slateText">
                            {product.category && <span>{product.category}</span>}
                            {isComingSoon && <span className="font-semibold text-brand-700">Coming soon</span>}
                          </p>
                        )}
                        <h3 className="font-heading text-2xl md:text-3xl font-bold text-charcoal mb-1">
                          {product.name}
                        </h3>
                        <p className="text-sm font-heading font-semibold text-brand mb-3">
                          {product.tagline}
                        </p>
                        <p className="text-xs md:text-sm text-slateText leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      {product.features && product.features.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                          {product.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#F7F6F3] border border-warm-border text-xs text-charcoal">
                              <CheckCircle className="w-3.5 h-3.5 text-brand shrink-0" />
                              <span className="line-clamp-1">{feature}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-warm-border">
                        {product.priceLabel && !isComingSoon && (
                          <div className="px-4 py-2 rounded-xl bg-[#F7F6F3] border border-warm-border">
                            <span className="font-heading text-lg font-bold text-charcoal">{product.priceLabel}</span>
                            {product.price && product.price > 0 && (
                              <span className="text-xs text-slateText ml-1.5">starting at ₹{product.price}</span>
                            )}
                          </div>
                        )}

                        <div className="flex gap-2.5">
                          {isComingSoon ? (
                            <Button disabled className="btn-outline opacity-60 text-xs py-2 px-4 cursor-not-allowed">
                              <Clock className="w-3.5 h-3.5 mr-1.5" />
                              Coming Soon
                            </Button>
                          ) : (
                            <>
                              {product.demoUrl && (
                                <a href={product.demoUrl} target="_blank" rel="noopener noreferrer">
                                  <Button variant="outline" className="btn-outline text-xs py-2 px-4">
                                    <Zap className="w-3.5 h-3.5 mr-1.5 text-brand" />
                                    Launch Demo
                                  </Button>
                                </a>
                              )}
                              {product.learnMoreUrl && (
                                <a href={product.learnMoreUrl} target="_blank" rel="noopener noreferrer">
                                  <Button className="btn-primary text-xs py-2 px-4">
                                    Learn More
                                    <ArrowUpRight className="w-3.5 h-3.5 ml-1.5" />
                                  </Button>
                                </a>
                              )}
                              {!product.demoUrl && !product.learnMoreUrl && (
                                <a href="/contact">
                                  <Button className="btn-primary text-xs py-2 px-4">
                                    Get Started
                                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                                  </Button>
                                </a>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Trust & Architecture Indicators */}
      <section data-reveal className="site-section">
        <div className="site-wrap">
          <div className="site-intro"><h2>How we build our products</h2></div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-[#F7F6F3] border border-warm-border text-center shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-white text-brand flex items-center justify-center border border-warm-border shadow-sm">
                <Shield className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-sm font-bold text-charcoal mb-0.5">Enterprise Grade</h4>
              <p className="text-slateText text-xs">Secure & End-to-End Encrypted</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F6F3] border border-warm-border text-center shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-white text-brand flex items-center justify-center border border-warm-border shadow-sm">
                <Cpu className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-sm font-bold text-charcoal mb-0.5">Applied AI Core</h4>
              <p className="text-slateText text-xs">Stateful LLM Architectures</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F6F3] border border-warm-border text-center shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-white text-brand flex items-center justify-center border border-warm-border shadow-sm">
                <Globe className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-sm font-bold text-charcoal mb-0.5">Global Reliability</h4>
              <p className="text-slateText text-xs">Multi-Region Deployment</p>
            </div>

            <div className="p-6 rounded-2xl bg-[#F7F6F3] border border-warm-border text-center shadow-sm">
              <div className="w-10 h-10 mx-auto mb-3 rounded-xl bg-white text-brand flex items-center justify-center border border-warm-border shadow-sm">
                <Star className="w-5 h-5" />
              </div>
              <h4 className="font-heading text-sm font-bold text-charcoal mb-0.5">Customer Centric</h4>
              <p className="text-slateText text-xs">High Retention & Support</p>
            </div>
          </div>
        </div>
      </section>

      <SiteCallout
        title="Need a system built for your business?"
        description="Talk to us about white-label software, custom AI workflows, and database integrations."
      >
        <Link to="/contact#inquiry-form-section" className="btn-primary gap-2">
          Discuss your requirements <ArrowRight size={17} />
        </Link>
      </SiteCallout>
    </div>
  );
}
