import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { formatPrice, getWhatsAppUrl } from '../lib/utils';
import { Trash2, ShoppingBag, MessageSquare, Phone, MapPin, Calendar, Clock, CreditCard, ArrowLeft, ShieldCheck, Truck } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export default function CartPage() {
  const { items, total, removeItem, updateQuantity, clearCart } = useCart();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    city: '',
    neighborhood: '',
    phone: '',
    deliveryDate: '',
    deliveryTime: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    
    setIsSubmitting(true);
    try {
      const orderPath = 'orders';
      const order = {
        items,
        customer: formData,
        total,
        timestamp: new Date().toISOString()
      };
      await addDoc(collection(db, orderPath), order).catch(err => handleFirestoreError(err, OperationType.WRITE, orderPath));

      let message = `*Nouvelle Commande - DLEC Company*\n\n`;
      message += `*👤 Client:* ${formData.firstName} ${formData.lastName}\n`;
      message += `*📞 Téléphone:* ${formData.phone}\n`;
      message += `*📍 Ville:* ${formData.city}, ${formData.neighborhood}\n`;
      message += `*📅 Livraison:* ${formData.deliveryDate} à ${formData.deliveryTime}\n\n`;
      message += `*📦 Produits:*\n`;
      items.forEach(item => {
        message += `- ${item.name} (x${item.quantity}) : ${formatPrice(item.price * item.quantity)}\n`;
      });
      message += `\n*💰 TOTAL: ${formatPrice(total)}*`;

      const url = getWhatsAppUrl('237656123116', message);
      window.open(url, '_blank');
      
      clearCart();
    } catch (error) {
      console.error("Error submitting order:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 flex flex-col items-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white p-12 rounded-[2.5rem] shadow-premium border border-gray-100 max-w-lg w-full text-center space-y-8"
        >
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
            <ShoppingBag size={48} />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-black tracking-tighter">Votre panier est vide</h2>
            <p className="text-gray-400 font-medium">Découvrez nos offres exceptionnelles et commencez votre shopping maintenant.</p>
          </div>
          <Link to="/" className="inline-flex items-center gap-3 bg-brand-dark text-white px-10 py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-xs shadow-xl hover:bg-brand-gold transition-all active:scale-95">
            <ArrowLeft size={16} />
            Retourner à la boutique
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-16">
      <div className="flex flex-col gap-2 mb-12">
        <span className="text-brand-gold font-black text-[10px] uppercase tracking-[0.3em]">Étape finale</span>
        <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-brand-dark flex items-center gap-4">
          Mon Panier
          <span className="text-lg text-gray-300 font-bold">({items.length})</span>
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Recapitulative Section */}
        <div className="lg:col-span-7 space-y-8">
          <div className="bg-white rounded-3xl shadow-premium border border-gray-100 overflow-hidden">
            <div className="p-6 border-b border-gray-50 flex items-center justify-between">
              <h3 className="font-black uppercase tracking-widest text-xs text-gray-400">Articles sélectionnés</h3>
              <p className="text-xs font-bold text-brand-gold">Livraison offerte*</p>
            </div>
            <div className="divide-y divide-gray-50">
              {items.map((item) => (
                <div key={item.id} className="p-6 md:p-8 flex gap-6 hover:bg-gray-50/50 transition-colors group">
                  <Link to={`/product/${item.id}`} className="w-24 h-24 md:w-32 md:h-32 shrink-0 rounded-2xl overflow-hidden bg-white border border-gray-100 p-2 flex items-center justify-center">
                    <img src={item.images[0]} alt={item.name} className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-500" />
                  </Link>
                  <div className="flex-grow flex flex-col justify-between py-1">
                    <div className="space-y-1">
                      <Link to={`/product/${item.id}`} className="font-bold text-brand-dark text-lg md:text-xl hover:text-brand-gold transition-colors leading-tight line-clamp-2">
                        {item.name}
                      </Link>
                      <p className="text-brand-gold font-black text-lg">{formatPrice(item.price)}</p>
                    </div>
                    <div className="flex items-center justify-between mt-6">
                      <div className="flex items-center bg-gray-100 p-1 rounded-xl">
                        <button 
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-all text-brand-dark"
                        >-</button>
                        <span className="w-10 text-center text-sm font-black">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center hover:bg-white rounded-lg transition-all text-brand-dark"
                        >+</button>
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-red-400 hover:text-red-600 transition-colors p-2 hover:bg-red-50 rounded-xl"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-8 bg-gray-50/50 border-t border-gray-100">
              <div className="flex justify-between items-center text-2xl font-black tracking-tighter">
                <span className="text-gray-400">Total panier</span>
                <span className="text-brand-gold">{formatPrice(total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Checkout Form */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-[2.5rem] shadow-premium border border-brand-gold/20 overflow-hidden sticky top-28">
            <div className="p-8 bg-brand-dark text-white">
              <h3 className="text-2xl font-black tracking-tighter flex items-center gap-3">
                <CreditCard className="text-brand-gold" />
                Commander
              </h3>
              <p className="text-white/50 text-xs font-bold uppercase tracking-widest mt-2 px-1">Finalisation sur WhatsApp</p>
            </div>
            
            <form onSubmit={validateOrder} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <InputWrapper label="Prénom" >
                  <input required name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
                <InputWrapper label="Nom"  >
                  <input required name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <InputWrapper label="Ville" icon={<MapPin size={14} />}>
                  <input required name="city" placeholder="Yaoundé" value={formData.city} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
                <InputWrapper label="Quartier" icon={<MapPin size={14} />}>
                  <input required name="neighborhood" placeholder="Tam-tam" value={formData.neighborhood} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
              </div>

              <InputWrapper label="Téléphone WhatsApp" icon={<Phone size={14} />}>
                <input required name="phone" placeholder="6XX XX XX XX" value={formData.phone} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
              </InputWrapper>

              <div className="grid grid-cols-2 gap-4">
                <InputWrapper label="Date" icon={<Calendar size={14} />}>
                  <input required type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
                <InputWrapper label="Heure" icon={<Clock size={14} />}>
                  <input required type="time" name="deliveryTime" value={formData.deliveryTime} onChange={handleInputChange} className="w-full bg-gray-50 p-4 rounded-xl outline-none font-bold text-sm focus:ring-2 focus:ring-brand-gold transition-all" />
                </InputWrapper>
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-green-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-sm flex items-center justify-center gap-3 hover:bg-green-600 transition-all shadow-xl active:scale-95 disabled:opacity-50"
                >
                  <MessageSquare size={22} />
                  {isSubmitting ? 'Validation...' : 'Valider sur WhatsApp'}
                </button>
              </div>
              
              <div className="flex items-center justify-center gap-4 py-4 border-t border-gray-50">
                <TrustIcon icon={<ShieldCheck size={16} />} text="Sécurisé" />
                <TrustIcon icon={<Truck size={16} />} text="Livraison" />
                <TrustIcon icon={<CreditCard size={16} />} text="Cash à la livraison" />
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function InputWrapper({ label, icon, children }: { label: string, icon?: React.ReactNode, children: React.ReactNode }) {
  return (
    <div className="space-y-1.5 flex-grow">
      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-1.5 px-1">
        {icon}
        {label}
      </label>
      {children}
    </div>
  );
}

function TrustIcon({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest text-gray-400">
      <div className="text-brand-gold">{icon}</div>
      {text}
    </div>
  );
}
