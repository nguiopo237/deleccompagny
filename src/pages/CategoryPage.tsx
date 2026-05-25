import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProducts, useCategories } from '../hooks/useData';
import ProductCard from '../components/ProductCard';
import { ChevronRight, SlidersHorizontal, ArrowUpDown, X } from 'lucide-react';

interface PriceRange {
  label: string;
  min: number;
  max: number | null;
}

const PRICE_RANGES: PriceRange[] = [
  { label: 'Tous les prix', min: 0, max: null },
  { label: 'Moins de 10.000 FCFA', min: 0, max: 10000 },
  { label: '10.000 - 50.000 FCFA', min: 10000, max: 50000 },
  { label: '50.000 - 200.000 FCFA', min: 50000, max: 200000 },
  { label: 'Plus de 200.000 FCFA', min: 200000, max: null },
];

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const { categories } = useCategories();
  const { products, loading } = useProducts(id);
  const [selectedRange, setSelectedRange] = useState<PriceRange>(PRICE_RANGES[0]);
  const [showFilters, setShowFilters] = useState(false);

  const category = categories.find(c => c.id === id);

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const price = product.price;
      if (selectedRange.max === null) {
        return price >= selectedRange.min;
      }
      return price >= selectedRange.min && price <= selectedRange.max;
    });
  }, [products, selectedRange]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-40 gap-4">
      <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
      <p className="text-xs font-black uppercase tracking-widest text-gray-400">Chargement...</p>
    </div>
  );

  if (!category) return (
    <div className="text-center py-40">
      <h2 className="text-2xl font-black tracking-tighter mb-4 text-gray-300">Catégorie non trouvée.</h2>
      <Link to="/" className="text-brand-gold font-bold underline">Retour à l'accueil</Link>
    </div>
  );

  return (
    <div className="pb-20">
      {/* Premium Category Banner */}
      <div className="relative h-[250px] md:h-[400px] overflow-hidden">
        <img 
          src={category.image} 
          alt={category.name} 
          className="w-full h-full object-cover"
        />
        {/* Gradient Overlays */}
        <div className="absolute inset-x-0 bottom-0 h-full banner-gradient-bottom" />
        <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-20">
          <div className="container mx-auto">
            <span className="text-brand-gold font-black text-[10px] md:text-sm uppercase tracking-[0.4em] mb-2 md:mb-4 block drop-shadow-sm">
              Rayon DLEC
            </span>
            <h1 className="text-white text-4xl md:text-7xl font-black tracking-tighter uppercase leading-none drop-shadow-md">
              {category.name}
            </h1>
            <p className="text-white/60 text-xs md:text-lg font-bold mt-4 uppercase tracking-widest max-w-lg">
              {filteredProducts.length} Produits {filteredProducts.length !== products.length ? 'Filtrés' : 'Disponibles'}
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4">
        {/* Breadcrumbs & Filters Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 py-8 border-b border-gray-100 mb-10">
          <nav>
            <ol className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400 space-x-2">
              <li><Link to="/" className="hover:text-brand-gold transition-colors">Accueil</Link></li>
              <ChevronRight size={10} />
              <li className="text-brand-dark">{category.name}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-4 relative">
            <div className="flex flex-wrap gap-2">
              {PRICE_RANGES.map((range) => (
                <button
                  key={range.label}
                  onClick={() => setSelectedRange(range)}
                  className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest transition-all duration-300 ${
                    selectedRange.label === range.label
                      ? 'bg-brand-gold text-white shadow-md shadow-brand-gold/20'
                      : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {range.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8">
          {filteredProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {filteredProducts.length === 0 && (
          <div className="text-center py-32 bg-gray-50 rounded-[3rem] border border-dashed border-gray-200">
            <h3 className="text-gray-300 font-black text-xl uppercase tracking-tighter mb-2">Aucun produit trouvé</h3>
            <p className="text-gray-400 text-sm font-medium">Essayez d'ajuster vos filtres de prix pour voir plus de produits.</p>
            {selectedRange.label !== PRICE_RANGES[0].label && (
              <button 
                onClick={() => setSelectedRange(PRICE_RANGES[0])}
                className="mt-6 text-brand-gold font-black uppercase text-[10px] tracking-widest flex items-center gap-2 mx-auto hover:underline"
              >
                Effacer les filtres
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
