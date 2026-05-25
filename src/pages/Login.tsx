import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Lock, User, AlertCircle, ArrowRight, Chrome } from 'lucide-react';

export default function Login() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/admin');
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        setError('La fenêtre de connexion a été fermée');
      } else {
        setError('Erreur lors de la connexion Google');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      navigate('/admin');
    } catch (err: any) {
      console.error("Auth Error:", err.code, err.message);
      let message = 'Une erreur est survenue';
      
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        message = 'Identifiants incorrects';
      } else if (err.code === 'auth/email-already-in-use') {
        message = 'Cet email est déjà utilisé';
      } else if (err.code === 'auth/weak-password') {
        message = 'Le mot de passe est trop court (min 6 caractères)';
      } else if (err.code === 'auth/operation-not-allowed') {
        message = "La connexion par email n'est pas activée sur Firebase. Utilisez le bouton Google ci-dessous.";
      } else {
        message = err.message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 uppercase tracking-widest">DLEC Admin</h1>
          <p className="text-gray-500 mt-2">
            {isRegistering ? 'Créez votre compte administrateur' : 'Connectez-vous pour gérer votre boutique'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm">
            <AlertCircle size={20} />
            <p>{error}</p>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-6">
          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Email</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-brand-gold outline-none transition-all"
                placeholder="admin@dlec.cm"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-500 uppercase">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-gray-50 border rounded-xl focus:ring-2 focus:ring-brand-gold outline-none transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-brand-gold text-white rounded-xl font-bold hover:bg-brand-gold/90 transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {loading ? 'Traitement...' : isRegistering ? 'Créer mon compte' : 'Se connecter'}
            {!loading && <ArrowRight size={20} />}
          </button>
        </form>

        <div className="relative my-8 text-center">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
          <span className="relative px-4 bg-white text-xs font-bold text-gray-400 uppercase">Ou</span>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="w-full py-3 border-2 border-gray-100 rounded-xl flex items-center justify-center gap-3 font-semibold hover:bg-gray-50 transition-all"
        >
          <Chrome size={20} />
          Continuer avec Google
        </button>

        <div className="mt-8 pt-6 border-t text-center">
          <button 
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-brand-gold font-semibold hover:underline text-sm"
          >
            {isRegistering ? 'Déjà un compte ? Se connecter' : 'Pas encore de compte ? S\'inscrire'}
          </button>
        </div>
      </div>
    </div>
  );
}
