import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ChevronRight, ShieldCheck, Mail, Phone, MapPin, Clock } from 'lucide-react';

export default function InfoPage() {
  const { pageId } = useParams();

  const getContent = () => {
    switch (pageId) {
      case 'about':
        return {
          title: 'Notre Histoire',
          subtitle: 'L\'excellence au service de votre intérieur',
          content: `DLEC Company sarl est née d'une vision simple : apporter la qualité internationale au marché camerounais. Spécialiste de l'aménagement, nous nous efforçons de dénicher les meilleurs produits pour votre confort quotidien.

          Depuis notre création, nous avons servi des milliers de clients à travers le pays, en mettant un accent particulier sur la fiabilité et le service après-vente. Que ce soit pour meubler votre premier appartement ou équiper une structure médicale moderne, DLEC est votre partenaire de confiance.`
        };
      case 'boutiques':
        return {
          title: 'Nos Points de Vente',
          subtitle: 'Retrouvez-nous partout au Cameroun',
          content: `Nous disposons de plusieurs showrooms pour vous accueillir et vous conseiller dans vos projets d'aménagement :
          
          Showroom Principal : Yaoundé - Quartier Tam-tam (Ouvert de 8h à 18h30)
          Dépôt Logistique : Douala - Zone Industrielle (Sur rendez-vous uniquement)
          
          Venez découvrir la qualité de nos matériaux et tester le confort de nos mobiliers.`
        };
      case 'recrutement':
        return {
          title: 'Nous Rejoindre',
          subtitle: 'Construisez votre carrière chez DLEC',
          content: `Rejoindre DLEC Company, c'est intégrer une équipe dynamique et passionnée. Nous recherchons régulièrement des talents dans les domaines suivants :
          - Commercial & Service Client
          - Logistique & Montage
          - Design d'Intérieur
          - Administration
          
          Envoyez votre candidature spontanée à recrutement@dlec.cm`
        };
      case 'faq':
        return {
          title: 'Foire Aux Questions',
          subtitle: 'Toutes les réponses à vos questions',
          content: `• Comment commander ? Ajoutez vos produits au panier et validez via WhatsApp.
          • Quels sont les délais ? Entre 24h et 72h selon votre ville.
          • Puis-je payer à la livraison ? Oui, pour la majorité de nos produits standards.
          • Les produits sont-ils sous garantie ? Tous nos équipements bénéficient d'une garantie constructeur de 6 à 24 mois.`
        };
      case 'contact':
        return {
          title: 'Service Client',
          subtitle: 'Une équipe à votre écoute 24h/24',
          content: 'Nos conseillers sont disponibles pour répondre à toutes vos questions concernant nos produits, vos commandes ou nos services de livraison.'
        };
      case 'livraison':
        return {
          title: 'Politique de Livraison',
          subtitle: 'Rapide, sûre et partout au Cameroun',
          content: 'Nous livrons dans toutes les grandes villes du Cameroun (Yaoundé, Douala, Bafoussam, Garoua, etc.). Les délais varient entre 24h et 72h selon votre position géographique.'
        };
      case 'retours':
        return {
          title: 'Retours & Remboursements',
          subtitle: 'Votre satisfaction est notre priorité',
          content: 'Vous avez jusqu\'à 7 jours pour retourner un produit qui ne vous conviendrait pas, dans son emballage d\'origine et sans signe d\'utilisation.'
        };
      default:
        return {
          title: 'Informations Légales',
          subtitle: 'Conditions générales et confidentialité',
          content: 'DLEC Company sarl opère en toute transparence selon les lois en vigueur en République du Cameroun.'
        };
    }
  };

  const info = getContent();

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <nav className="mb-12">
        <ol className="flex items-center text-[10px] font-black uppercase tracking-widest text-gray-400 space-x-2">
          <li><Link to="/" className="hover:text-brand-gold transition-colors">Accueil</Link></li>
          <ChevronRight size={10} />
          <li className="text-brand-dark">{info.title}</li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-brand-dark">
                {info.title}
              </h1>
              <p className="text-brand-gold font-bold text-lg md:text-xl uppercase tracking-wider">
                {info.subtitle}
              </p>
            </div>

            <div className="prose prose-lg max-w-none text-gray-500 font-medium leading-relaxed">
              {info.content.split('\n').map((paragraph, i) => (
                <p key={i} className="mb-6">{paragraph}</p>
              ))}
            </div>

            {pageId === 'contact' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
                <ContactCard 
                  icon={<Phone className="text-brand-gold" />}
                  title="Téléphone"
                  value="+237 656 123 116"
                  desc="Conseillers disponibles 7j/7"
                />
                <ContactCard 
                  icon={<Mail className="text-brand-gold" />}
                  title="Email"
                  value="contact@dlec.cm"
                  desc="Réponse sous 24h"
                />
                <ContactCard 
                  icon={<MapPin className="text-brand-gold" />}
                  title="Adresse"
                  value="Yaoundé, Quartier Tam-tam"
                  desc="Visitez notre showroom"
                />
                <ContactCard 
                  icon={<Clock className="text-brand-gold" />}
                  title="Horaires"
                  value="08:00 - 18:30"
                  desc="Lundi au Samedi"
                />
              </div>
            )}
          </motion.div>
        </div>

        <div className="lg:col-span-4">
          <div className="bg-gray-50 p-8 rounded-[2.5rem] sticky top-32 border border-gray-100">
            <h3 className="font-black text-xl mb-6 tracking-tight">Besoin d'autre chose ?</h3>
            <div className="space-y-4">
              <Link to="/contact" className="block p-4 bg-white rounded-2xl border border-gray-100 font-bold text-sm hover:border-brand-gold transition-colors">Service Client</Link>
              <Link to="/livraison" className="block p-4 bg-white rounded-2xl border border-gray-100 font-bold text-sm hover:border-brand-gold transition-colors">Livraison & Délais</Link>
              <Link to="/retours" className="block p-4 bg-white rounded-2xl border border-gray-100 font-bold text-sm hover:border-brand-gold transition-colors">Conditions de retour</Link>
            </div>
            <div className="mt-10 p-6 bg-brand-dark rounded-3xl text-white">
              <ShieldCheck className="text-brand-gold mb-4" size={32} />
              <p className="font-bold text-sm leading-snug">DLEC Garantie la qualité certifiée sur tous ses produits importés.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactCard({ icon, title, value, desc }: { icon: React.ReactNode, title: string, value: string, desc: string }) {
  return (
    <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm hover:shadow-md transition-all">
      <div className="mb-4">{icon}</div>
      <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-1">{title}</h4>
      <p className="text-lg font-black text-brand-dark mb-1">{value}</p>
      <p className="text-xs text-gray-500">{desc}</p>
    </div>
  );
}
