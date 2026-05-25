import React, { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface PromoBanner {
  id: string;
  title: string;
  image?: string;
  subtitle?: string;
  backgroundColor?: string;
  textColor?: string;
  targetUrl?: string;
  isActive: boolean;
  type: string;
}

export default function PromoBar() {
  const [promos, setPromos] = useState<PromoBanner[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'banners'),
      where('type', '==', 'promo_bar')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const promoData = snapshot.docs
        .map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        .filter((b: any) => b.isActive !== false) as PromoBanner[];
      
      console.log('PromoBar data after filter:', promoData);
      setPromos(promoData);
    }, (error) => {
      console.error('PromoBar snapshot error:', error);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (promos.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % promos.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [promos.length]);

  if (!isVisible) return null;

  // If no promos, we don't render anything to avoid empty space
  if (promos.length === 0) return null;

  const currentPromo = promos[currentIndex];

  if (!isVisible || !currentPromo) return null;

  return (
    <div className="relative z-[60] w-full bg-white border-b border-gray-100">
      <div
        style={{ 
          backgroundColor: currentPromo.image ? '#f9f9f9' : (currentPromo.backgroundColor || '#E30613'),
          color: currentPromo.textColor || '#ffffff'
        }}
        className="relative overflow-hidden min-h-[40px] flex items-center justify-center transition-all duration-500"
      >
        <div className="w-full flex justify-center items-center">
          {currentPromo.image ? (
            <Link to={currentPromo.targetUrl || '#'} className="block w-full max-w-[1000px] mx-auto">
              <img 
                src={currentPromo.image} 
                alt={currentPromo.title} 
                className="w-full h-auto object-contain max-h-[60px] sm:max-h-[100px] md:max-h-[150px] mx-auto block"
                onLoad={() => console.log('Promo image loaded')}
                onError={(e) => {
                  console.error('Promo image load error');
                  e.currentTarget.style.display = 'none';
                }}
              />
            </Link>
          ) : (
            <div className="py-2 px-4 flex items-center justify-center gap-4 text-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentPromo.id}
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -10, opacity: 0 }}
                  className="flex flex-col sm:flex-row items-center gap-1 sm:gap-4"
                >
                  <p className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] leading-tight text-center">
                    {currentPromo.title}
                  </p>
                  {currentPromo.subtitle && (
                    <p className="text-[9px] sm:text-[11px] font-bold opacity-90 uppercase tracking-widest hidden sm:block">
                      {currentPromo.subtitle}
                    </p>
                  )}
                  {currentPromo.targetUrl && (
                    <a 
                      href={currentPromo.targetUrl}
                      className="text-[9px] sm:text-[10px] font-black underline underline-offset-2 hover:opacity-80 transition-opacity uppercase"
                    >
                      Voir plus
                    </a>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
        
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-black/10 rounded-full transition-colors flex items-center justify-center bg-white/20 text-current"
          title="Fermer"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}
