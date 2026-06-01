import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  LayoutDashboard, 
  Package, 
  List, 
  Image as ImageIcon, 
  ShoppingBag, 
  LogOut,
  Plus,
  Trash2,
  Edit2,
  ArrowLeft,
  Sparkles,
  Eye,
  EyeOff,
  Upload
} from 'lucide-react';
import { collection, onSnapshot, query, addDoc, deleteDoc, doc, updateDoc, orderBy } from 'firebase/firestore';
import type { Category, Product, Banner, Order } from '../types';
import { formatPrice } from '../lib/utils';

export default function AdminDashboard() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Safety timeout to prevent infinite loading
    const timeout = setTimeout(() => {
      if (loading) {
        setLoading(false);
        if (!user) {
          setAuthError("Le service d'authentification met trop de temps à répondre. Veuillez vous reconnecter.");
          navigate('/login');
        }
      }
    }, 10000);

    const unsub = onAuthStateChanged(auth, (u) => {
      clearTimeout(timeout);
      if (!u) {
        navigate('/login');
      } else {
        setUser(u);
      }
      setLoading(false);
    }, (err) => {
      clearTimeout(timeout);
      console.error("Auth state changed error:", err);
      setAuthError(err.message);
      setLoading(false);
    });

    return () => {
      unsub();
      clearTimeout(timeout);
    };
  }, [navigate]);

  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 gap-6">
      <div className="w-16 h-16 border-4 border-brand-gold border-t-transparent rounded-full animate-spin" />
      <div className="text-center">
        <p className="font-black text-brand-dark uppercase tracking-[0.3em] text-sm">Chargement Admin</p>
        <p className="text-xs text-gray-400 mt-2 font-bold italic">Vérification de la connexion sécurisée...</p>
      </div>
    </div>
  );

  if (authError && !user) return (
    <div className="min-h-screen flex items-center justify-center p-8 bg-gray-50">
      <div className="bg-white p-10 rounded-[2.5rem] border border-red-100 max-w-md text-center shadow-2xl">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <LogOut size={32} />
        </div>
        <h2 className="text-brand-dark font-black text-2xl mb-4 tracking-tighter">Accès Interrompu</h2>
        <p className="text-gray-500 mb-8 font-medium leading-relaxed">{authError}</p>
        <button 
          onClick={() => navigate('/login')} 
          className="w-full bg-brand-dark text-white py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-brand-gold transition-all shadow-xl"
        >
          Retour à la connexion
        </button>
      </div>
    </div>
  );

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-gold border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-bold text-gray-400 text-sm italic">Redirection vers la connexion...</p>
      </div>
    </div>
  );

  const sidebarItems = [
    { label: 'Vue générale', path: '/admin', icon: LayoutDashboard },
    { label: 'Produits', path: '/admin/products', icon: Package },
    { label: 'Catégories', path: '/admin/categories', icon: List },
    { label: 'Bannières', path: '/admin/banners', icon: ImageIcon },
    { label: 'Commandes', path: '/admin/orders', icon: ShoppingBag },
  ];

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-brand-dark text-white flex flex-col hidden lg:flex shadow-2xl">
        <div className="p-8 border-b border-white/5">
          <img src="/logo.svg" alt="DLEC Logo" className="h-10 object-contain mb-2 brightness-0 invert" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling?.classList.remove('hidden'); }} />
          <h2 className="hidden font-black text-2xl tracking-tighter">DLEC<span className="text-brand-gold">.</span> ADMIN</h2>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 opacity-60">{user.email}</p>
        </div>
        <nav className="flex-grow p-6 space-y-2">
          {sidebarItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all font-bold text-sm ${
                location.pathname === item.path ? 'bg-brand-gold text-white shadow-lg shadow-brand-gold/20' : 'hover:bg-white/5 text-gray-400 hover:text-white'
              }`}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={() => signOut(auth)}
            className="flex items-center gap-3 w-full px-6 py-4 text-red-400 hover:bg-red-500 hover:text-white rounded-2xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-screen overflow-y-auto">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white px-4 py-3 flex items-center justify-between border-b sticky top-0 z-10">
          <h2 className="font-bold uppercase tracking-tighter">DLEC Panel</h2>
          <button onClick={() => signOut(auth)} className="text-red-500"><LogOut size={24} /></button>
        </div>

        <div className="p-6 lg:p-10">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/products" element={<ProductsManager />} />
            <Route path="/categories" element={<CategoriesManager />} />
            <Route path="/banners" element={<BannersManager />} />
            <Route path="/orders" element={<OrdersTracker />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

function Overview() {
  const [counts, setCounts] = useState({ products: 0, orders: 0, categories: 0 });

  useEffect(() => {
    const qProducts = query(collection(db, 'products'));
    const qOrders = query(collection(db, 'orders'));
    const qCategories = query(collection(db, 'categories'));

    const unsubProducts = onSnapshot(qProducts, (s) => 
      setCounts(prev => ({ ...prev, products: s.size })),
      (e) => handleFirestoreError(e, OperationType.GET, 'products')
    );
    const unsubOrders = onSnapshot(qOrders, (s) => 
      setCounts(prev => ({ ...prev, orders: s.size })),
      (e) => handleFirestoreError(e, OperationType.GET, 'orders')
    );
    const unsubCategories = onSnapshot(qCategories, (s) => 
      setCounts(prev => ({ ...prev, categories: s.size })),
      (e) => handleFirestoreError(e, OperationType.GET, 'categories')
    );
    return () => {
      unsubProducts();
      unsubOrders();
      unsubCategories();
    };
  }, []);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-2">
        <span className="text-brand-gold font-black text-[10px] uppercase tracking-[0.4em]">Administration</span>
        <h1 className="text-4xl font-black tracking-tighter text-brand-dark">Tableau de bord</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <OverviewCard 
          label="Produits actifs" 
          count={counts.products} 
          color="bg-brand-gold" 
          icon={<Package size={24} />} 
        />
        <OverviewCard 
          label="Commandes reçues" 
          count={counts.orders} 
          color="bg-green-500" 
          icon={<ShoppingBag size={24} />} 
        />
        <OverviewCard 
          label="Rayons actifs" 
          count={counts.categories} 
          color="bg-blue-500" 
          icon={<List size={24} />} 
        />
      </div>
      
      <div className="bg-white p-10 rounded-[2.5rem] shadow-premium border border-gray-100 flex flex-col md:flex-row items-center gap-10">
        <div className="bg-brand-gold/5 p-8 rounded-[2rem] text-brand-gold shrink-0">
          <Sparkles size={48} />
        </div>
        <div className="flex-grow space-y-4">
          <h3 className="text-2xl font-black tracking-tighter">Bienvenue dans votre nouvel espace</h3>
          <p className="text-gray-500 font-medium leading-relaxed max-w-2xl">
            Gérez votre boutique en temps réel. Mettez à jour vos prix, suivez vos commandes WhatsApp et personnalisez vos bannières publicitaires pour booster vos ventes.
          </p>
          <div className="flex gap-4 pt-2">
            <button 
              onClick={setupInitialData}
              className="bg-brand-dark text-white px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[11px] hover:bg-brand-gold transition-all shadow-xl active:scale-95"
            >
              Initialiser les données
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function OverviewCard({ label, count, color, icon }: { label: string, count: number, color: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white p-8 rounded-[2rem] shadow-premium border border-gray-100 group hover:border-brand-gold transition-all duration-500 overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-24 h-24 ${color} opacity-[0.03] rounded-bl-[4rem] group-hover:scale-150 transition-transform duration-700`} />
      <div className="space-y-4 relative z-10">
        <div className={`w-12 h-12 ${color} text-white flex items-center justify-center rounded-2xl shadow-lg`}>
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
          <h3 className="text-5xl font-black tracking-tighter text-brand-dark">{count}</h3>
        </div>
      </div>
    </div>
  );
}

