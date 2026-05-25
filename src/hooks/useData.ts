import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where, limit } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { Category, Product, Banner } from '../types';

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = 'categories';
    const q = query(collection(db, path), orderBy('order', 'asc'));
    return onSnapshot(q, (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }, []);

  return { categories, loading };
}

export function useProducts(categoryId?: string, isBestSeller?: boolean, limitCount?: number) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = 'products';
    let q = query(collection(db, path), orderBy('createdAt', 'desc'));

    if (categoryId) {
      q = query(q, where('categoryId', '==', categoryId));
    }
    if (isBestSeller) {
      q = query(q, where('isBestSeller', '==', true));
    }
    if (limitCount) {
      q = query(q, limit(limitCount));
    }

    return onSnapshot(q, (snapshot) => {
      const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      // Only show visible products on the frontend
      setProducts(allProducts.filter(p => p.isVisible !== false));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }, [categoryId, isBestSeller, limitCount]);

  return { products, loading };
}

export function useBanners(type?: Banner['type']) {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const path = 'banners';
    let q = query(collection(db, path), orderBy('order', 'asc'));
    if (type) {
      q = query(q, where('type', '==', type));
    }
    return onSnapshot(q, (snapshot) => {
      setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Banner)));
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }, [type]);

  return { banners, loading };
}
