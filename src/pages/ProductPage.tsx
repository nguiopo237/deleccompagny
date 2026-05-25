import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts, useCategories } from '../hooks/useData';
import { ShoppingCart, MessageCircle, ChevronRight, Minus, Plus, ShieldCheck, Truck, RotateCcw, Share2, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../lib/utils';
import ProductCard from '../components/ProductCard';
import { motion } from 'motion/react';

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { products: allProducts } = useProducts();
  
  const product = allProducts.find(p => p.id === id);
  const { categories } = useCategories();
  const category = categories.find(c => c.id === product?.categoryId);
  const relatedProducts = allProducts.filter(p => p.categoryId === product?.categoryId && p.id !== id).slice(0, 4);

  if (!product) return <div className="text-center py-20 flex flex-col items-center gap-4">
    <p className="text-gray-400 font-bold">Produit introuvable.</p>
    <Link to="/" className="text-brand-gold font-bold underline">Retourner à l'accueil</Link>
  </div>;

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      {/* Breadcrumbs - Premium Style */}
      <nav className="mb-8 md:mb-10">
        <ol className="flex items-center text-[10px] md:text-xs font-black uppercase tracking-widest text-gray-400 space-x-2">
          <li><Link to="/" className="hover:text-brand-gold transition-colors">Accueil</Link></li>
          <ChevronRight size={12} />
          {category && (
            <>
              <li><Link to={`/category/${category.id}`} className="hover:text-brand-gold transition-colors">{category.name}</Link></li>
              <ChevronRight size={12} />
            </>
          )}
          <li className="text-brand-dark line-clamp-1">{product.name}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-16">
        {/* Images Column */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-premium border border-gray-100 flex items-center justify-center sticky top-28 overflow-hidden group">
            <motion.img 
              layoutId={`product-image-${product.id}`}
              src={product.images[activeImage]} 
              alt={product.name}
              className="w-full h-[400px] md:h-[600px] object-contain transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-24 h-24 rounded-2xl border-2 overflow-hidden shrink-0 transition-all p-2 bg-white ${
                  activeImage === i ? 'border-brand-gold shadow-lg shadow-brand-gold/10 scale-105' : 'border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-contain" />
              </button>
            ))}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-5 flex flex-col space-y-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="bg-gray-100 text-gray-500 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                {category?.name || 'Article DLEC'}
              </span>
              <button className="text-gray-400 hover:text-brand-gold transition-colors p-2 bg-gray-50 rounded-full">
                <Share2 size={20} />
              </button>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black tracking-tighter text-brand-dark leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="#b58900" className="text-brand-gold" />)}
              </div>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">(24 Avis clients)</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 p-6 bg-gray-50 rounded-3xl border border-gray-100">
            <span className="text-xs font-black uppercase tracking-widest text-gray-400">Prix Spécial</span>
            <div className="flex items-baseline gap-4">
              <span className="text-4xl md:text-5xl font-black text-brand-gold">{formatPrice(product.price)}</span>
              <span className="text-lg text-gray-300 line-through font-bold">{formatPrice(product.price * 1.2)}</span>
            </div>
            <div className="mt-2 flex items-center gap-2 text-green-600 font-bold text-xs uppercase tracking-widest">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse capitalize" />
              En stock - Livraison immédiate
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-stretch gap-4">
              <div className="flex items-center bg-white border border-gray-200 rounded-2xl p-1 shadow-sm">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-colors text-brand-dark"
                >
                  <Minus size={20} />
                </button>
                <span className="w-12 text-center font-black text-lg">{quantity}</span>
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-12 h-12 flex items-center justify-center hover:bg-gray-50 rounded-xl transition-colors text-brand-dark"
                >
                  <Plus size={20} />
                </button>
              </div>
              
              <button 
                onClick={() => addItem(product, quantity)}
                className="flex-grow bg-brand-dark text-white py-4 px-8 rounded-2xl font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-4 hover:bg-brand-gold transition-all shadow-xl active:scale-95"
              >
                <ShoppingCart size={22} />
                Commander
              </button>
            </div>

            <a 
              href={`https://wa.me/237656123116?text=Bonjour, je souhaite avoir plus de détails sur le produit: ${product.name}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-green-500/10 text-green-600 py-5 px-8 rounded-2xl font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-4 hover:bg-green-500 hover:text-white transition-all border border-green-500/20"
            >
              <MessageCircle size={22} />
              Conseil WhatsApp
            </a>
          </div>

          {/* Trust Assets */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-y border-gray-100">
            <TrustItem icon={<Truck size={24} />} title="Livraison" sub="Sous 24h/48h" />
            <TrustItem icon={<ShieldCheck size={24} />} title="Garantie" sub="Produit certifié" />
            <TrustItem icon={<RotateCcw size={24} />} title="Retour" sub="Sous 7 jours" />
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-brand-dark">Caractéristiques</h3>
            <div className="text-gray-500 text-sm leading-relaxed font-medium bg-white p-6 rounded-3xl border border-gray-100 italic">
              {product.description}
            </div>
          </div>
        </div>
      </div>

      {/* Suggested Products Section */}
      {relatedProducts.length > 0 && (
        <section className="mt-24 md:mt-32">
          <div className="flex flex-col gap-2 mb-12">
            <span className="text-brand-gold font-black text-[10px] uppercase tracking-[0.3em]">Découvrez Aussi</span>
            <h2 className="text-3xl md:text-4xl font-black tracking-tighter">Vous Aimerez Aussi</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-8">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function TrustItem({ icon, title, sub }: { icon: React.ReactNode, title: string, sub: string }) {
  return (
    <div className="flex flex-col items-center text-center gap-2">
      <div className="text-brand-gold p-3 bg-brand-gold/5 rounded-2xl">
        {icon}
      </div>
      <div>
        <h4 className="text-xs font-black uppercase tracking-tighter text-brand-dark">{title}</h4>
        <p className="text-[10px] text-gray-400 font-bold uppercase whitespace-nowrap">{sub}</p>
      </div>
    </div>
  );
}