async function setupInitialData() {
  const categories = [
    { name: ' Salons & Séjours', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800', order: 1 },
    { name: 'Électroménager', image: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800', order: 2 },
    { name: 'Matériel Médical', image: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800', order: 3 },
    { name: 'Cuisine & Art de table', image: 'https://images.unsplash.com/photo-1556911220-e15224bbaf39?auto=format&fit=crop&q=80&w=800', order: 4 },
    { name: 'Chambres à Coucher', image: 'https://images.unsplash.com/photo-1505691938895-1758d7eaa511?auto=format&fit=crop&q=80&w=800', order: 5 },
    { name: 'Espace Bureau', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=800', order: 6 },
  ];

  const banners = [
    { 
      title: 'Collection Luxe 2024', 
      subtitle: 'Transformez votre salon en un espace d\'exception', 
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200', 
      type: 'home_carousel' as const, 
      order: 1 
    },
    { 
      title: 'Électroménager de Pointe', 
      subtitle: 'La technologie au service de votre cuisine quotidienne', 
      image: 'https://images.unsplash.com/photo-1556911220-e15224bbaf39?auto=format&fit=crop&q=80&w=1200', 
      type: 'home_carousel' as const, 
      order: 2 
    },
    { 
      title: 'Matériel Médical Certifié', 
      subtitle: 'Votre santé, notre priorité absolue au Cameroun', 
      image: 'https://images.unsplash.com/photo-1576091160550-217359f4ecf8?auto=format&fit=crop&q=80&w=1200', 
      type: 'home_carousel' as const, 
      order: 3 
    },
    { 
      title: 'Vente Flash Mobilier', 
      subtitle: 'Jusqu\'à -40% sur une sélection de canapés et tables', 
      image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=1200', 
      type: 'promo_banner' as const, 
      order: 1 
    },
    { 
      title: 'Offre Spéciale Santé', 
      subtitle: 'Livraison gratuite sur tout le matériel médical ce mois-ci', 
      image: 'https://images.unsplash.com/photo-1516549221187-df7ef633452d?auto=format&fit=crop&q=80&w=1200', 
      type: 'promo_banner' as const, 
      order: 2 
    },
  ];

  try {
    // Add banners
    for (const banner of banners) {
      await addDoc(collection(db, 'banners'), banner).catch(e => handleFirestoreError(e, OperationType.WRITE, 'banners'));
    }

    for (const cat of categories) {
      const catRef = await addDoc(collection(db, 'categories'), cat).catch(e => handleFirestoreError(e, OperationType.WRITE, 'categories'));
      if (!catRef) continue;
      
      let sampleProducts: any[] = [];
      
      if (cat.name === 'Salons & Séjours') {
        sampleProducts = [
          { name: 'Canapé Royal Velours', price: 450000, description: 'Un canapé d\'exception pour votre salon. Confort inégalé et design royal.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 5, createdAt: new Date().toISOString() },
          { name: 'Table Basse Marbre Blanc', price: 125000, description: 'Design épuré et moderne avec un plateau en marbre véritable.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&q=80&w=800'], isBestSeller: false, stock: 10, createdAt: new Date().toISOString() },
          { name: 'Fauteuil Club Cuir', price: 185000, description: 'L\'élégance du cuir vieilli pour votre coin lecture.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 4, createdAt: new Date().toISOString() }
        ];
      } else if (cat.name === 'Électroménager') {
        sampleProducts = [
          { name: 'Réfrigérateur Américain LG', price: 850000, description: 'Grande capacité et économie d\'énergie Inverter.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 3, createdAt: new Date().toISOString() },
          { name: 'Machine à Laver Samsung 9kg', price: 320000, description: 'Lavage intelligent avec technologie EcoBubble.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1626806819282-2c1dc01a5e0c?auto=format&fit=crop&q=80&w=800'], isBestSeller: false, stock: 8, createdAt: new Date().toISOString() },
          { name: 'Micro-ondes Digital 25L', price: 75000, description: 'Cuisson rapide et uniforme.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1585232004423-244e0e6904e3?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 15, createdAt: new Date().toISOString() }
        ];
      } else if (cat.name === 'Matériel Médical') {
        sampleProducts = [
          { name: 'Tensiomètre Digital OMRON', price: 35000, description: 'Précision clinique à domicile. Marque recommandée par les médecins.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1615461066841-6116ecaabb04?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 50, createdAt: new Date().toISOString() },
          { name: 'Fauteuil Roulant Standard', price: 150000, description: 'Léger, pliable et extrêmement robuste.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&q=80&w=800'], isBestSeller: false, stock: 12, createdAt: new Date().toISOString() },
          { name: 'Lit Médicalisé Électrique', price: 1250000, description: 'Confort optimal pour les soins à domicile.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1622322521798-25134bed3079?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 2, createdAt: new Date().toISOString() }
        ];
      } else if (cat.name === 'Chambres à Coucher') {
        sampleProducts = [
          { name: 'Lit Complet Design Zen', price: 380000, description: 'Cadre de lit en bois massif avec chevet intégré.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1505693413171-ad1b4f9445f5?auto=format&fit=crop&q=80&w=800'], isBestSeller: true, stock: 6, createdAt: new Date().toISOString() },
          { name: 'Matelas Orthopédique Lux', price: 155000, description: 'Soutien parfait pour votre dos toute la nuit.', categoryId: catRef.id, images: ['https://images.unsplash.com/photo-1585435421671-0c16764628ce?auto=format&fit=crop&q=80&w=800'], isBestSeller: false, stock: 10, createdAt: new Date().toISOString() }
        ];
      } else {
        sampleProducts = [
          { name: `Collection Premium ${cat.name}`, price: 95000, description: `Sélection exclusive de la catégorie ${cat.name}.`, categoryId: catRef.id, images: [cat.image], isBestSeller: Math.random() > 0.5, stock: 20, createdAt: new Date().toISOString() }
        ];
      }

      for (const prod of sampleProducts) {
        await addDoc(collection(db, 'products'), prod).catch(e => handleFirestoreError(e, OperationType.WRITE, 'products'));
      }
    }
    alert('Boutique DLEC Company Sarl initialisée avec succès avec tous les rayons !');
  } catch (error) {
    console.error(error);
  }
}

const initialProductFormState = {
  name: '',
  description: '',
  price: '',
  images: [] as string[],
  categoryId: '',
  isBestSeller: false,
  isVisible: true,
  stock: '10'
};

function ProductsManager() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState(initialProductFormState);
  const [externalImageUrl, setExternalImageUrl] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 800000) {
      alert("L'image est trop lourde (max 800KB). Veuillez compresser l'image ou utiliser une URL.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      setFormData(prev => ({ 
        ...prev, 
        images: [...prev.images, base64String] 
      }));
    };
    reader.readAsDataURL(file);
    // Reset input
    e.target.value = '';
  };

  useEffect(() => {
    const unsubProducts = onSnapshot(collection(db, 'products'), (s) => 
      setProducts(s.docs.map(d => ({ id: d.id, ...d.data() } as Product))),
      (e) => handleFirestoreError(e, OperationType.GET, 'products')
    );
    const unsubCategories = onSnapshot(collection(db, 'categories'), (s) => 
      setCategories(s.docs.map(d => ({ id: d.id, ...d.data() } as Category))),
      (e) => handleFirestoreError(e, OperationType.GET, 'categories')
    );
    return () => {
      unsubProducts();
      unsubCategories();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (formData.images.length === 0) {
        throw new Error("Au moins une image est requise.");
      }

      const priceNum = parseFloat(formData.price);
      if (isNaN(priceNum)) throw new Error("Le prix doit être un nombre.");

      const data = {
        name: formData.name,
        description: formData.description,
        price: priceNum,
        stock: parseInt(formData.stock) || 0,
        images: formData.images,
        categoryId: formData.categoryId,
        isBestSeller: formData.isBestSeller,
        isVisible: formData.isVisible,
        updatedAt: new Date().toISOString()
      };

      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), data);
      } else {
        await addDoc(collection(db, 'products'), { 
          ...data, 
          createdAt: new Date().toISOString() 
        });
      }
      
      setFormData(initialProductFormState);
      setShowForm(false);
      setEditingId(null);
    } catch (err: any) {
      setError(err.message || "Une erreur est survenue lors de l'enregistrement.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (p: Product) => {
    setFormData({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      images: Array.isArray(p.images) ? [...p.images] : [],
      categoryId: p.categoryId,
      isBestSeller: p.isBestSeller || false,
      isVisible: p.isVisible !== false,
      stock: (p.stock || 0).toString()
    });
    setEditingId(p.id);
    setShowForm(true);
    setError(null);
  };

  const cancelEdit = () => {
    setFormData(initialProductFormState);
    setEditingId(null);
    setShowForm(false);
    setError(null);
  };

  const deleteProduct = async (id: string) => {
    if (window.confirm('Supprimer ce produit ?')) {
      try {
        await deleteDoc(doc(db, 'products', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${id}`);
      }
    }
  };

  const toggleVisibility = async (p: Product) => {
    try {
      await updateDoc(doc(db, 'products', p.id), { isVisible: !(p.isVisible ?? true) });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${p.id}`);
    }
  };

  const toggleBestSeller = async (p: Product) => {
    try {
      await updateDoc(doc(db, 'products', p.id), { isBestSeller: !p.isBestSeller });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${p.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Produits</h1>
        <button 
          onClick={showForm ? cancelEdit : () => setShowForm(true)}
          className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors ${
            showForm ? 'bg-gray-200 text-gray-700' : 'bg-brand-gold text-white'
          }`}
        >
          {showForm ? <ArrowLeft size={20} /> : <Plus size={20} />}
          {showForm ? 'Annuler' : 'Ajouter un produit'}
        </button>
      </div>

      {showForm ? (
        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border space-y-6 max-w-2xl">
          <h2 className="text-xl font-bold border-b pb-4">
            {editingId ? 'Modifier le produit' : 'Nouveau produit'}
          </h2>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-lg text-sm font-bold border border-red-100 italic">
              Erreur: {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Nom du produit</label>
              <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-3 rounded-lg border shadow-sm focus:ring-2 focus:ring-brand-gold outline-none" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Catégorie</label>
              <select required value={formData.categoryId} onChange={e => setFormData({...formData, categoryId: e.target.value})} className="w-full p-3 rounded-lg border shadow-sm">
                <option value="">Sélectionner</option>
                {Array.isArray(categories) && categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Prix (FCFA)</label>
              <input required type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full p-3 rounded-lg border shadow-sm" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase">Stock</label>
              <input required type="number" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full p-3 rounded-lg border shadow-sm" />
            </div>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-3 rounded-lg border shadow-sm h-24" />
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-gray-500 uppercase">Images du produit</label>
            
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
              {formData.images.map((img, idx) => (
                <div key={idx} className="relative aspect-square border rounded-lg overflow-hidden bg-gray-50 group">
                  <img src={img} className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                    className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
              <label className="aspect-square border-2 border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-brand-gold hover:bg-brand-gold/5 cursor-pointer transition-all">
                <Upload size={24} className="text-gray-400" />
                <span className="text-[10px] font-bold text-gray-500 uppercase">Ajouter</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] text-gray-400 font-bold uppercase">Ou ajouter une URL d'image</p>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="https://..." 
                  className="flex-grow p-2 text-xs border rounded-lg"
                  value={externalImageUrl}
                  onChange={(e) => setExternalImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const val = externalImageUrl.trim();
                      if (val) {
                        setFormData(prev => ({ ...prev, images: [...prev.images, val] }));
                        setExternalImageUrl('');
                      }
                    }
                  }}
                />
                <button 
                  type="button"
                  onClick={() => {
                    const val = externalImageUrl.trim();
                    if (val) {
                      setFormData(prev => ({ ...prev, images: [...prev.images, val] }));
                      setExternalImageUrl('');
                    }
                  }}
                  className="px-4 py-2 bg-brand-dark text-white text-xs font-bold rounded-lg"
                >
                  Ajouter URL
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={formData.isVisible} onChange={e => setFormData({...formData, isVisible: e.target.checked})} className="w-5 h-5 accent-brand-gold" />
              <span className="font-bold text-gray-700">Produit visible sur le site</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={formData.isBestSeller} onChange={e => setFormData({...formData, isBestSeller: e.target.checked})} className="w-5 h-5 accent-brand-gold" />
              <span className="font-bold text-gray-700">Afficher dans Meilleures Ventes</span>
            </label>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className={`w-full py-4 rounded-xl font-black uppercase tracking-[0.2em] text-xs shadow-xl transition-all flex items-center justify-center gap-3 ${
              isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-brand-dark text-white hover:bg-brand-gold'
            }`}
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : null}
            {editingId ? 'Mettre à jour le produit' : 'Enregistrer le produit'}
          </button>
        </form>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Produit</th>
                <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Prix</th>
                <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">M. Vente</th>
                <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Visibilité</th>
                <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      {p.images && p.images.length > 0 ? (
                        <img src={p.images[0]} className="w-12 h-12 object-cover rounded shadow-sm" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center text-[8px] text-gray-400 font-bold uppercase">No Image</div>
                      )}
                      <div>
                        <p className="font-bold">{p.name}</p>
                        <p className="text-xs text-gray-500">{categories.find(c => c.id === p.categoryId)?.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-bold text-brand-gold">{formatPrice(p.price)}</td>
                  <td className="px-6 py-4">
                    <input type="checkbox" checked={p.isBestSeller} onChange={() => toggleBestSeller(p)} className="w-5 h-5 accent-brand-gold" />
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => toggleVisibility(p)}
                      className={`p-2 rounded-lg transition-colors ${p.isVisible !== false ? 'text-green-500 bg-green-50' : 'text-gray-400 bg-gray-50'}`}
                      title={p.isVisible !== false ? 'Masquer' : 'Afficher'}
                    >
                      {p.isVisible !== false ? <Eye size={18} /> : <EyeOff size={18} />}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-4">
                      <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-600"><Edit2 size={18} /></button>
                      <button onClick={() => deleteProduct(p.id)} className="text-red-500 hover:text-red-600"><Trash2 size={18} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CategoriesManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
    return onSnapshot(q, (s) => 
      setCategories(s.docs.map(d => ({ id: d.id, ...d.data() } as Category))),
      (e) => handleFirestoreError(e, OperationType.GET, 'categories')
    );
  }, []);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'categories'), { name, image, order: categories.length + 1 });
      setName('');
      setImage('');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'categories');
    }
  };

  const deleteCategory = async (id: string) => {
    if (window.confirm('Supprimer cette catégorie ?')) {
      try {
        await deleteDoc(doc(db, 'categories', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${id}`);
      }
    }
  };

  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-bold">Catégories</h1>
      
      <form onSubmit={addCategory} className="bg-white p-8 rounded-2xl shadow-sm border grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Nom de la catégorie</label>
          <input required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 rounded-lg border" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-bold text-gray-500 uppercase">Image (URL ou upload)</label>
          <div className="flex flex-col gap-2">
            <input required value={image} onChange={e => setImage(e.target.value)} className="w-full p-3 rounded-lg border text-xs" placeholder="URL de l'image" />
            <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors text-[10px] font-black uppercase border border-dashed border-gray-300">
              <Upload size={14} />
              <span>Charger depuis l'appareil</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>
        <button type="submit" className="bg-brand-gold text-white py-3 rounded-lg font-bold">Ajouter</button>
      </form>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
        {categories.map(c => (
          <div key={c.id} className="bg-white rounded-xl shadow-sm border p-4 relative group">
            <img src={c.image} className="w-full aspect-square object-cover rounded-lg mb-3" />
            <p className="font-bold text-center text-sm">{c.name}</p>
            <button 
              onClick={() => deleteCategory(c.id)}
              className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function BannersManager() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [formData, setFormData] = useState({ 
    image: '', 
    title: '', 
    subtitle: '', 
    type: 'home_carousel' as Banner['type'],
    backgroundColor: '#E30613',
    textColor: '#ffffff',
    targetUrl: '',
    isActive: true
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, image: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    return onSnapshot(collection(db, 'banners'), (s) => 
      setBanners(s.docs.map(d => ({ id: d.id, ...d.data() } as Banner))),
      (e) => handleFirestoreError(e, OperationType.GET, 'banners')
    );
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = { ...formData, order: banners.length + 1, updatedAt: new Date().toISOString() };
      if (editingId) {
        await updateDoc(doc(db, 'banners', editingId), data);
      } else {
        await addDoc(collection(db, 'banners'), { ...data, createdAt: new Date().toISOString() });
      }
      setFormData({ 
        image: '', 
        title: '', 
        subtitle: '', 
        type: 'home_carousel',
        backgroundColor: '#E30613',
        textColor: '#ffffff',
        targetUrl: '',
        isActive: true
      });
      setEditingId(null);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'banners');
    }
  };

  const editBanner = (b: Banner) => {
    setFormData({
      image: b.image || '',
      title: b.title || '',
      subtitle: b.subtitle || '',
      type: b.type,
      backgroundColor: b.backgroundColor || '#E30613',
      textColor: b.textColor || '#ffffff',
      targetUrl: b.targetUrl || '',
      isActive: b.isActive !== false
    });
    setEditingId(b.id);
  };

  const toggleStatus = async (b: Banner) => {
    try {
      await updateDoc(doc(db, 'banners', b.id), { isActive: !b.isActive });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `banners/${b.id}`);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Gestion des Bannières & Promos ✨</h1>
      </div>
      
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm border space-y-6 max-w-2xl">
        <h2 className="text-lg font-bold border-b pb-4">{editingId ? 'Modifier' : 'Ajouter'} une promotion</h2>
        
        <div className="grid grid-cols-2 gap-4">
           <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Type d'affichage</label>
            <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full p-3 rounded-lg border">
              <option value="home_carousel">Carousel Accueil (Grand format)</option>
              <option value="promo_banner">Carte Promotionnelle (Milieu)</option>
              <option value="category_banner">Bannière Catégorie</option>
              <option value="promo_bar">Bannière supérieure flottante (Barre Top)</option>
              <option value="small_banner">Bannière Rectangle (Petit format / Home)</option>
            </select>
          </div>
          
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Image (Pour visuel rectangle)</label>
            <p className="text-[9px] text-gray-400 italic">Recommandé : 1000x150px pour la barre flottante zone fixe, 1200x400px pour les autres.</p>
            <div className="flex flex-col gap-2">
              <input value={formData.image} onChange={e => setFormData({...formData, image: e.target.value})} className="w-full p-3 rounded-lg border text-xs" placeholder="URL de l'image" />
              <label className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg cursor-pointer transition-colors text-[10px] font-black uppercase border border-dashed border-gray-300">
                <Upload size={14} />
                <span>Charger</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Titre / Message principal {!formData.image && <span className="text-red-500">*</span>}</label>
            <input required={!formData.image} value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full p-3 rounded-lg border" placeholder="Ex: Livraison gratuite dès 50.000 FCFA" />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Sous-titre / Détails (Optionnel)</label>
            <input value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} className="w-full p-3 rounded-lg border" placeholder="Ex: Offre valable jusqu'à la fin de la semaine" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">URL de destination</label>
            <input value={formData.targetUrl} onChange={e => setFormData({...formData, targetUrl: e.target.value})} className="w-full p-3 rounded-lg border" placeholder="/category/..." />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Couleur Fond</label>
            <div className="flex gap-2">
              <input type="color" value={formData.backgroundColor} onChange={e => setFormData({...formData, backgroundColor: e.target.value})} className="h-12 w-12 rounded border p-1" />
              <input value={formData.backgroundColor} onChange={e => setFormData({...formData, backgroundColor: e.target.value})} className="flex-grow p-3 rounded-lg border text-xs" />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Couleur Texte</label>
            <div className="flex gap-2">
              <input type="color" value={formData.textColor} onChange={e => setFormData({...formData, textColor: e.target.value})} className="h-12 w-12 rounded border p-1" />
              <input value={formData.textColor} onChange={e => setFormData({...formData, textColor: e.target.value})} className="flex-grow p-3 rounded-lg border text-xs" />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5 accent-brand-gold" />
          <label htmlFor="isActive" className="text-sm font-bold text-gray-700">Activer cette promotion immédiatement</label>
        </div>

        <div className="flex gap-4">
          <button type="submit" className="flex-grow py-3 bg-brand-gold text-white rounded-lg font-bold shadow-xl hover:bg-brand-gold-light transition-all">
            {editingId ? 'Enregistrer les modifications' : 'Ajouter la bannière'}
          </button>
          {editingId && (
            <button 
              type="button" 
              onClick={() => {
                setEditingId(null);
                setFormData({ image: '', title: '', subtitle: '', type: 'home_carousel', backgroundColor: '#E30613', textColor: '#ffffff', targetUrl: '', isActive: true });
              }}
              className="px-6 py-3 bg-gray-100 text-gray-500 rounded-lg font-bold"
            >
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map(b => (
          <div key={b.id} className={`bg-white rounded-xl overflow-hidden shadow-sm border transition-shadow hover:shadow-md ${!b.isActive ? 'opacity-60 grayscale' : ''}`}>
            {b.image ? (
              <img src={b.image} className="w-full h-32 object-cover" />
            ) : (
              <div 
                className="w-full h-12 flex items-center justify-center p-4"
                style={{ backgroundColor: b.backgroundColor || '#eee', color: b.textColor || '#000' }}
              >
                <p className="text-[10px] font-black uppercase tracking-widest truncate">{b.title}</p>
              </div>
            )}
            <div className="p-4 flex justify-between items-center">
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{b.title || 'Sans titre'}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-black bg-gray-100 px-2 py-0.5 rounded uppercase tracking-tighter text-gray-500">{b.type}</span>
                  {!b.isActive && <span className="text-[9px] font-black bg-red-50 px-2 py-0.5 rounded uppercase tracking-tighter text-red-500">Inactif</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => toggleStatus(b)}
                  className={`p-2 rounded-lg transition-colors ${b.isActive ? 'text-green-500 bg-green-50' : 'text-red-400 bg-red-50'}`}
                  title={b.isActive ? 'Désactiver' : 'Activer'}
                >
                  {b.isActive ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                <button onClick={() => editBanner(b)} className="text-blue-500 hover:text-blue-600 p-2"><Edit2 size={18} /></button>
                <button 
                  onClick={async () => {
                    if(window.confirm('Supprimer cette bannière ?')) {
                      try {
                        await deleteDoc(doc(db, 'banners', b.id));
                      } catch (err) {
                        handleFirestoreError(err, OperationType.DELETE, `banners/${b.id}`);
                      }
                    }
                  }}
                  className="text-red-500 hover:text-red-600 p-2"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersTracker() {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (s) => 
      setOrders(s.docs.map(d => ({ id: d.id, ...d.data() } as Order))),
      (e) => handleFirestoreError(e, OperationType.GET, 'orders')
    );
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Commandes Tracking</h1>
      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Client</th>
              <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Date Livraison</th>
              <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Total</th>
              <th className="px-6 py-4 font-bold text-sm uppercase text-gray-500">Détails</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders.map(o => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <p className="font-bold uppercase text-xs tracking-tight">{o.customer.firstName} {o.customer.lastName}</p>
                  <p className="text-xs text-gray-500">{o.customer.phone}</p>
                </td>
                <td className="px-6 py-4 text-sm">
                  {o.customer.deliveryDate} à {o.customer.deliveryTime}
                </td>
                <td className="px-6 py-4 font-bold text-brand-gold">{formatPrice(o.total)}</td>
                <td className="px-6 py-4">
                  <div className="text-xs text-gray-500">
                    {o.items.map(item => `- ${item.name} (x${item.quantity})`).join(', ')}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <div className="p-10 text-center text-gray-400">Aucune commande loguée pour le moment.</div>}
      </div>
    </div>
  );
}
