import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, ChevronDown, User, Heart, PhoneCall } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCategories } from '../hooks/useData';
import { motion, AnimatePresence } from 'motion/react';

import PromoBar from './PromoBar';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { items } = useCart();
  const { categories } = useCategories();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/?q=${searchQuery}`);
    }
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="relative w-full shadow-sm">
      <PromoBar />

      {/* Top Bar - Professional Context */}
      <div className="bg-brand-dark text-white py-1.5 px-4 text-[11px] font-bold uppercase tracking-widest hidden md:block">
        <div className="container mx-auto flex justify-between items-center">
          <div className="flex items-center gap-6">
            <Link to="/about" className="hover:text-brand-gold transition-colors">À propos</Link>
            <Link to="/contact" className="hover:text-brand-gold transition-colors">Contact</Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 text-brand-gold">
              <PhoneCall size={12} />
              +237 656 123 116
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b px-4 py-3 md:py-4">
        <div className="container mx-auto flex items-center justify-between gap-6 md:gap-12">
          {/* Logo & Mobile Menu */}
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMenuOpen(true)}
              className="md:hidden text-brand-dark p-1"
            >
              <Menu size={28} />
            </button>
            <Link to="/" className="flex-shrink-0">
              <img
                  src="/logo.svg"
                  alt="DLEC Company"
                  className="h-8 sm:h-10 md:h-12 lg:h-14 xl:h-16 w-auto object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    e.currentTarget.nextElementSibling?.classList.remove('hidden');
                  }}
              />
              <h1 className="hidden text-brand-dark font-extrabold text-2xl md:text-3xl tracking-tighter flex items-center">
                DLEC<span className="text-brand-gold">.</span>
              </h1>
            </Link>
          </div>

          {/* Search Bar - E-commerce Standard */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-grow relative group"
          >
            <div className="flex w-full items-stretch shadow-sm rounded-lg overflow-hidden border border-gray-200 group-focus-within:border-brand-gold transition-all">
              <div className="flex items-center bg-gray-50 px-4 text-gray-400">
                <Search size={20} />
              </div>
              <input
                type="text"
                placeholder="Cherchez un produit, une marque ou une catégorie"
                className="flex-grow h-12 px-2 bg-gray-50 outline-none text-sm placeholder:text-gray-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button className="bg-brand-gold text-white px-8 font-bold text-sm uppercase tracking-wider hover:bg-brand-gold-light transition-colors">
                Rechercher
              </button>
            </div>
          </form>

          {/* Actions */}
          <div className="flex items-center gap-2 md:gap-6">
            <Link to="/cart" className="flex items-center gap-2 text-gray-700 hover:text-brand-gold transition-colors group relative">
              <div className="p-2 bg-gray-50 rounded-full group-hover:bg-brand-gold/10 transition-colors">
                <ShoppingCart size={22} />
                {totalItems > 0 && (
                  <span className="absolute top-0 right-0 bg-brand-gold text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white font-bold">
                    {totalItems}
                  </span>
                )}
              </div>
              <span className="hidden lg:block text-sm font-semibold">Panier</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Nav Categories Bar - Modern E-commerce */}
      <div className="bg-white border-b hidden md:block overflow-x-auto scrollbar-hide">
        <div className="container mx-auto">
          <ul className="flex items-center px-4 py-2 text-[13px] font-semibold text-gray-600 whitespace-nowrap">
            <li className="mr-8">
              <button className="flex items-center gap-2 text-brand-gold uppercase tracking-wider">
                <Menu size={16} />
                <span>Tous nos rayons</span>
              </button>
            </li>
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.id} className="mr-8">
                <Link to={`/category/${cat.id}`} className="hover:text-brand-gold transition-colors inline-block relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-brand-gold after:transition-all hover:after:w-full">
                  {cat.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 py-3 bg-white border-b">
        <form onSubmit={handleSearch} className="flex relative items-center">
          <div className="absolute left-3 text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            placeholder="Rechercher sur DLEC"
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-gray-100 outline-none text-sm border-none ring-0"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {/* Side Menu (Mobile) */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-[85%] max-w-[320px] bg-white z-[70] md:hidden shadow-2xl flex flex-col"
            >
              <div className="p-6 bg-brand-dark text-white">
                <div className="flex justify-between items-center mb-4">
                  <Link to="/" onClick={() => setIsMenuOpen(false)}>
                    <img src="/logo.svg" alt="DLEC Logo" className="h-8 object-contain brightness-0 invert" />
                  </Link>
                  <button onClick={() => setIsMenuOpen(false)} className="text-white/60 hover:text-white"><X size={24} /></button>
                </div>
              </div>
              
              <div className="flex-grow overflow-y-auto py-6">
                <p className="px-6 text-[11px] font-black text-gray-400 uppercase tracking-widest mb-4">Catégories</p>
                <ul className="space-y-1">
                  {categories.map((cat) => (
                    <li key={cat.id}>
                      <Link 
                        to={`/category/${cat.id}`} 
                        className="flex items-center justify-between px-6 py-4 text-gray-700 font-bold hover:bg-gray-50 active:bg-gray-100 transition-colors"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <span>{cat.name}</span>
                        <ChevronDown size={16} className="-rotate-90 text-gray-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 border-t bg-gray-50">
                <p className="text-xs text-gray-400 mb-4">Besoin d'aide ?</p>
                <Link to="/contact" className="flex items-center gap-3 text-brand-dark font-bold">
                  <PhoneCall size={18} />
                  <span>Contactez-nous</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
