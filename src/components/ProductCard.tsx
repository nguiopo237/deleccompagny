import React, {useState, useMemo} from 'react';
import {
    ShoppingCart, Eye, Heart, CreditCard,
    TrendingUp, Shield, Star, Zap, Clock
} from 'lucide-react';
import {Link, useNavigate} from 'react-router-dom';
import type {Product} from '../types';
import {formatPrice} from '../lib/utils';
import {useCart} from '../context/CartContext';
import {motion, AnimatePresence} from 'framer-motion';

interface ProductCardProps {
    product: Product;
    index?: number;
    featured?: boolean;
    onQuickView?: (product: Product) => void;
}

export default function ProductCard({product, index = 0, featured = false, onQuickView}: ProductCardProps) {
    const {addItem} = useCart();
    const navigate = useNavigate();
    const [isHovered, setIsHovered] = useState(false);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [showNotification, setShowNotification] = useState(false);

    // Simulation d'une remise si non présente dans l'objet product
    const discount = useMemo(() => Math.floor(Math.random() * 20) + 5, []);
    const isOutOfStock = product.stock === 0;

    const handleAction = (e: React.MouseEvent, callback: () => void) => {
        e.preventDefault();
        e.stopPropagation();
        if (isOutOfStock) return;
        callback();
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 2000);
    };

    return (
        <motion.div
            initial={{opacity: 0, y: 20}}
            whileInView={{opacity: 1, y: 0}}
            viewport={{once: true}}
            transition={{duration: 0.4, delay: index * 0.05}}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => setIsHovered(false)}
            className="group relative w-full max-w-[260px] mx-auto"
        >
            <div className={`
        relative h-full overflow-hidden rounded-3xl transition-all duration-500
        bg-white border border-gray-100
        ${isHovered ? 'shadow-[0_20px_50px_rgba(0,0,0,0.12)] -translate-y-2' : 'shadow-sm'}
        ${featured ? 'ring-2 ring-red-500/20' : ''}
      `}>

                {/* Top Badges Area */}
                <div
                    className="absolute top-3 left-3 right-3 z-30 flex justify-between items-start pointer-events-none">
                    <div className="flex flex-col gap-1.5">
                        {featured && (
                            <Badge color="bg-black text-white" icon={<TrendingUp size={10}/>}>
                                PREMIUM
                            </Badge>
                        )}
                        {product.reduct> 0 && !isOutOfStock && (
                            <Badge color="bg-red-600 text-white" icon={<Zap size={10}/>}>
                                -{product.reduct}%
                            </Badge>
                        )}
                    </div>

                    <div className="flex flex-col gap-2 pointer-events-auto">
                        <CircularButton
                            active={isLiked}
                            onClick={(e) => {
                                e.preventDefault();
                                setIsLiked(!isLiked);
                            }}
                        >
                            <Heart size={16} className={isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}/>
                        </CircularButton>

                        {onQuickView && (
                            <CircularButton onClick={(e) => {
                                e.preventDefault();
                                onQuickView(product);
                            }}>
                                <Eye size={16} className="text-gray-600"/>
                            </CircularButton>
                        )}
                    </div>
                </div>

                {/* Product Image Section */}
                <Link to={`/product/${product.id}`} className="block relative h-56 overflow-hidden bg-[#f9f9f9]">
                    <motion.div
                        animate={{scale: isHovered ? 1.1 : 1}}
                        transition={{duration: 0.6, ease: [0.33, 1, 0.68, 1]}}

                    >
                        {!imageLoaded && <div className="absolute inset-0 skeleton-pulse bg-gray-200"/>}
                        <img
                            src={product.images?.[0]}
                            alt={product.name}
                            onLoad={() => setImageLoaded(true)}
                            className={`max-w-full max-h-full object-cover drop-shadow-2xl transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                        />
                    </motion.div>

                    {/* Out of Stock Overlay */}
                    {isOutOfStock && (
                        <div
                            className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center z-10">
              <span
                  className="bg-gray-800 text-white px-3 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase">
                Épuisé
              </span>
                        </div>
                    )}
                </Link>

                {/* Info Section */}
                <div className="p-4 space-y-3">
                    <div className="space-y-1">
                        <div className="flex items-center gap-1">
                            <StarRating rating={product.rate??0} count={product.rate??0}/>
                        </div>
                        <h3 className="font-bold text-gray-800 text-sm line-clamp-2 leading-tight min-h-[40px] group-hover:text-red-600 transition-colors">
                            {product.name}
                        </h3>
                    </div>

                    <div className="flex items-end justify-between">
                        {product.reduct> 0  &&
                            (  <div className="flex flex-col">
                            (<span className="text-[10px] text-gray-400 line-through leading-none mb-1">
                {formatPrice(product.price * 1.2)}
              </span>
                            <span className="text-xl font-black text-gray-900 tracking-tight">
                {formatPrice(product.price)}
              </span>
                        </div>)}

                        {product.stock && product.stock < 5 && !isOutOfStock && (
                            <div
                                className="flex items-center gap-1 text-[10px] font-bold text-orange-600 animate-pulse">
                                <Clock size={10}/>
                                Plus que {product.stock} !
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                            disabled={isOutOfStock}
                            onClick={(e) => handleAction(e, () => addItem(product))}
                            className={`
                flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all
                ${isOutOfStock
                                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                : 'bg-gray-100 text-gray-800 hover:bg-gray-200 active:scale-95'}
              `}
                        >
                            <ShoppingCart size={14}/>
                            Panier
                        </button>

                        <button
                            disabled={isOutOfStock}
                            onClick={(e) => handleAction(e, () => {
                                addItem(product);
                                navigate('/cart');
                            })}
                            className={`
                flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all
                ${isOutOfStock
                                ? 'bg-gray-50 text-gray-300 cursor-not-allowed'
                                : 'bg-red-600 text-white shadow-[0_4px_15px_rgba(220,38,38,0.3)] hover:bg-red-700 active:scale-95'}
              `}
                        >
                            <CreditCard size={14}/>
                            Acheter
                        </button>
                    </div>
                </div>
            </div>

            {/* Floating Notification */}
            <AnimatePresence>
                {showNotification && (
                    <motion.div
                        initial={{opacity: 0, y: 10, scale: 0.9}}
                        animate={{opacity: 1, y: -40, scale: 1}}
                        exit={{opacity: 0, scale: 0.9}}
                        className="absolute left-0 right-0 top-0 flex justify-center z-50 pointer-events-none"
                    >
                        <div
                            className="bg-black text-white px-4 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full animate-ping"/>
                            Produit ajouté !
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

// --- Sous-composants utilitaires ---

function Badge({children, color, icon}: { children: React.ReactNode, color: string, icon?: React.ReactNode }) {
    return (
        <div className={`${color} px-2 py-1 rounded-md text-[9px] font-black flex items-center gap-1 shadow-sm`}>
            {icon}
            {children}
        </div>
    );
}

function CircularButton({children, onClick, active = false}: {
    children: React.ReactNode,
    onClick: (e: any) => void,
    active?: boolean
}) {
    return (
        <motion.button
            whileHover={{scale: 1.1}}
            whileTap={{scale: 0.9}}
            onClick={onClick}
            className={`
        w-8 h-8 rounded-full flex items-center justify-center transition-all shadow-md backdrop-blur-md
        ${active ? 'bg-red-50' : 'bg-white/90 hover:bg-white'}
      `}
        >
            {children}
        </motion.button>
    );
}

function StarRating({rating, count}: { rating: number, count: number }) {
    return (
        <div className="flex items-center gap-1.5">
            <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                    <Star
                        key={i}
                        size={10}
                        className={`${i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`}
                    />
                ))}
            </div>
            <span className="text-[9px] font-medium text-gray-400">({count})</span>
        </div>
    );
}