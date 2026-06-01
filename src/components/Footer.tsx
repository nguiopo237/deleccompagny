import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Phone, MapPin, Instagram, Youtube, Twitter, CreditCard, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { FaTiktok } from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      {/* Top Footer - Value Props */}
      <div className="border-b border-white/5 py-12">
        <div className="container mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          <FooterFeature icon={<Truck className="text-brand-gold" />} title="Livraison Express" desc="Partout au Cameroun" />
          <FooterFeature icon={<ShieldCheck className="text-brand-gold" />} title="Qualité Garantie" desc="Produits certifiés" />
          <FooterFeature icon={<RefreshCw className="text-brand-gold" />} title="Retours Faciles" desc="Sous 7 jours maximum" />
          <FooterFeature icon={<CreditCard className="text-brand-gold" />} title="Cash à la livraison" desc="Payez après réception" />
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="container mx-auto px-4 py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Brand Info */}
        <div className="md:col-span-4 space-y-6">
          <img src="/logo.svg" alt="DLEC Logo" className="h-12 brightness-0 invert" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
          <h2 className="hidden text-3xl font-black tracking-tighter">DLEC<span className="text-brand-gold">.</span></h2>
          <p className="text-gray-400 text-sm leading-relaxed max-w-sm">
            DLEC Company sarl est votre boutique de référence au Cameroun. Nous vous proposons une large gamme de produits allant du mobilier à l'électroménager.
          </p>
          <div className="flex gap-4">
            <SocialLink
                href="https://wa.me/237656123116"
                icon={<FaWhatsapp size={18} />}
            />
            <SocialLink href="https://www.facebook.com/profile.php?id=100063588380772&mibextid=wwXIfr&mibextid=wwXIfr" icon={<Facebook size={18} />} />
            <SocialLink href="https://www.tiktok.com/@dleccompany/video/7643204209206103314" icon={<FaTiktok size={18} />} />

          </div>
        </div>

        {/* Links Group 1 */}
        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Société</h3>
          <ul className="space-y-4 text-sm font-medium text-gray-400">
            <li><Link to="/about" className="hover:text-brand-gold transition-colors">Notre Histoire</Link></li>
            <li><Link to="/boutiques" className="hover:text-brand-gold transition-colors">Nos Boutiques</Link></li>
            <li><Link to="/recrutement" className="hover:text-brand-gold transition-colors">Carrières</Link></li>
            <li><Link to="/faq" className="hover:text-brand-gold transition-colors">FAQ</Link></li>
          </ul>
        </div>

        {/* Links Group 2 */}
        <div className="md:col-span-2 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Services</h3>
          <ul className="space-y-4 text-sm font-medium text-gray-400">
            <li><Link to="/contact" className="hover:text-brand-gold transition-colors">Service Client</Link></li>
            <li><Link to="/livraison" className="hover:text-brand-gold transition-colors">Livraison</Link></li>
            <li><Link to="/retours" className="hover:text-brand-gold transition-colors">Retours</Link></li>
            <li><Link to="/terms" className="hover:text-brand-gold transition-colors">Conditions</Link></li>
          </ul>
        </div>

        {/* Contact Info */}
        <div className="md:col-span-4 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white">Nous Contacter</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/5 rounded-lg text-brand-gold">
                <MapPin size={18} />
              </div>
              <p className="text-sm text-gray-400 leading-snug">
                Siège central : Yaoundé Cameroun,<br />Quartier Tam-tam
              </p>
            </div>
            <div className="flex items-start gap-4">
              <div className="p-2 bg-white/5 rounded-lg text-brand-gold">
                <Phone size={18} />
              </div>
              <div className="text-sm font-bold text-gray-200">
                <p>+237 656 123 116</p>
                <p>+237 689 56 84 83</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5 py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-[11px] font-bold text-gray-500 uppercase tracking-widest">
          <p>© 2026 DLEC COMPANY SARL. TOUS DROITS RÉSERVÉS.</p>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 grayscale opacity-30">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="Paypal" className="h-3" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-2" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-4" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterFeature({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="flex flex-col items-center md:items-start text-center md:text-left gap-4 group">
      <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center transition-all group-hover:bg-brand-gold group-hover:text-white group-hover:scale-110">
        {icon}
      </div>
      <div>
        <h4 className="text-sm font-black tracking-tight">{title}</h4>
        <p className="text-xs text-gray-500 font-medium mt-1">{desc}</p>
      </div>
    </div>
  );
}

function SocialLink({ href, icon }: { href: string, icon: React.ReactNode }) {
  return (
    <a href={href} className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center text-gray-400 hover:bg-brand-gold hover:text-white transition-all transform hover:-translate-y-1">
      {icon}
    </a>
  );
}
