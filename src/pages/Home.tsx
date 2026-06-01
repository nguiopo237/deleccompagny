import React from 'react';
import { useCategories, useProducts, useBanners } from '../hooks/useData';
import BannerCarousel from '../components/BannerCarousel';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, TrendingUp, Truck, ShieldCheck, Headphones, RefreshCcw } from 'lucide-react';
import { motion } from 'motion/react';

export default function Home() {
  const { categories } = useCategories();
  const { products: bestSellers } = useProducts(undefined, true, 12);
  const { banners: carouselBanners } = useBanners('home_carousel');
  const { banners: promoBanners } = useBanners('promo_banner');
  const { banners: smallBanners } = useBanners('small_banner');

  const defaultCarouselValue = carouselBanners.length > 0 ? carouselBanners : [
    {
      id: '1',
      image: 'https://images.unsplash.com/photo-1556911220-e15224bbaf39?auto=format&fit=crop&q=80&w=2070',
      title: 'Des prix incroyables sur tout le matériel !',
      subtitle: 'DLEC Company s\'engage à vous offrir le meilleur rapport qualité-prix.',
      type: 'home_carousel',
      order: 1
    }
  ];

  return (
    <div className="space-y-8 md:space-y-12 pb-20">
      {/* Hero Section Container */}
      <div className="container mx-auto px-0 md:px-4 md:mt-4 space-y-4">
        <BannerCarousel banners={defaultCarouselValue as any} />
        
        {/* Small Visual Banners Grid - Responsive & Smaller than carousel */}
        {smallBanners.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 px-4 md:px-0">
            {smallBanners.map((banner) => (
              <motion.div
                key={banner.id}
                whileHover={{ y: -4 }}
                className="relative aspect-[21/9] sm:aspect-[16/9] overflow-hidden rounded-xl shadow-sm border border-gray-100 group"
              >
                <Link to={banner.targetUrl || '#'}>
                  <img src={banner.image} alt={banner.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  {banner.title && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-col justify-end p-4">
                      <p className="text-white text-xs font-black uppercase tracking-widest">{banner.title}</p>
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Services/Trust Section */}
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 bg-white p-6 md:p-8 rounded-2xl shadow-premium border border-gray-100">
          <ServiceItem 
            icon={<Truck className="text-brand-gold" />} 
            title="Livraison Rapide" 
            desc="À domicile ou en point relais" 
          />
          <ServiceItem 
            icon={<ShieldCheck className="text-brand-gold" />} 
            title="Paiement Sécurisé" 
            desc="Sécurité garantie à 100%" 
          />
          <ServiceItem 
            icon={<RefreshCcw className="text-brand-gold" />} 
            title="Retours Faciles" 
            desc="Satisfait ou remboursé sous 7j" 
          />
          <ServiceItem 
            icon={<Headphones className="text-brand-gold" />} 
            title="Support 24/7" 
            desc="Une équipe à votre écoute" 
          />
        </div>
      </div>

      <div className="container mx-auto px-4 space-y-16 md:space-y-24">
        {/* Meilleures Ventes */}
        <section>
          <div className="flex items-end justify-between mb-8 md:mb-12">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-brand-gold font-black text-[10px] uppercase tracking-[0.3em]">
                <TrendingUp size={14} />
                Produits Populaires
              </div>
              <h2 className="text-3xl md:text-4xl font-extrabold tracking-tighter text-brand-dark">Nos Meilleures Ventes</h2>
            </div>
            <Link to="/best-sellers" className="group flex items-center gap-2 text-sm font-black uppercase tracking-widest text-gray-400 hover:text-brand-gold transition-colors">
              Voir tout <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {bestSellers.length > 0 ? (
              <div className="relative">
                {/* Flèche gauche */}
                <button
                    onClick={() => {
                      const container = document.getElementById('scroll-container');
                      container.scrollBy({ left: -400, behavior: 'smooth' });
                    }}
                    className="absolute -left-4 top-1/2 -translate-y-1/2 z-10
        bg-white shadow-lg rounded-full w-10 h-10
        flex items-center justify-center
        hover:bg-gray-100 transition-all duration-300
        border border-gray-200"
                >
                  ←
                </button>

                {/* Conteneur scrollable - barre de défilement masquée */}
                <div
                    id="scroll-container"
                    className="overflow-x-auto scroll-smooth"
                    style={{
                      scrollbarWidth: 'none', /* Firefox */
                      msOverflowStyle: 'none', /* IE et Edge */
                    }}
                >
                  {/* Pour Chrome, Safari et Opera */}
                  <style jsx>{`
        #scroll-container::-webkit-scrollbar {
          display: none;
        }
      `}</style>

                  <div className="flex gap-4 md:gap-8">
                    {bestSellers.map(product => (
                        <div key={product.id} className="min-w-[250px] md:min-w-[280px] flex-shrink-0">
                          <ProductCard product={product} />
                        </div>
                    ))}
                  </div>
                </div>

                {/* Flèche droite */}
                <button
                    onClick={() => {
                      const container = document.getElementById('scroll-container');
                      container.scrollBy({ left: 400, behavior: 'smooth' });
                    }}
                    className="absolute -right-4 top-1/2 -translate-y-1/2 z-10
        bg-white shadow-lg rounded-full w-10 h-10
        flex items-center justify-center
        hover:bg-gray-100 transition-all duration-300
        border border-gray-200"
                >
                  →
                </button>
              </div>
          ) : null}
        </section>

        {/* Promo Section - Professional Grid */}
        {promoBanners.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {promoBanners.map((banner, idx) => (
              <motion.div 
                key={banner.id}
                whileHover={{ scale: 1.02 }}
                className="relative overflow-hidden rounded-3xl shadow-premium h-48 md:h-64"
              >
                <img src={banner.image} className="w-full h-full object-cover" alt="Promo" />
                <div className="absolute inset-0 bg-brand-dark/40 flex flex-col justify-center p-8">
                  <h3 className="text-white text-2xl font-black max-w-xs">{banner.title}</h3>
                  <button className="mt-4 bg-white text-brand-dark px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest w-fit hover:bg-brand-gold hover:text-white transition-colors">
                    Profiter
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Categories Sections */}
        {categories.slice(0, 4).map((category) => (
          <CategorySection key={category.id} category={category} />
        ))}
      </div>
    </div>
  );
}

function ServiceItem({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="p-3 bg-gray-50 rounded-2xl">
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-black tracking-tight text-brand-dark">{title}</h4>
        <p className="text-[11px] text-gray-500 font-medium leading-tight mt-0.5">{desc}</p>
      </div>
    </div>
  );
}

function CategorySection({ category }: { category: any, key?: any }) {
  const { products } = useProducts(category.id, false, 6);

  if (products.length === 0) return null;

  return (
    <section>
      <div className="flex items-end justify-between mb-8 md:mb-12">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-brand-gold font-black text-[10px] uppercase tracking-[0.3em]">
            <Sparkles size={14} />
            Rayon {category.name}
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tighter text-brand-dark">{category.name}</h2>
        </div>
        <Link 
          to={`/category/${category.id}`} 
          className="group flex items-center gap-2 text-sm font-black uppercase tracking-widest text-gray-400 hover:text-brand-gold transition-colors"
        >
          Catalogue complet <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {products.length > 0 ? (
          <div className="relative">
            {/* Flèche gauche */}
            <button
                onClick={() => {
                  const container = document.getElementById('products-scroll-container');
                  container.scrollBy({ left: -400, behavior: 'smooth' });
                }}
                className="absolute -left-4 top-1/2 -translate-y-1/2 z-10
        bg-white shadow-lg rounded-full w-10 h-10
        flex items-center justify-center
        hover:bg-gray-100 transition-all duration-300
        border border-gray-200
        hidden md:flex" /* Cacher sur mobile si nécessaire */
            >
              ←
            </button>

            {/* Conteneur scrollable horizontal */}
            <div
                id="products-scroll-container"
                className="overflow-x-auto scroll-smooth"
                style={{
                  scrollbarWidth: 'none', /* Firefox */
                  msOverflowStyle: 'none', /* IE et Edge */
                }}
            >
              <style jsx>{`
        #products-scroll-container::-webkit-scrollbar {
          display: none;
        }
      `}</style>

              {/* Contenu en flex horizontal au lieu de grid */}
              <div className="flex gap-4 md:gap-8">
                {products.map((product, index) => (
                    <div
                        key={product.id || index}
                        className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] md:w-[calc(25%-1rem)] lg:w-[calc(16.666%-1rem)] flex-shrink-0"
                    >
                      <ProductCard product={product} />
                    </div>
                ))}
              </div>
            </div>

            {/* Flèche droite */}
            <button
                onClick={() => {
                  const container = document.getElementById('products-scroll-container');
                  container.scrollBy({ left: 400, behavior: 'smooth' });
                }}
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-10
        bg-white shadow-lg rounded-full w-10 h-10
        flex items-center justify-center
        hover:bg-gray-100 transition-all duration-300
        border border-gray-200
        hidden md:flex" /* Cacher sur mobile si nécessaire */
            >
              →
            </button>
          </div>
      ) : null}
    </section>
  );
}
