import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { Banner } from '../types';

interface BannerCarouselProps {
  banners: Banner[];
}

export default function BannerCarousel({ banners }: BannerCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (banners.length === 0) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  if (banners.length === 0) return null;

  const next = () => setCurrentIndex((prev) => (prev + 1) % banners.length);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);

  return (
    <div className="relative w-full h-[280px] md:h-[480px] overflow-hidden group bg-gray-100 rounded-2xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="absolute inset-0"
        >
          <img
            src={banners[currentIndex].image}
            alt={banners[currentIndex].title || 'Banner'}
            className="w-full h-full object-cover"
          />
          
          {/* Professional Gradient Overlays */}
          <div className="absolute inset-0 banner-gradient-left hidden md:block" />
          <div className="absolute inset-0 banner-gradient-bottom md:hidden" />

          {/* Content */}
          <div className="absolute inset-0 flex flex-col justify-end md:justify-center p-8 md:px-24 pb-12 md:pb-0">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="max-w-2xl"
            >
              <p className="text-brand-gold font-black uppercase tracking-[0.3em] text-[10px] md:text-sm mb-2 md:mb-4 drop-shadow-sm">
                Exclusivité DLEC
              </p>
              <h2 className="text-white text-3xl md:text-6xl font-extrabold leading-[1.1] text-shadow-sm">
                {banners[currentIndex].title}
              </h2>
              {banners[currentIndex].subtitle && (
                <p className="text-white/80 text-sm md:text-xl mt-4 max-w-lg font-medium drop-shadow-sm line-clamp-2 md:line-clamp-none">
                  {banners[currentIndex].subtitle}
                </p>
              )}
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="mt-6 md:mt-10 px-6 md:px-10 py-3 md:py-4 bg-brand-gold text-white font-black rounded-xl text-xs md:text-sm uppercase tracking-widest shadow-xl flex items-center gap-3 w-fit"
              >
                Acheter maintenant
                <ArrowRight size={18} />
              </motion.button>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Arrows */}
      <button
        onClick={prev}
        className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all z-10 border border-white/20 hidden md:flex"
      >
        <ChevronLeft size={24} />
      </button>
      <button
        onClick={next}
        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-full text-white opacity-0 group-hover:opacity-100 transition-all z-10 border border-white/20 hidden md:flex"
      >
        <ChevronRight size={24} />
      </button>

      {/* Page Indicators */}
      <div className="absolute bottom-8 right-8 md:right-auto md:left-24 flex space-x-3 z-10">
        {banners.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`transition-all duration-500 rounded-full h-1.5 ${
              i === currentIndex ? 'bg-brand-gold w-8' : 'bg-white/30 w-1.5'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
